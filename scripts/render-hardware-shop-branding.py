"""Generate precisely positioned vector branding used by the web model."""
import math
from pathlib import Path
import subprocess
import sys
import xml.etree.ElementTree as ET
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen

root, work = map(Path, sys.argv[1:3])
font = TTFont(root / 'public/assets/fonts/nunito.ttf')
if 'fvar' in font:
    font = instantiateVariableFont(font, {'wght': 400}, inplace=True)
glyphs = font.getGlyphSet()
cmap = font.getBestCmap()
em = font['head'].unitsPerEm
size = 3072
width = size * .51
height = width * 305 / 506
logo = ET.parse(root / 'public/assets/hardware/sugarat-stacked.svg').getroot()
logo_content = ''.join(ET.tostring(el, encoding='unicode') for el in logo if el.tag.rsplit('}', 1)[-1] in ('g', 'path'))
parts = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">', f'<g transform="translate({(size-width)/2} {size*.34}) scale({width/506})">{logo_content}</g>']
text = 'Design, Craft, Code · SugarAt.ai'
font_size = 85
radius = size * .428
widths = [font['hmtx'][cmap[ord(letter)]][0] / em * font_size for letter in text]
cursor = -sum(widths) / 2
baseline = (font['hhea'].ascent + font['hhea'].descent) / em * font_size / 2
for letter, advance in zip(text, widths):
    angle = (cursor + advance/2) / radius
    x = size/2 + math.sin(angle) * radius
    y = size/2 + math.cos(angle) * radius
    pen = SVGPathPen(glyphs)
    glyphs[cmap[ord(letter)]].draw(pen)
    parts.append(f'<path fill="#18202a" transform="translate({x} {y}) rotate({-math.degrees(angle)}) translate({-advance/2} {baseline}) scale({font_size/em} {-font_size/em})" d="{pen.getCommands()}"/>')
    cursor += advance
parts.append('</svg>')
svg = work / 'branding.svg'
svg.write_text('\n'.join(parts))
subprocess.run(['inkscape', str(svg), '--export-type=png', f'--export-filename={work / "branding.png"}', '--export-width=3072', '--export-height=3072'], check=True, stdout=subprocess.DEVNULL)

# Preserve ink colour in transparent texels for clean, unfringed UV filtering.
from PIL import Image
image = Image.open(work / 'branding.png').convert('RGBA')
alpha = image.getchannel('A')
ink = Image.new('RGBA', image.size, (24, 32, 42, 0))
ink.putalpha(alpha)
ink.save(work / 'branding.png')
