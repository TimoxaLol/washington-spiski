// Strict QA for word-synced captions (pure logic; pixel presence is checked in preview.mjs).
// Replaces caption_check.py. Reads FPS / choice_start from pipeline/pipeline.cfg.
import fs from 'node:fs';

const cfg = {};
for (const line of fs.readFileSync('pipeline/pipeline.cfg', 'utf8').split('\n')) {
  const t = line.trim();
  if (!t || t.startsWith('#')) continue;
  const i = t.indexOf('=');
  if (i > 0) cfg[t.slice(0, i).trim()] = t.slice(i + 1).trim();
}
const FPS = Number(cfg.fps || 60);
const CHOICE_START = Number(cfg.choice_start || 0);
const caps = JSON.parse(fs.readFileSync('web/captions.js', 'utf8').match(/\[[\s\S]*\]/)[0]);
const words = JSON.parse(fs.readFileSync('web/words.js', 'utf8').match(/\[[\s\S]*\]/)[0]);

function fail(msg, obj) {
  console.error('CAPTION QA FAIL:', msg, obj !== undefined ? JSON.stringify(obj) : '');
  process.exit(1);
}

const seen = [];
for (let i = 0; i < caps.length; i++) {
  const c = caps[i];
  if (!Array.isArray(c.wi) || c.wi.length === 0) fail('missing wi', c);
  if (c.text !== c.wi.map(k => words[k].w).join(' ')) fail('text != words', c);
  if (!(c.wi.length >= 1 && c.wi.length <= 3)) fail('word count', c);
  if (!(c.text.length <= 25)) fail('text too long', c);
  if (!(c.start < c.end)) fail('start >= end', c);
  if (i && !(c.start > caps[i - 1].end)) fail('overlap', [caps[i - 1], c]);
  if (!(c.start / FPS >= words[c.wi[0]].s - 0.035)) fail('early', c);
  const lateOk = c.start < CHOICE_START ? 0.06 : 0.45;
  if (!(c.end / FPS <= words[c.wi[c.wi.length - 1]].e + 0.06 || c.start >= CHOICE_START)) fail('late', c);
  if (!(c.end / FPS <= words[c.wi[c.wi.length - 1]].e + lateOk)) fail('late (choice)', c);
  for (const k of c.wi) seen.push(k);
}
for (let k = 0; k < words.length; k++) {
  if (seen[k] !== k) fail(`captions must cover every spoken word exactly once in order (word ${k}, got ${seen[k]})`);
}
if (seen.length !== words.length) fail(`seen ${seen.length} words, expected ${words.length}`);
console.log(`CAPS OK: ${caps.length} captions, ${words.length} words, zero overlaps, exact transcript`);
