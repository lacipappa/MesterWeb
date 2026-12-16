const supported=["es","en","hu"];
async function setLanguage(lang){
  if(!supported.includes(lang)) lang="es";
  try{
    const response=await fetch("lang/"+lang+".json");
    if(!response.ok) throw new Error("Language file not found");
    const dict=await response.json();
    document.documentElement.lang=lang;
    document.querySelectorAll("[data-i18n]").forEach(el=>{
      const key=el.dataset.i18n;
      if(Object.prototype.hasOwnProperty.call(dict,key)) el.textContent=dict[key];
    });
    document.querySelectorAll(".lang").forEach(button=>{
      const active=button.dataset.lang===lang;
      button.classList.toggle("active",active);
      if(active) button.setAttribute("aria-pressed","true");
      else button.setAttribute("aria-pressed","false");
    });
    try{localStorage.setItem("piscinasHeroLang",lang)}catch(error){}
  }catch(error){console.error("Could not load language:",lang,error)}
}
document.querySelectorAll(".lang").forEach(button=>{
  button.addEventListener("click",()=>setLanguage(button.dataset.lang));
});
let initial="es";
try{initial=localStorage.getItem("piscinasHeroLang")||"es"}catch(error){}
setLanguage(initial);
const year=document.getElementById("year");
if(year) year.textContent=new Date().getFullYear();
