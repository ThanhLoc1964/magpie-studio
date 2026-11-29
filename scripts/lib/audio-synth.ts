import fs from "node:fs";
import path from "node:path";
import type { BgmPreset, SceneType, SfxPreset } from "../../src/types/storyboard";

const SAMPLE_RATE = 44100;

/**
 * Deterministic PRNG (Mulberry32) so synthesized audio is 100% reproducible.
 */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function encodeStereoWav(left: Float32Array, right: Float32Array, sampleRate = SAMPLE_RATE): Buffer {
  const numFrames = Math.min(left.length, right.length);
  const numChannels = 2;
  const bytesPerSample = 2;
  const dataSize = numFrames * numChannels * bytesPerSample;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(numChannels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * numChannels * bytesPerSample, 28);
  buf.writeUInt16LE(numChannels * bytesPerSample, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), offset);
    buf.writeInt16LE(Math.round(r * 32767), offset + 2);
    offset += 4;
  }

  return buf;
}

/**
 * Simple one-pole low-pass filter to keep BGM warm and out of vocal frequencies.
 */
function lowPassInPlace(samples: Float32Array, cutoffHz: number, sampleRate = SAMPLE_RATE): void {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / sampleRate;
  const alpha = dt / (rc + dt);
  let prev = 0;
  for (let i = 0; i < samples.length; i++) {
    prev = prev + alpha * (samples[i] - prev);
    samples[i] = prev;
  }
}

interface BgmRecipe {
  bpm: number;
  bars: number;
  chords: number[][]; // MIDI notes per bar
  bass: number[];
  cutoffHz: number;
  pulseStrength: number;
  arpPattern: number[];
  seed: number;
}

const BGM_RECIPES: Record<Exclude<BgmPreset, "none">, BgmRecipe> = {
  chill: {
    bpm: 88,
    bars: 4,
    chords: [
      [60, 64, 67, 71], // Cmaj7
      [57, 60, 64, 67], // Am7
      [53, 57, 60, 64], // Fmaj7
      [55, 59, 62, 67], // G6
    ],
    bass: [48, 45, 41, 43],
    cutoffHz: 1400,
    pulseStrength: 0.22,
    arpPattern: [0, 2, 1, 3],
    seed: 101,
  },
  "lofi-warm": {
    bpm: 80,
    bars: 4,
    chords: [
      [62, 65, 69, 72], // Dm7
      [55, 59, 62, 65], // G7
      [60, 64, 67, 71], // Cmaj7
      [57, 60, 64, 67], // Am7
    ],
    bass: [50, 43, 48, 45],
    cutoffHz: 1150,
    pulseStrength: 0.28,
    arpPattern: [0, 1, 2, 1],
    seed: 202,
  },
  upbeat: {
    bpm: 116,
    bars: 4,
    chords: [
      [60, 64, 67], // C
      [62, 67, 71], // G
      [64, 69, 72], // Am
      [60, 65, 69], // F
    ],
    bass: [48, 43, 45, 41],
    cutoffHz: 2100,
    pulseStrength: 0.36,
    arpPattern: [0, 1, 2, 1],
    seed: 303,
  },
  editorial: {
    bpm: 98,
    bars: 4,
    chords: [
      [60, 64, 67, 74], // Cadd9
      [57, 60, 64, 71], // Am9
      [53, 57, 60, 67], // Fadd9
      [55, 59, 62, 69], // G6/9
    ],
    bass: [48, 45, 41, 43],
    cutoffHz: 1650,
    pulseStrength: 0.25,
    arpPattern: [0, 2, 3, 1],
    seed: 404,
  },
  mystery: {
    bpm: 84,
    bars: 4,
    chords: [
      [57, 60, 64, 69], // Am
      [56, 59, 64, 68], // E/G#
      [53, 57, 60, 64], // Fmaj7
      [52, 56, 59, 64], // E
    ],
    bass: [45, 44, 41, 40],
    cutoffHz: 1200,
    pulseStrength: 0.2,
    arpPattern: [0, 3, 2, 1],
    seed: 505,
  },
  epic: {
    bpm: 108,
    bars: 4,
    chords: [
      [57, 60, 64, 69], // Am
      [53, 57, 60, 65], // F
      [60, 64, 67, 72], // C
      [55, 59, 62, 67], // G
    ],
    bass: [45, 41, 48, 43],
    cutoffHz: 1900,
    pulseStrength: 0.42,
    arpPattern: [0, 2, 1, 3],
    seed: 606,
  },
};

function synthesizeBgmLoop(preset: Exclude<BgmPreset, "none">): Buffer {
  const recipe = BGM_RECIPES[preset];
  const beatSec = 60 / recipe.bpm;
  const barSec = beatSec * 4;
  const totalSec = barSec * recipe.bars;
  const totalSamples = Math.round(totalSec * SAMPLE_RATE);

  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);
  const rng = createRng(recipe.seed);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const barPos = t / barSec;
    const barIdx = Math.floor(barPos) % recipe.bars;
    const localBarT = t - barIdx * barSec;
    const beatPos = localBarT / beatSec;
    const beatFrac = beatPos - Math.floor(beatPos);
    const beatIdx = Math.floor(beatPos) % 4;

    // Smooth chord pad envelope per bar
    const padAttack = Math.min(1, localBarT / 0.14);
    const padRelease = Math.min(1, (barSec - localBarT) / 0.18);
    const padEnv = padAttack * padRelease;

    const chord = recipe.chords[barIdx];
    let padL = 0;
    let padR = 0;
    for (let n = 0; n < chord.length; n++) {
      const hz = midiToHz(chord[n]);
      const detune = n % 2 === 0 ? 1.0015 : 0.9985;
      const tone =
        Math.sin(2 * Math.PI * hz * t) * 0.65 +
        Math.sin(2 * Math.PI * hz * 2 * t) * 0.12;
      const toneB = Math.sin(2 * Math.PI * hz * detune * t) * 0.55;
      padL += tone;
      padR += toneB;
    }
    padL = (padL / chord.length) * 0.24 * padEnv;
    padR = (padR / chord.length) * 0.24 * padEnv;

    // Warm sub-bass with gentle beat pulse
    const bassHz = midiToHz(recipe.bass[barIdx]);
    const bassEnv = Math.exp(-beatFrac * 2.2) * 0.75 + 0.25;
    const bassSig =
      (Math.sin(2 * Math.PI * bassHz * t) * 0.8 +
        Math.sin(2 * Math.PI * bassHz * 2 * t) * 0.18) *
      0.22 *
      bassEnv;

    // Gentle plucked arpeggio on eighth-notes
    const eighthPos = localBarT / (beatSec / 2);
    const eighthIdx = Math.floor(eighthPos);
    const eighthFrac = eighthPos - eighthIdx;
    const arpNote = chord[recipe.arpPattern[eighthIdx % recipe.arpPattern.length] % chord.length];
    const arpHz = midiToHz(arpNote + 12);
    const arpEnv = Math.exp(-eighthFrac * 7.5);
    const arpSig = Math.sin(2 * Math.PI * arpHz * t) * 0.08 * arpEnv;

    // Soft percussive pulse (kick on beat 0 & 2, subtle shaker on off-beats)
    let perc = 0;
    if (beatIdx === 0 || beatIdx === 2) {
      const kickPitch = 52 + 80 * Math.exp(-beatFrac * 28);
      const kickEnv = Math.exp(-beatFrac * 14);
      perc += Math.sin(2 * Math.PI * kickPitch * beatFrac * beatSec) * kickEnv * recipe.pulseStrength * 0.45;
    }
    if (beatIdx === 1 || beatIdx === 3) {
      const hatEnv = Math.exp(-beatFrac * 35);
      perc += (rng() * 2 - 1) * hatEnv * recipe.pulseStrength * 0.14;
    }

    left[i] = padL + bassSig + arpSig * 0.85 + perc;
    right[i] = padR + bassSig + arpSig * 1.15 + perc;
  }

  lowPassInPlace(left, recipe.cutoffHz);
  lowPassInPlace(right, recipe.cutoffHz);

  // Seamless loop cross-edge fade (15ms)
  const edge = Math.round(SAMPLE_RATE * 0.015);
  for (let i = 0; i < edge; i++) {
    const k = i / edge;
    left[i] *= k;
    right[i] *= k;
    left[totalSamples - 1 - i] *= k;
    right[totalSamples - 1 - i] *= k;
  }

  return encodeStereoWav(left, right);
}

function synthesizeSfx(preset: Exclude<SfxPreset, "none">): Buffer {
  const rng = createRng(preset.split("").reduce((a, c) => a * 31 + c.charCodeAt(0), 17));
  let durationSec = 0.35;
  if (preset === "riser") durationSec = 0.65;
  else if (preset === "chime" || preset === "ding") durationSec = 0.55;
  else if (preset === "tick") durationSec = 0.12;
  else if (preset === "pop") durationSec = 0.18;

  const totalSamples = Math.round(durationSec * SAMPLE_RATE);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / durationSec;
    let sig = 0;

    switch (preset) {
      case "whoosh": {
        const env = Math.sin(Math.PI * p) ** 1.6;
        const noise = rng() * 2 - 1;
        const sweep = Math.sin(2 * Math.PI * (180 + 520 * p) * t) * 0.25;
        sig = (noise * 0.55 + sweep) * env * 0.7;
        break;
      }
      case "pop": {
        const freq = 520 * Math.exp(-t * 18) + 120;
        const env = Math.exp(-t * 26) * Math.min(1, t / 0.004);
        sig = Math.sin(2 * Math.PI * freq * t) * env * 0.85;
        break;
      }
      case "chime": {
        const notes = [659.25, 783.99, 1046.5]; // E5, G5, C6
        for (let n = 0; n < notes.length; n++) {
          const dt = t - n * 0.06;
          if (dt > 0) {
            const env = Math.exp(-dt * 7.5) * Math.min(1, dt / 0.008);
            sig += Math.sin(2 * Math.PI * notes[n] * dt) * env * 0.32;
          }
        }
        break;
      }
      case "ding": {
        const env = Math.exp(-t * 6.5) * Math.min(1, t / 0.005);
        sig =
          (Math.sin(2 * Math.PI * 880 * t) * 0.65 +
            Math.sin(2 * Math.PI * 1760 * t) * 0.22 +
            Math.sin(2 * Math.PI * 2640 * t) * 0.1) *
          env *
          0.75;
        break;
      }
      case "stamp": {
        const thudFreq = 130 * Math.exp(-t * 24) + 45;
        const thud = Math.sin(2 * Math.PI * thudFreq * t) * Math.exp(-t * 18) * 0.75;
        const click = (rng() * 2 - 1) * Math.exp(-t * 95) * 0.35;
        sig = thud + click;
        break;
      }
      case "riser": {
        const env = Math.pow(p, 1.8) * (1 - Math.max(0, (p - 0.88) / 0.12));
        const freq = 220 + 660 * p * p;
        const tone = Math.sin(2 * Math.PI * freq * t) * 0.45;
        const air = (rng() * 2 - 1) * 0.25;
        sig = (tone + air) * env * 0.65;
        break;
      }
      case "tick": {
        const env = Math.exp(-t * 48) * Math.min(1, t / 0.002);
        sig =
          (Math.sin(2 * Math.PI * 1200 * t) * 0.6 +
            Math.sin(2 * Math.PI * 2400 * t) * 0.25) *
          env *
          0.6;
        break;
      }
    }

    left[i] = sig;
    right[i] = sig;
  }

  if (preset === "whoosh" || preset === "riser") {
    lowPassInPlace(left, 2200);
    lowPassInPlace(right, 2200);
  }

  return encodeStereoWav(left, right);
}

export const DEFAULT_SFX_BY_SCENE_TYPE: Record<SceneType, Exclude<SfxPreset, "none">> = {
  "intro-hook": "pop",
  "title-hero": "chime",
  narrative: "tick",
  "timeline-flow": "stamp",
  "split-compare": "whoosh",
  "showcase-swatches": "pop",
  "milestone-trophy": "chime",
  "outro-poll": "ding",
  "media-story": "whoosh",
  "scene-3d": "riser",
  "parallax-25d": "pop",
};

/**
 * Generates (or reuses cached) procedural BGM loop WAV under `<cacheDir>/audio/`.
 */
export function ensureBgmPresetWav(
  cacheDir: string,
  preset: Exclude<BgmPreset, "none">
): string {
  const audioCacheDir = path.join(cacheDir, "audio");
  fs.mkdirSync(audioCacheDir, { recursive: true });
  const wavPath = path.join(audioCacheDir, `bgm-${preset}.wav`);
  if (!fs.existsSync(wavPath)) {
    const buf = synthesizeBgmLoop(preset);
    fs.writeFileSync(wavPath, buf);
  }
  return wavPath;
}

/**
 * Generates (or reuses cached) procedural SFX WAV under `<cacheDir>/audio/`.
 */
export function ensureSfxPresetWav(
  cacheDir: string,
  preset: Exclude<SfxPreset, "none">
): string {
  const audioCacheDir = path.join(cacheDir, "audio");
  fs.mkdirSync(audioCacheDir, { recursive: true });
  const wavPath = path.join(audioCacheDir, `sfx-${preset}.wav`);
  if (!fs.existsSync(wavPath)) {
    const buf = synthesizeSfx(preset);
    fs.writeFileSync(wavPath, buf);
  }
  return wavPath;
}
