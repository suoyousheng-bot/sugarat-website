(() => {
  'use strict';

  const paths = {
    designer: {
      role: 'Designers', invitation: 'Design a Shell', title: 'Design a Shell.', button: 'Apply as a designer',
      intro: 'Bring a textile, a silhouette or a material experiment to the wearable screen.',
      brief: 'Tell us what you make and how you would turn it into a Shell. A collection, a prototype or a sketchbook is a good place to start.',
      image: 'edition-home/material.webp', alt: 'Blue gingham, satin and pleated ribbon around the edge of a round screen',
      subject: 'Designer application',
      fields: [
        {name: 'portfolio', label: 'Portfolio link', type: 'url', placeholder: 'https://', limit: 320},
        {name: 'discipline', label: 'What do you design?', type: 'select', options: ['Textiles & fashion', 'Jewelry & accessories', 'Objects & industrial design', 'Illustration & graphic design', 'Other']},
        {name: 'project', label: 'Your Shell idea', type: 'area', placeholder: 'What would you make, and what materials would you use?'}
      ],
      rights: 'I own the work I am sharing or have permission to share it.'
    },
    creator: {
      role: 'Creators', invitation: 'Style or play with the Button', title: 'Share your take.', button: 'Apply as a creator',
      intro: 'Show your audience how you wear, style or play with the Button.',
      brief: 'Share a channel and a piece of work you are proud of. We would love to see how you bring objects, style or games into your world.',
      image: 'heart-campaigns/side-a-3.webp', alt: 'A listener leaves the record shop with a wearable screen pinned to her black jacket',
      subject: 'Creator / influencer application',
      fields: [
        {name: 'channel', label: 'Primary social link', type: 'url', placeholder: 'https://', limit: 320},
        {name: 'audience', label: 'Who follows your work?', placeholder: 'Your community, interests or location', limit: 160},
        {name: 'example', label: 'Example of your work (optional)', type: 'url', placeholder: 'https://', optional: true, limit: 320},
        {name: 'project', label: 'What would you like to make?', type: 'area', placeholder: 'A styling story, a video, a Sugar Bit or something else.'}
      ]
    },
    brand: {
      role: 'Brands', invitation: 'Develop a brand edition', title: 'Build a brand edition.', button: 'Pitch a collaboration',
      intro: 'Bring a brand, an artist or a community into a shared Sugar At edition.',
      brief: 'Have a collection or campaign in mind? Tell us about the people, project and timing. For team badges in an existing Shell, start with team customization.',
      image: 'edition-shop/textile-construction.webp', alt: 'Front and back of a stitched lapel fitting with its pin and cream-colored screen frame',
      subject: 'Brand collaboration inquiry',
      fields: [
        {name: 'company', label: 'Company or brand', autocomplete: 'organization', limit: 120},
        {name: 'quantity', label: 'Estimated quantity', type: 'select', options: ['Still exploring','Under 100','100–199','200–299','300 or more']},
        {name: 'timing', label: 'Ideal timing (optional)', placeholder: 'A launch date, event or season', optional: true, limit: 100},
        {name: 'budget', label: 'Budget range (optional)', placeholder: 'Include currency', optional: true, limit: 100},
        {name: 'project', label: 'Your project', type: 'area', placeholder: 'Tell us what you envision and who it is for.'}
      ]
    },
    contact: {
      role: 'Contact', title: 'Write to the studio.', button: 'Contact the team',
      intro: 'Get in touch about your device, an order, press or a general question.',
      brief: 'Choose a subject and tell us what you need. Add an order reference or device model if it helps us understand your question.',
      image: 'edition-stories/press-pin.webp', alt: 'A small round Sugar At screen pinned to a jacket lapel',
      subject: 'Studio inquiry',
      fields: [
        {name: 'topic', label: 'Subject', type: 'select', options: [['support','Product & order support'],['press','Press'],['collaboration','General studio inquiry'],['privacy','Privacy request']]},
        {name: 'project', label: 'Message', type: 'area', placeholder: 'How can we help?'}
      ]
    }
  };
  const photo = (file, alt, lazy = true) => `<img src="/assets/${file}" alt="${alt}" ${lazy ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async">`;
  const formLink = (key, label, style = 'hp-link') => `<a class="${style}" href="#/collaborate/${key}">${label}</a>`;

  function overview() {
    return `<article class="hp-partners">
      <header class="hp-atelier">
        <p class="hp-kicker">Collaborate</p>
        <h1>Work <em>with us.</em></h1>
        <div class="hp-atelier-sheet">
          <figure class="hp-specimen">${photo('craft-star.webp','A hand holds a mint and pink star-shaped Shell sewn from ribbon and beads, with a round screen at its center.',false)}<figcaption>Ribbon, beads and a Button. A Shell from our worktable.</figcaption></figure>
          <div class="hp-invitations"><p class="hp-lede">A wearable screen has room for a pattern maker, a musician, a whole label.</p>
            <nav aria-label="Collaboration applications">${['designer','creator','brand'].map(key => `<a href="#/collaborate/${key}"><span>${paths[key].role}</span><strong>${paths[key].invitation}</strong></a>`).join('')}</nav>
          </div>
        </div>
      </header>
      <div class="hp-desk"><p>Ordering 100 or more Buttons for a team or event? <a class="hp-link" href="#/corporate">Team editions</a></p><p>Press, orders or another question? ${formLink('contact','Contact the studio')}</p></div>
      <section class="hp-case">
        <figure>${photo('tidb-edition/backplate-proof.webp','The Sugar At and TiDB print proofs side by side, with different center marks and matching inscriptions around the rim.')}<figcaption>Studio proof · Backplate artwork</figcaption></figure>
        <div><p class="hp-kicker">Partner design study</p><h2>Sugar At <span>×</span> TiDB</h2><p>TiDB’s mark on a silver backplate. Four color studies for the box.</p><a class="hp-light-link" href="#/tidb">Inside the TiDB edition</a></div>
      </section>
    </article>`;
  }

  function inputField(field) {
    const required = field.optional ? '' : 'required';
    const id = 'hp-field-' + field.name;
    let element;
    if (field.type === 'select') {
      element = `<select id="${id}" name="${field.name}" ${required}><option value="">Choose an option</option>${field.options.map(option => {
        const [value, label] = Array.isArray(option) ? option : [option, option];
        return `<option value="${value}">${label}</option>`;
      }).join('')}</select>`;
    } else if (field.type === 'area') {
      element = `<textarea id="${id}" name="${field.name}" rows="4" maxlength="1800" placeholder="${field.placeholder}" ${required}></textarea>`;
    } else {
      element = `<input id="${id}" type="${field.type || 'text'}" name="${field.name}" maxlength="${field.limit || 120}" autocomplete="${field.autocomplete || 'off'}" ${field.placeholder ? `placeholder="${field.placeholder}"` : ''} ${required}>`;
    }
    return `<div class="hp-field"><label for="${id}">${field.label}</label>${element}</div>`;
  }

  function detail(key) {
    const entry = paths[key];
    return `<article class="hp-partners hp-detail">
      <aside class="hp-overview"><a class="hp-link" href="#/collaborate">Back to Collaborate</a>
        <p class="hp-kicker">${entry.role}</p><h1>${entry.title}</h1><p class="hp-lede">${entry.brief}</p>
        ${key === 'brand' ? '<a class="hp-link hp-team-link" href="#/corporate">Customize for your team</a>' : ''}
        <figure>${photo(entry.image,entry.alt,false)}</figure>
      </aside>
      <section class="hp-form-panel" aria-label="${entry.subject}">
        <h2>${key === 'contact' ? 'Your message' : 'Your proposal'}</h2>
        <form data-intake-form="contact" data-hp-form="${key}">
          ${key === 'contact' ? '' : '<input type="hidden" name="topic" value="partnership-' + key + '">'}
          <input type="hidden" name="message">
          <div class="hp-pair">${inputField({name:'name',label:'Your name',autocomplete:'name',limit:70})}${inputField({name:'email',label:'Reply email',autocomplete:'email',type:'email',limit:254})}</div>
          ${entry.fields.map(inputField).join('')}
          ${entry.rights ? `<label class="hp-consent"><input type="checkbox" name="rights" required><span>${entry.rights}</span></label>` : ''}
          <p class="hp-fine">The studio will use your email to reply. <a class="hp-link" href="#/privacy">Privacy</a></p>
          <p class="hp-availability" data-si-availability aria-live="polite" hidden></p>
          <div class="hp-actions"><button class="hp-primary" type="submit">${key === 'contact' ? 'Send inquiry' : 'Send proposal'}</button><button class="hp-link" type="button" data-si-download>Download a copy</button></div>
          <p data-si-feedback class="hp-feedback" role="status"></p>
          <p class="hp-email">Prefer email? <a class="hp-link" href="mailto:hello@sugarat.ai">hello@sugarat.ai</a></p>
        </form>
      </section>
    </article>`;
  }

  function render(page, id) {
    if (page !== 'collaborate') return '';
    return Object.hasOwn(paths, id) ? detail(id) : overview();
  }

  function init(main, page) {
    if (page !== 'collaborate') return;
    const form = main.querySelector('[data-hp-form]');
    if (!form) return;
    const entry = paths[form.dataset.hpForm];
    function prepareMessage() {
      const lines = [entry.subject];
      for (const field of entry.fields) {
        if (field.name === 'topic') continue;
        const value = form.elements.namedItem(field.name).value.trim();
        if (value) lines.push(field.label.replace(' (optional)', '') + ': ' + value);
      }
      if (entry.rights && form.elements.rights.checked) lines.push(entry.rights);
      form.elements.message.value = lines.join('\n\n');
    }
    form.addEventListener('input', event => event.target.setCustomValidity?.(''));
    form.addEventListener('submit', event => {
      for (const control of form.querySelectorAll('input[required]:not([type="checkbox"]),textarea[required]')) {
        if (control.value.trim()) continue;
        control.setCustomValidity('Please enter a value for this field.');
        control.reportValidity();
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      prepareMessage();
    }, {capture:true});
    form.querySelector('[data-si-download]').addEventListener('click',prepareMessage,{capture:true});
    window.SugarIntake.init('contact');
  }

  window.HeartPartners = {render, init};
})();
