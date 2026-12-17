"""Subset a locally licensed font for an explicit corpus. Requires fonttools."""
from fontTools import subset
from fontTools.ttLib import TTFont
import argparse
from pathlib import Path
from io import BytesIO

p = argparse.ArgumentParser()
p.add_argument('font',type=Path)
p.add_argument('corpus',type=Path)
p.add_argument('output',type=Path)
args = p.parse_args()
if args.font.suffix.lower()!=args.output.suffix.lower():
    p.error('Preserve the original font extension')
font = TTFont(args.font)
rights = getattr(font.get('OS/2'), 'fsType', 0)
if rights & 0x302:
    p.error('Font flags restrict embedding or subsetting')
text = ''.join(c for c in args.corpus.read_text(encoding='utf8') if c.isprintable())
if not text or set(map(ord,text))-font.getBestCmap().keys():
    p.error('Empty corpus or unsupported glyphs')
options = subset.Options()
options.layout_features = ['*']
options.name_IDs = ['*']
sub = subset.Subsetter(options)
sub.populate(text=text)
sub.subset(font)
buf = BytesIO()
font.save(buf)
buf.seek(0)
if set(map(ord,text))-TTFont(buf).getBestCmap().keys():
    p.error('Glyph loss')
with args.output.open('xb') as f:
    f.write(buf.getvalue())
print(args.font.stat().st_size, args.output.stat().st_size)
