// Seven Serpents teaser score: the "Bowed plate" demo from the Kalymba site,
// the same four held chords with the same preset and timing, played through
// twice so that it runs the length of the teaser. Mike asked for it as is.
const fs = require("fs"); require("/home/claude/kalimba-vst/ui/engine.js");
const html = fs.readFileSync("/home/claude/kalimba-vst/ui/index.html", "utf8");
const DEFAULTS = eval("(" + html.match(/var DEFAULTS = (\{[^;]+\});/)[1] + ")");
const PRESETS = eval("(" + html.match(/var PRESETS = (\[[\s\S]*?\n  \]);/)[1] + ")");
const sr = 48000, LEN = 27.6, total = Math.round(LEN * sr), hold = 3.6;
const prog = [[50, 57, 62, 65], [48, 55, 60, 64], [53, 57, 60, 65], [45, 52, 57, 60]];
const ev = []; prog.concat(prog).forEach((ch, b) => ch.forEach((n, i) => { ev.push([b * hold + i * 0.09, "on", n, 0.6]); ev.push([(b + 1) * hold - 0.25, "off", n, 0]); }));
const e = createKalimbaEngine(sr), P = Object.assign({}, DEFAULTS, PRESETS.find(p => p.name === "Bowed plate").p);
for (const k in P) e.setParam(k, P[k]);
const L = new Float32Array(total), R = new Float32Array(total); ev.sort((a, b) => a[0] - b[0]); let ei = 0;
for (let o = 0; o < total; o += 64) { const t = o / sr;
  while (ei < ev.length && ev[ei][0] <= t) { const x = ev[ei++]; if (x[1] === "on") e.noteOn(x[2], x[3]); else e.noteOff(x[2]); }
  e.process(L.subarray(o, o + 64), R.subarray(o, o + 64), Math.min(64, total - o)); }
let peak = 0, sq = 0, bad = 0; for (let i = 0; i < total; i++) { if (!Number.isFinite(L[i])) bad++; peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); sq += L[i] * L[i] + R[i] * R[i]; }
const rms = Math.sqrt(sq / (2 * total)), g = Math.min(0.84 / peak, 0.11 / rms), fade = 1.8 * sr;   // same levelling as the site clip
const buf = Buffer.alloc(44 + total * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + total * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(total * 4, 40);
for (let i = 0; i < total; i++) { const f = i > total - fade ? (total - i) / fade : 1;
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i] * g * f)) * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i] * g * f)) * 32767), 46 + i * 4); }
fs.writeFileSync("score.wav", buf);
console.log("bowed plate x2", LEN + " s", "peak", peak.toFixed(2), "rms dB", (20 * Math.log10(rms)).toFixed(1), "gain", g.toFixed(2), "non-finite", bad);
