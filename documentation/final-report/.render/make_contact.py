from PIL import Image, ImageDraw
from pathlib import Path
base = Path(r'D:\PlaceIntel\documentation\final-report\.render')
d = base / 'revised-pages'
fs = sorted(d.glob('page-*.png'))
print('pages', len(fs))
for k in range(0, len(fs), 6):
    thumbs = []
    for f in fs[k:k+6]:
        im = Image.open(f).convert('RGB')
        im.thumbnail((360, 510))
        canvas = Image.new('RGB', (380, 540), 'white')
        canvas.paste(im, ((380-im.width)//2, 25))
        ImageDraw.Draw(canvas).text((8, 4), f.stem, fill='black')
        thumbs.append(canvas)
    sheet = Image.new('RGB', (1140, 1080), (220,220,220))
    for i, im in enumerate(thumbs): sheet.paste(im, ((i%3)*380, (i//3)*540))
    sheet.save(base / f'revised-contact-{k//6+1:02}.png')
