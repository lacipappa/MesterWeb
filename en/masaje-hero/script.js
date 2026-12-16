const allowedLanguages = ["es", "en", "hu"];
let activeLanguage = "es";
async function setLanguage(language) {
  if (!allowedLanguages.includes(language)) language = "es";
  try {
    const response = await fetch(`lang/${language}.json`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load ${language}.json`);
    const dictionary = await response.json();
    document.documentElement.lang = language;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (Object.prototype.hasOwnProperty.call(dictionary, key)) element.textContent = dictionary[key];
    });
    document.querySelectorAll("[data-lang]").forEach((button) => {
      const selected = button.dataset.lang === language;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    activeLanguage = language;
    try { localStorage.setItem("almaSerenaHeroLang", language); } catch (_) {}
  } catch (error) {
    console.error("Language selection failed:", error);
  }
}
document.querySelectorAll("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});
try {
  const savedLanguage = localStorage.getItem("almaSerenaHeroLang");
  if (allowedLanguages.includes(savedLanguage)) activeLanguage = savedLanguage;
} catch (_) {}
const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();
setLanguage(activeLanguage);
