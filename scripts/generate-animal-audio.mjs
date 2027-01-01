import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUT_DIR = path.join(PUBLIC_DIR, 'assets', 'audio', 'animals');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'assets', 'manifest.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const SR = 22050;

function writeWav(filePath, sampleRate, samples) {
  // Peak-normalize cleanly to -3 dBFS (~0.71) so all animal calls have consistent gentle volume.
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const scale = peak > 0.001 ? 0.71 / peak : 1;

  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i] * scale));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

// Deterministic pseudo-random noise so regeneration is reproducible.
let seed = 42;
function noise() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

function makeSound(duration, fn) {
  const len = Math.floor(SR * duration);
  const out = new Float32Array(len);
  let phase = 0;
  let smoothNoise = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const rawN = noise();
    smoothNoise = smoothNoise * 0.88 + rawN * 0.12;
    const val = fn(t, duration, (freq) => {
      phase += (2 * Math.PI * freq) / SR;
      return phase;
    }, smoothNoise, rawN);
    // Gentle 10ms fade-in/out to prevent clicks.
    const fadeIn = Math.min(1, t / 0.01);
    const fadeOut = Math.min(1, (duration - t) / 0.02);
    out[i] = val * fadeIn * fadeOut;
  }
  return out;
}

function envPulse(t, start, len, atk = 0.02, rel = 0.08) {
  if (t < start || t > start + len) return 0;
  const lt = t - start;
  const a = Math.min(1, lt / atk);
  const r = Math.min(1, (len - lt) / rel);
  return a * r;
}

const ANIMAL_SOUNDS = {
  // Playful double bark ("woof-woof")
  dog: makeSound(0.75, (t, _d, ph, n) => {
    const e1 = envPulse(t, 0.02, 0.2, 0.015, 0.09);
    const e2 = envPulse(t, 0.32, 0.24, 0.015, 0.1);
    const e = Math.max(e1, e2);
    const f = e1 > e2 ? 320 - (t - 0.02) * 580 : 300 - (t - 0.32) * 520;
    const p = ph(Math.max(120, f));
    return (Math.sin(p) * 0.6 + Math.sin(p * 2) * 0.28 + n * 0.25) * e;
  }),
  // Warm gentle meow
  cat: makeSound(0.85, (t, d, ph) => {
    const u = t / d;
    const env = Math.sin(Math.PI * Math.pow(u, 0.7));
    const f = 460 + 260 * Math.sin(Math.PI * u) - 120 * u;
    const p = ph(f);
    return (Math.sin(p) * 0.55 + Math.sin(p * 2) * 0.28 + Math.sin(p * 3) * 0.14) * env;
  }),
  // Resonant warm moo
  cow: makeSound(1.25, (t, d, ph) => {
    const u = t / d;
    const env = Math.min(1, u / 0.12) * Math.min(1, (1 - u) / 0.25);
    const f = 132 + 26 * Math.sin(Math.PI * u) - 18 * u;
    const p = ph(f);
    return (Math.sin(p) * 0.55 + Math.sin(p * 2) * 0.3 + Math.sin(p * 3) * 0.18 + Math.sin(p * 4) * 0.08) * env;
  }),
  // Cheerful vibrato bleat
  goat: makeSound(0.8, (t, d, ph) => {
    const u = t / d;
    const env = Math.min(1, u / 0.06) * Math.min(1, (1 - u) / 0.2);
    const trem = 0.62 + 0.38 * Math.sin(2 * Math.PI * 22 * t);
    const f = 410 + 45 * Math.sin(2 * Math.PI * 22 * t) - 60 * u;
    const p = ph(f);
    return (Math.sin(p) * 0.5 + Math.sin(p * 2) * 0.3 + Math.sin(p * 3) * 0.18) * env * trem;
  }),
  // Bright trilling whinny
  horse: makeSound(1.05, (t, d, ph) => {
    const u = t / d;
    const env = Math.min(1, u / 0.08) * Math.min(1, (1 - u) / 0.22);
    const vib = Math.sin(2 * Math.PI * 16 * t) * 55;
    const f = 760 - 340 * u + vib;
    const p = ph(Math.max(240, f));
    return (Math.sin(p) * 0.5 + Math.sin(p * 2) * 0.28 + Math.sin(p * 3) * 0.12) * env;
  }),
  // Soft toddler-friendly roar (never harsh/scary)
  lion: makeSound(1.15, (t, d, ph, n) => {
    const u = t / d;
    const env = Math.sin(Math.PI * Math.pow(u, 0.75));
    const f = 108 - 30 * u + 8 * Math.sin(2 * Math.PI * 14 * t);
    const p = ph(f);
    return (Math.sin(p) * 0.45 + Math.sin(p * 2) * 0.22 + n * 0.48) * env;
  }),
  // Brass-like elephant trumpet
  elephant: makeSound(1.1, (t, d, ph, n) => {
    const u = t / d;
    const env = Math.min(1, u / 0.1) * Math.min(1, (1 - u) / 0.2);
    const f = u < 0.25 ? 260 + u * 1440 : 620 - (u - 0.25) * 160 + 18 * Math.sin(2 * Math.PI * 18 * t);
    const p = ph(f);
    return (Math.sin(p) * 0.4 + Math.sin(p * 2) * 0.3 + Math.sin(p * 3) * 0.2 + n * 0.12) * env;
  }),
  // Gentle double tiger chuff/growl
  tiger: makeSound(0.95, (t, _d, ph, n) => {
    const e1 = envPulse(t, 0.04, 0.36, 0.04, 0.14);
    const e2 = envPulse(t, 0.48, 0.36, 0.04, 0.14);
    const e = Math.max(e1, e2);
    const p = ph(118 + 10 * Math.sin(2 * Math.PI * 12 * t));
    return (Math.sin(p) * 0.4 + Math.sin(p * 2) * 0.2 + n * 0.55) * e;
  }),
  // Playful "ooh ooh ah ah" pops
  monkey: makeSound(0.95, (t, _d, ph) => {
    const e1 = envPulse(t, 0.02, 0.15, 0.015, 0.06);
    const e2 = envPulse(t, 0.24, 0.15, 0.015, 0.06);
    const e3 = envPulse(t, 0.48, 0.16, 0.015, 0.06);
    const e4 = envPulse(t, 0.7, 0.16, 0.015, 0.06);
    const e = Math.max(e1, e2, e3, e4);
    const f = t < 0.44 ? 520 + 160 * Math.sin(t * 20) : 760 + 210 * Math.sin(t * 18);
    const p = ph(f);
    return (Math.sin(p) * 0.65 + Math.sin(p * 2) * 0.25) * e;
  }),
  // Classic double quack
  duck: makeSound(0.7, (t, _d, ph, n) => {
    const e1 = envPulse(t, 0.03, 0.2, 0.015, 0.08);
    const e2 = envPulse(t, 0.34, 0.22, 0.015, 0.09);
    const e = Math.max(e1, e2);
    const f = 310 - 50 * ((t % 0.3) / 0.3);
    const p = ph(f);
    return (Math.sin(p) * 0.4 + Math.sin(p * 2) * 0.35 + Math.sin(p * 3) * 0.22 + n * 0.15) * e;
  }),
  // Bright cheerful parrot chirp-squawk
  parrot: makeSound(0.8, (t, _d, ph) => {
    const e1 = envPulse(t, 0.04, 0.24, 0.015, 0.08);
    const e2 = envPulse(t, 0.38, 0.28, 0.015, 0.09);
    const e = Math.max(e1, e2);
    const f = e1 > e2 ? 980 + 520 * Math.sin((t - 0.04) * 18) : 1120 - 380 * (t - 0.38) * 3;
    const p = ph(Math.max(550, f));
    return (Math.sin(p) * 0.5 + Math.sin(p * 2) * 0.3) * e;
  }),
  // Soft hollow double owl hoot ("hoo… hoo…")
  owl: makeSound(1.15, (t, _d, ph) => {
    const e1 = envPulse(t, 0.05, 0.34, 0.07, 0.12);
    const e2 = envPulse(t, 0.58, 0.46, 0.08, 0.16);
    const e = Math.max(e1, e2);
    const f = e1 > e2 ? 410 - (t - 0.05) * 45 : 385 - (t - 0.58) * 55;
    const p = ph(Math.max(280, f));
    return (Math.sin(p) * 0.85 + Math.sin(p * 2) * 0.1) * e;
  }),
};

const audioEntries = [];
for (const [id, samples] of Object.entries(ANIMAL_SOUNDS)) {
  const filename = `${id}.wav`;
  writeWav(path.join(OUT_DIR, filename), SR, samples);
  audioEntries.push({
    id: `audio-animal-${id}`,
    kind: 'audio',
    path: `/assets/audio/animals/${filename}`,
    mimeType: 'audio/wav',
    module: 'animals',
    fallbackText: id,
  });
}

const existingManifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  : { version: 1, generatedAt: new Date().toISOString(), assets: [] };

const keep = (existingManifest.assets ?? []).filter((a) => !a.id.startsWith('audio-animal-'));
const nextManifest = {
  version: 1,
  generatedAt: new Date().toISOString(),
  assets: [...keep, ...audioEntries],
};
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2), 'utf8');
console.log(`Generated ${audioEntries.length} normalized original animal WAVs (${nextManifest.assets.length} total assets).`);
