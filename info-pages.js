const L=['hu','en','es'];
const pathLanguage=(location.pathname.match(/^\/(en|hu)(?:\/|$)/)||[])[1]||'es';
const requestedLanguage=new URLSearchParams(location.search).get('lang');
if(pathLanguage==='es' && (requestedLanguage==='en'||requestedLanguage==='hu')){const p=new URLSearchParams(location.search);p.delete('lang');const tail=(location.pathname==='/'||location.pathname==='/index.html'?'':location.pathname.replace(/^\//,''));const target='/'+requestedLanguage+'/'+tail;location.replace(target+(p.toString()?'?'+p.toString():'')+location.hash);}
const lang=pathLanguage;

const T={
hu:{
back:'← Főoldal',
nav_programs:'Windows-programok',
nav_crm:'Digitális rendszerek',
contact:'Kapcsolat',
sources:'Képforrások',
meta_title:'Laszlo-MesterWeb – Modern weboldalak vállalkozásoknak',
meta_description:'A Laszlo-MesterWeb modern, gyors és mobilbarát weboldalakat készít kisvállalkozásoknak és helyi szolgáltatóknak.',
topbar_text:'MODERN WEBOLDALAK KISVÁLLALKOZÁSOKNAK',
topbar_link:'Egyeztessünk a projektjéről →',
nav_services:"Services",
nav_examples:"Examples",
nav_trial:"Website trial",
nav_why:"Why Laszlo-MesterWeb?",
nav_process:"How it works",
nav_about:"About",
nav_faq:"FAQ",
nav_contact:"Contact",
nav_cta:"Contact",
footer_desc:'Modern weboldalak kisvállalkozásoknak.',
footer_menu:'Menü',
footer_choice:'Landing vagy weboldal?',
footer_whatsapp:'WhatsApp – csak üzenet',
footer_sources:'Képforrások',
credit_note:'Képforrások és fotósok megtekintése →',
footer_copy:'© 2026 Laszlo-MesterWeb – Weboldalak vállalkozásoknak',
footer_demo:'Bemutató weboldal – a tartalom és az elérhetőségek később személyre szabhatók.',
consult_3_title:'Egyeztetés az Ön igényeiről',
trial_examples_link:'Minták megtekintése →',
nav_quote_builder:"Árajánlatkészítő",
quote_builder_jump:"Azonnal kipróbálná az ingyenes árajánlatkészítőt? Ugrás ide ↓",
quote_builder_eyebrow:"INGYENES ONLINE ESZKÖZ",
quote_builder_heading:"Készítsen professzionális árajánlatot vállalkozásának",
quote_builder_text:"Adja meg vállalkozása adatait, vegye fel szolgáltatásait vagy termékeit, és készítse el ügyfeleinek szóló PDF-ajánlatát közvetlenül a böngészőben.",
quote_builder_privacy:"Ingyenes, regisztráció nélkül. Az ajánlat adatait a MesterWeb nem tárolja.",
quote_builder_button:"Árajánlatkészítő megnyitása →",

},

en:{
back:'← Home',
nav_programs:'Windows software',
nav_crm:'Digital systems',
contact:'Contact',
sources:'Image sources',
meta_title:'Laszlo-MesterWeb – Modern websites for small businesses',
meta_description:'Laszlo-MesterWeb creates modern, fast and mobile-friendly websites for small businesses and local service providers.',
topbar_text:'MODERN WEBSITES FOR SMALL BUSINESSES',
topbar_link:'Discuss your project →',
nav_services:"Services",
nav_examples:"Examples",
nav_trial:"Website trial",
nav_why:"Why Laszlo-MesterWeb?",
nav_process:"How it works",
nav_about:"About",
nav_faq:"FAQ",
nav_contact:"Contact",
nav_cta:"Contact",
footer_desc:'Modern websites for small businesses.',
footer_menu:'Menu',
footer_choice:'Landing page or website?',
footer_whatsapp:'WhatsApp – messages only',
footer_sources:'Image sources',
credit_note:'View image sources and photographers →',
footer_copy:'© 2026 Laszlo-MesterWeb – Websites for businesses',
footer_demo:'Demo website – content and contact details can be personalised later.',
consult_3_title:'Discuss your project',
trial_examples_link:'View examples →',
nav_quote_builder:"Quote Builder",
quote_builder_jump:"Want to try the free Quote Builder right away? Jump to it ↓",
quote_builder_eyebrow:"FREE ONLINE TOOL",
quote_builder_heading:"Create a professional quote for your business",
quote_builder_text:"Add your business details and services or products, then create a PDF quote for your customers directly in your browser.",
quote_builder_privacy:"Free, with no registration. MesterWeb does not store your quote data.",
quote_builder_button:"Open Quote Builder →",

},

es:{
back:'← Inicio',
nav_programs:'Programas para Windows',
nav_crm:'Sistemas digitales',
contact:'Contacto',
sources:'Fuentes de imágenes',
meta_title:'Laszlo-MesterWeb – Páginas web para pequeños negocios en España',
meta_description:'Laszlo-MesterWeb crea páginas web modernas, rápidas y adaptadas a móviles para pequeños negocios y profesionales en España.',
topbar_text:'PÁGINAS WEB MODERNAS PARA PEQUEÑOS NEGOCIOS',
topbar_link:'Hablemos de tu proyecto →',
nav_services:"Services",
nav_examples:"Examples",
nav_trial:"Website trial",
nav_why:"Why Laszlo-MesterWeb?",
nav_process:"How it works",
nav_about:"About",
nav_faq:"FAQ",
nav_contact:"Contact",
nav_cta:"Contact",
footer_desc:'Páginas web modernas para pequeños negocios.',
footer_menu:'Menú',
footer_choice:'¿Landing page o web completa?',
footer_whatsapp:'WhatsApp – solo mensajes',
footer_sources:'Fuentes de imágenes',
credit_note:'Ver fuentes de imágenes y fotógrafos →',
footer_copy:'© 2026 Laszlo-MesterWeb – Páginas web para negocios',
footer_demo:'Web de demostración – el contenido y los datos de contacto se pueden personalizar.',
consult_3_title:'Hablemos de tu proyecto',
trial_examples_link:'Ver ejemplos →',
nav_quote_builder:"Presupuestos",
quote_builder_jump:"¿Quiere probar ya el generador gratuito de presupuestos? Ir directamente ↓",
quote_builder_eyebrow:"HERRAMIENTA ONLINE GRATUITA",
quote_builder_heading:"Prepare un presupuesto profesional para su negocio",
quote_builder_text:"Añada los datos de su negocio y sus servicios o productos, y prepare un presupuesto PDF para sus clientes directamente en el navegador.",
quote_builder_privacy:"Gratis y sin registro. MesterWeb no almacena los datos de sus presupuestos.",
quote_builder_button:"Abrir generador de presupuestos →",

}
};

const navigationTranslations={"hu": {"nav_services": "Szolgáltatások", "nav_examples": "Példák", "nav_trial": "Weboldalpróba", "nav_why": "Miért Laszlo-MesterWeb?", "nav_process": "Hogyan működik?", "nav_about": "Rólam", "nav_faq": "GYIK", "nav_contact": "Kapcsolat", "nav_cta": "Érdeklődöm", "footer_choice": "Landing vagy weboldal?", "footer_sources": "Képforrások", "footer_desc": "Egyedi weboldalak kisvállalkozásoknak.", "footer_copy": "© 2026 Laszlo-MesterWeb – Weboldalak vállalkozásoknak", "nav_quote_builder": "Árajánlatkészítő"}, "en": {"nav_services": "Services", "nav_examples": "Examples", "nav_trial": "Website trial", "nav_why": "Why Laszlo-MesterWeb?", "nav_process": "How it works", "nav_about": "About", "nav_faq": "FAQ", "nav_contact": "Contact", "nav_cta": "Enquire now", "footer_choice": "Landing or website?", "footer_sources": "Image sources", "footer_desc": "Custom websites for small businesses.", "footer_copy": "© 2026 Laszlo-MesterWeb – Websites for businesses", "nav_quote_builder": "Quote Builder"}, "es": {"nav_services": "Servicios", "nav_examples": "Ejemplos", "nav_trial": "Prueba web", "nav_why": "¿Por qué Laszlo-MesterWeb?", "nav_process": "Cómo funciona", "nav_about": "Sobre mí", "nav_faq": "Preguntas frecuentes", "nav_contact": "Contacto", "nav_cta": "Solicitar información", "footer_choice": "¿Landing o sitio web?", "footer_sources": "Fuentes de imágenes", "footer_desc": "Webs personalizadas para pequeños negocios.", "footer_copy": "© 2026 Laszlo-MesterWeb – Webs para negocios", "nav_quote_builder": "Presupuestos"}};
Object.keys(navigationTranslations).forEach(code=>Object.assign(T[code], navigationTranslations[code]));

function setMeta(id,content){
const e=document.getElementById(id);
if(e)e.setAttribute('content',content)
}

function setLang(x){
if(!L.includes(x))x='es';
lang=x;
document.documentElement.lang=x;
document.querySelectorAll('[data-content-lang]').forEach(e=>e.hidden=e.dataset.contentLang!==x);
document.querySelectorAll('[data-lang]').forEach(b=>b.classList.toggle('active',b.dataset.lang===x));

const tx=T[x];

document.querySelectorAll('[data-i18n]').forEach(e=>{
if(tx[e.dataset.i18n])e.textContent=tx[e.dataset.i18n]
});

if(window.applyPageSEO){window.applyPageSEO(x)}else{
/* Page-specific metadata is set by site-common.js. */
setMeta('meta-description',tx.meta_description);
setMeta('og-title',tx.meta_title);
setMeta('og-description',tx.meta_description);
setMeta('twitter-title',tx.meta_title);
setMeta('twitter-description',tx.meta_description);
setMeta('og-locale',x==='es'?'es_ES':x==='en'?'en_GB':'hu_HU');
}
// URL path is the language source; no local language persistence.
}

document.addEventListener('DOMContentLoaded',()=>{
document.querySelectorAll('button[data-lang]').forEach(b=>b.onclick=()=>setLang(b.dataset.lang));
setLang(lang)
});
