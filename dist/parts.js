(() => {
  const parts = window.richTechParts;
  const grid = document.querySelector('#parts-grid');
  const search = document.querySelector('#parts-search');
  const more = document.querySelector('#parts-more');
  const turboPreview = document.querySelector('#turbo-preview');
  const turboVideo = document.querySelector('#turbo-video');
  const filters = [...document.querySelectorAll('[data-parts-filter]')];
  const categories = { turbo: ['Turbo & boost', 'Turbo y presion'], suspension: ['Suspension', 'Suspension'], management: ['Engine management', 'Gestion de motor'], wiring: ['Harnesses', 'Arneses'] };
  const text = (en, es) => document.documentElement.lang === 'es' ? es : en;
  const languageIndex = () => document.documentElement.lang === 'es' ? 1 : 0;
  const element = (tag, className, content) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content) node.textContent = content;
    return node;
  };
  const icon = name => { const node = element('i'); node.dataset.lucide = name; return node; };
  const refreshIcons = () => window.lucide?.createIcons();
  let category = 'all';
  let limit = 8;
  let selected = null;
  let imageIndex = 0;
  let contactMode = false;

  const modal = element('dialog', 'parts-dialog');
  modal.id = 'parts-dialog';
  modal.setAttribute('aria-labelledby', 'part-title');
  const close = element('button', 'icon-button parts-close');
  close.type = 'button'; close.append(icon('x'));
  close.addEventListener('click', () => modal.close());
  const content = element('div', 'parts-modal-content');
  modal.append(close, content);
  document.body.append(modal);
  modal.addEventListener('click', event => {
    const rect = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) modal.close();
  });

  function render() {
    turboPreview.hidden = category !== 'turbo';
    if (turboPreview.hidden) turboVideo.pause();
    const query = search.value.trim().toLowerCase();
    const matches = parts.filter(part => (category === 'all' || category === part.category) && [part.brand, part.name, part.referenceParts || '', part.sku || '', ...part.description, ...part.note, ...categories[part.category]].join(' ').toLowerCase().includes(query));
    if (category === 'turbo') matches.sort((a, b) => Number(Boolean(b.vehicleSpecific)) - Number(Boolean(a.vehicleSpecific)));
    grid.replaceChildren();
    matches.slice(0, limit).forEach(part => {
      const card = element('article', 'part-card');
      const open = element('button', 'part-image');
      open.type = 'button';
      open.setAttribute('aria-label', text(`View ${part.name}`, `Ver ${part.name}`));
      const photo = element('img'); photo.src = part.images[0]; photo.alt = part.imageAlt || `${part.brand} ${part.name}`; if (part.imageWidth) { photo.width=part.imageWidth; photo.height=part.imageHeight; } photo.loading = 'lazy'; photo.decoding = 'async';
      open.append(photo, icon('expand'));
      if (part.imageRole === 'vehicle_reference') open.append(element('span', 'part-image-caption', text('Vehicle fitment illustration', 'Ilustracion de compatibilidad')));
      open.addEventListener('click', () => openPart(part));
      const copy = element('div', 'part-copy');
      copy.append(element('p', 'part-brand', part.brand));
      const heading = element('h3');
      const name = element('button', 'part-name', part.name); name.type = 'button'; name.addEventListener('click', () => openPart(part)); heading.append(name);
      copy.append(heading, element('p', 'part-summary', part.description[languageIndex()]), element('p', 'part-category', categories[part.category][languageIndex()]));
      if (part.unconfirmed) copy.append(element('p', 'part-confirm', text('Exact model: confirm with owner', 'Modelo exacto: consulta al propietario')));
      const buy = element('button', 'button part-inquire'); buy.type = 'button'; buy.append(icon('message-circle'), element('span', '', part.detailUrl ? text('Request a quote', 'Solicitar cotizacion') : text('Contact to purchase', 'Contactar para comprar')));
      buy.addEventListener('click', () => openPart(part, true));
      copy.append(buy); card.append(open, copy); grid.append(card);
    });
    more.hidden = matches.length <= limit;
    document.querySelector('#parts-empty').hidden = matches.length > 0;
    document.querySelector('#parts-count').textContent = text(`${Math.min(limit, matches.length)} of ${matches.length} parts`, `${Math.min(limit, matches.length)} de ${matches.length} piezas`);
    search.placeholder = text('Search parts', 'Buscar piezas'); search.setAttribute('aria-label', search.placeholder);
    refreshIcons();
  }

  function openPart(part, inquiry = false) {
    if (part.detailUrl) { window.location.href = part.detailUrl + (inquiry ? '#quote' : ''); return; }
    selected = part; imageIndex = 0; contactMode = inquiry;
    renderModal(); modal.showModal();
    if (inquiry) content.querySelector('.part-owner-contacts a').focus();
  }

  function renderModal() {
    if (!selected) return;
    close.setAttribute('aria-label', text('Close product', 'Cerrar producto'));
    content.replaceChildren();
    const heading = element('div', 'part-detail-heading');
    heading.append(element('p', 'part-brand', selected.brand));
    const title = element('h2', '', selected.name); title.id = 'part-title'; heading.append(title);
    content.append(heading);
    const detail = element('div', 'part-detail');
    const media = element('div', 'part-media');
    const picture = element('img', 'part-full-image'); picture.src = selected.images[imageIndex]; picture.alt = `${selected.brand} ${selected.name}, ${text('photo', 'foto')} ${imageIndex + 1}`;
    media.append(picture);
    if (selected.images.length > 1) {
      const thumbs = element('div', 'part-thumbnails');
      selected.images.forEach((src, index) => {
        const thumb = element('button'); thumb.type = 'button'; thumb.setAttribute('aria-label', text(`Photo ${index + 1}`, `Foto ${index + 1}`)); thumb.setAttribute('aria-pressed', String(imageIndex === index));
        const image = element('img'); image.src = src; image.alt = ''; thumb.append(image);
        thumb.addEventListener('click', () => {
          imageIndex = index; picture.src = src; picture.alt = `${selected.name}, ${text('photo', 'foto')} ${index + 1}`;
          [...thumbs.children].forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
          if (contactMode) updateInquiryLinks();
        }); thumbs.append(thumb);
      }); media.append(thumbs);
    }
    const info = element('div', 'part-information');
    info.append(element('p', 'part-description', selected.description[languageIndex()]), element('p', 'part-fitment', selected.note[languageIndex()]), element('p', 'part-pricing', text('Contact for pricing and availability. Fitment and the exact item are confirmed before purchase.', 'Consulta precio y disponibilidad. La compatibilidad y la pieza exacta se confirman antes de comprar.')));
    const inquiry = element('button', 'button primary part-contact-button'); inquiry.type = 'button'; inquiry.append(icon('message-circle'), element('span', '', text('Contact to purchase', 'Contactar para comprar')));
    inquiry.hidden = contactMode;
    inquiry.addEventListener('click', () => {
      contactMode = true; inquiry.hidden = true; contacts.hidden = false; updateInquiryLinks();
      contacts.querySelector('a').focus();
    });
    info.append(inquiry); detail.append(media, info); content.append(detail);
    if (selected.reference) {
      const reference = element('div', 'part-manufacturer');
      reference.append(element('p', '', text('Manufacturer reference kits: ', 'Kits de referencia del fabricante: ') + selected.referenceParts));
      const source = element('a', '', text('Garrett specifications & fitment', 'Especificaciones y aplicacion Garrett'));
      source.href = selected.reference; source.target = '_blank'; source.rel = 'noopener';
      reference.append(source); info.append(reference);
    }
    const contacts = element('section', 'part-owner-contacts'); contacts.hidden = !contactMode;
    contacts.setAttribute('aria-label', text('Contact the owners about this part', 'Contactar a los propietarios sobre esta pieza'));
    contacts.append(element('h3', '', text('Purchase inquiry', 'Consulta de compra')), element('p', 'part-inquiry-context', text(`Interested in ${selected.name}? Contact the team directly.`, `Te interesa ${selected.name}? Contacta al equipo directamente.`)));
    const businesses = element('div', 'part-owner-grid');
    [{name:'Rich Tech Tuning',phone:'305-548-0196',tel:'+13055480196',instagram:'richtech_tunning_llc',email:'Mr4rotor@icloud.com'}, {name:'TM Fab',phone:'908-399-0291',tel:'+19083990291',instagram:'tm__fab'}].forEach(owner => {
      const business = element('div', 'part-owner'); business.append(element('h4', '', owner.name));
      const call = element('a', 'part-call', owner.phone); call.href = `tel:${owner.tel}`; call.prepend(icon('phone')); business.append(call);
      const sms = element('a', 'button outline', text('Text about this item', 'Enviar mensaje')); sms.dataset.partSms = owner.tel; sms.append(icon('message-circle')); business.append(sms);
      if (owner.email) { const email = element('a', 'part-email', text('Email about this item', 'Enviar correo')); email.dataset.partEmail = owner.email; email.prepend(icon('mail')); business.append(email); }
      const instagram = element('a', 'part-instagram', `@${owner.instagram}`); instagram.href = `https://www.instagram.com/${owner.instagram}/`; instagram.target = '_blank'; instagram.rel = 'noopener'; business.append(instagram); businesses.append(business);
    });
    contacts.append(businesses); content.append(contacts);
    if (selected.category === 'turbo') {
      const video = element('a', 'part-video', text('Supplied turbo product video (MOV)', 'Video de productos turbo (MOV)')); video.href = '/assets/parts/turbo/product-video.mov'; video.target = '_blank'; video.rel = 'noopener'; content.append(video);
    }
    updateInquiryLinks(); refreshIcons();
  }

  function updateInquiryLinks() {
    const product = `${selected.brand} ${selected.name}${selected.images.length > 1 ? text(` (photo ${imageIndex + 1})`, ` (foto ${imageIndex + 1})`) : ''}`;
    const body = text(`Hi, I would like to purchase ${product}. Please confirm pricing, availability and fitment. My vehicle/engine: `, `Hola, quiero comprar ${product}. Por favor confirma precio, disponibilidad y compatibilidad. Mi vehiculo/motor: `);
    const page = 'https://tmfabrichtech.com/#parts';
    content.querySelectorAll('[data-part-sms]').forEach(link => { link.href = `sms:${link.dataset.partSms}?body=${encodeURIComponent(body + '\n' + page)}`; });
    content.querySelectorAll('[data-part-email]').forEach(link => { link.href = `mailto:${link.dataset.partEmail}?subject=${encodeURIComponent(text('Parts inquiry: ', 'Consulta de pieza: ') + product)}&body=${encodeURIComponent(body + '\n' + page)}`; });
  }

  filters.forEach(button => button.addEventListener('click', () => {
    category = button.dataset.partsFilter; limit = 8;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button))); render();
  }));
  search.addEventListener('input', () => { limit = 8; render(); });
  document.querySelector('#parts-reset').addEventListener('click', () => {
    search.value = ''; filters[0].click(); search.focus();
  });
  more.addEventListener('click', () => { limit += 8; render(); });
  document.addEventListener('site-language-change', () => { render(); if (modal.open) renderModal(); });
  render();
})();
