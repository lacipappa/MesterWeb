const languageButtons = [...document.querySelectorAll(".lang")];
const supportedLanguages = ["hu", "en", "es"];

async function setLanguage(lang) {
  if (!supportedLanguages.includes(lang)) lang = "hu";
  try {
    const response = await fetch("./lang/" + lang + ".json", { cache: "no-cache" });
    if (!response.ok) throw new Error("Language file unavailable: " + lang);
    const dictionary = await response.json();

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (Object.prototype.hasOwnProperty.call(dictionary, key)) {
        element.textContent = dictionary[key];
      }
    });

    document.title = dictionary.pageTitle || document.title;
    document.documentElement.lang = lang;
    languageButtons.forEach((button) => {
      const active = button.dataset.lang === lang;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    try {
      localStorage.setItem("renew-furniture-hero-language", lang);
    } catch (storageError) {
      // Language switching remains available without local storage.
    }
  } catch (error) {
    console.error("Could not load the selected language:", error);
  }
}

languageButtons.forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});

let initialLanguage = "hu";
try {
  initialLanguage = localStorage.getItem("renew-furniture-hero-language") || "hu";
} catch (storageError) {
  // Default to Hungarian when local storage is unavailable.
}
setLanguage(initialLanguage);

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
