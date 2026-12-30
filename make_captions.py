#!/usr/bin/env python3
"""Word-timed Ricks-Clips captions (Montserrat Black, 1..3 words, <=18 chars) at 60 fps."""
import json, math, re, sys
from make_words import SCRIPT
FPS = 60
TOTAL = 3753
MAX_WORDS = 3
MAX_CHARS = 18
SRC = sys.argv[1] if len(sys.argv) > 1 else 'words_refined.json'

def norm(s): return s.lower().replace('ё', 'е')

def groups_from_script(words):
    clean = re.sub(r'<[^>]+>', ' ', SCRIPT)
    script_words = [m.group() for m in re.finditer(r'[^\s]+', clean) if m.group() not in ('—','–')]
    assert len(script_words) == len(words), (len(script_words), len(words))
    for a, b in zip(script_words, words):
        assert norm(a) == norm(b['w']), (a, b['w'])
    END = re.compile(r'[.!?…:»]$')
    units = [[i] for i in range(len(script_words))]
    # 2) pack units into captions: max 3 words & 18 chars, breaks on punctuation/quotes
    def utext(u): return ' '.join(words[k]['w'] for k in u)
    caps, cur = [], []
    for u in units:
        if cur:
            prev_w = script_words[cur[-1][-1]]
            first_w = script_words[u[0]]
            brk = bool(END.search(prev_w)) and prev_w.endswith(('.', '!', '?', '…', ':')) and not prev_w in ('—',)
            brk = brk or first_w.startswith('«') or prev_w.endswith('»')
            nwords = sum(len(x) for x in cur) + len(u)
            txt = ' '.join(utext(x) for x in cur + [u])
            if brk or nwords > MAX_WORDS or len(txt) > MAX_CHARS:
                caps.append(cur); cur = []
        cur.append(u)
        last_w = script_words[u[-1]]
        if (sum(len(x) for x in cur) >= MAX_WORDS or len(' '.join(utext(x) for x in cur)) >= MAX_CHARS
                or re.search(r'[.!?…:»]$', last_w)):
            caps.append(cur); cur = []
    if cur: caps.append(cur)
    caps_idx = [[k for u in c for k in u] for c in caps]
    for c in caps_idx:
        assert 1 <= len(c) <= MAX_WORDS, (c, [script_words[k] for k in c])
        assert len(' '.join(words[k]['w'] for k in c)) <= MAX_CHARS, (c, [words[k]['w'] for k in c])
    return caps_idx, script_words

def main():
    words = json.load(open(SRC, encoding='utf-8'))
    caps_idx, script_words = groups_from_script(words)
    caps = []
    for idx in caps_idx:
        text = ' '.join(words[k]['w'] for k in idx)
        start = math.ceil(words[idx[0]]['s'] * FPS - 1e-6)
        end = math.ceil(words[idx[-1]]['e'] * FPS - 1e-6)
        if caps and start <= caps[-1]['end']:
            caps[-1]['end'] = start - 1
        if end <= start: end = start + 2
        # hold last caption a bit (0.35 s) so the final question is readable
        if idx[-1] == len(words) - 1: end = min(end + int(0.35 * FPS), TOTAL)
        caps.append({'start': start, 'end': end, 'text': text, 'wi': idx})
    seen = []
    for i, c in enumerate(caps):
        assert c['start'] < c['end'], c
        if i: assert c['start'] > caps[i - 1]['end'], (caps[i - 1], c)
        seen.extend(c['wi'])
    assert seen == list(range(len(words)))
    with open('web/words.js', 'w', encoding='utf-8') as f:
        f.write('export const WORDS = ' + json.dumps(words, ensure_ascii=False) + ';\n')
    with open('web/captions.js', 'w', encoding='utf-8') as f:
        f.write('export const CAPS = ' + json.dumps(caps, ensure_ascii=False) + ';\n')
    print(f'words={len(words)} captions={len(caps)} max_chars={max(len(c["text"]) for c in caps)} max_words={max(len(c["wi"]) for c in caps)} last_end={caps[-1]["end"]/FPS:.2f}s')
if __name__ == '__main__':
    main()
