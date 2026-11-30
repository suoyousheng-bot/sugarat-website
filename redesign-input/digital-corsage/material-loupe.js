(() => {
  'use strict';

  let closeCurrent = null;
  const limit = (value, min, max) => Math.min(max, Math.max(min, value));
  const glyph = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.8"/><path d="m15 15 5.6 5.6M7.4 10h5.2"/><path class="cs-loupe-plus" d="M10 7.4v5.2"/></svg>';

  for (const frame of document.querySelectorAll('[data-cs-loupe]')) {
    const photo = frame.querySelector('img');
    const glass = document.createElement('span');
    glass.className = 'cs-glass';
    glass.setAttribute('aria-hidden', 'true');

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'cs-loupe-toggle';
    toggle.setAttribute('aria-label', 'Inspect ' + frame.dataset.csLoupe);
    toggle.setAttribute('aria-pressed', 'false');
    toggle.setAttribute('aria-describedby', 'cs-loupe-keys');
    toggle.innerHTML = glyph;
    frame.append(glass, toggle);

    const [startX, startY] = frame.dataset.loupeSpot.split(' ').map(Number);
    let x = startX, y = startY, finger = false, active = false, paintId = 0;
    let fullPhoto, pointer = null;
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedulePaint) : null;

    function bounds() {
      const area = frame.getBoundingClientRect();
      const shape = photo.getBoundingClientRect();
      const source = fullPhoto?.naturalWidth ? fullPhoto : photo;
      if (!area.width || !shape.width || !source.naturalWidth) return;
      const css = getComputedStyle(photo);
      const ratio = css.objectFit === 'cover'
        ? Math.max(shape.width / source.naturalWidth, shape.height / source.naturalHeight)
        : Math.min(shape.width / source.naturalWidth, shape.height / source.naturalHeight);
      const w = source.naturalWidth * ratio, h = source.naturalHeight * ratio;
      const [px, py] = css.objectPosition.split(' ').map(value => parseFloat(value) / 100);
      return {
        area, source, w, h,
        left: shape.left + (shape.width - w) * (Number.isFinite(px) ? px : .5),
        top: shape.top + (shape.height - h) * (Number.isFinite(py) ? py : .5)
      };
    }

    function paint() {
      paintId = 0;
      if (!active) return;
      const view = bounds();
      if (!view) return;
      const {area, source, w, h, left, top} = view;
      if (pointer) {
        x = limit((pointer.x - left) / w, 0, 1);
        y = limit((pointer.y - top) / h, 0, 1);
        pointer = null;
      }
      const d = glass.offsetWidth;
      if (!d) return;
      // Never magnify beyond the original file's native pixels.
      const scale = Math.min(3, source.naturalWidth / w);
      const width = w * scale, height = h * scale;
      const gx = limit(left + x * w - area.left - d / 2, 0, Math.max(0, area.width - d));
      const gy = limit(top + y * h - area.top - d * (finger ? .98 : .5), 0, Math.max(0, area.height - d));
      glass.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
      glass.style.backgroundSize = width + 'px ' + height + 'px';
      glass.style.backgroundPosition = -limit(x * width - d / 2, 0, Math.max(0, width - d)) + 'px ' +
        -limit(y * height - d / 2, 0, Math.max(0, height - d)) + 'px';
      const image = 'url("' + (source.currentSrc || source.src) + '")';
      if (glass.style.backgroundImage !== image) glass.style.backgroundImage = image;
    }

    function schedulePaint() {
      if (active && !paintId) paintId = requestAnimationFrame(paint);
    }
    function close() {
      active = false;
      frame.removeAttribute('data-loupe-on');
      toggle.setAttribute('aria-pressed', 'false');
      closeCurrent = null;
      observer?.disconnect();
      window.removeEventListener('resize', schedulePaint);
      document.removeEventListener('pointerdown', closeOutside, true);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', escape);
      cancelAnimationFrame(paintId);
      paintId = 0;
    }
    function closeOutside(e) {
      if (!frame.contains(e.target)) close();
    }
    function escape(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
    }
    function open() {
      closeCurrent?.();
      active = true;
      closeCurrent = close;
      x = startX; y = startY; finger = false; pointer = null;
      frame.setAttribute('data-loupe-on', '');
      toggle.setAttribute('aria-pressed', 'true');
      if (!fullPhoto && photo.currentSrc !== photo.src) {
        fullPhoto = new Image();
        fullPhoto.onload = schedulePaint;
        fullPhoto.src = photo.src;
      }
      observer?.observe(frame);
      window.addEventListener('resize', schedulePaint);
      document.addEventListener('pointerdown', closeOutside, true);
      document.addEventListener('focusin', closeOutside);
      document.addEventListener('keydown', escape);
      schedulePaint();
    }
    function sample(e) {
      pointer = {x:e.clientX, y:e.clientY};
      finger = e.pointerType === 'touch';
      schedulePaint();
    }

    photo.addEventListener('load', schedulePaint);
    toggle.addEventListener('click', () => active ? close() : open());
    toggle.addEventListener('keydown', e => {
      if (!active) return;
      const delta = e.shiftKey ? .12 : .035;
      switch (e.key) {
        case 'ArrowLeft': x -= delta; break;
        case 'ArrowRight': x += delta; break;
        case 'ArrowUp': y -= delta; break;
        case 'ArrowDown': y += delta; break;
        case 'Home': x = startX; y = startY; break;
        default: return;
      }
      e.preventDefault();
      x = limit(x, 0, 1); y = limit(y, 0, 1); finger = false; pointer = null;
      schedulePaint();
    });
    frame.addEventListener('click', e => {
      if (toggle.contains(e.target)) return;
      if (!active) open();
      sample(e);
    });
    frame.addEventListener('pointerdown', e => {
      if (!active || toggle.contains(e.target) || e.button !== 0) return;
      if (e.pointerType !== 'mouse') frame.setPointerCapture?.(e.pointerId);
      sample(e);
    });
    frame.addEventListener('pointermove', e => {
      if (active && !toggle.contains(e.target)) sample(e);
    });
  }
})();
