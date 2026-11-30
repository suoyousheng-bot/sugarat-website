(() => {
  'use strict';

  const button = document.getElementById('corsage-save-preview');
  if (!button) return;

  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  status.style.cssText = 'display:block;font:inherit;font-size:.85rem;line-height:1.4;';
  button.after(status);
  let saving = false;

  function sync() {
    button.hidden = !window.getCorsagePreview?.();
    status.textContent = '';
  }

  async function loadImage(url) {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  }

  async function save(preview) {
    const [photo, wordmark] = await Promise.all([loadImage(preview.image), loadImage('/assets/sugarat-wordmark.svg')]);
    const width = 1080;
    const photoHeight = Math.round(width * photo.naturalHeight / photo.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = photoHeight + 205;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error();
    ctx.drawImage(photo, 0, 0, width, photoHeight);
    if (preview.diameter) window.drawCorsageScreen(ctx, preview, width, photoHeight);

    ctx.fillStyle = '#f6f4ee';
    ctx.fillRect(0, photoHeight, width, 205);
    ctx.fillStyle = '#211d21';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = '500 42px "Instrument Sans", Arial, sans-serif';
    ctx.fillText(preview.title, 46, photoHeight + 65, width - 270);
    ctx.font = '27px "Instrument Sans", Arial, sans-serif';
    if (preview.name) ctx.fillText('Screen name · ' + preview.name, 47, photoHeight + 117, width - 100);
    ctx.fillText(preview.caption, 47, photoHeight + (preview.name ? 162 : 115), width - 100);
    ctx.drawImage(wordmark, width - 198, photoHeight + 35, 150, 39);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error();
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = 'Sugar-At-Digital-Corsage-' + preview.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 60000);
  }

  button.addEventListener('click', async () => {
    const preview = window.getCorsagePreview?.();
    if (!preview || saving) return;
    saving = true;
    button.disabled = true;
    try {
      await save(preview);
      status.textContent = 'Your image is ready to save.';
    } catch {
      status.textContent = 'The image could not be saved. Please try again.';
    } finally {
      saving = false;
      button.disabled = false;
    }
  });
  document.addEventListener('corsage-preview-change', sync);
  sync();
})();
