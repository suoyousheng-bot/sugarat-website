/* The standalone hardware offer shares the wardrobe's selection and reservation form. */
(() => {
  const core = window.SugarOffer.core;
  const price = () => new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2
  }).format(window.SugarOffer.price(core.id, window.SugarOffer.DEVICE_BUNDLE));

  function renderDetails() {
    return `
      <details open>
        <summary>What’s included</summary>
        <p>One Button device with its round screen and matching case. Covers, belts and other wardrobe pieces are sold separately.</p>
        <a class="bc-inline-link" href="#/shop">Explore the wardrobe</a>
      </details>
      <details>
        <summary>Size &amp; construction</summary>
        <p>The reference model measures 58 mm across and 9 mm thick, with a 1.85-inch round touchscreen. See how the glass, circuit board and fastening bar fit inside the case.</p>
        <a class="bc-inline-link" href="#/button?section=under-the-glass">Under the Glass</a>
      </details>
      <details>
        <summary>Make the screen yours</summary>
        <p>Frame a photograph in Screen Studio, or visit Playground for clocks, games and firmware projects from the open-source community.</p>
        <a class="bc-inline-link" href="#/button">Explore The Button guide</a>
        <a class="bc-inline-link" href="/playground/community.html">Visit Playground</a>
      </details>`;
  }

  function actionLabel() {
    const { variants, id, name } = core;
    const status = window.SugarOffer.status(id, variants[0].name, window.SugarOffer.DEVICE_BUNDLE);
    if (status === 'available') return 'Buy ' + name + ' · ' + price();
    if (status === 'preorder') return 'Reserve ' + name + ' · ' + price();
    return 'View ' + name;
  }
  function syncLabels(container) {
    for (const link of container.querySelectorAll('a[data-core-action]')) {
      link.firstChild.nodeValue = actionLabel();
      link.href = window.SugarCoreProduct.href + '?finish=' + encodeURIComponent(core.variants[0].name);
    }
  }
  window.SugarCoreProduct = {
    href: '#/product/' + encodeURIComponent(core.id),
    get buyLabel() { return actionLabel(); },
    syncLabels,
    renderDetails
  };
})();
