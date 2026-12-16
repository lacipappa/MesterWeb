
(() => {
  const fallbackTranslations = {"es":{"brandSub":"YOGA STUDIO","navSchedule":"Horarios","navClasses":"Clases","navContact":"Contacto","eyebrow":"MOVIMIENTO · RESPIRACIÓN · CALMA","heroTitle":"Vuelve a tu propio ritmo.","heroText":"Un espacio acogedor para moverte, respirar y reconectar contigo. Clases cercanas, grupos reducidos y opciones para todos los niveles.","heroCta":"Ver horarios","heroNote":"TU PRÁCTICA, SIN PRISAS","classTitle":"Encuentra tu práctica","class1":"Flow esencial","class1Duration":"60 MIN","class2":"Yin y calma","class2Duration":"75 MIN","class3":"Movilidad suave","class3Duration":"50 MIN","scheduleEyebrow":"EN LA ESTERA ESTA SEMANA","mon":"LUNES","tue":"MARTES","thu":"JUEVES","sat":"SÁBADO","weekend":"Práctica de fin de semana","contactEyebrow":"HABLEMOS DE TU PRÁCTICA","phoneLabel":"LLAMAR","whatsappLabel":"ESCRIBIR POR WHATSAPP","emailLabel":"ENVIAR EMAIL","footerText":"Movimiento, respiración y calma a tu ritmo.","demoNote":"Web de demostración. El teléfono, WhatsApp y correo son datos ficticios."},"en":{"brandSub":"YOGA STUDIO","navSchedule":"Schedule","navClasses":"Classes","navContact":"Contact","eyebrow":"MOVEMENT · BREATH · CALM","heroTitle":"Find your own rhythm again.","heroText":"A welcoming space to move, breathe and reconnect with yourself. Friendly classes, small groups and options for every level.","heroCta":"View the schedule","heroNote":"YOUR PRACTICE, AT YOUR PACE","classTitle":"Find your practice","class1":"Essential flow","class1Duration":"60 MIN","class2":"Yin and calm","class2Duration":"75 MIN","class3":"Gentle mobility","class3Duration":"50 MIN","scheduleEyebrow":"ON THE MAT THIS WEEK","mon":"MONDAY","tue":"TUESDAY","thu":"THURSDAY","sat":"SATURDAY","weekend":"Weekend practice","contactEyebrow":"LET'S TALK ABOUT YOUR PRACTICE","phoneLabel":"CALL","whatsappLabel":"MESSAGE ON WHATSAPP","emailLabel":"SEND AN EMAIL","footerText":"Movement, breath and calm at your pace.","demoNote":"Demonstration website. The phone, WhatsApp and email details are fictional."},"hu":{"brandSub":"JÓGASTÚDIÓ","navSchedule":"Órarend","navClasses":"Órák","navContact":"Kapcsolat","eyebrow":"MOZGÁS · LÉGZÉS · NYUGALOM","heroTitle":"Találj vissza a saját ritmusodhoz.","heroText":"Barátságos tér a mozgáshoz, a légzéshez és az önmagaddal való kapcsolódáshoz. Kis létszámú órák, minden tudásszint számára.","heroCta":"Órarend megtekintése","heroNote":"A TE GYAKORLÁSOD, SIETSÉG NÉLKÜL","classTitle":"Találd meg a hozzád illő órát","class1":"Alap flow","class1Duration":"60 PERC","class2":"Yin és nyugalom","class2Duration":"75 PERC","class3":"Kímélő mobilitás","class3Duration":"50 PERC","scheduleEyebrow":"E HETI ÓRAREND","mon":"HÉTFŐ","tue":"KEDD","thu":"CSÜTÖRTÖK","sat":"SZOMBAT","weekend":"Hétvégi gyakorlás","contactEyebrow":"BESZÉLJÜNK A GYAKORLÁSRÓL","phoneLabel":"TELEFON","whatsappLabel":"ÜZENET WHATSAPPON","emailLabel":"E-MAIL KÜLDÉSE","footerText":"Mozgás, légzés és nyugalom a saját tempódban.","demoNote":"Bemutató weboldal. A telefon, WhatsApp és e-mail fiktív elérhetőség."}};
  const languageButtons = [...document.querySelectorAll(".lang")];
  const supportedLanguages = ["es", "en", "hu"];

  async function setLanguage(lang) {
    if (!supportedLanguages.includes(lang)) lang = "es";
    let dictionary = fallbackTranslations[lang];
    try {
      const response = await fetch("./lang/" + lang + ".json", { cache: "no-cache" });
      if (response.ok) dictionary = await response.json();
    } catch (error) {}
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (Object.prototype.hasOwnProperty.call(dictionary, key)) element.textContent = dictionary[key];
    });
    document.documentElement.lang = lang;
    languageButtons.forEach((button) => {
      const active = button.dataset.lang === lang;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    try { localStorage.setItem("hero-language-" + location.pathname, lang); } catch (error) {}
  }

  languageButtons.forEach((button) => button.addEventListener("click", () => setLanguage(button.dataset.lang)));
  let initialLanguage = "es";
  try { initialLanguage = localStorage.getItem("hero-language-" + location.pathname) || "es"; } catch (error) {}
  setLanguage(initialLanguage);
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
