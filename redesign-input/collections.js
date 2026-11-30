(function () {
  'use strict';
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const definitions = {
    belts: {
      category: 'Belts', number: '01', color: '#f2ed9a', image: 'assets/product-C05.webp?v=sugarat14', alt: 'Colorful digital button belts layered over denim', position: '50% 52%',
      title: 'LET THE<br>WAIST TALK.', lead: 'A familiar line through an outfit. A completely different focal point. Start with a single Button, or take the layered styling as an invitation to play.',
      single: 'P26', note: 'The styling study shows several belts together. Explore the Button Belt concept to choose your starting point.',
      tips: [
        ['One is a statement.', 'Try one color against a plain tee and denim. Give the Button a little space so the shape can do the talking.'],
        ['Layers change the rhythm.', 'Mix the height of the belts instead of lining everything up. Let one color lead and use the others as accents.'],
        ['Dress the little screen.', 'A matching button face keeps the whole look graphic. A contrasting symbol makes the center a small surprise.']
      ],
      pair: ['P17','P22','P14'], pairTitle: 'ANOTHER LITTLE ACCENT.'
    },
    chokers: {
      category: 'Chokers', number: '02', color: '#ded1f4', image: 'assets/product-C07.webp?v=sugarat14', alt: 'Blue digital button on a cocoa polka-dot choker', position: '50% 40%',
      title: 'CLOSE TO YOU.<br>HARD TO MISS.', lead: 'The fabric draws the line. The Button becomes the focal point. A small piece with room for a very personal point of view.',
      single: 'P15', note: 'Cocoa Polka / Blue is the first visual edition. The digital choker is a broader direction, with room for different patterns and moods.',
      tips: [
        ['Frame the neckline.', 'Try an open collar, a simple tank or a wide neckline. Leave a little space around the band to make its outline clear.'],
        ['Repeat one color.', 'Pick up the blue in a ring, a nail color or a small detail on your bag. One quiet connection can pull the whole look together.'],
        ['Choose the mood.', 'Keep the screen coordinated with the fabric for a softer look, or try a tiny graphic that changes the conversation.']
      ],
      pair: ['P08','P16','P20'], pairTitle: 'KEEP THE CONVERSATION GOING.'
    },
    necklaces: {
      category: 'Necklaces', number: '03', color: '#ffc6dc', image: 'assets/product-C06.webp?v=sugarat14', alt: 'Pink Button necklace styled with lace and layered jewelry', position: '50% 46%',
      title: 'YOUR EVERYDAY<br>PLUS-ONE.', lead: 'A button on a cord. A heart in denim. A little silver detail. Familiar ways to wear something that can keep becoming more you.',
      ids: ['P13','P12','P14'],
      tips: [
        ['Start with a favorite.', 'A white tee, a knit or the shirt you keep reaching for. The Button adds a new detail to something that already feels like you.'],
        ['Find a different length.', 'When styling with your own chains or pearls, leave a little distance between the focal points. Let each shape have its moment.'],
        ['Follow the texture.', 'Try denim with something crisp, a soft pink center with lace, or a silver frame with an oversized dark tee.']
      ]
    },
    corsages: {
      category: 'Corsages', number: '04', color: '#bfdfce', image: 'assets/product-C04.webp?v=sugarat14', alt: 'Four colorful digital rosettes styled on dark clothing', position: '50% 48%',
      title: 'A LITTLE<br>MAIN CHARACTER.', lead: 'Ribbons, folds, tickets and unexpected edges. Each corsage is its own composition, with a small digital center that can join the story.',
      ids: ['P05-ticket','P02','P04','P05-denim','P08','P06'],
      tips: [
        ['Give it a quiet backdrop.', 'Try a plain shirt or a dark jacket. The silhouette, trailing ribbons and little details become easier to see.'],
        ['Let the material set the tone.', 'A ticket print can suggest a memory. Denim feels familiar. A folded ribbon brings a more dressed-up note. Choose the story you want to carry.'],
        ['Continue it on the screen.', 'A color, a symbol or an image can echo the outside. The most personal detail can be the smallest one.']
      ]
    },
    ties: {
      category: 'Ties', number: '05', color: '#c5dff3', image: 'assets/product-B09.jpg?v=sugarat14', alt: 'Blush tie concept with pearl-like details and a round digital center', fit: 'contain',
      title: 'LOOSEN<br>THE RULES.', lead: 'A blush tie with a little jewelry energy. The familiar shape stays recognizable; the center and the details give it a different attitude.',
      single: 'P23', note: 'Pearl Tie in Blush is the first styling concept in this series. More editions can grow from the same point of view.',
      tips: [
        ['Keep the shirt easy.', 'Try a loose white shirt with denim. A relaxed layer gives the pearl-like details room to feel playful.'],
        ['Play with contrast.', 'Blush can feel sharper against charcoal, chocolate or washed black. Let the color do something unexpected.'],
        ['Make one detail yours.', 'A matching button standby feels quiet. A small personal symbol on the screen can give the same outfit a different mood.']
      ],
      pair: ['P03','P09','P27'], pairTitle: 'MORE WAYS TO DRESS A DETAIL.'
    }
  };
  const products = () => window.BINEU_PRODUCTS || [];
  const get = id => products().find(p => p.id === id);
  const shop = category => '#/shop?category=' + encodeURIComponent(category);
  const photo = (src, alt, eager) => `<img src="${esc(src)}" alt="${esc(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
  function productCard(p) {
    if (!p) return '';
    const price = window.SugarOffer.price(p.id, 'Accessory only');
    const offer = price === null || window.SugarOffer.holdNote(p.id) ? 'Studio study' : 'Accessory $' + price;
    return `<article class="bn-series-product"><a class="bn-piece-link" href="#/product/${esc(p.id)}"><span class="bn-series-product-image">${photo(p.image, '')}</span><div class="bn-series-product-copy"><h3>${esc(p.name)}</h3><span>${esc(p.variants?.[0]?.name || '')} · ${esc(offer)}</span></div></a></article>`;
  }
  const editorial = {
    belts:{ name:'Button Belts',line:'A circle at the waist.',text:'The buckle stays familiar. A blue screen slips onto the strap and shifts the focal point a few inches to the side.',image:'assets/edition-shop/belt-styled.webp',alt:'Blue Button on a dark belt threaded through denim'},
    chokers:{ name:'Digital Chokers',line:'A study in contrast.',text:'A cocoa polka-dot band holds a blue Button against the collar. The chain adjusts behind the neck.',image:'assets/edition-shop/choker-styled.webp',alt:'Aqua Button set in a polka-dot choker on an ivory shirt collar'},
    necklaces:{ name:'Button Necklaces',line:'At the end of a cord.',text:'A long cord, a textile heart, a loop of metal. Three ways of wearing a round screen close to the body.'},
    corsages:{ name:'Digital Corsages',line:'Pin it to the lapel.',text:'Pleated satin, denim offcuts and printed ribbons frame the face. Each corsage has its own construction and a place for the same small screen.',image:'assets/edition-shop/textile-styled.webp',alt:'A textile badge edged in silver on a charcoal lapel'},
    ties:{ name:'Button Ties',line:'Under the collar.',text:'A blush tie carries a round screen between rows of pearl-like beads. The center sits below the knot.'}
  };
  function crossNav(slug) {
    return `<nav class="bn-cross" aria-label="Explore other collections">${Object.entries(editorial).map(([key, edit]) => `<a href="#/collection/${key}" ${key === slug ? 'aria-current="page"' : ''}>${esc(edit.name)}</a>`).join('')}</nav>`;
  }
  function render(slug) {
    const d = definitions[slug], edit = editorial[slug];
    if (!d || !edit) return '<section class="bc-commerce bc-empty"><h1>Collection not found</h1><a class="bc-button" href="#/collections">Browse the collections</a></section>';
    const curated = d.single ? [d.single] : d.ids;
    const collectionAction = slug === 'corsages'
      ? '<a class="bc-inline-link" href="/digital-corsage/#customize">Personalize a corsage</a>'
      : '<a class="bc-inline-link" href="' + shop(d.category) + '">View all ' + esc(d.category.toLowerCase()) + '</a>';
    return `<div class="bc-commerce bn-collection">
      <nav class="bc-breadcrumb" aria-label="Breadcrumb"><a href="#/collections">Collections</a><span>/</span><span>${esc(edit.name)}</span></nav>
      <header class="bn-feature"><div class="bn-feature-img ${slug === 'ties' ? 'bn-still' : ''}">${photo(edit.image || d.image, edit.alt || d.alt,true)}</div>
      <div class="bn-feature-text"><p class="bc-kicker">The ${esc(d.category.toLowerCase())} edit</p><h1>${esc(edit.name)}</h1><p>${esc(edit.text)}</p>${collectionAction}</div></header>
      <section class="bn-curated"><div class="bc-section-heading"><h2>In this edit</h2></div><div class="bn-pieces">${curated.map(id => productCard(get(id))).join('')}</div>
      ${d.note ? `<p class="bn-note">${esc(d.note)}</p>` : ''}</section>
      <section class="bn-styling"><div><p class="bc-kicker">Styling notes</p><h2>${esc(edit.line)}</h2></div><div>${d.tips.map(tip=>`<details><summary>${esc(tip[0])}</summary><p>${esc(tip[1])}</p></details>`).join('')}<a class="bc-inline-link" href="#/lookbook?look=${slug}">See the lookbook</a></div></section>
      ${d.pair ? `<section class="bn-curated"><div class="bc-section-heading"><h2>To wear with it</h2></div><div class="bn-pieces">${d.pair.map(id=>productCard(get(id))).join('')}</div></section>` : ''}
      <div class="bc-shop-foot"><div><h2>Inside the frame</h2><p>Try your image on the round screen.</p></div><a class="bc-inline-link" href="#/studio">Open Studio</a></div>${crossNav(slug)}</div>`;
  }
  function renderIndex() {
    return `<article class="wardrobe-index">
      <header class="wardrobe-cover"><div class="wardrobe-title"><p class="wearbook-label">Collections</p><h1>The <em>wardrobe.</em></h1><p>At the waist, under the collar, on a cord. Find the piece that gives your Button a place in an outfit.</p></div>
        <figure class="wardrobe-objects" aria-label="Two pieces from the wardrobe">
          <img class="wardrobe-rosette" src="/assets/product-A20.jpg" alt="An ivory rosette with metallic trim and printed ticket ribbons." fetchpriority="high">
          <img class="wardrobe-pendant" src="/assets/product-B01.jpg" alt="A washed denim heart pendant on a cream cord." decoding="async">
        </figure></header>
      <nav class="wardrobe-list" aria-label="Wearable collections">${Object.entries(editorial).map(([slug, edit]) => `<a href="#/collection/${slug}"><span>${esc(definitions[slug].category)}</span><span>${esc(edit.line)}</span></a>`).join('')}</nav>
      <nav class="wearbook-turn" aria-label="Explore further"><a href="#/lookbook">See the looks on the body</a><a href="#/shop">Shop the collection</a></nav></article>`;
  }
  window.BineuCollections = { render, renderIndex, slugs: Object.keys(definitions) };
})();
