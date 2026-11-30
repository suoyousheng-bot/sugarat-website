(function () {
  'use strict';
  const topics = { collaboration: 'Collaborations', press: 'Press', support: 'Product support', privacy: 'Privacy request' };
  const kinds = ['Something to wear', 'Something for the screen', 'A little interaction', 'A collaboration', "Something we haven't imagined"];
  const draftKey = 'BINEU_WISH';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const editions = () => window.BINEU_PRODUCTS || [];
  const productFor = query => {
    const params = new URLSearchParams(query || '');
    const id = params.get('product') || params.get('id') || '';
    return editions().find(item => item.id === id);
  };
  const pageInfo = {
    wish: {
      title: 'Make a wish.', lead: 'What would you wear on a screen that fits on your lapel? Tell us what it looks like, or what happens when you press it.',
      image: 'assets/pink-button.webp', alt: 'A glossy pink button with four stitched holes', caption: 'The button as a starting point.'
    },
    contact: {
      title: 'Write to the studio.', lead: 'For a collection, a commission or a question about your Button, leave a note for the Sugar At team.',
      image: 'assets/craft-star.webp', alt: 'A hand holds star-shaped textile corsages with small display centers', caption: 'Hand-assembled textile covers.'
    },
    waitlist: {
      title: 'The Button list.', lead: 'Leave your email for new Button releases and availability updates.',
      image: 'assets/edition-intake/rim.webp', alt: 'The single side control on the silver rim of The Button', caption: 'The Button. Side detail, Moon Silver.'
    }
  };
  function loadWish() {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) || '{}');
      return saved && typeof saved === 'object' ? saved : {};
    } catch { return {}; }
  }
  function input(label, name, type = 'text', value = '', required = false, max = 70) {
    const autocomplete = { email: 'email', name: 'name' }[name] || 'off';
    return `<label class="si-field"><span>${label}</span><input name="${name}" type="${type}" autocomplete="${autocomplete}" maxlength="${max}" value="${escape(value)}" ${required ? 'required' : ''}></label>`;
  }
  const select = (label, name, options, selected) => `<label class="si-field"><span>${label}</span><select name="${name}">${options.map(([key, text]) => `<option value="${escape(key)}" ${key === selected ? 'selected' : ''}>${escape(text)}</option>`).join('')}</select></label>`;
  const area = (label, name, value = '') => `<label class="si-field"><span>${label}</span><textarea rows="4" name="${name}" required maxlength="4000">${escape(value)}</textarea></label>`;
  function formFields(page, query) {
    if (page === 'waitlist') {
      const variant = productFor(query);
      return `${variant ? `<p class="si-edition">Selected style · ${escape(variant.name)}</p>` : ''}${input('Email address', 'email', 'email', '', true, 254)}<label class="si-consent"><input type="checkbox" name="consent" required> <span>Email me about new Button releases and availability.</span></label>`;
    }
    if (page === 'contact') {
      return `${select('Subject', 'topic', Object.entries(topics), new URLSearchParams(query).get('topic'))}${input('Your name (optional)', 'name')}${input('Reply email', 'email', 'email', '', true, 254)}${area('Message', 'message')}`;
    }
    const draft = loadWish();
    return `${input('Name your idea', 'title', 'text', draft.title, true, 100)}<div class="si-pair">${select('Canvas', 'device', [['Button','The Button']], 'Button')}${select('Kind of wish', 'kind', kinds.map(item => [item, item]), draft.kind)}</div>${area('Describe your wish', 'description', draft.description)}${input('Name or alias (optional)', 'name', 'text', draft.name)}`;
  }
  const submitText = { waitlist: 'Join the list', wish: 'Send wish to the studio', contact: 'Send inquiry' };
  const confirmations = { waitlist: 'You’re on the Button updates list.', wish: 'Your wish has been received by the studio.', contact: 'Your inquiry has been received by the studio.' };
  function render(page, query = '') {
    const info = pageInfo[page];
    if (!info) return '';
    const note = page === 'wish' ? 'Saving a draft keeps it in this browser. Send it when you’d like the studio to see it.' : page === 'contact' ? 'Your email lets the team reply to this inquiry.' : 'Your email is used for Button release and availability updates.';
    return `<section class="si-page si-${page}"><div class="si-intro"><h1>${info.title}</h1><p>${info.lead}</p><figure><img src="${info.image}" alt="${info.alt}" decoding="async"><figcaption>${info.caption}</figcaption></figure></div><div class="si-inbox"><form data-intake-form="${page}">${formFields(page, query)}<p class="si-small">${note} <a href="#/privacy">Privacy</a></p><p data-si-availability class="si-service" aria-live="polite" hidden></p><div class="si-actions"><button class="si-submit" type="submit">${submitText[page]}</button>${page === 'wish' ? '<button class="si-secondary" type="button" data-si-save>Save draft</button>' : ''}${page !== 'waitlist' ? '<button class="si-secondary" type="button" data-si-download>Download a copy</button>' : ''}</div><p class="si-feedback" data-si-feedback role="status"></p></form></div></section>`;
  }
  function downloadText(file, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = file; document.body.append(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function requestKey() {
    return globalThis.crypto?.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, '0')).join('');
  }
  function init(page, query = '') {
    const form = document.querySelector(`[data-intake-form="${page}"]`);
    if (!form || form.dataset.initialized) return;
    form.dataset.initialized = 'yes';
    const feedback = form.querySelector('[data-si-feedback]');
    const submit = form.querySelector('[type="submit"]');
    const availability = form.querySelector('[data-si-availability]');
    const fields = () => Object.fromEntries(new FormData(form));
    const download = form.querySelector('[data-si-download]');
    let requestId = requestKey();
    let lastPayload = '';
    let pending = false;
    const offlineMessage = page === 'waitlist'
      ? 'The updates list is temporarily closed. Please check back here.'
      : 'Online submission is unavailable here. You can download a copy of your note.';
    function showAvailability(online) {
      if (!form.isConnected) return;
      availability.textContent = online ? '' : offlineMessage;
      availability.hidden = online;
      submit.disabled = !online;
    }
    submit.disabled = true;
    fetch('/api/intake/status', { cache: 'no-store', signal: AbortSignal.timeout(6500) })
      .then(async response => showAvailability(response.ok && (await response.json()).available === true))
      .catch(() => showAvailability(false));
    function saveWish() {
      try { localStorage.setItem(draftKey, JSON.stringify({ ...fields(), savedAt: new Date().toISOString() })); return true; }
      catch { return false; }
    }
    form.querySelector('[data-si-save]')?.addEventListener('click', () => {
      feedback.textContent = saveWish() ? 'Draft saved in this browser.' : 'Browser storage is unavailable. Download a copy to keep it.';
    });
    if (download) download.addEventListener('click', () => {
      const data = fields();
      const body = page === 'wish'
        ? [data.title || 'Untitled wish', data.device + ' / ' + data.kind, 'By ' + (data.name || 'you'), '', data.description]
        : [topics[data.topic], [data.name, data.email].filter(Boolean).join(' · '), '', data.message];
      downloadText('Sugar-At-' + (page === 'wish' ? 'Wish' : 'Inquiry') + '.txt', ['Sugar At', '', ...body].join('\n'));
      feedback.textContent = 'Your copy is ready to download.';
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled || pending || !form.reportValidity()) return;
      const data = fields();
      if (page === 'waitlist') { data.consent = form.elements.consent.checked; data.product = productFor(query)?.id || ''; }
      const payload = JSON.stringify(data);
      if (lastPayload !== payload) { requestId = requestKey(); lastPayload = payload; }
      pending = true;
      submit.disabled = true;
      submit.textContent = 'Sending…';
      feedback.textContent = '';
      try {
        const response = await fetch('/api/intake/' + page, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, submissionId: requestId }), signal: AbortSignal.timeout(14000) });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.received !== true) {
          if (response.status === 409) requestId = requestKey();
          throw new Error(result?.error?.message || 'Your submission could not be confirmed. Please try again.');
        }
        if (form.isConnected) {
          form.innerHTML = `<div class="si-receipt" tabindex="-1" role="status"><h2>${confirmations[page]}</h2><p><a href="${page === 'waitlist' ? '#/shop' : '#/community'}">${page === 'waitlist' ? 'Explore the collection' : 'Explore the open-source community'}</a></p></div>`;
          form.firstElementChild.focus({ preventScroll: true });
        }
      } catch (error) {
        if (form.isConnected) {
          feedback.textContent = error.name === 'TimeoutError' || error instanceof TypeError ? 'The connection was interrupted. Your form is still here. Please try again.' : error.message;
          submit.disabled = false;
          submit.textContent = submitText[page];
        }
      } finally { pending = false; }
    });
  }
  window.SugarIntake = { render, init };
})();
