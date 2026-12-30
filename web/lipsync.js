// «Четыре года» syllable lip-sync: mouth shape (jaw opening, lip width, teeth) per frame from word
// timings. ONLY voiced on-screen quoted lines (TALK_LINES in shots.js) animate the lips; narration
// keeps every mouth closed. Each word is split into syllables (onset + vowel + coda); inside a
// syllable the jaw rises on the consonant onset to the vowel's own articulation, holds on the
// vowel nucleus and closes on the coda, so the mouth reads syllable by syllable with natural
// co-articulation (lip width eases from the previous syllable into this one).
import { WORDS } from './words.js';
import { TALK_LINES } from './shots.js';
import { clamp, smooth, lerp } from './base.js';

const VOWELS = 'аеёиоуыэюя';
// vowel → [jaw open 0..1, lip width 0=puckered .. 1=spread, upper teeth visibility 0..1]
const SHAPE = {
  'а': [1.00, 0.58, 0.58], 'я': [0.94, 0.55, 0.58],
  'э': [0.76, 0.92, 0.72], 'е': [0.62, 0.84, 0.66],
  'о': [0.84, 0.20, 0.06], 'ё': [0.80, 0.20, 0.06],
  'у': [0.58, 0.10, 0.02], 'ю': [0.56, 0.12, 0.02],
  'и': [0.48, 1.00, 0.86], 'ы': [0.48, 0.66, 0.72],
};

// Split a word into syllables [{on, v, coda, len}] (letters only; punctuation dropped).
export function syllabify(raw) {
  const s = String(raw || '').toLowerCase().replace(/[^а-яё]/g, '');
  if (!s) return [];
  const out = []; let on = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (VOWELS.includes(ch)) {
      let coda = '';
      // pull following consonants into the coda up to (not including) the next vowel
      while (i + 1 < s.length && !VOWELS.includes(s[i + 1])) { coda += s[i + 1]; i++; }
      out.push({ on, v: ch, coda, len: on.length + 1 + coda.length });
      on = '';
    } else on += ch;
  }
  if (!out.length) return [{ on: s, v: '', coda: '', len: s.length }]; // consonant-only ("в", "к")
  return out;
}

const _cache = new Map();
function wordSyl(w) {
  if (_cache.has(w)) return _cache.get(w);
  const syl = syllabify(w);
  const tot = syl.reduce((a, b) => a + b.len, 0) || 1;
  let acc = 0;
  const timed = syl.map((x) => { const t0 = acc / tot; acc += x.len; return { ...x, t0, t1: acc / tot }; });
  _cache.set(w, timed); return timed;
}

// mouth shape at `sec` for word record w ({w,s,e})
function sampleWord(w, sec) {
  const dur = Math.max(0.04, w.e - w.s);
  const k = (sec - w.s) / dur;
  if (k < 0 || k > 1) return null;
  const syl = wordSyl(w.w);
  if (!syl.length) return null;
  let j = syl.length - 1;
  for (let i = 0; i < syl.length; i++) if (k <= syl[i].t1 || i === syl.length - 1) { j = i; break; }
  const s = syl[j];
  const u = clamp((k - s.t0) / Math.max(1e-4, s.t1 - s.t0)); // 0..1 inside this syllable
  const prevS = j > 0 ? syl[j - 1] : null;
  if (!s.v) {
    // consonant-only word: lips barely part
    const o = 0.10 + 0.06 * Math.sin(Math.PI * u);
    return { open: o, wide: 0.42, teeth: 0.12, round: 0.58 };
  }
  const [vo, vw, vt] = SHAPE[s.v] || [0.5, 0.5, 0.3];
  const v0 = s.on ? 0.30 : 0.0;   // onset consonants: jaw travels up to the vowel
  const v1 = s.coda ? 0.72 : 0.94; // coda consonants: jaw closes again
  let amp;
  if (u < v0) amp = lerp(0.08, 1, smooth(u / v0));
  else if (u <= v1) amp = 0.94 + 0.06 * Math.sin(Math.PI * (u - v0) / Math.max(1e-4, v1 - v0));
  else amp = lerp(1, 0.06, smooth((u - v1) / Math.max(1e-4, 1 - v1)));
  // word edges close smoothly toward the closed mouth so consecutive words don't pop
  const edge = smooth(Math.min(k, 1 - k) / 0.09 + 0.06);
  const open = Math.max(0, (0.06 + (vo * amp - 0.06)) * edge);
  // lip width eases from the previous syllable over the first 24% of this one
  let wide = vw, prevW = vw;
  if (prevS) prevW = prevS.v ? (SHAPE[prevS.v]?.[1] ?? vw) : 0.42;
  wide = lerp(prevW, vw, smooth(u / 0.24));
  return { open: clamp(open, 0, 1), wide: clamp(wide, 0, 1), teeth: vt, round: 1 - wide };
}

// Returns { open, wide, teeth, round } — open=0 when this character is not speaking on screen now.
export function talkShape(who, sec) {
  for (const [a, b, sp] of TALK_LINES) {
    if (sp !== who) continue;
    if (sec < WORDS[a].s - 0.06 || sec > WORDS[b].e + 0.06) continue;
    let hit = null, best = 0.07;
    for (let i = a; i <= b; i++) {
      const w = WORDS[i];
      const pad = 0.02;
      if (sec >= w.s - pad && sec <= w.e + pad) {
        const sh = sampleWord(w, sec);
        if (sh) return sh;
      }
      // nearest word inside the line → keep a tiny residual shape so turns don't flicker
      const d = sec < w.s ? w.s - sec : sec - w.e;
      if (d < best) { best = d; hit = w; }
    }
    if (hit) {
      const sh = sampleWord(hit, sec < hit.s ? hit.s : hit.e);
      if (sh) return { open: Math.min(sh.open, 0.08), wide: sh.wide, teeth: sh.teeth * 0.4, round: 1 - sh.wide };
    }
    return { open: 0, wide: 0.5, teeth: 0, round: 0.5 };
  }
  return { open: 0, wide: 0.5, teeth: 0, round: 0.5 };
}
