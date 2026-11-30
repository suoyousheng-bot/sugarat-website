(function () {
  'use strict';
  const topics = { collaboration: 'Collaborations', press: 'Press', support: 'Product support', privacy: 'Privacy request' };
  const kinds = [['Open idea', 'Help me figure it out'], ['Shell', 'A Shell to wear'], ['Sugar Bit', 'A Sugar Bit for the screen'], ['Shell + Sugar Bit', 'A Shell and a Sugar Bit']];
  const olderKinds = {'Something to wear':'Shell', 'Something for the screen':'Sugar Bit', 'A little interaction':'Sugar Bit', 'A collaboration':'Shell + Sugar Bit'};
  function sourceFrom(query) {
    const params = new URLSearchParams(query);
    if (params.get('from')==='cocoa-corsage') return 'cocoa-corsage';
    const source = params.get('fromProject');
    return window.SugarWishBoard.sourceLink(source) ? source : '';
  }
  const draftKey = source => source ? 'BINEU_WISH:'+source : 'BINEU_WISH';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  const editions = () => window.BINEU_PRODUCTS || [];
  const productFor = query => {
    const params = new URLSearchParams(query || '');
    const id = params.get('product') || params.get('id') || '';
    return editions().find(item => item.id === id);
  };
  const pageInfo = {
    wish: {
      title: 'Make a wish.', lead: 'What would you like to wear? Describe the piece, what happens on its screen, or both.',
      image: 'assets/pink-button.webp', alt: 'A glossy pink button with four stitched holes', caption: 'The button as a starting point.'
    },
    contact: {
      title: 'Write to the studio.', lead: 'Send a product question, a press request or a note about an order. For a fitting, include the name of the piece and the Shell you use.'
    },
    waitlist: {
      title: 'The Button list.', lead: 'Leave your email for news of the first release.',
      image: 'assets/edition-intake/rim.webp', alt: 'The single side control on the silver rim of The Button', caption: 'The Button. Side detail, Moon Silver.'
    }
  };
  function loadWish(source) {
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey(source)) || '{}');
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
      return `${variant ? `<p class="si-edition">Selected style · ${escape(variant.name)}</p>` : ''}${input('Email address', 'email', 'email', '', true, 254)}<label class="si-consent"><input type="checkbox" name="consent" required> <span>Email me about the Button launch and its availability.</span></label>`;
    }
    if (page === 'contact') {
      return `${select('Subject', 'topic', Object.entries(topics), new URLSearchParams(query).get('topic') || 'support')}${input('Your name (optional)', 'name')}${input('Reply email', 'email', 'email', '', true, 254)}${area('Message', 'message')}`;
    }
    const source = sourceFrom(query);
    const draft = loadWish(source);
    const kind = kinds.some(([key]) => key===draft.kind) ? draft.kind : olderKinds[draft.kind] || 'Open idea';
    const reference = window.SugarWishBoard.sourceLink(source);
    const initialTitle = draft.title ?? (source==='cocoa-corsage' ? 'My take on Cocoa & Blush' : '');
    return `${reference ? `<p class="si-edition">Inspired by ${reference}</p><input type="hidden" name="fromProject" value="${escape(source)}">` : ''}
      ${input('Name your idea', 'title', 'text', initialTitle, true, 100)}<input type="hidden" name="device" value="Button">
      ${select('What would you like to make?', 'kind', kinds, kind)}${area('Describe your wish', 'description', draft.description)}
      ${input('Name or alias (optional)', 'name', 'text', draft.name)}
      <label class="si-consent si-publish-choice"><input type="checkbox" name="publicConsent"><span>Post this wish on the public board <small>Anyone can read my title, description and alias, and share a project in response.</small></span></label>`;

  }
  const submitText = { waitlist: 'Join the list', wish: 'Send wish to the studio', contact: 'Send inquiry' };
  const returnLinks = {waitlist:['Explore the collection', '#/shop'], wish:['Explore the community', '#/community'], contact:['Back to Sugar At', '#/']};
  const confirmations = { waitlist: 'You’re on the Button launch list.', wish: 'Your wish has been received by the studio.', contact: 'Your inquiry has been received by the studio.' };
  function render(page, query = '') {
    if (page==='wish' && window.SugarWishBoard.publicMode(query)) return window.SugarWishBoard.render(query);
    const info = pageInfo[page];
    if (!info) return '';
    const note = page === 'wish' ? 'Wishes go privately to the studio unless you choose the public board. Drafts stay in this browser.' : page === 'contact' ? 'Your email lets the team reply to this inquiry.' : 'Your email is used for Button launch updates.';
    const example = page==='wish' ? `<figure class="si-wish-example"><img src="/corsage-media/photo-cocoa.webp" alt="Folded cocoa and blush ribbons around a circular opening" width="984" height="984" decoding="async">
      <figcaption><strong>For example</strong> A corsage in our school colors that shows a different classmate’s message each time I press the Button.</figcaption></figure>
      <a class="si-board-entry" href="${window.SugarWishBoard.board}">Browse the wish board</a>` : '';
    const plate = page==='wish' ? example : page === 'contact'
      ? '<address class="si-address"><a href="mailto:hello@sugarat.ai">hello@sugarat.ai</a></address>'
      : `<figure><img src="${info.image}" alt="${info.alt}" decoding="async"><figcaption>${info.caption}</figcaption></figure>`;
    return `<section class="si-page si-${page}"><div class="si-intro"><h1>${info.title}</h1><p>${info.lead}</p>${plate}</div><div class="si-inbox"><form data-intake-form="${page}">${formFields(page, query)}<p class="si-small">${note} <a href="#/privacy">Privacy</a></p><p data-si-availability class="si-service" aria-live="polite" hidden></p><div class="si-actions"><button class="si-submit" type="submit">${submitText[page]}</button>${page === 'wish' ? '<button class="si-secondary" type="button" data-si-save>Save draft</button>' : ''}${page !== 'waitlist' ? '<button class="si-secondary" type="button" data-si-download>Download a copy</button>' : ''}</div><p class="si-feedback" data-si-feedback role="status"></p></form></div></section>`;
  }
  function downloadText(file, text) {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = file; document.body.append(a); a.click(); a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function requestKey() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const id = Array.from(bytes, n => n.toString(16).padStart(2,'0')).join('');
    return [id.slice(0,8),id.slice(8,12),id.slice(12,16),id.slice(16,20),id.slice(20)].join('-');
  }
  function init(page, query = '') {
    if (page==='wish' && window.SugarWishBoard.publicMode(query)) { window.SugarWishBoard.init(query);return; }
    const form = document.querySelector(`[data-intake-form="${page}"]`);
    if (!form || form.dataset.initialized) return;
    form.dataset.initialized = 'yes';
    const feedback = form.querySelector('[data-si-feedback]');
    const submit = form.querySelector('[type="submit"]');
    const availability = form.querySelector('[data-si-availability]');
    const fields = () => Object.fromEntries(new FormData(form));
    const download = form.querySelector('[data-si-download]');
    const visibility = form.elements.publicConsent;
    const actionLabel = () => visibility?.checked ? 'Publish my wish' : submitText[page];
    visibility?.addEventListener('change', () => { if (!pending) submit.textContent=actionLabel(); });
    // Keep the same owner key and id for retries after an interrupted public submission.
    const ownerToken = page==='wish' ? Array.from(crypto.getRandomValues(new Uint8Array(32)), n=>n.toString(16).padStart(2,'0')).join('') : '';
    let requestId = requestKey();
    let lastPayload = '';
    let pending = false;
    const offlineMessage = page === 'waitlist'
      ? 'The launch list is temporarily closed. Please check back here.'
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
      try { const {publicConsent, ...draft} = fields(); localStorage.setItem(draftKey(sourceFrom(query)), JSON.stringify({...draft, savedAt: new Date().toISOString()})); return true; }
      catch { return false; }
    }
    form.querySelector('[data-si-save]')?.addEventListener('click', () => {
      feedback.textContent = saveWish() ? 'Draft saved in this browser.' : 'Browser storage is unavailable. Download a copy to keep it.';
    });
    if (download) download.addEventListener('click', () => {
      const data = fields();
      const body = page === 'wish'
        ? [data.title || 'Untitled wish', data.device + ' / ' + data.kind, 'By ' + (data.name || 'you'), '', data.description]
        : [topics[data.topic] || 'Partnership application', [data.name, data.email].filter(Boolean).join(' · '), '', data.message];
      downloadText('Sugar-At-' + (page === 'wish' ? 'Wish' : 'Inquiry') + '.txt', ['Sugar At', '', ...body].join('\n'));
      feedback.textContent = 'Your copy is ready to download.';
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled || pending || !form.reportValidity()) return;
      const data = fields();
      if (page === 'waitlist') { data.consent = form.elements.consent.checked; data.product = productFor(query)?.id || ''; }
      const isPublic = visibility?.checked===true;
      if (isPublic) {data.publicConsent=true;data.ownerToken=ownerToken;}
      const payload = JSON.stringify(data);
      if (lastPayload !== payload) { requestId = requestKey(); lastPayload = payload; }
      // A public wish uses this UUID as its permalink. Save control first so a
      // successful post can still be withdrawn if its response is interrupted.
      const durableControl = isPublic && window.SugarWishBoard.remember(requestId,ownerToken);
      pending = true;
      if (visibility) visibility.disabled = true;
      submit.disabled = true;
      submit.textContent = 'Sending…';
      feedback.textContent = '';
      try {
        const response = await fetch(isPublic ? window.SugarWishBoard.endpoint : '/api/intake/' + page, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, submissionId: requestId }), signal: AbortSignal.timeout(14000) });
        const result = await response.json().catch(() => null);
        if (!response.ok || result?.received !== true || (isPublic && !/^[a-f0-9-]{36}$/.test(result.id))) {
          if (response.status === 409) requestId = requestKey();
          throw new Error(result?.error?.message || 'Your submission could not be confirmed. Please try again.');
        }
        if (page==='wish') { try {localStorage.removeItem(draftKey(sourceFrom(query)));} catch {} }
        if (form.isConnected) {
          const [label, href] = isPublic ? ['View my public wish',window.SugarWishBoard.link(result.id)] : returnLinks[page];
          form.innerHTML = `<div class="si-receipt" tabindex="-1" role="status"><h2>${isPublic ? 'Your wish is on the board.' : confirmations[page]}</h2>${isPublic ? `<p>${durableControl ? 'This browser keeps your removal key. You can withdraw your wish from its page.' : 'Keep this tab open to withdraw your wish. Browser storage is unavailable.'}</p>` : ''}<p><a href="${href}">${label}</a></p></div>`;
          form.firstElementChild.focus({ preventScroll: true });
        }
      } catch (error) {
        if (form.isConnected) {
          feedback.textContent = error.name === 'TimeoutError' || error instanceof TypeError ? 'The connection was interrupted. Your form is still here. Please try again.' : error.message;
          submit.disabled = false;
          submit.textContent = actionLabel();
        }
      } finally { pending = false; if (visibility) visibility.disabled=false; }
    });
  }
  window.SugarIntake = { render, init };
})();
