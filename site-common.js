(() => {
 const start=()=>{
  const header=document.querySelector('body > .fixed-shell, body > header, body > .topbar + header, main > header');
  if(header){
   header.classList.add('laszlo-fixed-header');
   for(const [name,value] of Object.entries({position:'fixed',top:'0',left:'0',right:'0',width:'100%',zIndex:'1000'})){header.style.setProperty(name==='zIndex'?'z-index':name,value,'important');}
   const sync=()=>{const h=Math.ceil(header.getBoundingClientRect().height);document.body.style.paddingTop=h+'px';document.documentElement.style.scrollPaddingTop=(h+20)+'px';};
   sync();new ResizeObserver(sync).observe(header);window.addEventListener('resize',sync);
  }
 };
 document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
