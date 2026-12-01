const translations = {};
let currentLanguage = 'es';

async function setLanguage(language) {
  const allowed = ['es', 'hu', 'en'];
  if (!allowed.includes(language)) language = 'es';
  if (!translations[language]) {
    try {
      const response = await fetch(`lang/${language}.json`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not load ${language}.json`);
      translations[language] = await response.json();
    } catch (error) {
      console.error('Language loading error:', error);
      return;
    }
  }
  const words = translations[language];
  document.documentElement.lang = language;
  document.title = words.meta_title || 'Roble & Alma';
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n;
    if (Object.prototype.hasOwnProperty.call(words, key)) element.textContent = words[key];
  });
  document.querySelectorAll('[data-lang]').forEach((button) => {
    const active = button.dataset.lang === language;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
  currentLanguage = language;
  try { localStorage.setItem('carpinteriaHeroLang', language); } catch (error) { /* storage may be unavailable */ }
}

document.querySelectorAll('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
});
document.getElementById('year').textContent = new Date().getFullYear();
try { currentLanguage = localStorage.getItem('carpinteriaHeroLang') || 'es'; } catch (error) { currentLanguage = 'es'; }
setLanguage(currentLanguage);
