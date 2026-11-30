(() => {
  'use strict';

  const notes = [
    {
      title: 'Personal is never finished.',
      text: 'Your favorite color changes. Your playlist changes. So does the way you want to show up. Button brings a changing digital center to your outfit. Button leaves room for the look you wear, the image you show, and an idea you make yourself.'
    },
    {
      title: 'Keep the human part.',
      text: 'A hand-sewn edge. A borrowed idea. A stranger asking, “What is that?” We care about the little things that start a conversation. As technology grows more capable, taste, care and human connection become even more worth keeping.'
    },
    {
      title: 'The next chapter is open.',
      text: 'We believe Vibe Making will become part of everyday life. Some people will work in fabric. Some in code. Many will do both. Our open-creation direction, including Agent Link, brings these people together around objects they can make their own. Technology keeps moving. The human part is worth carrying forward.'
    }
  ];

  const chapters = [
    ['brand', 'Brand story'],
    ['founder', 'Founder story'],
    ['studio', 'Who we are'],
    ['vision', 'Our vision'],
    ['collaborations', 'Collaborations'],
    ['company', 'Company brief']
  ];

  function companyBrief() {
    return `<article class="ba-publication ba-brief">
      <header class="ba-brief-top"><a href="#/about">About Sugar At</a><span>Company brief</span></header>
      <div class="ba-brief-title"><p class="ba-caption">Design · Craft · Code</p><h1>Sugar At<em>.</em></h1>
        <p>We put open hardware and creative tools into more hands. Our first product is a small screen you can wear.</p></div>
      <div class="ba-brief-body">
        <section><h2>Why we started.</h2><div><p>You can decide what a pendant looks like long before you know how to build a circuit. We want a jewelry designer to be able to decide what her next pendant <em>does</em>, too. A piece of gingham, a sketch or a line of code can all be the beginning of a wearable.</p><a href="#/about/founder">Read Roro’s founder story</a></div></section>
        <section><h2>What we make.</h2><div><p>The Button is the reusable round screen. The Shell is the piece that frames it and lets you wear it. Twist, our first Studio Shell, wraps that circle in four soft silicone corners. Our hand-sewn Digital Corsages use ribbon, beads or felt around the same screen. A Sugar Bit is a small program for the screen. Visitors can try the current collection in their browser.</p><div class="ba-links"><a href="#/shop">Explore Button + Twist</a><a href="#/play">Try the Sugar Bits</a></div></div></section>
        <section><h2>How it grows.</h2><div><p>The same Button can hold a different drawing, a new game or a different meaning for its wearer. A creator can start with a template, change how it responds, and share the source so someone else can build on it. A textile maker can design a new Shell around that same screen.</p><div class="ba-links"><a href="#/play/create">Start with a template</a><a href="#/community">Explore community projects</a></div></div></section>
        <section><h2>Who we build with.</h2><div><p>Our work with TiDB brings a character, Little T, to a wearable design study. The public project shows the co-branded backplate, packaging studies and the connected experience in development. The studio also works with designers, creators and brands on proposals of their own.</p><div class="ba-links"><a href="#/tidb">See the TiDB project</a><a href="#/collaborate">Work with the studio</a></div></div></section>
        <section><h2>Where we’re going.</h2><div><p>Our longer vision is for everyone to shape their own personal intelligence. Wearables give us a place to start with an object close to the body, small enough to carry, and open to changes in how it looks and behaves.</p><a href="#/about/vision">Read our vision</a></div></section>
      </div>
      <footer class="ba-brief-foot"><p>Partnerships, press and investor inquiries</p><a href="#/press">Press room &amp; brand assets</a><a href="mailto:hello@sugarat.ai?subject=Sugar%20At%20studio%20inquiry">hello@sugarat.ai</a></footer>
    </article>`;
  }

  function render(page, id) {
    if (id === 'company') return companyBrief();
    return `<article class="ba-publication">
      <header class="ba-hero">
        <p class="ba-caption">About Sugar At</p>
        <h1>Wear your <em>imagination.</em></h1>
        <div class="ba-frontispiece"><div class="ba-margin">
          <p>At Sugar At, a needle and a circuit board belong on the same worktable.</p>
          <nav aria-label="About chapters" class="ba-chapters">${chapters.map(([id, title]) => `<a href="#/about/${id}">${title}</a>`).join('')}</nav>
        </div>
        <figure class="ba-hero-photo"><img src="/assets/edition-stories/wear-your-imagination-rings.webp" width="1254" height="1254" fetchpriority="high" alt="Gloved hands point to Button rings and two textile charms clipped to a narrow blue belt."><figcaption>Button studies, worn by hand and at the waist.</figcaption></figure></div>
      </header>

      <section class="ba-opening ba-pad" id="ba-brand" aria-labelledby="ba-brand-title">
        <div><p class="ba-caption">Brand story</p><h2 id="ba-brand-title" tabindex="-1">A button is already personal.</h2></div>
        <div class="ba-prose"><p>We pin one to a jacket, thread one through a loop, or keep one from a garment we’ve worn out. A button can carry a little history before there’s any technology inside it.</p>
          <p>Our first answer is The Button, a small round screen you can dress. It can sit inside a beaded star, hold a drawing from a friend or run a piece of software you wrote. The person wearing it gets to decide what the finished object is.</p>
          <div class="ba-links"><a href="#/button">Meet The Button</a></div>
        </div>
      </section>

      <section class="ba-founder" id="ba-founder" aria-labelledby="ba-founder-title">
        <figure class="ba-book-plate"><img src="/assets/edition-stories/wearable-print.webp" width="1104" height="1380" alt="The Sugar At Wearable Screens print, with outlined lettering and a stitched gingham heart." loading="lazy" decoding="async"><figcaption>Wearable screens · Sugar At brand book</figcaption></figure>
        <div class="ba-founder-copy"><p class="ba-caption">Founder story</p>
          <div><h2 id="ba-founder-title" tabindex="-1">Roro<span>.</span></h2><p class="ba-founder-intro">Roro founded Sugar At around a question. <span class="ba-founder-question">We choose the clothes we wear and the things we hang on our bags. Why shouldn’t we have the same say in the technology we carry?</span></p></div>
          <div class="ba-founder-note"><p>Before Sugar At, Roro worked in consumer brand strategy and founded DEOTA, a creative community. At Sugar At she brought that interest in how people live and make things to a wearable object.</p><p>A teammate’s aunt sewed the first Digital Corsages. For Roro, those pieces raised a practical question. If someone can earn from sewing for the Button, could another maker do the same with a pattern or a screen of their own? <a href="#/community/cocoa-blush">See the ribbon corsage that started it.</a></p></div>
        </div>
      </section>

      <section class="ba-studio ba-pad" id="ba-studio" aria-labelledby="ba-studio-title">
        <div class="ba-studio-copy"><p class="ba-caption">Who we are</p><h2 id="ba-studio-title" tabindex="-1">Design, Craft, <em>Code.</em></h2>
          <div class="ba-prose"><p>Sugar At is a design-led, open-source consumer technology brand. Our first canvas is a screen you can wear.</p><p>Design starts with how a piece feels on the body. Craft gives it an edge, a fastening and a texture. Code lets its character change after it leaves the worktable.</p>
          <p>We’re building an open-source community where textile makers, screen artists and developers can work on the same object. A sewing pattern, an illustration and a firmware experiment can each be a way in.</p></div>
          <div class="ba-links"><a href="#/about/company">Read our company brief</a><a href="#/print-room">Open the original prints</a><a href="#/community">Meet the community</a><a href="/assets/edition-stories/sugar-at-brand-book.pdf">Read the brand book · PDF</a></div>
        </div>
        <figure class="ba-studio-photo"><img src="/assets/edition-home/in-motion.webp" width="1122" height="1402" loading="lazy" decoding="async" alt="A dancer turns on a basketball court wearing four different round screens on the sleeve of a denim jacket."><figcaption>In Motion · Button styling study</figcaption></figure>
      </section>

      <section class="ba-vision ba-pad" id="ba-vision" aria-labelledby="ba-vision-title">
        <div><p class="ba-caption">Our vision</p><h2 id="ba-vision-title" tabindex="-1">Personal intelligence,<br><em>made yours.</em></h2></div>
        <div class="ba-prose"><p>We already write, draw and make music with AI. At Sugar At, we want to put the making of AI itself in more people’s hands. You should have a say in how it shows up in your day and what it can do for you.</p>
          <p>We’re starting with wearable technology. A round screen, a Shell you can change, and tools for making the things that live on it. Our aim is for everyone to own and shape their own intelligence.</p>
          <div class="ba-notes">${notes.map(note => `<details><summary>${note.title}</summary><p>${note.text}</p></details>`).join('')}</div>
          <div class="ba-links"><a href="#/craft">Material studies</a><a href="#/making">How we make</a></div>
        </div>
      </section>

      <section class="ba-collabs ba-pad" id="ba-collaborations" aria-labelledby="ba-collaborations-title"><div><p class="ba-caption">Collaborations</p>
        <h2 id="ba-collaborations-title" tabindex="-1">What happens when another maker gets hold of it?</h2></div><div class="ba-prose"><p>With TiDB, we’re exploring how a character can live on a piece of hardware. For artists and brands, the starting point might be a collection, a shared drawing or an object made for a particular gathering.</p>
        <div class="ba-links"><a href="#/tidb">Sugar At × TiDB</a><a href="#/collaborate">Work with us</a></div></div>
      </section>
    </article>`;
  }

  function init(main, page, id, query, restoringPosition) {
    if (id === 'company' || !chapters.some(([key]) => key === id)) return;
    const title = main.querySelector('#ba-' + id + '-title');
    main.querySelector('.ba-chapters a[href="#/about/' + id + '"]')?.setAttribute('aria-current', 'location');
    if (restoringPosition) return;
    requestAnimationFrame(() => {
      if (!title?.isConnected) return;
      title.focus({preventScroll: true});
      title.scrollIntoView({block: 'start', behavior: 'instant'});
    });
  }

  window.SugarBrandAbout = {render, init};
})();
