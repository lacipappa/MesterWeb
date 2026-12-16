(() => {
  const supported = ['es', 'hu', 'en'];
  const buttons = [...document.querySelectorAll('[data-lang]')];
  const fallback = 'es';
  async function setLanguage(lang) {
    if (!supported.includes(lang)) lang = fallback;
    try {
      const response = await fetch(`lang/${lang}.json`, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`Language file not found: ${lang}`);
      const dict = await response.json();
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (Object.prototype.hasOwnProperty.call(dict, key)) el.textContent = dict[key];
      });
      document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
        const key = el.getAttribute('data-i18n-alt');
        if (dict[key]) el.setAttribute('alt', dict[key]);
      });
      document.querySelectorAll('[data-i18n-content]').forEach((el) => {
        const key = el.getAttribute('data-i18n-content');
        if (dict[key]) el.setAttribute('content', dict[key]);
      });
      if (dict.metaTitle) document.title = dict.metaTitle;
      document.documentElement.lang = lang;
      buttons.forEach((button) => {
        const active = button.dataset.lang === lang;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      try { localStorage.setItem('climanova-language', lang); } catch (_) {}
    } catch (error) {
      console.error('Could not load ClimaNova language:', error);
      if (lang !== fallback) setLanguage(fallback);
    }
  }
  buttons.forEach((button) => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
  let saved = fallback;
  try { saved = localStorage.getItem('climanova-language') || fallback; } catch (_) {}
  setLanguage(saved);
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
