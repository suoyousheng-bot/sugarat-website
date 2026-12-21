import { colors, tiers, maxUnits, engravingRate, savingsPerSet, terms, readQuantity, calculate } from './pricing.mjs';

const steps = { mix: 'Colors', engraving: 'Logo engraving', estimate: 'Estimate' };
const format = new Intl.NumberFormat('en-US');
const count = number => format.format(number);
const money = number => '$' + count(number);
const sets = n => count(n) + (n === 1 ? ' set' : ' sets');

function colorRow(c) {
  return `<div class="q-color-row" data-row="${c.slug}">
    <button class="q-preview" type="button" data-preview="${c.slug}" aria-label="Preview ${c.name}" aria-pressed="false">
      <span class="q-swatch${c.c ? ' q-assort' : ''}" style="--swatch-a:${c.a};--swatch-b:${c.b};--swatch-c:${c.c || c.b}" aria-hidden="true"></span><span>${c.name}</span>
    </button>
    <div class="q-qty">
      <button type="button" data-delta="-1" aria-label="Remove one ${c.name}">−</button>
      <input id="q-input-${c.slug}" type="number" min="0" max="${maxUnits}" step="1" inputmode="numeric" autocomplete="off" aria-label="${c.name} quantity" value="${c.slug === 'random' ? 1 : 0}">
      <button type="button" data-delta="1" aria-label="Add one ${c.name}">+</button>
    </div>
  </div>`;
}

function init(root) {
  const get = selector => root.querySelector(selector);
  const all = selector => Array.from(root.querySelectorAll(selector));

  root.innerHTML = `<figure class="q-product">
      <span class="q-product-series">SUGAR ANT V1</span>
      <div class="q-product-stage"><img alt="" width="856" height="676"></div>
      <figcaption aria-live="polite"><span class="q-product-name"></span><span class="q-product-detail"></span></figcaption>
    </figure>
    <div class="q-configurator">
    <div class="q-tabs" role="tablist" aria-label="Configure your order">${Object.entries(steps).map(([id, name]) =>
      `<button type="button" id="q-tab-${id}" data-tab="${id}" role="tab" aria-controls="q-panel-${id}">${name}</button>`).join('')}</div>
    <section class="q-panel" data-panel="mix" id="q-panel-mix" role="tabpanel" aria-labelledby="q-tab-mix">
      <p class="q-note">Enter a quantity per color. All colors count toward the same volume price.</p>
      <div class="q-colors">${colors.map(colorRow).join('')}</div>
      <p class="q-error" id="q-error" role="status"></p>
      <details class="q-pricing"><summary>Volume pricing</summary><table aria-label="Volume pricing in US dollars">
        <thead><tr><th scope="col">Sets</th><th scope="col">Regular</th><th scope="col">Your price / set</th></tr></thead>
        <tbody>${tiers.map(t => `<tr><th scope="row">${t.label}</th><td>${money(t.regular)}</td><td>${money(t.regular - savingsPerSet)}</td></tr>`).join('')}</tbody>
      </table><p class="q-note">USD · ${money(savingsPerSet)} savings per set.</p></details>
    </section>
    <section class="q-panel" data-panel="engraving" id="q-panel-engraving" role="tabpanel" aria-labelledby="q-tab-engraving" hidden>
      <label class="q-engrave" for="q-logo">
        <span><b>Engrave each Button back</b><small>Optional · ${money(engravingRate)} per set · 100 sets minimum</small></span>
        <input type="checkbox" id="q-logo" aria-describedby="q-engrave-note"><span class="q-switch" aria-hidden="true"></span>
      </label><p class="q-note" id="q-engrave-note"></p>
      <p class="q-note">Artwork and placement are confirmed before production.</p>
    </section>
    <section class="q-panel" data-panel="estimate" id="q-panel-estimate" role="tabpanel" aria-labelledby="q-tab-estimate" hidden>
      <div class="q-summary"></div>
      <div class="q-contact">
        <form class="q-contact-form">
          <p class="q-note">We’ll use your contact details to respond to this inquiry. <a href="/#/privacy" target="_blank" rel="noopener">Privacy</a>.</p>
          <label for="q-email">Email</label><input type="email" autocomplete="email" id="q-email" required maxlength="254" placeholder="you@company.com">
          <label for="q-phone">Phone / WhatsApp (optional)</label><input type="tel" autocomplete="tel" id="q-phone" maxlength="60">
          <button type="submit" class="q-inquiry">Send inquiry</button>
        </form>
        <p class="q-status" role="status"></p>
        </div>
    </section>
    <div class="q-footer"><div class="q-foot-price" aria-live="polite" aria-atomic="true"><small>Estimated total</small>
      <strong class="q-footer-total"></strong><span class="q-foot-units"></span></div>
      <button type="button" class="q-next">Continue</button></div>
    </div>`;

  const inputs = colors.map(c => get('#q-input-' + c.slug));
  const tabs = all('[data-tab]');
  const logo = get('#q-logo');
  const next = get('.q-next');
  const email = get('#q-email');
  const phone = get('#q-phone');
  const status = get('.q-status');
  const form = get('.q-contact-form');
  const submit = get('.q-inquiry');
  const previewFigure = get('.q-product');
  const previewImage = get('.q-product img');
  const previewName = get('.q-product-name');
  const previewDetail = get('.q-product-detail');
  const requests = new Map();
  const sent = new Set();
  let busy = false;
  let activeColor = 'random';
  let step = 'mix';
  let model;
  let printLayout;

  function preview(slug) {
    if (!colors.some(c => c.slug === slug)) return;
    all('[data-preview]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.preview === slug)));
    activeColor = slug;
    showPreview(false);
  }
  function showPreview(engraving) {
    const color = colors.find(item => item.slug === activeColor);
    const asset = engraving ? 'button-back' : activeColor === 'random' ? 'berry-taro' : activeColor;
    previewImage.src = '/custom-studio/products/' + asset + '.webp';
    previewFigure.style.setProperty('--q-product-tint', engraving ? '#b6c2d6' : color.a);
    previewName.textContent = engraving ? 'Button back' : color.name;
    previewDetail.textContent = engraving ? 'Logo engraving placement' :
      activeColor === 'random' ? 'Example color · Twist shell' : 'Twist shell';
  }
  function payload() {
    return { topic: 'corporate-quote', email: email.value.trim(), phone: phone.value.trim(),
      quantities: inputs.map(input => readQuantity(input.value)), engraved: logo.checked };
  }
  function updateReceipt() {
    const complete = sent.has(JSON.stringify(payload()));
    submit.disabled = busy || complete;
    status.textContent = busy ? 'Sending to the studio…' : complete ? 'Inquiry sent. The studio will reply by email.' : '';
  }
  function selected() {
    return colors.map((c, i) => ({ name: c.name, n: readQuantity(inputs[i].value) })).filter(c => c.n > 0);
  }
  function summaryMarkup(print = false) {
    if (!model.valid) return '<button type="button" class="q-edit" data-edit>Edit quantities</button>';
    const row = (label, value, cls = '') => `<div class="q-sum-row ${cls}"><span>${label}</span><strong>${value}</strong></div>`;
    return '<ul class="q-selected">' + selected().map(c => `<li>${c.name} × ${count(c.n)}</li>`).join('') + '</ul>' +
      row('Regular price', money(model.regularSubtotal)) +
      row('Savings · ' + money(savingsPerSet) + ' / set', '−' + money(model.savings)) +
      row(sets(model.units) + ' × ' + money(model.unitPrice), money(model.productSubtotal)) +
      (model.engraving ? row('Logo engraving · ' + money(engravingRate) + ' / set', money(model.engraving)) : '') +
      (print ? row('Estimated total', money(model.total), 'q-sum-total') : '') +
      '<p class="q-note">' + terms + '</p>';
  }
  function refresh() {
    model = calculate(inputs.map(i => i.value), logo.checked);
    if (!model.eligible) logo.checked = false;
    logo.disabled = !model.eligible;
    const invalid = inputs.some(i => !Number.isFinite(readQuantity(i.value)));
    let error = '';
    if (invalid) error = 'Enter whole numbers from 0 to 100,000.';
    else if (model.units > maxUnits) error = 'Orders can include up to 100,000 sets.';
    else if (!model.valid) error = 'Add at least one set.';
    get('#q-error').textContent = error;
    inputs.forEach(input => {
      const n = readQuantity(input.value);
      input.setAttribute('aria-invalid', String(!Number.isFinite(n)));
      const box = input.closest('.q-qty');
      box.querySelector('[data-delta="-1"]').disabled = n === 0;
      box.querySelector('[data-delta="1"]').disabled = n >= maxUnits || model.units >= maxUnits;
    });
    get('#q-engrave-note').textContent = !model.eligible && model.valid
      ? 'Add ' + sets(100 - model.units) + ' to enable engraving.' : '';
    get('.q-summary').innerHTML = summaryMarkup();
    get('.q-contact').hidden = !model.valid;
    get('.q-footer-total').textContent = model.valid ? money(model.total) : '—';
    get('.q-foot-units').textContent = model.valid ? 'USD · ' + sets(model.units) : 'USD';
    next.disabled = !model.valid;
    updateReceipt();
  }
  function selectStep(id, focus = false) {
    if (!Object.hasOwn(steps, id)) return;
    step = id;
    tabs.forEach(tab => {
      const active = tab.dataset.tab === id;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      get('#q-panel-' + tab.dataset.tab).hidden = !active;
    });
    next.textContent = id === 'estimate' ? 'Print / save PDF' : id === 'engraving' ? 'View estimate' : 'Continue';
    if (focus) get('#q-tab-' + id).focus();
    showPreview(id === 'engraving');
  }
  function changeMix() {
    refresh();
  }
  function preparePrint() {
    printLayout?.remove();
    if (!model.valid) return;
    printLayout = document.createElement('section');
    printLayout.id = 'quote-print';
    printLayout.innerHTML = '<img src="/assets/sugarat-wordmark.svg" width="95" alt="Sugar At">' +
      '<h1>Custom order estimate</h1><h2>Sugar Ant V1 · Button + Twist</h2>' + summaryMarkup(true);
    [email.value.trim(), phone.value.trim()].filter(Boolean).forEach(item => {
      const line = document.createElement('p');
      line.textContent = item;
      printLayout.append(line);
    });
    document.body.append(printLayout);
  }

  root.addEventListener('click', event => {
    if (busy) { event.preventDefault(); return; }
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.tab) return selectStep(button.dataset.tab, true);
    if (button.dataset.preview) return preview(button.dataset.preview);
    if (button.hasAttribute('data-edit')) return selectStep('mix', true);
    if (button.dataset.delta) {
      const row = button.closest('[data-row]');
      const input = row.querySelector('input');
      const base = readQuantity(input.value);
      input.value = String(Math.max(0, Math.min(maxUnits, (Number.isFinite(base) ? base : 0) + Number(button.dataset.delta))));
      preview(row.dataset.row);
      changeMix();
    }
    if (button === next) {
      if (step === 'estimate') { preparePrint(); window.print(); }
      else selectStep(step === 'mix' ? 'engraving' : 'estimate', true);
    }
  });
  get('.q-tabs').addEventListener('keydown', e => {
    const pos = tabs.indexOf(e.target);
    if (busy || pos < 0) return;
    const keys = { ArrowRight: (pos+1)%tabs.length, ArrowLeft: (pos+tabs.length-1)%tabs.length, Home:0, End:tabs.length-1 };
    if (!Object.hasOwn(keys, e.key)) return;
    e.preventDefault();
    selectStep(tabs[keys[e.key]].dataset.tab, true);
  });
  inputs.forEach((input, i) => {
    input.addEventListener('focus', () => input.select());
    input.addEventListener('input', () => { preview(colors[i].slug); changeMix(); });
    input.addEventListener('blur', () => {
      const n = readQuantity(input.value);
      if (Number.isFinite(n)) input.value = String(n);
    });
  });
  logo.addEventListener('change', changeMix);
  [email, phone].forEach(input => input.addEventListener('input', updateReceipt));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || !model.valid || !form.reportValidity()) return;
    const data = payload();
    const signature = JSON.stringify(data);
    if (sent.has(signature)) return;
    if (!requests.has(signature)) requests.set(signature, crypto.randomUUID());
    const controls = all('input, button').filter(control => !control.disabled);
    busy = true;
    root.setAttribute('aria-busy', 'true');
    controls.forEach(control => { control.disabled = true; });
    updateReceipt();
    let failed = false;
    try {
      const response = await fetch('/api/intake/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, submissionId: requests.get(signature) }),
        signal: AbortSignal.timeout(14000)
      });
      if (!response.ok || (await response.json()).received !== true) throw new Error('Inquiry not acknowledged');
      sent.add(signature);
    } catch {
      failed = true;
    } finally {
      busy = false;
      root.removeAttribute('aria-busy');
      controls.forEach(control => { control.disabled = false; });
      updateReceipt();
      if (failed) status.textContent = 'We couldn’t confirm receipt. Your details are still here; please try again.';
    }
  });
  window.addEventListener('afterprint', () => { printLayout?.remove(); printLayout = null; });

  refresh(); selectStep('mix'); preview('random');
}

const launcher = document.querySelector('#custom-order-launcher');
const dialog = document.querySelector('#custom-order-dialog');
const floating = dialog.querySelector('[data-custom-order-floating]');
const controls = document.createElement('div');
controls.className = 'custom-order-controls';
controls.setAttribute('aria-label', 'Custom order configuration');

function placeForm() {
  const host = (!dialog.open && document.querySelector('[data-custom-order-page]')) || floating;
  if (controls.parentNode !== host) host.append(controls);
}

placeForm();
init(controls);
window.addEventListener('bineu:route', placeForm);
launcher.addEventListener('click', () => {
  dialog.showModal();
  placeForm();
  dialog.querySelector('[data-custom-order-close]').focus();
});
dialog.querySelector('[data-custom-order-close]').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  placeForm();
  launcher.focus();
});
