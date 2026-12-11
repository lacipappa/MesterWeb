/* MesterWeb VAT / Price Calculator — calculation stays in the current browser tab. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const mode = $('vat-mode');
  if (!mode) return;
  const amount = $('vat-amount');
  const rate = $('vat-rate');
  const currency = $('vat-currency');
  const amountLabel = $('vat-amount-label');
  const amountHint = $('vat-amount-hint');
  const status = $('vat-status');
  const copyButton = $('vat-copy');
  const lang = window.MW_PAGE_LANG || 'es';
  const text = {
    es: {amount:'Importe neto', grossAmount:'Importe bruto (con IVA)', addHint:'Introduce el precio antes del IVA.', extractHint:'Introduce el precio final que ya incluye IVA.', errAmount:'Introduce un importe válido igual o superior a cero.', errRate:'Introduce un tipo de IVA entre 0 y 100%.', errCurrency:'Selecciona una moneda válida.', success:'Cálculo realizado en este dispositivo.', net:'Precio neto', rate:'Tipo de IVA', tax:'Importe del IVA', gross:'Precio total (bruto)', copied:'Resultado copiado.', copyError:'No se pudo copiar automáticamente. Selecciona y copia el resultado.'},
    en: {amount:'Net amount', grossAmount:'Gross amount (including VAT)', addHint:'Enter the price before VAT.', extractHint:'Enter the final price that already includes VAT.', errAmount:'Enter a valid amount greater than or equal to zero.', errRate:'Enter a VAT rate between 0 and 100%.', errCurrency:'Choose a valid currency.', success:'Calculated on this device.', net:'Net price', rate:'VAT rate', tax:'VAT amount', gross:'Gross total', copied:'Result copied.', copyError:'Could not copy automatically. Select and copy the result.'},
    hu: {amount:'Nettó összeg', grossAmount:'Bruttó összeg (ÁFÁ-val)', addHint:'Add meg az ÁFA nélküli árat.', extractHint:'Add meg a végösszeget, amely már tartalmazza az ÁFÁ-t.', errAmount:'Adj meg érvényes, nullánál nem kisebb összeget.', errRate:'Adj meg 0 és 100% közötti ÁFA-kulcsot.', errCurrency:'Válassz érvényes pénznemet.', success:'A számítás ezen az eszközön történt.', net:'Nettó ár', rate:'ÁFA-kulcs', tax:'ÁFA összege', gross:'Bruttó végösszeg', copied:'Az eredmény másolva.', copyError:'Az automatikus másolás nem sikerült. Jelöld ki és másold ki az eredményt.'}
  }[lang] || {};
  const locale = lang === 'hu' ? 'hu-HU' : lang === 'en' ? 'en-GB' : 'es-ES';
  let lastResult = null;

  function parseLocalizedNumber(raw, isRate = false) {
    let value = String(raw ?? '').trim().replace(/[\s\u00a0\u202f']/g, '').replace(/[^0-9,\.\-+]/g, '');
    if (!value || value === '-' || value === '+' || value === '.' || value === ',') return NaN;
    const commaCount = (value.match(/,/g) || []).length;
    const dotCount = (value.match(/\./g) || []).length;
    if (commaCount && dotCount) {
      const decimal = value.lastIndexOf(',') > value.lastIndexOf('.') ? ',' : '.';
      const grouping = decimal === ',' ? /\./g : /,/g;
      value = value.replace(grouping, '');
      if (decimal === ',') value = value.replace(',', '.');
    } else {
      const sep = commaCount ? ',' : dotCount ? '.' : null;
      if (sep) {
        const parts = value.split(sep);
        if (parts.length > 2) {
          const last = parts.pop();
          const allGroups = parts.every((part, index) => index === 0 ? part.length >= 1 && part.length <= 3 : part.length === 3);
          if (last.length === 3 && allGroups) value = parts.join('') + last;
          else value = parts.join('') + '.' + last;
        } else {
          const before = parts[0], after = parts[1] || '';
          if (!isRate && after.length === 3 && before.length >= 1 && before.length <= 3) value = before + after;
          else value = before + '.' + after;
        }
      }
    }
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  const roundMoney = (number) => Math.round((number + Number.EPSILON) * 100) / 100;
  function formatMoney(number) {
    return new Intl.NumberFormat(locale, { style:'currency', currency:currency.value, minimumFractionDigits:2, maximumFractionDigits:2 }).format(number);
  }
  function formatRate(number) {
    return new Intl.NumberFormat(locale, { minimumFractionDigits:0, maximumFractionDigits:4 }).format(number) + '%';
  }
  function setStatus(message, isError=false) {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }
  function updateMode() {
    const extracting = mode.value === 'extract';
    amountLabel.textContent = extracting ? text.grossAmount : text.amount;
    amountHint.textContent = extracting ? text.extractHint : text.addHint;
    amount.placeholder = lang === 'en' ? '1000.00' : '1000,00';
  }
  function invalidate(message) {
    lastResult = null;
    ['net','rate','tax','gross'].forEach(key => { $('vat-result-' + key).textContent = '—'; });
    copyButton.disabled = true;
    setStatus(message, true);
  }
  function calculate() {
    const enteredAmount = parseLocalizedNumber(amount.value);
    const enteredRate = parseLocalizedNumber(rate.value, true);
    if (!Number.isFinite(enteredAmount) || enteredAmount < 0) { invalidate(text.errAmount); return; }
    if (!Number.isFinite(enteredRate) || enteredRate < 0 || enteredRate > 100) { invalidate(text.errRate); return; }
    if (!/^[A-Z]{3}$/.test(currency.value)) { invalidate(text.errCurrency); return; }
    let net, vat, gross;
    if (mode.value === 'extract') {
      gross = roundMoney(enteredAmount);
      net = enteredRate === 0 ? gross : roundMoney(gross / (1 + enteredRate / 100));
      vat = roundMoney(gross - net);
    } else {
      net = roundMoney(enteredAmount);
      vat = roundMoney(net * enteredRate / 100);
      gross = roundMoney(net + vat);
    }
    lastResult = { net, vat, gross, rate:enteredRate, currency:currency.value, mode:mode.value };
    $('vat-result-net').textContent = formatMoney(net);
    $('vat-result-rate').textContent = formatRate(enteredRate);
    $('vat-result-tax').textContent = formatMoney(vat);
    $('vat-result-gross').textContent = formatMoney(gross);
    copyButton.disabled = false;
    setStatus(text.success);
  }
  function summary() {
    if (!lastResult) return '';
    const r = lastResult;
    const money = (v) => new Intl.NumberFormat(locale, { style:'currency', currency:r.currency, minimumFractionDigits:2, maximumFractionDigits:2 }).format(v);
    const rateText = formatRate(r.rate);
    return `${text.net}: ${money(r.net)}\n${text.rate}: ${rateText}\n${text.tax}: ${money(r.vat)}\n${text.gross}: ${money(r.gross)}`;
  }
  async function copyResult() {
    const value = summary();
    if (!value) return;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(value);
      else {
        const temp = document.createElement('textarea'); temp.value = value; temp.setAttribute('readonly','');
        temp.style.position='fixed'; temp.style.opacity='0'; document.body.appendChild(temp); temp.select();
        const ok = document.execCommand('copy'); temp.remove(); if (!ok) throw new Error('copy failed');
      }
      setStatus(text.copied);
    } catch { setStatus(text.copyError, true); }
  }
  $('vat-calculate').addEventListener('click', calculate);
  [amount, rate].forEach(input => input.addEventListener('keydown', event => { if (event.key === 'Enter') calculate(); }));
  mode.addEventListener('change', () => { updateMode(); setStatus(''); });
  document.querySelectorAll('.vat-rate-chip').forEach(button => button.addEventListener('click', () => {
    rate.value = button.dataset.rate;
    calculate();
  }));
  currency.addEventListener('change', () => { if (lastResult) calculate(); });
  copyButton.addEventListener('click', copyResult);
  $('vat-reset').addEventListener('click', () => {
    mode.value = 'add'; amount.value = '100'; rate.value = lang === 'hu' ? '27' : lang === 'es' ? '21' : '20';
    currency.value = lang === 'hu' ? 'HUF' : 'EUR'; lastResult = null;
    ['net','rate','tax','gross'].forEach(key => { $('vat-result-' + key).textContent = '—'; });
    copyButton.disabled = true; updateMode(); setStatus(''); calculate();
  });
  updateMode();
  calculate();
})();
