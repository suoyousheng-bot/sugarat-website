"""Run with ThinkReady's root as argument to export two rows of 48 firmware frames."""
from pathlib import Path
import subprocess
import sys
import tempfile
from PIL import Image

root = Path(sys.argv[1]).resolve()
source = root / 'firmware-plays/stage1/saycraft-pocketjs'
with tempfile.TemporaryDirectory() as folder:
    exe = folder + '/render'
    subprocess.run(['cc', '-I', source, '-I', source.parent / 'saycraft-agent/main/orb',
                    '-x', 'c', '-', '-o', exe], check=True, text=True, input=r"""
#include <stdio.h>
#include "pixel_orb.c"
int main(void) {
    for (int paired=0; paired<2; ++paired)
        for (int tick=10; tick<58; ++tick) {
            uint8_t pixels[SIDE][SIDE]={0};
            character(pixels, paired ? ORB_SPEAK : ORB_LISTEN, false, tick, 4, true);
            for (int y=28; y<90; ++y)
                for (int x=24; x<101; ++x) {
                    unsigned i=pixels[y][x], color=palette[i];
                    putchar(color>>16); putchar(color>>8); putchar(color); putchar(i ? 255 : 0);
                }
        }
}
""")
    raw = subprocess.check_output([exe])
    sheet = Image.new('RGBA', (77*48, 124))
    size = 77*62*4
    for i in range(96):
        frame = Image.frombytes('RGBA', (77, 62), raw[i*size:(i+1)*size])
        sheet.paste(frame, (i%48*77, i//48*62))
    sheet.save('public/assets/saycraft/companion.png', optimize=True)
