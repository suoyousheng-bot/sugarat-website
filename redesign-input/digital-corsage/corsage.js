(() => {
  'use strict';
  const form = document.getElementById('corsage-form');
  const node = id => document.getElementById(id);
  const controls = form.elements;
  const palettes = {
    cocoa: { title: 'Cocoa Ribbon', fabric: 'Cocoa, blush and ivory lace', x: .73374, y: .47648, diameter: .14329, screenHeight: .14837, alt: 'Cocoa checks, blush satin and ivory lace with long ribbon tails in diagonal sunlight' },
    ice: { title: 'Ice Ribbon', fabric: 'Aqua, pale pink and polka dots', x: .27687, y: .43485, diameter: .15717, screenHeight: .14658, alt: 'Aqua polka-dot ribbon and silver stars trailing across a sunlit floor' },
    blush: { title: 'Blush Ribbon', fabric: 'Blush, silver and pale blue', x: .59520, y: .26076, diameter: .12003, screenHeight: .12252, alt: 'A blush and pale-blue rosette with long silver and polka-dot tails in a narrow patch of sunlight' }
  };
  const offers = window.SugarOffer;
  const collection = [
    ...(window.BINEU_PRODUCTS || []).filter(p => p.category === 'Corsages' && offers?.has(p.id)),
    ...(window.SugarCorsageOriginals || [])
  ];
  const isArchiveStudy = piece => Boolean(piece?.archiveOriginal || (piece && offers.holdNote(piece.id)));
  const money = value => '$' + value;
  const catalogPrice = id => offers.price(id, offers.ACCESSORY);
  for (const piece of collection) {
    const price = isArchiveStudy(piece) ? 'Studio quote' : money(catalogPrice(piece.id));
    controls.style.add(new Option(piece.name + ' · ' + price, piece.id));
  }
  let lastSku = '';
  let requestedFinish;
  let currentPreview = null;
  let pending = false;
  let lastBody = '';
  let requestId = '';
  let receivedBody = '';
  let requestMessage = '';
  const photoField = node('cs-file');
  const photoPreview = node('cs-file-preview');
  let referencePhoto = '';
  let photoBusy = false;
  let photoRevision = 0;

  function requestPayload() {
    const payload = { topic: 'quote', name: '', email: controls.email.value.trim(), message: requestMessage };
    if (controls.edition.value === 'bespoke') {
      payload.corsageEdition = 'bespoke';
      const referenceUrl = controls.reference.value.trim();
      if (referenceUrl) payload.referenceUrl = referenceUrl;
      if (referencePhoto) payload.referencePhoto = referencePhoto;
    }
    return payload;
  }

  function showPhotoStatus(message) {
    photoPreview.hidden = !referencePhoto;
    if (referencePhoto) photoPreview.src = referencePhoto;
    else photoPreview.removeAttribute('src');
    node('cs-file-action').textContent = referencePhoto ? 'Replace photo' : 'Choose a photo';
    node('cs-file-remove').hidden = !referencePhoto && !photoBusy && !photoField.validationMessage;
    node('cs-file-status').textContent = message;
    update();
  }

  class PhotoInputError extends Error {}

  // A fresh canvas creates a small studio copy without the source filename or camera metadata.
  async function prepareReferencePhoto(file) {
    const revision = ++photoRevision;
    photoField.setCustomValidity('');
    photoBusy = true;
    showPhotoStatus('Preparing your photo…');
    let objectUrl;
    try {
      const supported = ['image/jpeg', 'image/png', 'image/webp'];
      if (!(supported.includes(file.type) || (!file.type && /\.(jpe?g|png|webp)$/i.test(file.name)))) {
        throw new PhotoInputError('Choose a JPG, PNG or WebP image.');
      }
      if (file.size > 12_000_000) throw new PhotoInputError('Choose an image smaller than 12 MB.');
      objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
      if (revision !== photoRevision) return;
      const largestSide = Math.max(image.naturalWidth, image.naturalHeight);
      if (!largestSide || image.naturalWidth * image.naturalHeight > 52_000_000) {
        throw new PhotoInputError('Try a smaller image or a screenshot of your reference.');
      }
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      let edge = Math.min(1024, largestSide);
      const maxDataLength = 'data:image/webp;base64,'.length + 4 * Math.floor(460 * 1024 / 3);
      let encoded;
      do {
        canvas.width = Math.max(1, Math.round(image.naturalWidth * edge / largestSide));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * edge / largestSide));
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        encoded = canvas.toDataURL('image/webp', .82);
        if (!encoded.startsWith('data:image/webp;base64,')) throw new PhotoInputError('This browser cannot prepare the photo. Try a reference link instead.');
        edge = Math.floor(edge * .72);
      } while (encoded.length > maxDataLength && edge > 0);
      if (encoded.length > maxDataLength) throw new PhotoInputError('Try a smaller image or a screenshot of your reference.');
      referencePhoto = encoded;
      photoBusy = false;
      showPhotoStatus('Photo ready to send with your design.');
    } catch (error) {
      if (revision !== photoRevision) return;
      const reason = error instanceof PhotoInputError
        ? error.message : 'This image could not be opened. Try a JPG, PNG or WebP.';
      photoBusy = false;
      if (!referencePhoto) photoField.setCustomValidity('Replace or remove this photo before sending.');
      showPhotoStatus(reason + (referencePhoto ? ' Your previous photo is still selected.' : ' You can also remove it and send just the brief.'));
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    }
  }
  photoField.addEventListener('change', () => {
    const file = photoField.files?.[0];
    if (!file) return;
    photoField.value = '';
    void prepareReferencePhoto(file);
  });
  node('cs-file-remove').addEventListener('click', () => {
    photoRevision++;
    photoBusy = false;
    referencePhoto = '';
    photoField.value = '';
    photoField.setCustomValidity('');
    showPhotoStatus('Photo removed.');
    photoField.focus();
  });

  window.getCorsagePreview = () => currentPreview ? { ...currentPreview } : null;

  // Keep the on-photo proof and its exported card registered to the same opening.
  window.drawCorsageScreen = (ctx, preview, width, height) => {
    const w = width * preview.diameter;
    const h = height * preview.screenHeight;
    ctx.save();
    ctx.translate(width * preview.x, height * preview.y);
    ctx.save();
    if (preview.frontFold) {
      // The blush sample has a ribbon folded over the lower-left screen edge.
      const edge = [[0,0],[1,0],[1,1],[.35,1],[.25,.88],[.24,.74],[.21,.64],[.14,.55],[.08,.49],[0,.47]];
      ctx.beginPath();
      edge.forEach(([x, y], i) => {
        const px = (x - .5) * w;
        const py = (y - .5) * h;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.clip();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#37363a';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, w * .483, h * .483, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#212124';
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#f6eae1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = preview.name || '✧';
    const family = preview.name ? '"Instrument Sans", Arial, sans-serif' : 'Georgia, serif';
    let size = h * (preview.name ? .34 : .64);
    ctx.font = '500 ' + size + 'px ' + family;
    const maxWidth = w * .76;
    const measured = ctx.measureText(label).width;
    if (measured > maxWidth) {
      size *= maxWidth / measured;
      ctx.font = '500 ' + size + 'px ' + family;
    }
    ctx.fillText(label, 0, 0, maxWidth);
    ctx.restore();
  };
  let lastPaint = '';
  const sizeButton = node('cs-proof-size');
  sizeButton.hidden = false;
  sizeButton.addEventListener('click', () => {
    const expanded = sizeButton.getAttribute('aria-expanded') !== 'true';
    sizeButton.setAttribute('aria-expanded', String(expanded));
    sizeButton.textContent = expanded ? 'Reduce preview' : 'Enlarge preview';
    node('cs-proof').scrollIntoView({ block: 'nearest', behavior: 'instant' });
  });

  function update() {
    const custom = controls.edition.value === 'bespoke';
    const piece = !custom && collection.find(p => p.id === controls.style.value);
    const study = isArchiveStudy(piece);
    const palette = palettes[controls.palette.value];
    const name = controls.screenName.value.trim();
    const product = node('cs-product');
    const img = node('cs-product-image');
    const face = node('cs-face');
    const email = controls.email.value.trim();
    const destination = controls.destination.value.trim();
    const hardware = controls.hardware.value;
    const data = ['Digital Corsage order request', 'Order type: ' + (custom ? 'Bespoke commission' : study ? 'Archive design request' : 'Studio style')];
    node('cs-proof-quote').hidden = Boolean(piece);
    node('cs-proof-inscription').hidden = Boolean(piece) || !name;
    node('cs-inscription-name').textContent = name;
    node('cs-catalog').hidden = custom;
    controls.style.disabled = custom;
    node('cs-catalog-variant').hidden = !piece;
    controls.finish.disabled = !piece;
    node('cs-palettes').hidden = Boolean(piece);
    node('cs-color-label').textContent = custom ? 'Starting palette' : 'Ribbon colorway';
    node('cs-design-brief').hidden = !custom;
    controls.brief.disabled = controls.reference.disabled = photoField.disabled = !custom;
    controls.brief.required = custom;
    if (!custom) controls.brief.setCustomValidity('');
    if (piece && lastSku !== piece.id) {
      const finishes = piece.archiveOriginal ? piece.variants.map(v => v.name) : offers.variants(piece.id);
      controls.finish.replaceChildren(...finishes.map(finish => new Option(finish, finish)));
      if (finishes.includes(requestedFinish)) controls.finish.value = requestedFinish;
      requestedFinish = null;
      lastSku = piece.id;
    }
    if (piece) {
      const finish = controls.finish.value;
      const variant = piece.variants?.find(v => v.name === finish);
      const src = '/' + (variant?.image || piece.image).replace(/^\//, '');
      const rate = study ? null : catalogPrice(piece.id);
      if (img.getAttribute('src') !== src) img.src = src;
      img.alt = piece.name + ' in ' + finish + ', studio collection product view';
      node('cs-palette-name').textContent = piece.name + ' · ' + finish;
      node('cs-image-note').textContent = piece.archiveOriginal ? 'Archive design · studio quote' : study ? 'Styling study · studio quote' : money(rate) + ' USD · accessory only';
      node('cs-shop-style').href = piece.archiveOriginal ? '#archive' : '/#/product/' + encodeURIComponent(piece.id) + '?' + new URLSearchParams({ finish });
      node('cs-shop-style').textContent = piece.archiveOriginal ? 'Browse the archive' : 'View this style in the shop';
      currentPreview = { image: src, name, title: piece.name + ' · ' + finish, caption: node('cs-image-note').textContent };
      data.push('Style: ' + piece.name + ' [' + piece.id + ']', 'Colorway: ' + finish, study ? 'Price: studio quote requested' : 'Listed accessory price: USD ' + rate);
    } else {
      const src = '/corsage-media/photo-' + controls.palette.value + '.webp';
      if (img.getAttribute('src') !== src) img.src = src;
      img.alt = palette.alt + (name ? '. Screen preview reads ' + name : '');
      node('cs-palette-name').textContent = palette.title;
      node('cs-image-note').textContent = custom ? 'Starting palette · simulated screen' : 'Studio photo · simulated screen';
      const proof = { image: src, x: palette.x, y: palette.y, diameter: palette.diameter,
        screenHeight: palette.screenHeight, frontFold: controls.palette.value === 'blush', name, title: palette.title };
      const paintKey = JSON.stringify([controls.palette.value, name]);
      if (lastPaint !== paintKey) {
        const ctx = face.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, face.width, face.height);
          window.drawCorsageScreen(ctx, proof, face.width, face.height);
        }
        lastPaint = paintKey;
      }
      currentPreview = { ...proof, caption: node('cs-image-note').textContent };
      data.push((custom ? 'Starting color palette: ' : 'Studio ribbon style: ') + palette.title + ' (' + palette.fabric + ')');
    }
    product.classList.toggle('cs-catalog-view', Boolean(piece));
    face.hidden = Boolean(piece);
    const sampleScreen = node('cs-catalog-face');
    sampleScreen.hidden = !piece || !name;
    if (!sampleScreen.hidden) {
      const dial = sampleScreen.querySelector('.cs-mini-screen');
      dial.textContent = name;
      dial.style.fontSize = Math.min(16, 83 / Math.max(4, Array.from(name).length)) + 'px';
    }
    if (custom) {
      data.push('Design brief: ' + controls.brief.value.trim());
      const reference = controls.reference.value.trim();
      if (reference) data.push('Reference link: ' + reference);
    }
    data.push(name ? 'Name on the Button screen (included): ' + name : 'Screen name: none requested',
      'Hardware requested: ' + hardware, 'Ship to: ' + (destination || 'To confirm'));
    requestMessage = data.join('\n');
    node('cs-email-photo-note').hidden = !custom || !referencePhoto;
    node('cs-email').href = 'mailto:hello@sugarat.ai?subject=' + encodeURIComponent('Digital Corsage order request') + '&body=' + encodeURIComponent(requestMessage + (email ? '\nReply email: ' + email : ''));
    node('cs-edition-description').textContent = study
      ? 'We’ll check materials and availability for this design, then email you a quote with shipping.'
      : piece ? 'We’ll confirm availability and send a total with shipping' + (hardware === 'Corsage and Button' ? ' and the Button' : '') + '. Our studio ships your piece directly to you.'
      : custom ? 'A short description is enough to start. We’ll confirm the design, materials and shipping by email before sewing your piece.'
      : 'Our studio will email a quote for this ribbon design, including shipping to your destination.';
    const same = receivedBody === JSON.stringify(requestPayload());
    node('cs-submit').disabled = pending || same || (custom && photoBusy);
    if (!pending) {
      node('cs-submit').textContent = same ? 'Request received' : study || custom || !piece ? 'Request a quote' : 'Request this style';
      node('cs-status').textContent = same ? 'Request received.' + (custom && referencePhoto ? ' Your reference photo was included.' : '') + ' We’ll reply to ' + email + ' with your design details and total.' : '';
    }
    document.dispatchEvent(new Event('corsage-preview-change'));
  }
  function readDesign(url) {
    const params = url.searchParams;
    const piece = collection.find(item => item.id === params.get('style'));
    controls.edition.value = params.get('edition') === 'bespoke' ? 'bespoke' : 'studio';
    controls.style.value = piece?.id || 'ribbon-studies';
    controls.palette.value = Object.hasOwn(palettes, params.get('palette')) ? params.get('palette') : 'cocoa';
    requestedFinish = params.get('finish') || params.get('variant');
    lastSku = '';
    update();
  }

  // The address identifies the design. Personal details stay in the form.
  function rememberDesign() {
    const url = new URL(location.href);
    for (const key of ['edition', 'style', 'finish', 'variant', 'palette']) url.searchParams.delete(key);
    if (controls.edition.value === 'bespoke') url.searchParams.set('edition', 'bespoke');
    else if (controls.style.value !== 'ribbon-studies') {
      url.searchParams.set('style', controls.style.value);
      url.searchParams.set('finish', controls.finish.value);
    }
    if (!url.searchParams.has('style') && controls.palette.value !== 'cocoa') url.searchParams.set('palette', controls.palette.value);
    history.replaceState(null, '', url);
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-cs-pick],a[data-cs-bespoke]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const url = new URL(link.href);
    if (url.href !== location.href) history.pushState(null, '', url);
    readDesign(url);
    node('cs-studio-title').focus({ preventScroll: true });
    node('customize').scrollIntoView({ block: 'start' });
  });
  window.addEventListener('popstate', () => readDesign(new URL(location.href)));
  form.addEventListener('input', update);
  form.addEventListener('change', event => {
    update();
    if (['edition', 'style', 'finish', 'palette'].includes(event.target.name)) rememberDesign();
  });
  form.addEventListener('invalid', event => {
    const details = event.target.closest('details');
    if (details) details.open = true;
  }, true);
  const nextKey = () => globalThis.crypto?.randomUUID?.() || (Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || (photoBusy && controls.edition.value === 'bespoke')) return;
    controls.destination.setCustomValidity(controls.destination.value.trim() ? '' : 'Enter a country or region.');
    controls.brief.setCustomValidity(controls.brief.required && !controls.brief.value.trim() ? 'Describe the piece you want us to make.' : '');
    if (!form.reportValidity()) return;
    update();
    const payload = requestPayload();
    const body = JSON.stringify(payload);
    if (receivedBody === body) return;
    if (body !== lastBody) { requestId = nextKey(); lastBody = body; }
    pending = true;
    const button = node('cs-submit');
    const status = node('cs-status');
    button.textContent = 'Sending…';
    button.disabled = true;
    status.textContent = '';
    form.setAttribute('aria-busy', 'true');
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), payload.referencePhoto ? 40000 : 16000);
    let failureNote = 'We couldn’t confirm delivery. Your design is still here. Try again or email the studio with your details.';
    try {
      const response = await fetch('/api/intake/contact', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, submissionId: requestId }), signal: abort.signal
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.received !== true) {
        if (response.status === 409) requestId = nextKey();
        if (response.status === 429) failureNote = 'Please wait before sending again, or email the studio with your design.';
        if (response.status === 503) failureNote = 'Online requests are temporarily unavailable. Choose “Email the studio” to send these same design details.';
        const code = result?.error?.code;
        if (code === 'invalid_reference' || code === 'reference_too_large' || (response.status === 413 && payload.referencePhoto)) {
          failureNote = 'The studio could not accept this photo. Replace it with a smaller image or remove it and try again.';
          photoField.focus();
        }
        if (code === 'reference_unavailable') failureNote = 'The photo could not be saved. Try again, or attach it yourself when emailing the studio.';
        if (code === 'invalid_reference_url') {
          failureNote = 'Check your reference link and send the request again.';
          controls.reference.closest('details').open = true;
          controls.reference.focus();
        }
        if (code === 'invalid_email') {
          failureNote = 'Check your reply email and send your request again.';
          controls.email.focus();
        }
        throw new Error('unconfirmed');
      }
      receivedBody = body;
      button.textContent = 'Request received';
      status.textContent = 'Sugar At received your request.' + (payload.referencePhoto ? ' Your reference photo was included.' : '') + ' We’ll reply to ' + payload.email + ' with the details before you pay.';
    } catch {
      status.textContent = failureNote;
      button.textContent = 'Retry request';
    } finally {
      pending = false;
      clearTimeout(timer);
      form.removeAttribute('aria-busy');
      const currentBody = JSON.stringify(requestPayload());
      button.disabled = receivedBody === currentBody || (photoBusy && controls.edition.value === 'bespoke');
      if (body !== currentBody) update();
    }
  });
  for (const input of [controls.brief, controls.destination]) {
    input.addEventListener('input', () => input.setCustomValidity(''));
  }
  readDesign(new URL(location.href));
  form.hidden = false;
  node('cs-email-order').hidden = true;
})();
