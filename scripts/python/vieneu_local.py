"""
Local offline VieNeu-TTS-v3-Turbo worker (ONNX CPU / torch-free or CUDA).
Called by Node.js CLI with HF_HOME / TEMP redirected to Drive D.

Usage:
  python vieneu_local.py --list-voices --out-json <result.json> [--precision=int8|fp32] [--mode=default|v3nano]
  python vieneu_local.py --batch <manifest.json> --out-json <result.json>
"""

import argparse
import json
import os
import shutil
import sys
import time
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8")


def write_result(payload: dict, out_json: str | None):
    text = json.dumps(payload, ensure_ascii=False)
    if out_json:
        Path(out_json).parent.mkdir(parents=True, exist_ok=True)
        Path(out_json).write_text(text, encoding="utf-8")
    else:
        print(text)


def init_engine(precision: str, mode: str, backend: str | None):
    from vieneu import Vieneu

    kwargs = {}
    if mode and mode not in ("", "default", "standard", "v3turbo"):
        kwargs["mode"] = mode
    if precision and mode in ("", "default", "standard", "v3turbo"):
        kwargs["precision"] = precision
    if backend and backend != "auto":
        kwargs["backend"] = backend

    try:
        return Vieneu(**kwargs)
    except TypeError:
        return Vieneu()


def resolve_voice(engine, requested_voice: str | None):
    """Matches requested voice by label or voice_id (case-insensitive)."""
    if not requested_voice:
        return None
    try:
        presets = engine.list_preset_voices() or []
    except Exception:
        return requested_voice

    req_norm = requested_voice.strip().lower()
    # Exact match first
    for item in presets:
        if isinstance(item, (list, tuple)) and len(item) >= 2:
            label, vid = str(item[0]), str(item[1])
            if req_norm in (label.lower(), vid.lower()):
                return vid
        else:
            s = str(item)
            if req_norm == s.lower():
                return s
    # Substring match second
    for item in presets:
        if isinstance(item, (list, tuple)) and len(item) >= 2:
            label, vid = str(item[0]), str(item[1])
            if req_norm in label.lower() or req_norm in vid.lower():
                return vid
        else:
            s = str(item)
            if req_norm in s.lower():
                return s
    return requested_voice


def cmd_list_voices(precision: str, mode: str, backend: str | None, out_json: str | None):
    engine = init_engine(precision, mode, backend)
    raw = engine.list_preset_voices() or []
    voices = []
    for item in raw:
        if isinstance(item, (list, tuple)) and len(item) >= 2:
            voices.append({"label": str(item[0]), "id": str(item[1])})
        else:
            voices.append({"label": str(item), "id": str(item)})
    write_result({"ok": True, "voices": voices}, out_json)


def cmd_batch(manifest_path: str, out_json: str | None):
    manifest = json.loads(Path(manifest_path).read_text(encoding="utf-8"))
    precision = manifest.get("precision", "fp32")
    mode = manifest.get("mode", "default")
    backend = manifest.get("backend", "onnx")
    tasks = manifest.get("tasks", [])

    t_init = time.time()
    engine = init_engine(precision, mode, backend)
    init_sec = round(time.time() - t_init, 2)

    results = []
    for task in tasks:
        task_id = task["id"]
        text = task["text"].strip()
        voice = task.get("voice")
        ref_audio = task.get("refAudioPath")
        out_file = task["outFile"]
        cache_file = task.get("cacheFile")

        Path(out_file).parent.mkdir(parents=True, exist_ok=True)
        t0 = time.time()

        infer_kwargs = {}
        if ref_audio and os.path.exists(ref_audio):
            infer_kwargs["ref_audio"] = ref_audio
            infer_kwargs["denoise"] = True
        elif voice:
            resolved = resolve_voice(engine, voice)
            if resolved:
                infer_kwargs["voice"] = resolved

        try:
            audio = engine.infer(text, **infer_kwargs)
        except Exception as err:
            if "voice" in infer_kwargs:
                infer_kwargs.pop("voice", None)
                audio = engine.infer(text, **infer_kwargs)
            else:
                raise err

        engine.save(audio, out_file)
        if cache_file:
            Path(cache_file).parent.mkdir(parents=True, exist_ok=True)
            if os.path.abspath(cache_file) != os.path.abspath(out_file):
                shutil.copy2(out_file, cache_file)

        elapsed = round(time.time() - t0, 2)
        results.append(
            {
                "id": task_id,
                "outFile": out_file,
                "elapsedSec": elapsed,
                "voice": infer_kwargs.get("voice") or voice or "default",
            }
        )

    write_result({"ok": True, "initSec": init_sec, "results": results}, out_json)


def main():
    parser = argparse.ArgumentParser(description="Local VieNeu-TTS-v3-Turbo worker")
    parser.add_argument("--list-voices", action="store_true")
    parser.add_argument("--batch", type=str, help="Path to batch manifest JSON")
    parser.add_argument("--out-json", type=str, default=None, help="Output JSON file path")
    parser.add_argument("--precision", type=str, default="fp32")
    parser.add_argument("--mode", type=str, default="default")
    parser.add_argument("--backend", type=str, default="onnx")
    args = parser.parse_args()

    try:
        if args.list_voices:
            cmd_list_voices(args.precision, args.mode, args.backend, args.out_json)
        elif args.batch:
            cmd_batch(args.batch, args.out_json)
        else:
            parser.print_help()
            sys.exit(1)
    except Exception as exc:
        write_result({"ok": False, "error": str(exc)}, args.out_json)
        sys.exit(1)


if __name__ == "__main__":
    main()
