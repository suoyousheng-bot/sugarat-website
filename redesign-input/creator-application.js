/* Sugar At Creator application — a scoped addition to the original Collaborate module. */
(() => {
  'use strict';

  const partners = window.HeartPartners;
  const interests = ['Try the Button', 'Create content', 'Build a game or app', 'Still exploring'];
  const platforms = {
    Instagram: ['https://www.instagram.com/', /^[a-z0-9._]{1,30}$/i],
    TikTok: ['https://www.tiktok.com/@', /^[\p{L}\p{N}._]{1,24}$/u],
    YouTube: ['https://www.youtube.com/@', /^[\p{L}\p{N}\p{M}._·-]{1,40}$/u],
    LinkedIn: ['https://www.linkedin.com/in/', /^[\p{L}\p{N}\p{M}_-]{1,100}$/u],
    GitHub: ['https://github.com/', /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i],
    X: ['https://x.com/', /^[a-z0-9_]{1,15}$/i]
  };

  function isPreview() {
    return document.documentElement.hasAttribute('data-creator-preview') || location.protocol === 'file:';
  }

  function formMarkup() {
    return `<h2>Creator application</h2>
      <form data-creator-application>
        <fieldset class="creator-fields">
          <div class="hp-pair">
            <div class="hp-field">
              <label for="creator-name">Name or creator name</label>
              <input id="creator-name" type="text" name="name" autocomplete="name" maxlength="70" required>
            </div>
            <div class="hp-field">
              <label for="creator-email">Email</label>
              <input id="creator-email" type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" required>
            </div>
          </div>
          <div class="hp-field">
            <label for="creator-channel">Social profile</label>
            <div class="creator-social">
              <select name="platform" aria-label="Profile link or platform">
                <option value="">Profile link</option>
                ${Object.keys(platforms).map(name => `<option value="${name}">${name}</option>`).join('')}
              </select>
              <input id="creator-channel" type="text" name="channel" aria-describedby="creator-social-hint" maxlength="320"
                placeholder="https://" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" required>
            </div>
            <p id="creator-social-hint" class="creator-hint">Paste a link, or choose a platform and enter your @handle.</p>
          </div>
          <fieldset class="creator-interests">
            <legend>What would you like to do with the Button? <span>Optional</span></legend>
            <div class="creator-options">
              ${interests.map((label, i) => `<label class="creator-option"><input type="checkbox" name="interests" value="${label}" id="creator-interest-${i}"><span>${label}</span></label>`).join('')}
            </div>
          </fieldset>
          <p class="hp-fine">We’ll use your email to follow up. <a class="hp-link" href="#/privacy">Privacy</a></p>
          <div class="hp-actions"><button class="hp-primary" type="submit">Send application</button></div>
        </fieldset>
        <p class="hp-feedback" role="status" data-creator-feedback></p>
        <p class="hp-email">Prefer email? <a class="hp-link" href="mailto:hello@sugarat.ai">hello@sugarat.ai</a></p>
      </form>`;
  }

  function renderCreator() {
    const path = '/assets/heart-campaigns/side-a-3.webp';
    const photograph = typeof window.__sugaratCdn === 'function' ? window.__sugaratCdn(path) : path;
    return `<article class="hp-partners hp-detail hp-creator">
      <aside class="hp-overview">
        <a class="hp-link" href="#/collaborate">Back to Collaborate</a>
        <p class="hp-kicker">Creators</p>
        <h1>Share your take.</h1>
        <p class="hp-lede">Show us where you share your work.</p>
        <figure><img src="${photograph}" alt="A listener leaves a record shop with a Sugar At Button pinned to her jacket" fetchpriority="high" decoding="async"></figure>
      </aside>
      <section class="hp-form-panel" aria-label="Creator application">${formMarkup()}</section>
    </article>`;
  }

  function normalizeProfile(value, platform) {
    const raw = value.trim();
    const looksLikeURL = /^[a-z][a-z\d+.-]*:\/\//i.test(raw) || /^www\./i.test(raw) ||
      (!platform && /^([^\s@/.:]+\.)+[^\s@/.:]+([/?#]|$)/u.test(raw)) ||
      /^[^\s@/]+\.[^\s@/]+\//u.test(raw);
    if (looksLikeURL) {
      let url;
      try {
        url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(raw) ? raw : 'https://' + raw);
      } catch (_) {
        throw new Error('Enter a valid profile link.');
      }
      if (!['https:', 'http:'].includes(url.protocol) || !url.hostname.includes('.') ||
          url.username || url.password || /[\s\\]/u.test(raw) || url.href.length > 320) {
        throw new Error('Enter a valid public profile link.');
      }
      return url.href;
    }
    if (!platform) throw new Error('Choose a platform for your @handle, or paste your profile link.');
    const handle = raw.replace(/^@/, '');
    const [prefix, pattern] = platforms[platform];
    if (!pattern.test(handle)) throw new Error('Check your handle or paste the full profile link.');
    return prefix + encodeURIComponent(handle);
  }

  function attribution(query) {
    const route = new URLSearchParams(query);
    const outer = new URLSearchParams(location.search);
    const source = (route.get('source') || outer.get('source') || '').toLowerCase() === 'aws' ? 'aws' : 'website';
    const tag = route.get('rep') || outer.get('rep') || '';
    return {source, rep: /^[A-Za-z0-9_-]{1,48}$/.test(tag) ? tag : ''};
  }

  function uuid() {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    return [hex.slice(0,8), hex.slice(8,12), hex.slice(12,16), hex.slice(16,20), hex.slice(20)].join('-');
  }

  async function sendApplication(payload) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 18000);
    try {
      const response = await fetch('/api/intake/contact', {
        method: 'POST', credentials: 'same-origin', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload), signal: controller.signal
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.received !== true) {
        const serviceMessage = result?.error?.message;
        const message = typeof serviceMessage === 'string' && serviceMessage.length < 250 ? serviceMessage : '';
        throw new Error(message || 'We couldn’t confirm your application. Your details are still here.');
      }
    } finally {
      clearTimeout(timer);
    }
  }

  function showReceipt(panel, name, preview, reset) {
    panel.innerHTML = `<div class="creator-receipt" tabindex="-1" role="status">
      <h2></h2><p>We’ve received your creator application.</p>
      ${preview ? '<p class="hp-fine">Preview only. No application was sent.</p><button type="button" class="hp-link">Back to form</button>' :
        '<a class="hp-link" href="#/">Back to Sugar At</a>'}
    </div>`;
    const receipt = panel.firstElementChild;
    receipt.querySelector('h2').textContent = 'Thanks, ' + name + '!';
    if (preview) receipt.querySelector('button').addEventListener('click', reset, {once:true});
    receipt.focus();
  }

  function initCreator(main, query) {
    const panel = main.querySelector('.hp-creator .hp-form-panel');
    const form = panel?.querySelector('[data-creator-application]');
    if (!form || form.dataset.ready) return;
    form.dataset.ready = 'true';
    const fields = form.querySelector('.creator-fields');
    const {name, email, platform, channel} = form.elements;
    const choices = Array.from(form.querySelectorAll('[name="interests"]'));
    const send = form.querySelector('[type="submit"]');
    const feedback = form.querySelector('[data-creator-feedback]');
    const context = attribution(query);
    let lastPayload = '';
    let submissionId;
    let pending = false;

    function applyPlatform() {
      const useHandle = Boolean(platform.value);
      channel.placeholder = useHandle ? '@handle' : 'https://';
      channel.inputMode = useHandle ? 'text' : 'url';
      channel.setCustomValidity('');
    }
    applyPlatform();
    platform.addEventListener('change', applyPlatform);
    choices.forEach(choice => choice.addEventListener('change', () => {
      const exploring = choices[choices.length - 1];
      if (!choice.checked) return;
      if (choice === exploring) choices.slice(0, -1).forEach(box => { box.checked = false; });
      else exploring.checked = false;
    }));
    form.addEventListener('input', event => {
      event.target.setCustomValidity?.('');
      feedback.textContent = '';
      if (!pending) send.textContent = 'Send application';
    });

    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (pending) return;
      name.value = name.value.trim();
      email.value = email.value.trim();
      channel.value = channel.value.trim();
      if (!form.reportValidity()) return;
      let profile;
      try { profile = normalizeProfile(channel.value, platform.value); }
      catch (error) {
        channel.setCustomValidity(error.message);
        channel.reportValidity();
        return;
      }
      const selected = choices.filter(choice => choice.checked).map(choice => choice.value);
      const message = ['Creator / influencer application', 'Primary social link: ' + profile, 'Source: ' + context.source];
      if (context.rep) message.push('Team contact: ' + context.rep);
      if (selected.length) message.push('Interests: ' + selected.join(', '));
      const data = {
        topic: 'partnership-creator', name: name.value, email: email.value, channel: profile,
        project: selected.join(', '), interests: selected, source: context.source, rep: context.rep,
        message: message.join('\n\n')
      };
      const key = JSON.stringify(data);
      if (key !== lastPayload) {
        lastPayload = key;
        submissionId = uuid();
      }
      const preview = isPreview();
      pending = true;
      fields.disabled = true;
      form.setAttribute('aria-busy', 'true');
      send.textContent = 'Sending…';
      feedback.textContent = '';
      try {
        if (!preview) await sendApplication({...data, submissionId});
        if (panel.isConnected) showReceipt(panel, data.name, preview, () => {
          panel.innerHTML = formMarkup();
          initCreator(main, query);
          panel.querySelector('[name="name"]').focus();
        });
      } catch (error) {
        if (!form.isConnected) return;
        fields.disabled = false;
        form.removeAttribute('aria-busy');
        send.textContent = 'Retry';
        feedback.textContent = error.name === 'AbortError' || error instanceof TypeError
          ? 'Connection interrupted. Your details are still here. Try again.'
          : error.message;
      } finally {
        pending = false;
      }
    });
  }

  window.HeartPartners = {
    render(page, id, query) {
      return page === 'collaborate' && id === 'creator' ? renderCreator() : partners.render(page, id, query);
    },
    init(main, page, id, query, restored) {
      if (page === 'collaborate' && id === 'creator') {
        initCreator(main, query);
        return;
      }
      partners.init(main, page, id, query, restored);
    }
  };
})();
