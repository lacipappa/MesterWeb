(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const text = window.MW_PASSWORD_TEXT || {};
  const lengthRange = $('pw-length-range');
  const lengthNumber = $('pw-length-number');
  const output = $('pw-output');
  const status = $('pw-status');
  const copyButton = $('pw-copy');
  const revealButton = $('pw-reveal');
  const strengthFill = $('pw-strength-fill');
  const strengthLabel = $('pw-strength-label');
  const entropyLabel = $('pw-entropy');
  const groupInputs = ['pw-lower','pw-upper','pw-numbers','pw-symbols'].map($);
  const ambiguous = $('pw-ambiguous');
  let revealed = false;

  function setStatus(message, error=false){
    status.textContent = message || '';
    status.classList.toggle('error', !!error);
  }
  function secureIndex(max){
    if (!Number.isInteger(max) || max < 1 || max > 256) throw new Error('Invalid character pool.');
    const limit = Math.floor(256/max)*max;
    const bytes = new Uint8Array(1);
    let value;
    do { window.crypto.getRandomValues(bytes); value = bytes[0]; } while(value >= limit);
    return value % max;
  }
  function selectedGroups(){
    const excluded = ambiguous.checked;
    const sets = [
      groupInputs[0].checked ? (excluded ? 'abcdefghjkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz') : null,
      groupInputs[1].checked ? (excluded ? 'ABCDEFGHJKMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') : null,
      groupInputs[2].checked ? (excluded ? '23456789' : '0123456789') : null,
      groupInputs[3].checked ? '!@#$%^&*()-_=+[]{};:,.?' : null
    ].filter(Boolean);
    return sets;
  }
  function shuffleSecure(array){
    for(let i=array.length-1;i>0;i--){
      const j=secureIndex(i+1);
      [array[i],array[j]]=[array[j],array[i]];
    }
    return array;
  }
  function strengthFor(length,pool){
    const bits = length * Math.log2(pool);
    let label = text.weak || 'Weak';
    let width = 25;
    if(bits >= 110){label=text.verystrong||'Very strong';width=100;}
    else if(bits >= 80){label=text.strong||'Strong';width=80;}
    else if(bits >= 55){label=text.medium||'Medium';width=58;}
    else {width=Math.max(12,Math.min(40,bits/55*40));}
    strengthFill.style.width = `${width}%`;
    strengthLabel.textContent = label;
    entropyLabel.textContent = `${Math.round(bits)} ${text.bits||'bits'}`;
  }
  function generate(){
    if(!window.crypto || typeof window.crypto.getRandomValues !== 'function'){
      output.value=''; copyButton.disabled=true; strengthFill.style.width='0%';
      setStatus(text.crypto || 'Secure random generation is unavailable.',true); return;
    }
    const groups = selectedGroups();
    if(!groups.length){
      output.value=''; copyButton.disabled=true; strengthFill.style.width='0%'; strengthLabel.textContent='—'; entropyLabel.textContent='—';
      setStatus(text.noGroups || 'Select at least one character type.',true); return;
    }
    let length = Number.parseInt(lengthNumber.value,10);
    if(!Number.isFinite(length)) length = 20;
    length = Math.max(8,Math.min(64,length));
    lengthNumber.value = String(length); lengthRange.value=String(length);
    const pool = groups.join('');
    const chars = groups.map(group => group[secureIndex(group.length)]);
    while(chars.length < length) chars.push(pool[secureIndex(pool.length)]);
    shuffleSecure(chars);
    const password=chars.join('');
    output.value=password;
    copyButton.disabled=false;
    strengthFor(length,pool.length);
    setStatus(text.ready || 'Password generated.');
  }
  function syncLength(source){
    let val = Number.parseInt(source.value,10);
    if(!Number.isFinite(val)) return;
    val=Math.max(8,Math.min(64,val));
    lengthNumber.value=String(val); lengthRange.value=String(val);
    generate();
  }
  lengthRange.addEventListener('input',()=>syncLength(lengthRange));
  lengthNumber.addEventListener('change',()=>syncLength(lengthNumber));
  lengthNumber.addEventListener('input',()=>{
    const val=Number.parseInt(lengthNumber.value,10);
    if(Number.isFinite(val) && val>=8 && val<=64){lengthRange.value=String(val); generate();}
  });
  groupInputs.forEach(input=>input.addEventListener('change',generate));
  ambiguous.addEventListener('change',generate);
  $('pw-generate').addEventListener('click',generate);
  revealButton.addEventListener('click',()=>{
    revealed=!revealed;
    output.type=revealed?'text':'password';
    revealButton.textContent=revealed?(text.hide||'Hide'):(text.show||'Show');
    revealButton.setAttribute('aria-pressed',String(revealed));
  });
  copyButton.addEventListener('click',async()=>{
    if(!output.value)return;
    try{
      if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(output.value);setStatus(text.copied||'Password copied.');}
      else throw new Error('Clipboard unavailable');
    }catch(_){
      output.type='text'; output.select();
      let ok=false; try{ok=document.execCommand('copy');}catch(e){ok=false;}
      output.setSelectionRange(0,0);
      output.type=revealed?'text':'password';
      setStatus(ok?(text.copied||'Password copied.'):(text.copyError||'Select and copy the password.'),!ok);
    }
  });
  // Generate immediately on page load. No example button is needed.
  generate();
})();
