const cache = {};
const pathParts = location.pathname.split('/').filter(Boolean);
const currentLang = (pathParts[0] === 'en' || pathParts[0] === 'hu') ? pathParts[0] : 'es';
let current = currentLang;
async function setLang(lang) {
  if (!cache[lang]) {
    const url = new URL(`lang/${lang}.json`, document.baseURI);
    const response = await fetch(url.href, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Translation file not found: ${url.href}`);
    cache[lang] = await response.json();
  }
  const t = cache[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) el.textContent = t[key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (t[key] !== undefined) el.placeholder = t[key];
  });
  document.querySelectorAll('[data-lang]').forEach(button => {
    button.classList.toggle('active', button.dataset.lang === lang);
  });
  try { localStorage.setItem('voltex_lang', lang); } catch (e) {}
  current = lang;
}
document.querySelectorAll('[data-lang]').forEach(button => {
  button.addEventListener('click', () => setLang(button.dataset.lang).catch(console.error));
});
const quoteForm = document.getElementById('quoteForm');
if (quoteForm) quoteForm.addEventListener('submit', event => {
  event.preventDefault();
  alert((cache[current] || {}).form_success || 'Demo: az üzenet itt kerülne elküldésre.');
});
setLang(currentLang).catch(error => console.error('VOLTEX language loading failed:', error));
