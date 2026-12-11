/* MesterWeb UTM Link Builder — local URL construction only; no storage or network requests. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const generateButton = $('utm-generate');
  if (!generateButton) return;
  const fields = {
    destination: $('utm-destination'),
    source: $('utm-source'),
    medium: $('utm-medium'),
    campaign: $('utm-campaign'),
    term: $('utm-term'),
    content: $('utm-content')
  };
  const output = $('utm-output');
  const status = $('utm-status');
  const copyButton = $('utm-copy');
  const openButton = $('utm-open');
  const lang = window.MW_PAGE_LANG || 'es';
  const t = {
    es: {
      required:'Completa la URL de destino, la fuente, el medio y el nombre de la campaña.',
      url:'Introduce una URL válida que empiece por http:// o https://.',
      protocol:'Solo se admiten direcciones web HTTP o HTTPS.',
      success:'Enlace UTM generado en este dispositivo.', copied:'Enlace copiado.',
      copyError:'No se pudo copiar automáticamente. Selecciona y copia el enlace.',
      openError:'No se pudo abrir el enlace. Copia la URL y pégala en el navegador.', openSuccess:'El enlace se ha abierto en una nueva pestaña.',
      example:'Ejemplo cargado. Puedes modificar los datos antes de generar otro enlace.',
      reset:'Se han borrado los campos.', changed:'Los datos han cambiado. Genera de nuevo el enlace.',
      source:'Fuente',medium:'Medio',campaign:'Campaña',term:'Término',content:'Contenido'
    },
    en: {
      required:'Complete the destination URL, source, medium and campaign name.',
      url:'Enter a valid URL beginning with http:// or https://.',
      protocol:'Only HTTP and HTTPS web addresses are supported.',
      success:'UTM link built on this device.', copied:'Link copied.',
      copyError:'Automatic copying failed. Select and copy the link.',
      openError:'The link could not be opened. Copy the URL and paste it into your browser.', openSuccess:'The link has been opened in a new tab.',
      example:'Example loaded. You can edit the details before building another link.',
      reset:'The fields have been cleared.', changed:'The details changed. Build the link again.',
      source:'Source',medium:'Medium',campaign:'Campaign',term:'Term',content:'Content'
    },
    hu: {
      required:'Töltsd ki a cél URL-jét, a forrást, a médiumot és a kampány nevét.',
      url:'Adj meg érvényes, http:// vagy https:// kezdetű webcímet.',
      protocol:'Csak HTTP és HTTPS webcímek használhatók.',
      success:'Az UTM-link ezen az eszközön készült el.', copied:'A link másolva.',
      copyError:'Az automatikus másolás nem sikerült. Jelöld ki és másold ki a linket.',
      openError:'A linket nem sikerült megnyitni. Másold ki az URL-t, és illeszd be a böngészőbe.', openSuccess:'A link új böngészőlapon nyílt meg.',
      example:'A példa betöltődött. A link készítése előtt módosíthatod az adatokat.',
      reset:'A mezőket töröltem.', changed:'Az adatok megváltoztak. Készítsd el újra a linket.',
      source:'Forrás',medium:'Médium',campaign:'Kampány',term:'Kulcsszó',content:'Tartalom'
    }
  }[lang] || {};
  let generatedUrl = '';

  function setStatus(message, isError = false) {
    status.textContent = message;
    status.classList.toggle('is-error', isError);
  }
  function clearOutput(message = '') {
    generatedUrl = '';
    output.value = '';
    copyButton.disabled = true;
    openButton.disabled = true;
    ['source','medium','campaign','term','content'].forEach(key => {
      $('utm-summary-' + key).textContent = '—';
    });
    if (message) setStatus(message);
  }
  function getValue(input) { return String(input.value || '').trim(); }
  function build() {
    const destination = getValue(fields.destination);
    const source = getValue(fields.source);
    const medium = getValue(fields.medium);
    const campaign = getValue(fields.campaign);
    const term = getValue(fields.term);
    const content = getValue(fields.content);

    if (!destination || !source || !medium || !campaign) {
      clearOutput(t.required); setStatus(t.required, true); return;
    }
    let url;
    try { url = new URL(destination); }
    catch { clearOutput(t.url); setStatus(t.url, true); return; }
    if (!['http:', 'https:'].includes(url.protocol)) {
      clearOutput(t.protocol); setStatus(t.protocol, true); return;
    }
    // Replace standard UTM keys to avoid duplicate tracking parameters; preserve other query values and fragments.
    ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'].forEach(key => url.searchParams.delete(key));
    url.searchParams.set('utm_source', source);
    url.searchParams.set('utm_medium', medium);
    url.searchParams.set('utm_campaign', campaign);
    if (term) url.searchParams.set('utm_term', term);
    if (content) url.searchParams.set('utm_content', content);

    generatedUrl = url.toString();
    output.value = generatedUrl;
    $('utm-summary-source').textContent = source;
    $('utm-summary-medium').textContent = medium;
    $('utm-summary-campaign').textContent = campaign;
    $('utm-summary-term').textContent = term || '—';
    $('utm-summary-content').textContent = content || '—';
    copyButton.disabled = false;
    openButton.disabled = false;
    setStatus(t.success);
  }
  async function copyLink() {
    if (!generatedUrl) return;
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(generatedUrl);
      else {
        output.focus(); output.select();
        const ok = document.execCommand('copy');
        if (!ok) throw new Error('copy failed');
      }
      setStatus(t.copied);
    } catch { setStatus(t.copyError, true); }
  }
  function openLink() {
    if (!generatedUrl) return;
    const tab = window.open(generatedUrl, '_blank');
    if (!tab) { setStatus(t.openError, true); return; }
    // Prevent the destination page from controlling this tab.
    try { tab.opener = null; } catch {}
    setStatus(t.openSuccess);
  }
  function loadExample() {
    fields.destination.value = 'https://lnkr.es/' + (lang === 'es' ? '' : lang + '/') + 'free-tools/';
    fields.source.value = 'facebook';
    fields.medium.value = 'social';
    fields.campaign.value = 'free_tools_launch';
    fields.term.value = '';
    fields.content.value = 'profile_link';
    clearOutput(); build(); setStatus(t.example);
  }
  function reset() {
    Object.values(fields).forEach(input => { input.value = ''; });
    clearOutput(t.reset);
  }
  Object.values(fields).forEach(input => input.addEventListener('input', () => {
    if (generatedUrl) clearOutput(t.changed);
  }));
  generateButton.addEventListener('click', build);
  $('utm-example').addEventListener('click', loadExample);
  $('utm-reset').addEventListener('click', reset);
  copyButton.addEventListener('click', copyLink);
  openButton.addEventListener('click', openLink);
})();
