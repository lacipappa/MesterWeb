const translations = {};
let currentLang = localStorage.getItem('dog_groomer_hero_lang') || 'es';

async function setLang(lang) {
  if (!['es', 'en', 'hu'].includes(lang)) lang = 'es';
  if (!translations[lang]) {
    try {
      const response = await fetch(`lang/${lang}.json`, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Could not load ${lang}.json`);
      translations[lang] = await response.json();
    } catch (error) {
      console.error('Language loading error:', error);
      return;
    }
  }

  const dictionary = translations[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n;
    if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
      element.textContent = dictionary[key];
    }
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((element) => {
    const key = element.dataset.i18nAlt;
    if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
      element.alt = dictionary[key];
    }
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
    const key = element.dataset.i18nAria;
    if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
      element.setAttribute('aria-label', dictionary[key]);
    }
  });
  document.querySelectorAll('[data-i18n-content]').forEach((element) => {
    const key = element.dataset.i18nContent;
    if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
      element.setAttribute('content', dictionary[key]);
    }
  });
  document.querySelectorAll('[data-lang]').forEach((button) => {
    const active = button.dataset.lang === lang;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  localStorage.setItem('dog_groomer_hero_lang', lang);
}

document.querySelectorAll('[data-lang]').forEach((button) => {
  button.addEventListener('click', () => setLang(button.dataset.lang));
});
setLang(currentLang);
