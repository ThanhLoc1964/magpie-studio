# Viet 2D Video Studio — Workspace Rules

This workspace is a programmatic 2D animated Vietnamese explainer video library powered by **Remotion** (React + SVG/CSS) and **VieNeu-TTS-v3-Turbo** (`nam194/VieNeu-TTS-v3-Turbo`).

## Core Rules (Always Follow)

1. **Document-to-Video Pipeline:**
   Whenever the user sends a document (PDF, Markdown, TXT, notes, URL, or topic) and asks to create, draft, or render a video, **read and follow the `doc-to-video` skill** at `.agents/skills/doc-to-video/SKILL.md`.

2. **Strict Zero-C-Drive-Bloat Policy:**
   - NEVER save generated videos, audio files, preview PNGs, caches, or temporary files on `C:` drive (including `AppData\Local\Temp` or default system caches).
   - ALWAYS check `studio.config.json` (and `.env` overrides) for `paths.outputDir`, `paths.projectsDir`, `paths.cacheDir`, and `paths.tempDir`.
   - ALWAYS run video commands via the npm scripts (`npm run video:new`, `npm run video:tts`, `npm run video:stills`, `npm run video:render`, `npm run video:build`, `npm run doctor`, `npm run clean`), because those scripts automatically redirect `TEMP`, `TMP`, `TMPDIR`, `HF_HOME`, `GRADIO_TEMP_DIR`, and `PUPPETEER_CACHE_DIR` to the configured non-C: paths.

3. **Visual Style & Craft:**
   - Match the warm, approachable 2D flat-vector cartoon explainer aesthetic: thick dark warm outlines (`#2C1E14`, `strokeWidth: 6–7` in a `420x420` SVG viewBox), flat colors with subtle shadows, crisp Vietnamese typography, short punchy subtitles, and custom topic-specific SVG illustrations in `<projectsDir>/<slug>/illustrations.tsx` rather than relying solely on generic icons.
   - ALWAYS render preview stills (`npm run video:stills -- <slug>`) and inspect them with `read_file` before final MP4 rendering to guarantee zero text clipping or awkward SVG layout.

4. **Voiceover (VieNeu-TTS-v3-Turbo — Online + Offline Auto-Fallback):**
   - `studio.config.json` defaults to `"provider": "auto"`: tries Hugging Face Space (`nam194/VieNeu-TTS-v3-Turbo`) first and **automatically falls back** to the local offline ONNX installation (`./.venv`, model cached in `./.cache/huggingface`) if Hugging Face is unstable or offline.
   - Users can also force 100% offline anytime via `--offline` (e.g., `npm run video:tts -- <slug> --offline`) or by setting `"provider": "vieneu-local"` in `studio.config.json`.
   - Use natural, conversational Vietnamese punctuation (short sentences, clear commas and periods) in `narration` fields so `VieNeu-TTS-v3-Turbo` speaks with natural cadence and timing.
   - Spell out awkward abbreviations or foreign acronyms phonetically or clearly in `narration` if needed while keeping the exact written form in `subtitle`.
