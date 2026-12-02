const html = document.documentElement;
const dialog = document.querySelector('#contact-dialog');
const gallery = document.querySelector('#gallery-dialog');
const photos = [...document.querySelectorAll('.work-photo')];
const galleryItems = window.richTechGallery;
const portfolioGrid = document.querySelector('#portfolio-grid');
const categoryNames = {
  wiring: ['Wiring', 'Cableado'], efi: ['EFI & tuning', 'EFI y calibracion'],
  engines: ['Engine details', 'Motores'], fabrication: ['Fabrication', 'Fabricacion'],
  builds: ['Builds & performance', 'Proyectos y rendimiento']
};
let currentCategory = 'all';
let visibleLimit = 12;
let activePhotos = galleryItems;
let galleryIndex = 0;
const setLanguage = lang => {
  html.lang = lang;
  html.dataset.lang = lang;
  document.querySelectorAll('[data-en][data-es]').forEach(element => { element.textContent = element.dataset[lang]; });
  document.querySelectorAll('[data-set-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLang === lang)));
  renderPortfolio();
  if (gallery.open) showPhoto(galleryIndex);
  document.dispatchEvent(new Event('site-language-change'));
  try { localStorage.setItem('rich-tech-language', lang); } catch {}
};
document.querySelectorAll('[data-set-lang]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.setLang)));
try { if (localStorage.getItem('rich-tech-language') === 'es') setLanguage('es'); } catch {}
document.querySelector('#year').textContent = new Date().getFullYear();
if (window.lucide) window.lucide.createIcons();

document.querySelectorAll('[data-contact]').forEach(button => button.addEventListener('click', () => {
  const isSpanish = html.lang === 'es';
  const mode = button.dataset.contact;
  document.querySelector('#dialog-title').textContent = mode === 'call'
    ? (isSpanish ? 'Llama a nuestro equipo.' : 'Call our team.')
    : (isSpanish ? 'Hablemos de tu proyecto.' : "Let's talk about your build.");
  document.querySelector('#dialog-context').textContent = button.dataset.service || (mode === 'appointment'
    ? (isSpanish ? 'Contactanos para consultar disponibilidad y solicitar una cita.' : 'Contact us to discuss availability and arrange your appointment.') : '');
  document.querySelectorAll('[data-contact-business]').forEach(item => item.classList.toggle('recommended', item.dataset.contactBusiness === button.dataset.business));
  dialog.showModal();
}));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());

function showPhoto(index) {
  galleryIndex = (index + activePhotos.length) % activePhotos.length;
  const photo = activePhotos[galleryIndex];
  const image = document.querySelector('#gallery-image');
  image.src = photo.full;
  image.alt = photo.alt;
  document.querySelector('#gallery-title').textContent = html.lang === 'es' ? photo.es : photo.title;
  document.querySelector('#gallery-account').textContent = photo.account || 'Rich Tech Tuning + TM Fab';
  const post = document.querySelector('#gallery-post');
  post.hidden = !photo.post;
  if (photo.post) post.href = photo.post;
  else post.removeAttribute('href');
  document.querySelector('#gallery-count').textContent = `${galleryIndex + 1} / ${activePhotos.length}`;
}
function openGallery(items, index) {
  activePhotos = items;
  showPhoto(index);
  gallery.showModal();
}
function renderPortfolio() {
  const filtered = galleryItems.filter(item => currentCategory === 'all' || item.category === currentCategory);
  const isSpanish = html.lang === 'es';
  const visibleItems = filtered.slice(0, visibleLimit);
  portfolioGrid.replaceChildren();
  visibleItems.forEach((item, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'portfolio-photo';
    button.dataset.photoId = item.id;
    button.dataset.category = item.category;
    button.setAttribute('aria-label', (isSpanish ? 'Ver foto: ' : 'View photo: ') + (isSpanish ? item.es : item.title));
    const frame = document.createElement('span');
    frame.className = 'portfolio-image';
    const image = document.createElement('img');
    image.src = item.thumb;
    image.alt = item.alt;
    image.loading = 'lazy';
    image.decoding = 'async';
    frame.append(image);
    const expand = document.createElement('i');
    expand.dataset.lucide = 'maximize-2';
    frame.append(expand);
    const caption = document.createElement('span');
    caption.className = 'portfolio-caption';
    const name = document.createElement('strong');
    name.textContent = isSpanish ? item.es : item.title;
    const category = document.createElement('small');
    category.textContent = categoryNames[item.category][isSpanish ? 1 : 0];
    caption.append(name, category);
    button.append(frame, caption);
    button.addEventListener('click', () => openGallery(filtered, index));
    portfolioGrid.append(button);
  });
  document.querySelector('#portfolio-count').textContent = isSpanish
    ? `${visibleItems.length} de ${filtered.length} fotos`
    : `${visibleItems.length} of ${filtered.length} photos`;
  document.querySelector('#load-gallery').hidden = visibleItems.length >= filtered.length;
  if (window.lucide) window.lucide.createIcons();
}
document.querySelectorAll('[data-gallery-filter]').forEach(button => button.addEventListener('click', () => {
  currentCategory = button.dataset.galleryFilter;
  visibleLimit = 12;
  document.querySelectorAll('[data-gallery-filter]').forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
  renderPortfolio();
}));
document.querySelector('#load-gallery').addEventListener('click', () => { visibleLimit += 12; renderPortfolio(); });
photos.forEach(photo => photo.addEventListener('click', () => {
  const index = galleryItems.findIndex(item => item.full === photo.dataset.full);
  if (index >= 0) openGallery(galleryItems, index);
}));
renderPortfolio();
document.querySelector('.gallery-close').addEventListener('click', () => gallery.close());
document.querySelector('.gallery-prev').addEventListener('click', () => showPhoto(galleryIndex - 1));
document.querySelector('.gallery-next').addEventListener('click', () => showPhoto(galleryIndex + 1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') { event.preventDefault(); showPhoto(galleryIndex - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); showPhoto(galleryIndex + 1); }
});
[dialog, gallery].forEach(modal => modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const rect = modal.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
}));
const menu = document.querySelector('.main-nav');
const toggle = document.querySelector('.menu-toggle');
toggle.addEventListener('click', () => {
  const expanded = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.setAttribute('aria-label', expanded ? 'Close menu' : 'Open menu');
  menu.classList.toggle('open', expanded);
});
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  menu.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open menu');
}));
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    menu.querySelectorAll('a').forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id));
  });
}, { rootMargin: '-15% 0px -60% 0px' });
document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
