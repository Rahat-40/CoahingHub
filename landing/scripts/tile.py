# QA helper: lay a tall full-page screenshot out as side-by-side columns so it can be viewed at once.
import sys
from PIL import Image
src, out, ch = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1800
im = Image.open(src); w, h = im.size
cols = [im.crop((0, y, w, min(y + ch, h))) for y in range(0, h, ch)]
W = Image.new('RGB', (w * len(cols), ch), 'white')
for i, c in enumerate(cols): W.paste(c, (i * w, 0))
s = min(1, 2000 / W.size[0]); W = W.resize((int(W.size[0] * s), int(ch * s)))
W.save(out)
