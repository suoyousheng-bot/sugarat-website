"""Export the SayCraft PocketJS dock glyphs as a web font (fonttools[woff])."""
from pathlib import Path
import re
import string
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

source = Path(sys.argv[1]) / 'firmware-plays/stage1/saycraft-pocketjs/dock_type.h'
header = source.read_text()


def masks(name):
    table = header.split(name + '[]')[1].split('};')[0]
    return [list(map(int, row.split(','))) for row in re.findall(r'\{([0-9,]+)\}', table)]


columns = dict(zip(string.ascii_letters, masks('dock_lower') + masks('dock_letters')))
# The firmware stores digits by row, with the left pixel in bit 4.
for char, rows in zip(string.digits + '-:', masks('rows')):
    columns[char] = [sum(((value >> (4 - x)) & 1) << y for y, value in enumerate(rows))
                     for x in range(5)]
columns.update({' ': [0, 0], '+': [8, 8, 62, 8, 8], '＋': [8, 8, 62, 8, 8], '…': [64, 0, 64, 0, 64]})
mapping = {ord(c): 'uni%04X' % ord(c) for c in columns}
glyphs = {}
metrics = {}
for char, mask in [('', [])] + list(columns.items()):
    pen = TTGlyphPen(None)
    for x, column in enumerate(mask):
        for y in range(8):
            if column & (1 << y):
                left, bottom = x * 100, 600 - y * 100
                pen.moveTo((left, bottom))
                pen.lineTo((left, bottom + 100))
                pen.lineTo((left + 100, bottom + 100))
                pen.lineTo((left + 100, bottom))
                pen.closePath()
    name = mapping[ord(char)] if char else '.notdef'
    glyphs[name] = pen.glyph()
    metrics[name] = ((len(mask) + 1) * 100, 0)

font = FontBuilder(1000, isTTF=True)
font.setupGlyphOrder(list(glyphs))
font.setupCharacterMap(mapping)
font.setupGlyf(glyphs)
font.setupHorizontalMetrics(metrics)
font.setupHorizontalHeader(ascent=800, descent=-200)
font.setupNameTable(dict(familyName='SayCraft Pixel', styleName='Regular', psName='SayCraftPixel',
                         fullName='SayCraft Pixel', licenseDescription='Apache-2.0, SayCraft PocketJS dock_type.h'))
font.setupOS2(sTypoAscender=800, sTypoDescender=-200, usWinAscent=800, usWinDescent=200)
font.setupPost()
font.font.flavor = 'woff2'
font.save('public/assets/saycraft/dock.woff2')
