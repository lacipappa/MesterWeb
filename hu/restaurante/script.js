const cache={};let current=(()=>{const p=location.pathname.split('/').filter(Boolean);return p[0]==='en'||p[0]==='hu'?p[0]:'es'})();
async function setLang(lang){
  if(!cache[lang]){const r=await fetch(`lang/${lang}.json`,{cache:"no-store"});cache[lang]=await r.json();}
  const t=cache[lang];document.documentElement.lang=lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(t[k]!==undefined)el.textContent=t[k]});
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;if(t[k]!==undefined)el.placeholder=t[k]});
  document.querySelectorAll("[data-lang]").forEach(b=>b.classList.toggle("active",b.dataset.lang===lang));
  localStorage.setItem("casabrasa_lang",lang);current=lang;
}
document.querySelectorAll("[data-lang]").forEach(b=>b.addEventListener("click",()=>setLang(b.dataset.lang)));
document.getElementById("reserveForm").addEventListener("submit",e=>{e.preventDefault();alert((cache[current]||{}).form_success||"Demo: a foglalási kérés itt kerülne elküldésre.")});
setLang(current);
