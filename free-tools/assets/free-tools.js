/* MesterWeb Free Tools UI — all user content stays in memory in this browser tab. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const type=$('qr-type'), status=$('qr-status'), preview=$('qr-preview');
  if(!type || !window.MesterWebQR) return;
  let currentText='', currentMatrix=null;
  const groups=[...document.querySelectorAll('.qr-group')];
  const setStatus=(message,error=false)=>{status.textContent=message;status.classList.toggle('is-error',error);};
  const showGroup=()=>groups.forEach(g=>g.hidden=g.dataset.group!==type.value);
  const escWifi=(s)=>String(s).replace(/([\\;,:])/g,'\\$1');
  const field=(id)=>$(id).value.trim();
  function payload(){
    switch(type.value){
      case 'url':{
        let value=field('qr-url');
        if(!value) return '';
        if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value='https://'+value;
        try{const u=new URL(value);if(!u.hostname)throw new Error();return u.href;}catch{return null;}
      }
      case 'text': return field('qr-text');
      case 'whatsapp':{
        const number=field('qr-wa').replace(/[^0-9]/g,'');if(!number)return '';
        const message=field('qr-wa-message');return 'https://wa.me/'+number+(message?'?text='+encodeURIComponent(message):'');
      }
      case 'phone':{const number=field('qr-phone');return number?'tel:'+number.replace(/\s+/g,''):'';}
      case 'email':{
        const email=field('qr-email');if(!email)return '';
        const subject=field('qr-email-subject'),body=field('qr-email-body');const qs=[];
        if(subject)qs.push('subject='+encodeURIComponent(subject));if(body)qs.push('body='+encodeURIComponent(body));
        return 'mailto:'+email+(qs.length?'?'+qs.join('&'):'');
      }
      case 'wifi':{
        const ssid=field('qr-wifi-name');if(!ssid)return '';
        const security=$('qr-wifi-security').value,pass=field('qr-wifi-password');
        if(security!=='nopass'&&!pass)return '';
        return 'WIFI:T:'+security+';S:'+escWifi(ssid)+';'+(security==='nopass'?'':'P:'+escWifi(pass)+';')+'H:'+($('qr-wifi-hidden').checked?'true':'false')+';;';
      }
      default:return '';
    }
  }
  function render(){
    const size=Number($('qr-size').value),fg=$('qr-fg').value,bg=$('qr-bg').value,quiet=4;
    const matrix=currentMatrix,modules=matrix.length,total=modules+quiet*2;
    const canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
    const ctx=canvas.getContext('2d',{alpha:false});ctx.fillStyle=bg;ctx.fillRect(0,0,size,size);
    const unit=size/total;ctx.fillStyle=fg;
    for(let r=0;r<modules;r++)for(let c=0;c<modules;c++)if(matrix[r][c]){
      const x=Math.floor((c+quiet)*unit),y=Math.floor((r+quiet)*unit),right=Math.ceil((c+quiet+1)*unit),bottom=Math.ceil((r+quiet+1)*unit);
      ctx.fillRect(x,y,right-x,bottom-y);
    }
    preview.replaceChildren(canvas);
    $('qr-download-png').disabled=false;$('qr-download-svg').disabled=false;
  }
  function makeSvg(size){
    const fg=$('qr-fg').value,bg=$('qr-bg').value,quiet=4,m=currentMatrix,n=m.length,total=n+quiet*2;
    let path='';for(let r=0;r<n;r++){for(let c=0;c<n;c++)if(m[r][c])path+='M'+(c+quiet)+' '+(r+quiet)+'h1v1h-1z';}
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="${bg}"/><path d="${path}" fill="${fg}"/></svg>`;
  }
  function generate(){
    const value=payload();currentText=value||'';
    if(value===null){setStatus(window.MW_QR_TEXT.err_url,true);return;}
    if(!value){setStatus(window.MW_QR_TEXT.err_empty,true);return;}
    try{const result=window.MesterWebQR.generate(value);currentMatrix=result.matrix;render();setStatus(window.MW_QR_TEXT.success+' (v'+result.version+')');}
    catch(e){currentMatrix=null;$('qr-download-png').disabled=true;$('qr-download-svg').disabled=true;preview.innerHTML='';const isLong=e.message==='QR_DATA_TOO_LONG';setStatus(isLong?window.MW_QR_TEXT.err_length:window.MW_QR_TEXT.err_generic,true);}
  }
  function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);}
  $('qr-generate').addEventListener('click',generate);
  type.addEventListener('change',()=>{showGroup();setStatus('');});
  $('qr-size').addEventListener('change',()=>{if(currentMatrix)render();});
  $('qr-fg').addEventListener('input',()=>{if(currentMatrix)render();});
  $('qr-bg').addEventListener('input',()=>{if(currentMatrix)render();});
  $('qr-download-png').addEventListener('click',()=>{const canvas=preview.querySelector('canvas');if(!canvas)return;canvas.toBlob(blob=>{if(blob)download(blob,'mesterweb-qr-code.png');},'image/png');});
  $('qr-download-svg').addEventListener('click',()=>{if(!currentMatrix)return;const svg=makeSvg(Number($('qr-size').value));download(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}),'mesterweb-qr-code.svg');});
  $('qr-clear').addEventListener('click',()=>{document.querySelectorAll('.qr-group input:not([type=checkbox]),.qr-group textarea').forEach(el=>{el.value='';});$('qr-wifi-security').value='WPA';$('qr-wifi-hidden').checked=false;type.value='url';$('qr-url').value='';currentMatrix=null;currentText='';preview.innerHTML='<p>'+window.MW_QR_TEXT.preview_empty+'</p>';$('qr-download-png').disabled=true;$('qr-download-svg').disabled=true;setStatus('');showGroup();});
  window.MW_QR_TEXT=(window.MW_QR_TEXT||{})[window.MW_PAGE_LANG||'es']||{};
  // Localized message table is embedded in the page for a static, no-fetch experience.
  showGroup();generate();
})();
