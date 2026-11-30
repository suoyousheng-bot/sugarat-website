/* The homepage uses approved Sugar At campaign and product photography. */
(() => {
  const images = "assets/edition-home/";
  const arrow = '';
  const edition = [
    { id: "P12", image: "textile-heart", name: "Textile Heart", material: "Washed Blue", form: "Necklace", alt: "Washed-denim heart on a cream cord, with a round screen at its center" },
    { id: "P17", image: "night-star", name: "Night Star", material: "Crimson / Black", form: "Charm", alt: "Black four-point star edged in red beads, with a silver clasp" },
    { id: "P08", image: "sea-ribbon", name: "Sea Ribbon", material: "Sky / Shell", form: "Corsage", alt: "Shell-shaped fan, checked blue ribbon and pearls around a round Button" }
  ];
  const pieces = edition.map(piece => `
    <a class="sa-home-piece" href="#/product/${piece.id}">
      <div class="sa-home-piece-image">
        <img src="${images}${piece.image}.webp" alt="${piece.alt}" width="490" height="640" loading="lazy" decoding="async">
      </div>
      <div class="sa-home-piece-copy"><div><h3>${piece.name}</h3><p>${piece.form} · ${piece.material}</p></div>${arrow}</div>
    </a>`).join("");
  const shapes = ["Belts", "Chokers", "Necklaces", "Corsages", "Ties"]
    .map(category => `<a href="#/collection/${category.toLowerCase()}">${category}</a>`).join("");

  window.BINEU_HOME = `
    <div class="sa-home">
      <section class="sa-home-hero" aria-labelledby="sa-home-title">
        <picture class="sa-home-hero-image">
          <source media="(max-width: 640px)" srcset="${images}button-silver-portrait.webp">
          <img src="${images}button-silver-landscape.webp" width="2000" height="910" alt="A silver beetle perched on the brushed-metal back of The Button" fetchpriority="high" decoding="async">
        </picture>
        <div class="sa-home-hero-shade" aria-hidden="true"></div>
        <div class="sa-home-hero-copy">
          <p class="sa-home-kicker">Wearable screens</p>
          <h1 id="sa-home-title">The Button</h1>
          <p class="sa-home-hero-sub">A screen you can wear.</p>
          <div class="sa-home-hero-links">
            <a class="sa-home-solid" data-core-action href="${window.SugarCoreProduct.href}">${window.SugarCoreProduct.buyLabel}</a>
            <a class="sa-home-line" href="#/shop">Shop the wardrobe ${arrow}</a>
          </div>
        </div>
        <p class="sa-home-plate">Moon Silver <span aria-hidden="true">/</span> Reverse view</p>
      </section>

      <section class="sa-home-shop" aria-labelledby="sa-shelf-title">
        <div class="sa-home-shop-head">
          <div><p class="sa-home-kicker">The Button wardrobe</p><h2 id="sa-shelf-title">Change the cover.</h2></div>
          <div class="sa-home-shelf-intro"><p>The same screen slips into denim, beadwork and ribbon.</p><a class="sa-home-line" href="#/shop">Explore all styles ${arrow}</a></div>
        </div>
        <div class="sa-home-pieces">${pieces}</div>
        <nav class="sa-home-categories" aria-label="Explore collections by silhouette"><span>By silhouette</span>${shapes}<a href="#/shop?category=Shells">Shells</a></nav>
      </section>

      <section class="sa-home-campaign" aria-labelledby="sa-campaign-title">
        <a class="sa-home-campaign-photo" href="#/lookbook" aria-label="Open the Sugar At lookbook">
          <img src="${images}in-motion.webp" width="1122" height="1402" alt="A dancer turns in indigo denim with different Button faces pinned to her jacket" loading="lazy" decoding="async">
        </a>
        <div class="sa-home-campaign-copy">
          <p class="sa-home-kicker">In motion</p>
          <h2 id="sa-campaign-title">Wear your<br><em>imagination.</em></h2>
          <p>Pin a still to your lapel. Thread a moving image onto a cord. Wear three at once.</p>
          <a class="sa-home-line" href="#/lookbook">Inside the lookbook ${arrow}</a>
        </div>
      </section>

      <section class="sa-home-tools" aria-labelledby="sa-home-play">
        <div class="sa-home-tools-copy">
          <p class="sa-home-kicker">Open-source community</p>
          <h2 id="sa-home-play">Playground</h2>
          <p>Find a clock, a tiny game, or an everyday tool for your Button. Open a play, see how it works, and start one of your own.</p>
          <div class="sa-home-actions"><a class="sa-home-solid" href="playground/community.html">Enter Playground ${arrow}</a><a class="sa-home-line" href="#/community">Meet the community</a></div>
          <a class="sa-home-studio-link" href="#/studio">Looking to make a screen image? <u>Open Studio</u> ${arrow}</a>
        </div>
        <a class="sa-home-tools-print" href="playground/community.html" aria-label="Explore the Sugar At Playground">
          <img src="/assets/shell-drop/playground-print.webp" width="1122" height="1402" alt="Sugar At Playground poster with a mint Button, a yellow pixel star and pink code brackets on navy." loading="lazy" decoding="async">
        </a>
      </section>

      <section class="sa-home-craft" aria-labelledby="sa-home-craft-title">
        <a class="sa-home-craft-photo" href="#/craft" aria-label="See the material archive">
          <img src="${images}material.webp" width="1250" height="834" alt="A close study of blue gingham, a pearlescent shell and the metal edge of the Sea Ribbon screen" loading="lazy" decoding="async">
        </a>
        <div class="sa-home-craft-copy">
          <p class="sa-home-kicker">Material archive</p>
          <h2 id="sa-home-craft-title">Up close with<br><em>Sea Ribbon.</em></h2>
          <p>Blue gingham, satin and a shell-like fan frame a small circle of glass. Follow the details into our collection of covers.</p>
          <a class="sa-home-line" href="#/craft">Explore the craft ${arrow}</a>
        </div>
      </section>

      <section class="sa-home-about" aria-labelledby="sa-home-about-title">
        <p class="sa-home-kicker">About Sugar At</p>
        <h2 id="sa-home-about-title">Make the outside.<br><em>Make the inside.</em></h2>
        <p>Sugar At brings the sewing table and the software workspace together. You can shape what your Button wears, what its screen shows, and what its code does.</p>
        <nav class="sa-home-about-links" aria-label="Visit Sugar At"><a class="sa-home-line" href="#/about">Our story ${arrow}</a><a class="sa-home-line" href="#/making">Ways to make ${arrow}</a><a class="sa-home-line" href="#/tidb">Sugar At × TiDB ${arrow}</a><a class="sa-home-line" href="#/wish">Make a wish ${arrow}</a></nav>
      </section>
    </div>`;
})();
