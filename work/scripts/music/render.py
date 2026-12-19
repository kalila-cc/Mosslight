"""Print all twelve performances, or specific season-period pairs, at 48 kHz."""
import os
os.environ['OPENBLAS_NUM_THREADS'] = '1'

import argparse
import subprocess
from concurrent.futures import ProcessPoolExecutor

import numpy as np

from samples import ROOT, check
from instruments import FF, R, rms
from score import arrange

SEASONS = dict(spring='春', summer='夏', autumn='秋', winter='冬')
PERIODS = dict(day='日', evening='暮', night='夜')
TRACKS = [s+'-'+p for s in SEASONS for p in PERIODS]
AUDIO = ROOT / 'src/audio/music'
PREVIEWS = ROOT / 'artifacts/music/seasons'


def credits(piece):
    fonts = {event[1] for event in piece.events}
    libraries = ['Versilian Studios Chamber Orchestra 2 CE (CC0).']
    if {'box', 'bell'} & fonts:
        libraries.append('Versilian Community Sample Library (CC0).')
    if {'guitar', 'gtr'} & fonts:
        libraries.append('Meta Open Sound Nylon Guitar (CC0).')
    if 'p' in fonts:
        libraries.append('Salamander Grand Piano v3 by Alexander Holm, '
                         'https://github.com/sfzinstruments/SalamanderGrandPiano '
                         '(CC BY 3.0 https://creativecommons.org/licenses/by/3.0/).')
    return ' '.join(['Original composition. Single notes trimmed, retuned, transposed, shaped and mixed.'] + libraries)


def perform(piece, period):
    y = piece.perform()
    assert np.isfinite(y).all()
    hit = np.flatnonzero(np.max(abs(y), axis=1) > .00035)
    first = max(0, hit[0] - round(.37 * R))
    last = min(len(y), hit[-1] + round(1.35 * R))
    y = y[first:last]
    y[-round(1.6*R):] *= np.linspace(1, 0, round(1.6*R))[:, None]
    y *= min(.072 / rms(y), .83 / np.max(abs(y)))

    # The last bar releases into the pickup. Fold only the returning resonance
    # into the beginning, keeping the solo attack intact on every lap.
    length = round((piece.marks[-1] + {'day':.31, 'evening':.13, 'night':-.33}[period])*R) - first
    assert 0 < length < len(y) < 2*length
    loop = y[:length].copy()
    loop[:len(y)-length] += y[length:]
    loop *= {'day':.93, 'evening':.845, 'night':.73}[period]
    assert np.max(abs(loop)) < .91 and np.max(abs(loop[0]-loop[-1])) < .004
    return y, loop


def encode(path, y, options, tags):
    path.parent.mkdir(exist_ok=True, parents=True)
    pending = path.with_suffix('.part'+path.suffix)
    metadata = [t for k, v in tags.items() for t in ('-metadata', k+'='+str(v))]
    subprocess.run([FF, '-loglevel', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(R),
                    '-i', 'pipe:0', *options, *metadata, str(pending)],
                   input=y.astype('<f4', copy=False).tobytes(), check=True)
    pending.replace(path)


def render(key):
    season, period = key.split('-')
    piece = arrange(season, period)
    preview, loop = perform(piece, period)
    tags = dict(title=piece.title+' · '+SEASONS[season]+PERIODS[period], artist='苔灯日和',
                album='苔灯日和 · 四季', track=TRACKS.index(key)+1, comment=credits(piece))
    encode(PREVIEWS / (key+'.mp3'), preview, ['-c:a','libmp3lame','-b:a','320k','-id3v2_version','3'], tags)
    encode(AUDIO / (key+'.ogg'), loop, ['-c:a','libopus','-b:a','128k','-vbr','on','-application','audio'], tags)
    return (f'{key:<16} {len(piece.events)} notes   {len(preview)/R:6.2f}s   loop {len(loop)/R:6.2f}s   '
            f'seam {np.max(abs(loop[0]-loop[-1])):.6f}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('tracks', nargs='*')
    parser.add_argument('--fetch', action='store_true', help='Fetch and verify missing samples before rendering.')
    parser.add_argument('--jobs', type=int, default=2)
    args = parser.parse_args()
    if any(x not in TRACKS for x in args.tracks):
        parser.error('Choose from ' + ', '.join(TRACKS))
    check(args.fetch)
    with ProcessPoolExecutor(max_workers=args.jobs) as pool:
        for result in pool.map(render, dict.fromkeys(args.tracks or TRACKS)):
            print(result, flush=True)
