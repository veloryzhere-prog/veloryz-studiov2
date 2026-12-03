"""Pack the scarf scroll sequence into WebP sheets.

From the repository root, generate the 1,000 motion-interpolated source PNGs
with FFmpeg. The final pose is padded so interpolation can reach it.

    mkdir -p /tmp/veloryz-scarf-frames
    ffmpeg -framerate 26520/999 -i dist/assets/frame-cut/frames/%03d.webp \
      -vf 'scale=640:360,tpad=stop_mode=clone:stop_duration=0.2,minterpolate=fps=120:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1' \
      -frames:v 1000 -start_number 0 /tmp/veloryz-scarf-frames/%04d.png
    python scripts/generate_scarf_atlases.py /tmp/veloryz-scarf-frames

Packing requires Pillow.
"""
from argparse import ArgumentParser
from pathlib import Path

from PIL import Image

FRAME_COUNT = 1000
FRAME_SIZE = (640, 360)
COLUMNS = 5
CELLS = COLUMNS * COLUMNS


def pack_sheet(frames, size, destination, quality):
    width, height = size
    sheet = Image.new('RGB', (width * COLUMNS, height * COLUMNS))
    for cell, frame in enumerate(frames):
        with Image.open(frame) as source:
            image = source if source.size == size else source.resize(size, Image.Resampling.LANCZOS)
            sheet.paste(image, (cell % COLUMNS * width, cell // COLUMNS * height))
    sheet.save(destination, quality=quality, method=4)


def main():
    parser = ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument('source', type=Path)
    source = parser.parse_args().source
    destination = Path(__file__).resolve().parents[1] / 'dist/assets/scarf1000'
    destination.mkdir(parents=True, exist_ok=True)
    frames = sorted(source.glob('*.png'))
    if [frame.name for frame in frames] != [f'{i:04}.png' for i in range(FRAME_COUNT)]:
        parser.error('expected 1,000 PNG frames named 0000.png through 0999.png')
    for offset in range(0, FRAME_COUNT, CELLS):
        pack_sheet(frames[offset:offset + CELLS], FRAME_SIZE,
                   destination / f'sheet-{offset // CELLS}.webp', 80)
    preview_frames = [frames[round(cell * (FRAME_COUNT - 1) / (CELLS - 1))] for cell in range(CELLS)]
    pack_sheet(preview_frames, (320, 180), destination / 'preview.webp', 76)


if __name__ == '__main__':
    main()
