"""Pack 500 FFmpeg-interpolated PNG frames into ten canvas-ready WebP atlases.

Generate input with ffmpeg using the supplied 26.52-fps 222-frame WebP sequence,
scale=720:405,minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,
and -frames:v 500. Pass the resulting PNG directory as the first argument.
"""
from pathlib import Path
import sys
from PIL import Image

source = Path(sys.argv[1])
destination = Path(__file__).resolve().parents[1] / 'dist/assets/scarf500'
destination.mkdir(parents=True, exist_ok=True)
for sheet in range(10):
    canvas = Image.new('RGB', (3600, 4050))
    for cell in range(50):
        with Image.open(source / f'{sheet * 50 + cell:03}.png') as frame:
            canvas.paste(frame.convert('RGB'), ((cell % 5) * 720, (cell // 5) * 405))
    canvas.save(destination / f'sheet-{sheet}.webp', 'WEBP', quality=82, method=4)
