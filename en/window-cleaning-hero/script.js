const dictionaries = {};
const supported = ['hu', 'en', 'es'];
async function setLanguage(language) {
  const chosen = supported.includes(language) ? language : 'hu';
  try {
    if (!dictionaries[chosen]) {
      const response = await fetch(`./lang/${chosen}.json`, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Could not load ${chosen}.json (${response.status})`);
      dictionaries[chosen] = await response.json();
    }
    const dictionary = dictionaries[chosen];
    document.documentElement.lang = chosen;
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.dataset.i18n;
      if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
        element.textContent = dictionary[key];
      }
    });
    document.title = dictionary.meta_title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = dictionary.meta_desc;
    document.querySelectorAll('[data-lang]').forEach((button) => {
      const active = button.dataset.lang === chosen;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    try { localStorage.setItem('clearview-hero-language', chosen); } catch (_) { /* storage may be disabled */ }
  } catch (error) {
    console.error('Language selection failed:', error);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-lang]').forEach((button) => {
    button.addEventListener('click', () => setLanguage(button.dataset.lang));
  });
  let saved = 'hu';
  try { saved = localStorage.getItem('clearview-hero-language') || 'hu'; } catch (_) { /* use default */ }
  setLanguage(saved);
});
