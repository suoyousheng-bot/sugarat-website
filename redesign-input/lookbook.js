(() => {
  'use strict';

  const looks = [
    {id:'belts', title:'At the waist', image:'product-C05.webp', alt:'Three bright Button belts sit at different heights over blue denim and a red floral shirt.', caption:'A red shirt, washed denim and three bands at different heights. The round faces pick up a color from each strap.', product:'P26', piece:'Button Belt', series:'belts', note:'The layered arrangement is a styling study. The individual belt is still in development.'},
    {id:'textile', title:'On the lapel', image:'edition-shop/textile-styled.webp', alt:'A square cream textile badge edged in silver is pinned to a dark jacket.', caption:'The silver trim reads like a fine line against wool. A firm lapel holds the stitched frame upright just above the pocket.', product:'P10', piece:'Textile Badge', series:'corsages'},
    {id:'necklaces', title:'On a cord', image:'product-C06.webp', alt:'A small pink screen on a long cord rests over a lace top, below several chains.', caption:'The pink circle hangs below the chains. Two lengths leave a little open space around the screen.', product:'P13', piece:'Button Necklace', series:'necklaces'},
    {id:'chokers', title:'At the collar', image:'product-C07.webp', alt:'A blue circular screen sits in a narrow cocoa polka-dot band around the neck.', caption:'Cocoa cloth runs close to the neck. Set against the dots, the blue circle catches the light before the rest of the outfit.', product:'P15', piece:'Digital Choker', series:'chokers'},
    {id:'corsages', title:'In ribbons', image:'product-C04.webp', alt:'Four long ribbon rosettes in mint, blush and blue are pinned to the front of a black top.', caption:'Four rosettes on black. The ribbons fall to different lengths while the screens sit along the same line.', product:'P11', piece:'Button Rosettes', series:'corsages', note:'A styling study of the rosettes worn together.'},
    {id:'ties', title:'Below the knot', image:'product-B09.jpg', alt:'A blush tie with a round pink face and a border of pearl-like beads.', caption:'A row of beads follows the blade of the tie. Its round screen sits where a tie pin would catch the light.',product:'P23',piece:'Pearl Tie',series:'ties'},
    {id:'phone', title:'On a phone case', image:'phone.webp', alt:'A character display on the back of a phone case in a Sugar At styling study.', caption:'The phone case carries a second face for a character, a drawing or a photograph.', note:'A concept from the studio. Case fit, fastening and charging compatibility are still being tested.'}
  ];
  const href = look => '#/lookbook?look=' + look.id;
  const photo = (look, eager) => `<img src="/assets/${look.image}" alt="${look.alt}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;

  function spread(look) {
    const i = looks.indexOf(look);
    const next = looks[(i + 1) % looks.length];
    return `<article class="wearbook wearbook-detail"><nav class="wearbook-path" aria-label="Breadcrumb"><a href="#/lookbook">All looks</a><span>${look.title}</span></nav>
      <div class="wearbook-spread" id="look-${look.id}"><figure class="wearbook-image wear-${look.id}">${photo(look,true)}</figure>
      <div class="wearbook-caption"><p class="wearbook-label">Styling notebook</p><h1>${look.title}</h1><p>${look.caption}</p>
      ${look.note ? `<p class="wearbook-note">${look.note}</p>` : ''}
      <div class="wearbook-links">${look.product ? `<a href="#/product/${look.product}">View ${look.piece}</a><a href="#/collection/${look.series}">The ${look.series} edit</a>` : '<a href="#/button">Read the Button hardware guide</a>'}</div></div></div>
      <nav class="wearbook-turn" aria-label="Continue through the lookbook"><a href="#/lookbook">Back to all looks</a><a href="${href(next)}">Next look · ${next.title}</a></nav></article>`;
  }

  function render() {
    const id = new URLSearchParams(location.hash.split('?')[1] || '').get('look');
    const look = looks.find(entry => entry.id === id);
    if (look) return spread(look);
    return `<article class="wearbook wearbook-index"><header class="wearbook-heading"><div><p class="wearbook-label">Styling notebook</p><h1>Ways to <em>wear.</em></h1></div><p>One round screen, worn seven ways. Choose a photograph to see the piece and how we styled it.</p></header>
      <div class="wearbook-wall">${looks.map((entry,i) => `<a class="wearbook-plate wear-${entry.id}" href="${href(entry)}"><figure>${photo(entry,i<2)}</figure><div><h2>${entry.title}</h2><p>${entry.piece || 'Phone styling study'}</p></div></a>`).join('')}</div>
      <details class="wearbook-directory"><summary>Accessories in detail</summary><nav aria-label="Details from the wardrobe"><a href="#/product/P05-ticket">Ticket Rosette</a><a href="#/product/P04">Wild Rosette</a><a href="#/product/P17">Night Star</a><a href="#/product/P21?finish=Mint%20Polka">Soft Button · Mint Polka</a><a href="#/product/P21?finish=Blue%20Gingham">Soft Button · Blue Gingham</a><a href="#/product/P29">Blue Leaf</a></nav></details>
      <nav class="wearbook-turn" aria-label="Explore the wardrobe"><a href="#/collections">Browse collections</a><a href="#/craft">Study the materials</a></nav></article>`;
  }

  window.BineuLookbook = {render};
})();
