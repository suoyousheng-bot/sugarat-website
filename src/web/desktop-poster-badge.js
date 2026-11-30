// The 760px shell and inverse screen projection come from desktop DeviceScene at −35° and 114% zoom.
const size = 760;
const screenRadius = .948;
const [a, d, g, b, e, h, c, f, i] = [
  .353605601506, .023106485089, .044800594407,
  -.008267739154, .287180195520, .003836609843,
  .020251334466, .002737298698, .222729815155,
];

export async function loadDesktopBadge() {
  const image = new Image();
  image.src = '/assets/hardware/desktop-poster-badge.png';
  await image.decode();
  return image;
}

export function drawDesktopBadge(ctx, shell, cover, emptyLabel) {
  const screen = document.createElement('canvas');
  screen.width = screen.height = 512;
  const paint = screen.getContext('2d', { willReadFrequently: true });
  if (!paint) throw new Error('A screen canvas is required');
  paint.fillStyle = '#08090b';
  paint.fillRect(0, 0, 512, 512);
  if (cover) {
    const side = Math.min(cover.naturalWidth, cover.naturalHeight);
    paint.drawImage(cover, (cover.naturalWidth - side) / 2, (cover.naturalHeight - side) / 2, side, side, 0, 0, 512, 512);
  } else {
    paint.fillStyle = '#e6cab0';
    paint.font = '500 30px system-ui, sans-serif';
    paint.textAlign = 'center';
    paint.textBaseline = 'middle';
    paint.fillText(emptyLabel, 256, 256, 420);
  }
  const source = paint.getImageData(0, 0, 512, 512).data;
  const projection = document.createElement('canvas');
  projection.width = projection.height = size;
  const projected = projection.getContext('2d');
  if (!projected) throw new Error('A projection canvas is required');
  const image = projected.createImageData(size, size);
  for (let row = 0; row < size; row++) {
    const y = 1 - (row + .5) * 2 / size;
    for (let column = 0; column < size; column++) {
      const x = (column + .5) * 2 / size - 1;
      const w = (g * x + h * y + i) * screenRadius;
      const u = (a * x + b * y + c) / w;
      const v = (d * x + e * y + f) / w;
      const distance = u * u + v * v;
      if (distance >= 1) continue;
      const sample = 4 * (Math.floor((1 - v) * 256) * 512 + Math.floor((1 + u) * 256));
      const pixel = 4 * (row * size + column);
      image.data[pixel] = source[sample];
      image.data[pixel + 1] = source[sample + 1];
      image.data[pixel + 2] = source[sample + 2];
      image.data[pixel + 3] = Math.min(255, (1 - Math.sqrt(distance)) * 58000);
    }
  }
  projected.putImageData(image, 0, 0);

  ctx.save();
  ctx.translate(540, 1051);
  ctx.scale(1, .19);
  const shadow = ctx.createRadialGradient(0, 0, 10, 0, 0, 292);
  shadow.addColorStop(0, '#080402d9');
  shadow.addColorStop(1, '#08040200');
  ctx.fillStyle = shadow;
  ctx.fillRect(-292, -292, 584, 584);
  ctx.restore();
  ctx.drawImage(shell, 135, 394);
  ctx.drawImage(projection, 135, 394);
}
