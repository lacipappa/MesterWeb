
(() => {
  const fallbackTranslations = {"es":{"brandSmall":"TEJADOS Y CUBIERTAS","navServices":"Servicios","navContact":"Contacto","topline":"CUBIERTAS · REPARACIÓN · IMPERMEABILIZACIÓN","heroKicker":"PROTECCIÓN DESDE LO MÁS ALTO","heroTitle":"Un buen tejado lo cambia todo.","heroText":"Reparamos, renovamos e impermeabilizamos cubiertas con soluciones adecuadas para cada edificio. Revisamos los puntos críticos y explicamos con claridad el trabajo que realmente necesita.","primaryCta":"Consultar mi tejado","secondaryCta":"Ver servicios","imageLabel":"CUIDADO EN CADA DETALLE","imageNote":"Protección para cada estación","contactEyebrow":"HABLEMOS DE SU CUBIERTA","phoneLabel":"LLAMAR","whatsappLabel":"WHATSAPP","emailLabel":"EMAIL","servicesKicker":"QUÉ PODEMOS HACER","servicesTitle":"Soluciones para su tejado","service1":"Reparación de tejados","service2":"Impermeabilización","service3":"Renovación de cubiertas","service4":"Canalones y mantenimiento","footerText":"Reparación, renovación e impermeabilización de tejados.","demoNote":"Datos de contacto ficticios para esta web de demostración."},"en":{"brandSmall":"ROOFS & ROOFING","navServices":"Services","navContact":"Contact","topline":"ROOFING · REPAIRS · WATERPROOFING","heroKicker":"PROTECTION FROM THE TOP DOWN","heroTitle":"A good roof changes everything.","heroText":"We repair, renew and waterproof roofs with solutions suited to each building. We check vulnerable areas and clearly explain the work your roof actually needs.","primaryCta":"Ask about my roof","secondaryCta":"View services","imageLabel":"CARE IN EVERY DETAIL","imageNote":"Protection through every season","contactEyebrow":"LET'S TALK ABOUT YOUR ROOF","phoneLabel":"CALL","whatsappLabel":"WHATSAPP","emailLabel":"EMAIL","servicesKicker":"HOW WE CAN HELP","servicesTitle":"Solutions for your roof","service1":"Roof repairs","service2":"Waterproofing","service3":"Roof renovation","service4":"Gutters and maintenance","footerText":"Roof repairs, renovation and waterproofing.","demoNote":"Fictional contact details for this demonstration website."},"hu":{"brandSmall":"TETŐFEDÉS ÉS TETŐJAVÍTÁS","navServices":"Szolgáltatások","navContact":"Kapcsolat","topline":"TETŐFEDÉS · JAVÍTÁS · VÍZSZIGETELÉS","heroKicker":"VÉDELEM FELÜLRŐL","heroTitle":"Egy jó tető mindent megváltoztat.","heroText":"Tetők javítását, felújítását és vízszigetelését végezzük az épülethez illő megoldásokkal. Ellenőrizzük a kritikus pontokat, és érthetően bemutatjuk, milyen munkára van valóban szükség.","primaryCta":"Érdeklődés a tetőről","secondaryCta":"Szolgáltatások","imageLabel":"GONDOSSÁG MINDEN RÉSZLETBEN","imageNote":"Védelem minden évszakban","contactEyebrow":"BESZÉLJÜNK A TETŐRŐL","phoneLabel":"TELEFON","whatsappLabel":"WHATSAPP","emailLabel":"E-MAIL","servicesKicker":"AMIBEN SEGÍTENI TUDUNK","servicesTitle":"Megoldások a tetőhöz","service1":"Tetőjavítás","service2":"Vízszigetelés","service3":"Tetőfelújítás","service4":"Ereszcsatorna és karbantartás","footerText":"Tetőjavítás, felújítás és vízszigetelés.","demoNote":"Fiktív elérhetőségek ehhez a bemutató weboldalhoz."}};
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
