/* MesterWeb Discount & Profit Margin Calculator — browser-only calculations. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const lang = String(window.MW_PAGE_LANG || 'es').toLowerCase();
  const tabs = [...document.querySelectorAll('[data-dm-tab]')];
  if (!tabs.length) return;

  const translations = {
    es:{initial:'Introduce los importes para ver el cálculo.',amount:'Introduce importes válidos iguales o superiores a cero.',rate:'Introduce un descuento entre 0 y 100%.',qty:'La cantidad debe ser un número mayor que cero.',margin:'El margen objetivo debe ser igual o superior a 0% e inferior a 100%.',copy:'Resultado copiado.',copyError:'No se pudo copiar automáticamente. Selecciona y copia el texto del resultado.',discount:'Descuento',final:'Precio rebajado',saving:'Ahorro',cost:'Coste',sale:'Venta',profit:'Beneficio bruto',marginLabel:'Margen bruto',markup:'Recargo sobre coste',totalProfit:'Beneficio bruto total',targetPrice:'Precio recomendado',targetMargin:'Margen objetivo',targetRevenue:'Ingresos totales estimados',notDefined:'No disponible'},
    en:{initial:'Enter your figures to see the calculation.',amount:'Enter valid amounts equal to or greater than zero.',rate:'Enter a discount between 0 and 100%.',qty:'Quantity must be a number greater than zero.',margin:'Target margin must be 0% or higher and less than 100%.',copy:'Result copied.',copyError:'Could not copy automatically. Select and copy the result text.',discount:'Discount',final:'Discounted price',saving:'Savings',cost:'Cost',sale:'Sale',profit:'Gross profit',marginLabel:'Gross profit margin',markup:'Markup on cost',totalProfit:'Total gross profit',targetPrice:'Recommended price',targetMargin:'Target margin',targetRevenue:'Estimated total revenue',notDefined:'Not available'},
    hu:{initial:'Add meg az értékeket a számításhoz.',amount:'Adj meg érvényes, nullával egyenlő vagy annál nagyobb összegeket.',rate:'A kedvezmény 0 és 100% közé essen.',qty:'A mennyiségnek nullánál nagyobb számnak kell lennie.',margin:'A célzott árrésszint legalább 0%, de 100%-nál kisebb legyen.',copy:'Az eredmény másolva.',copyError:'Az automatikus másolás nem sikerült. Jelöld ki és másold ki az eredmény szövegét.',discount:'Kedvezmény',final:'Kedvezményes ár',saving:'Megtakarítás',cost:'Beszerzés',sale:'Eladás',profit:'Bruttó nyereség',marginLabel:'Árrésszint',markup:'Felár a beszerzési árra',totalProfit:'Teljes bruttó nyereség',targetPrice:'Javasolt ár',targetMargin:'Célzott árrésszint',targetRevenue:'Becsült teljes árbevétel',notDefined:'Nem értelmezhető'}
  };
  const t = translations[lang] || translations.es;
  const locale = lang === 'hu' ? 'hu-HU' : (lang === 'es' ? 'es-ES' : 'en-GB');
  const currency = $('dm-currency');
  const discountPanel = $('dm-discount-panel');
  const marginPanel = $('dm-margin-panel');
  const discountResults = $('dm-discount-results');
  const marginResults = $('dm-margin-results');
  const marginMode = $('dm-margin-mode');
  const analyzeFields = $('dm-analyze-fields');
  const targetFields = $('dm-target-fields');
  const status = $('dm-status');
  const copyButton = $('dm-copy');
  if (!currency || !discountPanel || !marginPanel || !discountResults || !marginResults || !marginMode || !analyzeFields || !targetFields || !status || !copyButton) return;

  let activeTab = 'discount';
  let lastSummary = '';

  // Accept both comma and dot decimals, including values pasted with currency symbols/spaces.
  function parseNumber(value) {
    let s = String(value ?? '').trim();
    if (!s) return NaN;
    s = s.replace(/[\s\u00A0\u202F]/g, '').replace(/[^0-9,.'+\-]/g, '');
    if (!s || s === '-' || s === '+' || s === ',' || s === '.') return NaN;
    const sign = /^[+-]/.test(s) ? s[0] : '';
    if (sign) s = s.slice(1);
    const comma = s.lastIndexOf(',');
    const dot = s.lastIndexOf('.');
    if (comma >= 0 && dot >= 0) {
      // The last separator is treated as the decimal separator; the other is a thousands separator.
      if (comma > dot) s = s.replace(/\./g, '').replace(',', '.');
      else s = s.replace(/,/g, '');
    } else if (comma >= 0) {
      if ((s.match(/,/g) || []).length > 1) {
        const parts = s.split(',');
        const decimal = parts.pop();
        s = parts.join('') + '.' + decimal;
      } else {
        s = s.replace(',', '.');
      }
    } else if (dot >= 0 && (s.match(/\./g) || []).length > 1) {
      const parts = s.split('.');
      const decimal = parts.pop();
      s = parts.join('') + '.' + decimal;
    }
    const n = Number(sign + s);
    return Number.isFinite(n) ? n : NaN;
  }
  function money(n) {
    if (!Number.isFinite(n)) return '—';
    const cur = currency.value || 'EUR';
    try { return new Intl.NumberFormat(locale, {style:'currency',currency:cur,minimumFractionDigits:2,maximumFractionDigits:2}).format(n); }
    catch (_) { return `${n.toFixed(2)} ${cur}`; }
  }
  function percent(n) {
    if (!Number.isFinite(n)) return t.notDefined;
    return `${new Intl.NumberFormat(locale,{minimumFractionDigits:0,maximumFractionDigits:2}).format(n)}%`;
  }
  function numberValue(id) { const el = $(id); return el ? parseNumber(el.value) : NaN; }
  function validNonNegative(n) { return Number.isFinite(n) && n >= 0; }
  function setText(id, value) { const el=$(id); if (el) el.textContent=value; }
  function clearDiscount() { ['dm-r-original-unit','dm-r-discount-unit','dm-r-final-unit','dm-r-original-total','dm-r-saving-total','dm-r-final-total'].forEach(id=>setText(id,'—')); }
  function clearMargin() { ['dm-r-cost-unit','dm-r-sale-unit','dm-r-profit-unit','dm-r-margin-percent','dm-r-markup-percent','dm-r-total'].forEach(id=>setText(id,'—')); }
  function fail(message, which=activeTab) {
    status.textContent=message;
    status.classList.add('is-error');
    copyButton.disabled=true;
    lastSummary='';
    if (which==='discount') clearDiscount(); else clearMargin();
  }
  function ok(message='') { status.textContent=message; status.classList.remove('is-error'); }
  function setTab(tab) {
    activeTab=tab;
    tabs.forEach(b=>{const active=b.dataset.dmTab===tab;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});
    discountPanel.hidden=tab!=='discount';
    marginPanel.hidden=tab!=='margin';
    discountResults.hidden=tab!=='discount';
    marginResults.hidden=tab!=='margin';
    recalc();
  }
  function setMarginMode() {
    const target=marginMode.value==='target';
    analyzeFields.hidden=target;
    targetFields.hidden=!target;
    recalc();
  }
  function calcDiscount() {
    const price=numberValue('dm-discount-price');
    const rate=numberValue('dm-discount-rate');
    const qty=numberValue('dm-discount-quantity');
    if (!validNonNegative(price)) return fail(t.amount,'discount');
    if (!Number.isFinite(rate) || rate<0 || rate>100) return fail(t.rate,'discount');
    if (!Number.isFinite(qty) || qty<=0) return fail(t.qty,'discount');
    const discount=price*rate/100;
    const finalPrice=price-discount;
    const originalTotal=price*qty;
    const savings=discount*qty;
    const finalTotal=finalPrice*qty;
    setText('dm-r-original-unit',money(price));
    setText('dm-r-discount-unit',money(discount));
    setText('dm-r-final-unit',money(finalPrice));
    setText('dm-r-original-total',money(originalTotal));
    setText('dm-r-saving-total',money(savings));
    setText('dm-r-final-total',money(finalTotal));
    lastSummary=[`${t.discount}: ${percent(rate)}`,`${t.cost}: ${money(price)}`,`${t.saving}: ${money(savings)}`,`${t.final}: ${money(finalTotal)}`].join('\n');
    copyButton.disabled=false; ok('');
  }
  function calcMarginAnalyze() {
    const cost=numberValue('dm-cost-price');
    const sale=numberValue('dm-selling-price');
    const qty=numberValue('dm-margin-quantity');
    if (!validNonNegative(cost) || !validNonNegative(sale)) return fail(t.amount,'margin');
    if (!Number.isFinite(qty) || qty<=0) return fail(t.qty,'margin');
    const profit=sale-cost;
    const margin=sale>0 ? profit/sale*100 : NaN;
    const markup=cost>0 ? profit/cost*100 : NaN;
    setText('dm-r-cost-label',t.cost); setText('dm-r-sale-label',t.sale); setText('dm-r-profit-label',t.profit); setText('dm-r-margin-label',t.marginLabel); setText('dm-r-markup-label',t.markup); setText('dm-r-total-label',t.totalProfit);
    setText('dm-r-cost-unit',money(cost)); setText('dm-r-sale-unit',money(sale)); setText('dm-r-profit-unit',money(profit));
    setText('dm-r-margin-percent',percent(margin)); setText('dm-r-markup-percent',percent(markup)); setText('dm-r-total',money(profit*qty));
    lastSummary=[`${t.cost}: ${money(cost)}`,`${t.sale}: ${money(sale)}`,`${t.profit}: ${money(profit)}`,`${t.marginLabel}: ${percent(margin)}`,`${t.markup}: ${percent(markup)}`,`${t.totalProfit}: ${money(profit*qty)}`].join('\n');
    copyButton.disabled=false; ok('');
  }
  function calcMarginTarget() {
    const cost=numberValue('dm-target-cost');
    const target=numberValue('dm-target-margin');
    const qty=numberValue('dm-target-quantity');
    if (!validNonNegative(cost)) return fail(t.amount,'margin');
    if (!Number.isFinite(target) || target<0 || target>=100) return fail(t.margin,'margin');
    if (!Number.isFinite(qty) || qty<=0) return fail(t.qty,'margin');
    const sale=cost/(1-target/100);
    const profit=sale-cost;
    const markup=cost>0 ? profit/cost*100 : NaN;
    setText('dm-r-cost-label',t.cost); setText('dm-r-sale-label',t.targetPrice); setText('dm-r-profit-label',t.profit); setText('dm-r-margin-label',t.targetMargin); setText('dm-r-markup-label',t.markup); setText('dm-r-total-label',t.targetRevenue);
    setText('dm-r-cost-unit',money(cost)); setText('dm-r-sale-unit',money(sale)); setText('dm-r-profit-unit',money(profit));
    setText('dm-r-margin-percent',percent(target)); setText('dm-r-markup-percent',percent(markup)); setText('dm-r-total',money(sale*qty));
    lastSummary=[`${t.cost}: ${money(cost)}`,`${t.targetPrice}: ${money(sale)}`,`${t.profit}: ${money(profit)}`,`${t.targetMargin}: ${percent(target)}`,`${t.markup}: ${percent(markup)}`,`${t.targetRevenue}: ${money(sale*qty)}`].join('\n');
    copyButton.disabled=false; ok('');
  }
  function recalc() {
    if (activeTab==='discount') calcDiscount();
    else if (marginMode.value==='target') calcMarginTarget();
    else calcMarginAnalyze();
  }

  tabs.forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.dmTab)));
  marginMode.addEventListener('change',setMarginMode);
  // Delegate input events from the document so calculation keeps working even
  // if another page script or browser autofill replaces/recreates form fields.
  const calcInputSelector = '#dm-discount-panel input, #dm-margin-panel input';
  function isCalculatorInput(target) {
    return target instanceof Element && target.matches(calcInputSelector);
  }
  document.addEventListener('input', (event) => {
    if (isCalculatorInput(event.target)) recalc();
  }, true);
  document.addEventListener('change', (event) => {
    if (isCalculatorInput(event.target)) recalc();
  }, true);
  // Currency is a stable control; refresh the formatted results when it changes.
  currency.addEventListener('change',recalc);
  document.querySelectorAll('[data-dm-discount]').forEach(btn=>btn.addEventListener('click',()=>{
    const rate=btn.getAttribute('data-dm-discount');
    $('dm-discount-rate').value=rate;
    setTab('discount');
    recalc();
  }));
  $('dm-example').addEventListener('click',()=>{
    if(activeTab==='discount'){
      $('dm-discount-price').value='100'; $('dm-discount-rate').value='15'; $('dm-discount-quantity').value='2';
    } else if(marginMode.value==='target') {
      $('dm-target-cost').value='60'; $('dm-target-margin').value='40'; $('dm-target-quantity').value='3';
    } else {
      $('dm-cost-price').value='60'; $('dm-selling-price').value='100'; $('dm-margin-quantity').value='3';
    }
    recalc();
  });
  $('dm-reset').addEventListener('click',()=>{
    ['dm-discount-price','dm-discount-rate','dm-cost-price','dm-selling-price','dm-target-cost','dm-target-margin'].forEach(id=>$(id).value='');
    $('dm-discount-quantity').value='1'; $('dm-margin-quantity').value='1'; $('dm-target-quantity').value='1';
    marginMode.value='analyze';
    setTab('discount');
    clearDiscount(); clearMargin(); lastSummary=''; copyButton.disabled=true; ok(t.initial);
  });
  copyButton.addEventListener('click',async()=>{
    if(!lastSummary)return;
    try { await navigator.clipboard.writeText(lastSummary); ok(t.copy); }
    catch (_) {
      const ta=document.createElement('textarea'); ta.value=lastSummary; ta.style.position='fixed'; ta.style.opacity='0'; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(t.copy); } catch(e) { status.textContent=t.copyError; }
      ta.remove();
    }
  });
  // Start with real example values already present in the HTML.
  // This avoids confusing a placeholder (which is not a value) with an entered price.
  // Calculate immediately on every language-specific page load; no example-button click is needed.
  marginMode.value='analyze';
  analyzeFields.hidden=false; targetFields.hidden=true;
  setTab('discount');
})();
