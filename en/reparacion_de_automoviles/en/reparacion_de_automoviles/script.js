// The URL is the source of truth for the selected language.
const LANG = location.pathname.split('/').filter(Boolean).includes('hu') ? 'hu' : (location.pathname.split('/').filter(Boolean).includes('en') ? 'en' : 'es');
const ROOTS = { es: '/reparacion_de_automoviles/', en: '/en/reparacion_de_automoviles/', hu: '/hu/reparacion_de_automoviles/' };
const cache = {};
let current = LANG;
async function setLang(lang) {
  if (!['hu','en','es'].includes(lang)) return;
  if (!cache[lang]) { const response = await fetch(`lang/${lang}.json`, {cache:'no-store'}); if (!response.ok) throw new Error('Language file not found: '+lang); cache[lang] = await response.json(); }
  const t = cache[lang]; document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { const key=el.dataset.i18n; if (t[key] !== undefined) el.textContent=t[key]; });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { const key=el.dataset.i18nPlaceholder; if (t[key] !== undefined) el.placeholder=t[key]; });
  document.querySelectorAll('[data-lang]').forEach(button => button.classList.toggle('active', button.dataset.lang===lang));
  current=lang;
}
document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => { const target=button.dataset.lang; if(target!==LANG) location.href=ROOTS[target]; }));
setLang(LANG).catch(console.error);
const form=document.getElementById('quoteForm'); if(form) form.addEventListener('submit', event => { event.preventDefault(); alert((cache[current]||{}).form_success || 'Demo form'); });
