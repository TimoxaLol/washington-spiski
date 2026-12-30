#!/usr/bin/env python3
"""Align the exact narration script to whisper.cpp word segments; warp each speech run
(bounded by silencedetect pauses) so word starts/ends sit on the real audio."""
import json, re, sys

SCRIPT = """<breath>Шпион украл список армии Вашингтона, где было двенадцать тысяч солдат.<short pause>Через неделю враг отказался от нападения.<short pause>А солдат у Вашингтона было три тысячи.<long pause>Дело в том, что в лагере знали: среди своих есть шпион.<short pause>Арестовать его — значит показать, что знаешь.<short pause>Тогда Вашингтон приказал положить на стол фальшивые списки.<short pause>Ночью шпион украл бумаги и ушёл.<short pause>В списках стояло двенадцать тысяч человек.<long pause><chuckles>Офицеры смеялись: «Положить фальшивые бумаги?»<short pause>«Он что, думает, шпион не отличит?»<short pause>«Может, ему ещё и карту нарисовать?»<long pause>Но шпион действительно украл.<short pause>Через неделю разведка донесла: враг считает, что у Вашингтона двенадцать тысяч.<short pause>Нападение отложено.<short pause>И вот здесь самое странное: Вашингтон не выиграл бой.<short pause>Он выиграл время.<short pause><chuckle>Это как если бы ты показал грабителю пустой сейф, а он поверил, что там миллион, и ушёл.<long pause>Шпиона так и не арестовали.<short pause>Он сам принёс врагу ложь.<short pause>Вашингтон не стал его ловить — он использовал его как курьера.<long pause>На столе лежали фальшивые списки, а враг так и не перешёл реку."""

# speech runs from ffmpeg silencedetect=noise=-35dB:d=0.12 on the voice WAV
RUNS = [
    (0.370, 4.2086), (4.688, 6.6796), (7.344, 9.2916), (10.3866, 13.168),
    (13.568, 15.549), (16.091, 18.661), (19.681, 21.203), (22.106, 24.0755),
    (25.350, 28.352), (28.881, 30.356), (31.0126, 32.511), (33.650, 34.834),
    (35.548, 39.189), (39.820, 40.656), (41.304, 44.284), (44.544, 45.560),
    (45.881, 50.119), (50.671, 52.141), (52.973, 54.232), (55.047, 57.683),
    (58.176, 62.550),
]
# words per run (sums to total)
RUN_TEXTS = [re.sub(r'<[^>]+>', ' ', x).strip() for x in re.split(r'(?:<[^>]+>)+', SCRIPT) if re.sub(r'<[^>]+>', '', x).strip()]
RUN_WORDS = [len([w for w in re.findall(r'[^\s]+', rt) if w not in ('—', '–')]) for rt in RUN_TEXTS]
assert len(RUN_TEXTS) == len(RUNS), (len(RUN_TEXTS), len(RUNS), RUN_TEXTS)

def norm(s):
    s = s.lower().replace('ё', 'е').replace('й', 'и')
    return ''.join(c for c in s if c.isalpha() or c.isdigit())

def main():
    d = json.load(open('whisper_out.json'))
    chars, times = [], []
    for seg in d['transcription']:
        for tok in seg['tokens']:
            t = tok['text'].strip()
            if not t or t.startswith('[_') or t.endswith('_]'):
                continue
            t = t.replace('12', 'двенадцать').replace('3', 'три')
            a, b = tok['offsets']['from'] / 1000.0, tok['offsets']['to'] / 1000.0
            ct = norm(t)
            for i, ch in enumerate(ct):
                chars.append(ch)
                times.append(a + (b - a) * ((i + 0.5) / max(1, len(ct))))
    clean = re.sub(r'<[^>]+>', ' ', SCRIPT)
    words, cs = [], 0
    for m in re.finditer(r'[^\s]+', clean):
        if m.group() in ('—', '–'):
            continue
        n = norm(m.group())
        words.append((m.group(), cs, cs + len(n)))
        cs += len(n)
    assert sum(RUN_WORDS) == len(words), (sum(RUN_WORDS), len(words), [w[0] for w in words])
    T = ''.join(norm(w[0]) for w in words)
    N, M = len(T), len(chars)
    print('target chars', N, 'whisper chars', M, 'words', len(words))
    match, mismatch, gap = 2.0, -1.0, -1.2
    prev = [(-1e9, 0) for _ in range(M + 1)]
    prev[0] = (0.0, -1)
    back = []
    for i in range(1, N + 1):
        cur = [(-1e9, 0) for _ in range(M + 1)]
        row = [0] * (M + 1)
        cur[0] = (prev[0][0] + gap, -1)
        row[0] = 1
        tc = T[i - 1]
        for j in range(1, M + 1):
            best, src = prev[j][0] + gap, -1
            if cur[j - 1][0] + gap > best:
                best, src = cur[j - 1][0] + gap, -2
            s = prev[j - 1][0] + (match if tc == chars[j - 1] else mismatch)
            if s > best:
                best, src = s, j - 1
            cur[j] = (best, src)
            row[j] = 1 if src == -1 else (2 if src == -2 else 3)
        back.append(row)
        prev = cur
    i, j = N, M
    align = {}
    while i > 0 or j > 0:
        if i == 0: j -= 1; continue
        op = back[i - 1][j]
        if op == 3:
            align[i - 1] = j - 1; i -= 1; j -= 1
        elif op == 1: i -= 1
        else: j -= 1
    # raw word times from aligned chars
    raw = []
    for wd, a, b in words:
        idx = [align[k] for k in range(a, b) if k in align]
        if idx:
            raw.append([wd, times[min(idx)], times[max(idx)] + 0.07])
        else:
            raw.append([wd, None, None])
    # fill missing with neighbours
    for k in range(len(raw)):
        if raw[k][1] is None:
            lo = next((raw[q][1] for q in range(k - 1, -1, -1) if raw[q][1] is not None), 0.0)
            raw[k][1] = raw[k][2] = lo + 0.05
    out, wi = [], 0
    for ri, (r0, r1) in enumerate(RUNS):
        n = RUN_WORDS[ri]
        chunk = raw[wi:wi + n]; wi += n
        ws0 = chunk[0][1]
        we0 = max(chunk[-1][2], ws0 + 0.2)
        span = max(0.2, we0 - ws0); dur = r1 - r0
        for k, (wd, s, e) in enumerate(chunk):
            s2 = r0 + (s - ws0) / span * dur
            e2 = r0 + (e - ws0) / span * dur
            s2 = max(r0, min(r1 - 0.05, s2)); e2 = max(s2 + 0.05, min(r1, e2))
            if k == n - 1: e2 = r1
            out.append({'w': wd, 's': round(s2, 3), 'e': round(e2, 3)})
        # fix overlaps
        for k in range(len(out) - n + 1, len(out)):
            if out[k]['s'] < out[k - 1]['e']: out[k]['s'] = round(out[k - 1]['e'], 3)
            if out[k]['e'] < out[k]['s'] + 0.04: out[k]['e'] = round(out[k]['s'] + 0.04, 3)
    json.dump(out, open('words_refined.json', 'w'), ensure_ascii=False, indent=0)
    print('nwords', len(out), 'span', out[0]['s'], out[-1]['e'])
    for k, w in enumerate(out):
        print(k, w['w'], w['s'], w['e'])
if __name__ == '__main__':
    main()
