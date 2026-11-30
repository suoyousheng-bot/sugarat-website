/* The standalone hardware offer shares the wardrobe's selection and reservation form. */
(() => {
  const core = window.SugarOffer.core;
  const price = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(core.price);

  function renderDetails() {
    return `
      <details open>
        <summary>What’s included</summary>
        <p>One Moon Silver Button and one Twist Studio Shell in the color you choose. The Shell is $45 when purchased on its own.</p>
        <a class="bc-inline-link" href="#/product/twist">See the Twist Shell</a>
        <a class="bc-inline-link" href="/digital-corsage/?edition=bespoke#customize">Commission a Digital Corsage</a>
      </details>
      <details>
        <summary>Size &amp; construction</summary>
        <p>The reference model measures 58 mm across and 9 mm thick, with a 1.85-inch round touchscreen. See how the glass, circuit board and fastening bar fit inside the case.</p>
        <a class="bc-inline-link" href="#/button?section=under-the-glass">See the construction</a>
      </details>
      <details>
        <summary>Make the screen yours</summary>
        <p>Frame a photograph in Screen Studio, or visit Playground for clocks, games and firmware projects from the open-source community.</p>
        <a class="bc-inline-link" href="#/studio?device=button">Design a screen in Studio</a>
        <a class="bc-inline-link" href="#/play">Try a Sugar Bit</a>
      </details>`;
  }

  function actionLabel() {
    return 'Choose your Button + Twist · ' + price;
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
