const html = document.documentElement;
const buttons = [...document.querySelectorAll('[data-set-lang]')];
const dialog = document.querySelector('#contact-dialog');
const setLanguage = (lang) => {
  html.dataset.lang = lang;
  html.lang = lang;
  buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.setLang === lang)));
  try { localStorage.setItem('tm-fab-language', lang); } catch {}
};
buttons.forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.setLang)));
try { if (localStorage.getItem('tm-fab-language') === 'es') setLanguage('es'); } catch {}
document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelectorAll('.cta-row a, .mobile-contact-bar a').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const isCall = link.getAttribute('href').startsWith('tel:');
    dialog.dataset.mode = isCall ? 'call' : 'service';
    document.querySelector('#dialog-title').textContent = html.lang === 'es'
      ? (isCall ? 'Rich Tech Tuning and TM Fab' : 'Solicitar servicio')
      : (isCall ? 'Rich Tech Tuning and TM Fab' : 'Request Service');
    dialog.showModal();
  });
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) {
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
} });
