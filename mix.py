#!/usr/bin/env python3
"""Deterministic voice (boosted) + procedural SFX mix for «Списки Вашингтона».
No music. Quiet ambience beds follow the 21-plan storyboard (web/shots.js) and hits sit on
exact word timestamps from words_refined.json and on physical events in the set. Voice stays
in the foreground; final loudness is normalised to -13.2 LUFS.
"""
import json
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.join(HERE, 'voice_loud.wav')
W = json.load(open(os.path.join(HERE, 'words_refined.json')))
DUR = 62.55  # voice length (END_SEC = 62.55)


def t(word, occ=0):
    n = 0
    for x in W:
        if x['w'].lower().startswith(word.lower()):
            if n == occ:
                return x['s']
            n += 1
    raise KeyError(word)


# (name, start, dur, gain, loop)   loop=True for quiet ambience beds
EVENTS = [
    # ---------------- quiet beds per plan ----------------
    ('wind',    0.00,  4.45, 0.050, True),     # p01 night camp: spy slips away
    ('hum',     4.45,  2.60, 0.028, True),     # p02 headquarters tent
    ('hum',     7.05,  2.65, 0.026, True),     # p03 Washington alone with the list
    ('wind',    9.70,  3.70, 0.045, True),     # p04 night camp: they know there is a spy
    ('hum',    13.40,  2.45, 0.026, True),     # p05 Washington thinks
    ('hum',    15.85,  3.60, 0.030, True),     # p06 the order: fake lists on the table
    ('wind',   19.45,  2.05, 0.045, True),     # p07 night theft
    ('hum',    21.50,  3.50, 0.030, True),     # p08 the officers read the lists
    ('hum',    25.00,  3.68, 0.032, True),     # p09 officers laugh
    ('hum',    28.68,  2.14, 0.030, True),     # p10 officer2
    ('hum',    30.82,  2.53, 0.030, True),     # p11 officer3
    ('wind',   33.35,  1.90, 0.045, True),     # p12 but the spy really stole it
    ('hum',    35.25,  4.20, 0.030, True),     # p13 the enemy reads the list
    ('hum',    39.45,  1.60, 0.028, True),     # p14 attack postponed
    ('hum',    41.05,  3.40, 0.030, True),     # p15 did not win the battle
    ('hum',    44.45,  1.35, 0.028, True),     # p16 won time
    ('hum',    45.80,  4.65, 0.030, True),     # p17 the empty safe
    ('wind',   50.45,  2.30, 0.045, True),     # p18 never arrested
    ('hum',    52.75,  1.80, 0.030, True),     # p19 carried the lie himself
    ('hum',    54.55,  3.40, 0.030, True),     # p20 used him as a courier
    ('hum',    57.95,  4.60, 0.030, True),     # p21 the lists on the table, the river

    # ---------------- hits on the story beats ----------------
    ('paper',   0.70,  0.55, 0.060, False),    # "украл список" - the stolen list in his hand
    ('step',    1.70,  0.80, 0.040, False),
    ('whoosh',  4.42,  0.50, 0.055, False),    # cut p01 -> p02
    ('paper',   4.95,  0.50, 0.060, False),    # aide holds out the report
    ('whoosh',  7.02,  0.45, 0.040, False),    # cut p02 -> p03
    ('paper',   7.35,  0.55, 0.050, False),    # Washington turns the list
    ('whoosh',  9.67,  0.50, 0.050, False),    # cut p03 -> p04
    ('step',   10.20,  0.70, 0.040, False),
    ('whoosh', 13.37,  0.45, 0.040, False),    # cut p04 -> p05
    ('thud',   14.25,  0.35, 0.050, False),    # "показать" - dull beat
    ('whoosh', 15.82,  0.50, 0.055, False),    # cut p05 -> p06
    ('paper',  16.20,  0.50, 0.060, False),
    ('paper',  17.75,  0.55, 0.085, False),    # the fake lists laid on the table
    ('thud',   17.82,  0.35, 0.060, False),
    ('whoosh', 19.42,  0.50, 0.055, False),    # cut p06 -> p07
    ('paper',  20.20,  0.50, 0.075, False),    # spy snatches the papers
    ('step',   20.95,  0.60, 0.045, False),    # and slips away
    ('whoosh', 21.47,  0.45, 0.045, False),    # cut p07 -> p08
    ('paper',  22.10,  0.50, 0.070, False),    # the list unfolded
    ('whoosh', 25.00,  0.45, 0.040, False),    # cut p08 -> p09
    ('rag',    25.45,  0.55, 0.050, False),    # officers laugh
    ('rag',    26.20,  0.55, 0.045, False),
    ('whoosh', 28.65,  0.42, 0.038, False),    # cut p09 -> p10
    ('rag',    29.20,  0.50, 0.045, False),
    ('whoosh', 30.79,  0.42, 0.038, False),    # cut p10 -> p11
    ('rag',    31.40,  0.50, 0.045, False),
    ('whoosh', 33.32,  0.48, 0.055, False),    # cut p11 -> p12
    ('paper',  33.70,  0.50, 0.065, False),    # the spy really did steal it
    ('whoosh', 35.22,  0.50, 0.055, False),    # cut p12 -> p13
    ('paper',  36.05,  0.55, 0.070, False),    # the list changes hands
    ('step',   36.40,  0.60, 0.040, False),
    ('ding',   37.35,  1.10, 0.050, False),    # the enemy believes the twelve thousand
    ('whoosh', 39.42,  0.48, 0.050, False),    # cut p13 -> p14
    ('thud',   40.30,  0.40, 0.055, False),    # "отложено" - a calm heavy beat
    ('whoosh', 41.02,  0.48, 0.045, False),    # cut p14 -> p15
    ('whoosh', 44.42,  0.45, 0.045, False),    # cut p15 -> p16
    ('ding',   45.30,  1.15, 0.055, False),    # "выиграл время"
    ('whoosh', 45.77,  0.45, 0.045, False),    # cut p16 -> p17
    ('paper',  46.55,  0.50, 0.060, False),    # Washington shows the list
    ('paper',  47.72,  0.50, 0.070, False),    # the "robber" takes it
    ('step',   49.95,  0.60, 0.045, False),    # and walks off
    ('whoosh', 50.42,  0.48, 0.050, False),    # cut p17 -> p18
    ('step',   51.00,  0.70, 0.040, False),    # spy strolling free
    ('whoosh', 52.72,  0.45, 0.045, False),    # cut p18 -> p19
    ('paper',  53.78,  0.50, 0.070, False),    # the lie delivered to the enemy
    ('whoosh', 54.52,  0.45, 0.045, False),    # cut p19 -> p20
    ('whoosh', 57.92,  0.45, 0.045, False),    # cut p20 -> p21
    ('paper',  58.85,  0.55, 0.080, False),    # the fake lists laid down on the table
    ('thud',   58.92,  0.35, 0.055, False),
    ('wind',   60.80,  1.75, 0.032, True),     # the river at the end
]


def run(cmd):
    return subprocess.check_output(cmd, stderr=subprocess.STDOUT, text=True)


def measure(path):
    out = run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    tail = out.split('Summary:')[-1]
    i = re.search(r'I:\s*(-?[0-9.]+) LUFS', tail)
    tp = re.search(r'Peak:\s*(-?[0-9.]+) dBFS', tail)
    return (float(i.group(1)) if i else -16.0, float(tp.group(1)) if tp else -1.0)


def main():
    inputs = ['-i', VOICE]
    parts = [f'[0:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{DUR},asetpts=PTS-STARTPTS[v]']
    labels = ['[v]']
    for i, (name, start, dur, gain, loop) in enumerate(EVENTS, 1):
        p = os.path.join(HERE, 'sfx', name + '.wav')
        if not os.path.exists(p):
            raise SystemExit(f'missing sfx {p}; run make_sfx.py first')
        if loop:
            inputs += ['-stream_loop', '-1', '-i', p]
        else:
            inputs += ['-i', p]
        if loop:
            fi, fo = min(0.35, dur * 0.2), min(0.45, dur * 0.22)
            parts.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,'
                         f'atrim=0:{dur},asetpts=PTS-STARTPTS,'
                         f'afade=t=in:st=0:d={fi:.3f},afade=t=out:st={dur - fo:.3f}:d={fo:.3f},'
                         f'volume={gain}[s{i}]')
        else:
            fo = max(0.06, min(0.8, dur * 0.22))
            parts.append(f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo,'
                         f'atrim=0:{dur},asetpts=PTS-STARTPTS,'
                         f'afade=t=in:st=0:d={min(0.04, dur * 0.2):.3f},'
                         f'afade=t=out:st={max(0.01, dur - fo):.3f}:d={fo:.3f},'
                         f'volume={gain}[s{i}]')
        delay = max(0, int(round(start * 1000)))
        parts.append(f'[s{i}]adelay={delay}|{delay}[d{i}]')
        labels.append(f'[d{i}]')
    parts.append(''.join(labels) + f'amix=inputs={len(labels)}:duration=longest:'
                                   'dropout_transition=0:normalize=0,'
                                   f'atrim=0:{DUR},alimiter=limit=0.89:level=false[raw]')
    raw = os.path.join(HERE, 'mix_raw.wav')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', *inputs,
                    '-filter_complex', ';'.join(parts), '-map', '[raw]',
                    '-c:a', 'pcm_s16le', raw], check=True)
    measured, peak = measure(raw)
    gain_db = -13.2 - measured
    final = os.path.join(HERE, 'mix.m4a')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', raw,
                    '-af', f'volume={gain_db:.2f}dB,alimiter=limit=0.88:level=false',
                    '-t', str(DUR), '-c:a', 'aac', '-b:a', '192k', final], check=True)
    mi, mp = measure(final)
    print(f'raw I={measured:.2f} LUFS peak={peak:.2f} dBFS; gain={gain_db:+.2f} dB')
    print(f'final I={mi:.2f} LUFS peak={mp:.2f} dBFS; events={len(EVENTS)}; {final}')


if __name__ == '__main__':
    main()
