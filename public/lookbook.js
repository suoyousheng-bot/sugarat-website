(function(){
  'use strict';
  const looks=[
    {id:'belts',no:'01',name:'A little off-center.',label:'THE LAYERED LOOK',image:'assets/product-C05.webp?v=sugarat14',alt:'Three colorful digital button belts layered over denim',title:'START WITH<br>THE WAIST.',intro:'A plain tee. Familiar denim. One unexpected detail that pulls the whole look together.',notes:[['Keep one thing quiet.','Let denim or a solid top give the bright circular centers room to stand out.'],['Try one before three.','Start with a single focal point; use the stacked styling as inspiration when you want more.']],product:'P26',productName:'Button Belt',series:'belts',tone:'mint'},
    {id:'necklaces',no:'02',name:'Your everyday plus-one.',label:'THE PERSONAL PIECE',image:'assets/product-C06.webp?v=sugarat14',alt:'Pink digital button necklace styled with a lace top and layered jewelry',title:'ONE BUTTON.<br>YOUR WHOLE MOOD.',intro:'Pink against lace, a simple cord among favorite chains. An everyday piece with a playful center.',notes:[['Mix the familiar.','A graphic button can sit beside the jewelry you already reach for.'],['Leave a little space.','Use different necklace lengths so the circular face remains visible.']],product:'P13',productName:'Button Necklace',series:'necklaces',tone:'pink'},
    {id:'chokers',no:'03',name:'Close, but never quiet.',label:'THE FACE-FRAMING DETAIL',image:'assets/product-C07.webp?v=sugarat14',alt:'Cocoa polka-dot choker with a blue round screen',title:'A SMALL<br>STATEMENT.',intro:'Chocolate dots, a blue center and a clean neckline. Contrast does most of the work.',notes:[['Frame the color.','Try a simple neckline and let the fabric band make its own silhouette.'],['Echo one detail.','Pick up the blue in a ring, nail color or bag rather than matching the entire outfit.']],product:'P15',productName:'Digital Choker',series:'chokers',tone:'blue'},
    {id:'corsages',no:'04',name:'A reason to look closer.',label:'THE EXPRESSIVE ACCENT',image:'assets/product-C04.webp?v=sugarat14',alt:'Colorful digital ribbon rosettes styled against a dark top',title:'GIVE THE<br>RIBBON ROOM.',intro:'A familiar rosette becomes a small canvas. The ribbons draw the eye; the screen changes what it finds.',notes:[['Start with a solid.','A dark top makes light ribbons and colorful centers easier to see.'],['Let it move.','Keep nearby jewelry simple so the layered ribbons remain the focus of the look.']],product:'P11',productName:'Button Rosettes',series:'corsages',tone:'yellow'},
    {id:'ties',no:'05',name:'Loosen the rules.',label:'THE UNEXPECTED FINISH',image:'assets/product-B09.jpg?v=sugarat14',alt:'Blush digital tie with pearl-like bead details',title:'A DIFFERENT<br>KIND OF TIE.',intro:'Blush fabric and a beaded center turn a familiar dress code into a styling possibility.',notes:[['Try a soft contrast.','Pair the blush palette with a plain white shirt or a charcoal layer.'],['Make it the focus.','Give the center space; you can keep the rest of the jewelry understated.']],product:'P23',productName:'Pearl Tie',series:'ties',tone:'pink'},
    {id:'phone',no:'06',name:'Your phone has a plus-one.',label:'THE POCKET-SIZED POSSIBILITY',image:'assets/phone.webp?v=sugarat14',alt:'A digital Button styling concept on a phone back with a dress-up character',title:'A TINY WORLD.<br>WITH YOU.',intro:'A changing character, a matching standby, an image that feels like you. A small second canvas beside the phone you already carry.',notes:[['Match the mood.','Try the same color family across the case, the textile frame and the screen.'],['Make the screen personal.','Explore a character or your own artwork in the Button screen preview.']],product:null,productName:'Explore the Sugar At Button',series:null,tone:'blue',note:'Phone-back styling is a concept. Attachment method, case fit and charging compatibility still need physical validation.'}
  ];
  const detailEdit = [
    {image:'product-A20.jpg',product:'P05-ticket',name:'Ticket Rosette',caption:'A souvenir, reimagined.',alt:'Silver and ivory receipt-ribbon rosette with a round digital center'},
    {image:'product-A14.jpg',product:'P04',name:'Wild Rosette',caption:'Olive, texture, a little drama.',alt:'Olive jacquard rosette with a pearl-like frame around its circular center'},
    {image:'product-A15.jpg',product:'P17',name:'Night Star',caption:'A darker kind of sparkle.',alt:'Deep red and black beaded star charm with a circular center'},
    {image:'product-B12.jpg',product:'P21',name:'Soft Button / Mint',caption:'Keep the detail quiet.',alt:'Pale mint fabric circular frame with tiny brown dots'},
    {image:'product-B15.jpg',product:'P21',name:'Soft Button / Blue Check',caption:'A familiar pattern. A new center.',alt:'Blue gingham fabric frame around a blue circular center'},
    {image:'product-D03.jpg',product:'P29',name:'Blue Leaf',caption:'Color you can feel.',alt:'Pale blue and violet embroidered leaf-shaped charm with a round digital center'}
  ];
  looks.splice(1,0,{
    id:'textile',name:'Textile Badge',image:'assets/edition-shop/textile-styled.webp',
    alt:'The cream textile badge pinned upright on a dark jacket',intro:'A square of cream cloth, one line of silver trim, a circle in the middle. The pin anchors the badge just above the pocket.',
    notes:[['Place the pin.','Pin it over a firm layer so the frame sits flat.'],['Show the edge.','A dark lapel brings out the stitching and silver trim.']],
    product:'P10',productName:'Textile Badge',series:'corsages'
  });
  const names = {belts:'At the waist',textile:'On the lapel',necklaces:'On a cord',chokers:'At the collar',corsages:'In ribbons',ties:'Below the knot',phone:'Against a phone case'};
  function details() {
    return `<section class="lb-edit"><div class="bc-section-heading"><h2>Closer details</h2><a class="bc-inline-link" href="#/shop">The wardrobe</a></div><div class="lb-details-grid">${detailEdit.map(x=>`<a href="#/product/${x.product}"><div><img src="assets/${x.image}" alt="${x.alt}" loading="lazy"></div><h3>${x.name}</h3></a>`).join('')}</div></section>`;
  }
  function render() {
    return `<div class="bc-commerce lb-book"><header class="lb-cover"><div><h1>Ways to wear</h1><p>The Button on a lapel, at a collar and through a belt loop. A styling notebook from the Sugar At wardrobe.</p></div>
      <nav aria-label="Lookbook index">${looks.map(l=>`<a href="#/lookbook?look=${l.id}">${names[l.id]}</a>`).join('')}</nav></header>
      <div class="lb-looks">${looks.map((l,i)=>`<article id="look-${l.id}" class="lb-look ${l.id==='ties'?'lb-still':''}">
        <figure><img src="${l.image}" alt="${l.alt}" loading="${i===0?'eager':'lazy'}" decoding="async"></figure>
        <div class="lb-look-copy"><p class="bc-kicker">${l.product ? l.productName : 'Phone styling study'}</p><h2>${names[l.id]}</h2>
          <p>${l.intro}</p>
          <div class="lb-notes">${l.notes.map(n=>`<details><summary>${n[0]}</summary><p>${n[1]}</p></details>`).join('')}</div>
          <a class="bc-inline-link" href="${l.product?'#/product/'+l.product:'#/button'}">${l.product?'View '+l.productName:'Explore the Button'}</a>
          ${l.series ? `<a href="#/collection/${l.series}" class="lb-related-series">The ${l.series} edit</a>` : ''}
          ${l.note?`<p class="bn-note">${l.note}</p>`:''}
        </div></article>`).join('')}</div>${details()}
        <div class="bc-shop-foot"><div><h2>A piece of your own</h2><p>Send the studio an idea for the next cover.</p></div><a href="#/wish" class="bc-inline-link">Make a wish</a></div></div>`;
  }
  window.BineuLookbook={render};
})();
