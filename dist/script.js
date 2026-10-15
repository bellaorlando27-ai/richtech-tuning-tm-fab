const html = document.documentElement;
const dialog = document.querySelector('#contact-dialog');
const gallery = document.querySelector('#gallery-dialog');
const photos = [...document.querySelectorAll('.work-photo')];
let galleryIndex = 0;
const setLanguage = lang => {
  html.lang = lang;
  html.dataset.lang = lang;
  document.querySelectorAll('[data-en][data-es]').forEach(element => { element.textContent = element.dataset[lang]; });
  document.querySelectorAll('[data-set-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLang === lang)));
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
  galleryIndex = (index + photos.length) % photos.length;
  const photo = photos[galleryIndex];
  const image = document.querySelector('#gallery-image');
  image.src = photo.dataset.full;
  image.alt = photo.querySelector('img').alt;
  document.querySelector('#gallery-title').textContent = photo.dataset.caption;
  document.querySelector('#gallery-account').textContent = photo.dataset.account;
  document.querySelector('#gallery-post').href = photo.dataset.post;
  document.querySelector('#gallery-count').textContent = `${galleryIndex + 1} / ${photos.length}`;
}
photos.forEach((photo, index) => photo.addEventListener('click', () => { showPhoto(index); gallery.showModal(); }));
document.querySelector('#view-gallery').addEventListener('click', () => { showPhoto(0); gallery.showModal(); });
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
