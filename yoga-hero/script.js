const languageButtons = [...document.querySelectorAll(".lang")];
const supportedLanguages = ["es", "en", "hu"];

async function setLanguage(lang) {
  if (!supportedLanguages.includes(lang)) lang = "es";
  try {
    const response = await fetch(`lang/${lang}.json`);
    if (!response.ok) throw new Error(`Language file unavailable: ${lang}`);
    const dictionary = await response.json();

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
        element.textContent = dictionary[key];
      }
    });

    document.documentElement.lang = lang;
    languageButtons.forEach((button) => {
      const active = button.dataset.lang === lang;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    try {
      localStorage.setItem("almaTierraHeroLanguage", lang);
    } catch (storageError) {
      // The selector remains usable even if local storage is unavailable.
    }
  } catch (error) {
    console.error("Could not load the selected language:", error);
  }
}

languageButtons.forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});

let initialLanguage = "es";
try {
  initialLanguage = localStorage.getItem("almaTierraHeroLanguage") || "es";
} catch (storageError) {
  // Default to Spanish if local storage is unavailable.
}
setLanguage(initialLanguage);

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
