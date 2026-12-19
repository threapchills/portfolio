// Seven Serpents teaser score, rendered with the Kalymba engine (ui/engine.js).
// A drone on D, and two notes falling over it: B flat, then A. Nothing else.
const fs = require("fs"); require("/home/claude/kalimba-vst/ui/engine.js");
const html = fs.readFileSync("/home/claude/kalimba-vst/ui/index.html", "utf8");
const DEFAULTS = eval("(" + html.match(/var DEFAULTS = (\{[^;]+\});/)[1] + ")");
const PRESETS = eval("(" + html.match(/var PRESETS = (\[[\s\S]*?\n  \]);/)[1] + ")");
const sr = 48000, LEN = 29.4, total = Math.round(LEN * sr);
function layer(preset, ev, over) {
  const e = createKalimbaEngine(sr), P = Object.assign({}, DEFAULTS, PRESETS.find(p => p.name === preset).p, over || {});
  for (const k in P) e.setParam(k, P[k]);
  const L = new Float32Array(total), R = new Float32Array(total); ev = ev.slice().sort((a, b) => a[0] - b[0]); let ei = 0;
  for (let o = 0; o < total; o += 64) { const t = o / sr;
    while (ei < ev.length && ev[ei][0] <= t) { const x = ev[ei++]; if (x[1] === "on") e.noteOn(x[2], x[3]); else e.noteOff(x[2]); }
    e.process(L.subarray(o, o + 64), R.subarray(o, o + 64), Math.min(64, total - o)); }
  return { L, R };
}
const rms = (b, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * sr); i < Math.min(total, Math.round(t1 * sr)); i++) { s += b.L[i] * b.L[i] + b.R[i] * b.R[i]; n += 2; } return Math.sqrt(s / Math.max(1, n)); };
const dB = x => 20 * Math.log10(Math.max(1e-9, x));
// drone: D2 + A2 throughout, D3 joins when the dragon arrives
const drone = layer("Bowed plate", [[0, "on", 38, 0.5], [0.05, "on", 45, 0.42], [16.8, "on", 50, 0.55], [27.6, "off", 38], [27.6, "off", 45], [27.6, "off", 50]]);
// the two falling notes, 2.4 s each (four beats at 100 bpm), legato
const mel = [], pl = []; const starts = [2.4, 7.2, 12.0, 16.8, 21.6];
starts.forEach((t, i) => { const low = t >= 16.8;
  mel.push([t, "on", 70, 0.5], [t + 2.4, "on", 69, 0.5], [t + 2.55, "off", 70]);
  const end = i === starts.length - 1 ? 27.6 : t + 4.95; mel.push([end, "off", 69]);
  if (low) mel.push([t, "on", 58, 0.5], [t + 2.4, "on", 57, 0.5], [t + 2.55, "off", 58], [end, "off", 57]);
  pl.push([t, "on", 82, 0.5], [t + 2.4, "on", 81, 0.46]); });
pl.push([25.2, "on", 50, 0.7], [25.23, "on", 57, 0.6]);
const melody = layer("Bowed plate", mel), pluck = layer("Glass moon kalimba", pl);
// set each layer to a fixed RMS over its sounding span, then mix
const TARGET = { drone: [drone, -27, 1, 27], melody: [melody, -30, 2.4, 27], pluck: [pluck, -36, 2.4, 29] };
const L = new Float32Array(total), R = new Float32Array(total);
for (const k in TARGET) { const [b, tdb, t0, t1] = TARGET[k], g = Math.pow(10, (tdb - dB(rms(b, t0, t1))) / 20);
  console.log(k.padEnd(8), "raw rms dB", dB(rms(b, t0, t1)).toFixed(1), "gain", g.toFixed(3));
  for (let i = 0; i < total; i++) { L[i] += b.L[i] * g; R[i] += b.R[i] * g; } }
// overall shape: fade in, hold the dragon act to a 6 dB swell, fade out under the title
const env = t => { let g = Math.min(1, t / 2.0); if (t > 15.6) g *= Math.pow(10, -3 * Math.min(1, (t - 15.6) / 1.2) / 20); if (t > 27.2) g *= Math.max(0, 1 - (t - 27.2) / 2.1); return g; };
let peak = 0, bad = 0; for (let i = 0; i < total; i++) { const g = env(i / sr); L[i] *= g; R[i] *= g; if (!Number.isFinite(L[i])) bad++; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); }
const mix = { L, R }; let line = "";
for (let s = 0; s < 29; s++) line += dB(rms(mix, s, s + 1)).toFixed(0) + " ";
console.log("per-second rms dB:", line); console.log("peak", peak.toFixed(3), "non-finite", bad);
const buf = Buffer.alloc(44 + total * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + total * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(total * 4, 40);
for (let i = 0; i < total; i++) { buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4); }
fs.writeFileSync("score.wav", buf);
