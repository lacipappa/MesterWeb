(() => {
  'use strict';
  const lang = (document.documentElement.lang || window.MW_PAGE_LANG || 'es').slice(0, 2);
  const TEXT = {
    es: {
      titleFit: 'El título cabe en la vista orientativa.', titleLong: 'El título puede aparecer recortado en algunos dispositivos.',
      descFit: 'La descripción cabe en la vista orientativa.', descLong: 'La descripción puede aparecer recortada en algunos dispositivos.',
      invalidUrl: 'Introduce una URL completa que empiece por http:// o https://.',
      copied: 'Etiquetas HTML copiadas.', copyError: 'No se pudo copiar automáticamente. Selecciona y copia el código.',
      exampleLoaded: 'Ejemplo cargado.', reset: 'Valores restablecidos.', emptyTitle: 'Título de la página', emptyDescription: 'Añade una descripción breve y relevante de esta página.',
      width: 'Ancho aprox.', desktop: 'Ordenador', mobile: 'Móvil'
    },
    en: {
      titleFit: 'The title fits this illustrative preview.', titleLong: 'The title may be truncated on some devices.',
      descFit: 'The description fits this illustrative preview.', descLong: 'The description may be truncated on some devices.',
      invalidUrl: 'Enter a complete URL starting with http:// or https://.',
      copied: 'HTML tags copied.', copyError: 'Could not copy automatically. Select and copy the code.',
      exampleLoaded: 'Example loaded.', reset: 'Values reset.', emptyTitle: 'Page title', emptyDescription: 'Add a short, relevant description of this page.',
      width: 'Approx. width', desktop: 'Desktop', mobile: 'Mobile'
    },
    hu: {
      titleFit: 'A cím belefér ebbe a tájékoztató előnézetbe.', titleLong: 'A cím egyes eszközökön levágódhat.',
      descFit: 'A leírás belefér ebbe a tájékoztató előnézetbe.', descLong: 'A leírás egyes eszközökön levágódhat.',
      invalidUrl: 'Teljes URL-címet adj meg http:// vagy https:// kezdettel.',
      copied: 'A HTML-címkéket kimásoltad.', copyError: 'Az automatikus másolás nem sikerült. Jelöld ki és másold ki a kódot.',
      exampleLoaded: 'A példa betöltve.', reset: 'Az értékek visszaállítva.', emptyTitle: 'Az oldal címe', emptyDescription: 'Adj meg egy rövid, releváns leírást az oldalról.',
      width: 'Becsült szélesség', desktop: 'Számítógép', mobile: 'Mobil'
    }
  };
  const t = TEXT[lang] || TEXT.es;
  const $ = (id) => document.getElementById(id);
  const fields = {
    url: $('seo-meta-url'), title: $('seo-meta-title'), description: $('seo-meta-description'),
    titleChars: $('seo-title-chars'), titleWidth: $('seo-title-width'), titleMeter: $('seo-title-meter'), titleGuidance: $('seo-title-guidance'),
    descChars: $('seo-description-chars'), descWidth: $('seo-description-width'), descMeter: $('seo-description-meter'), descGuidance: $('seo-description-guidance'),
    desktopDomain: $('seo-desktop-domain'), desktopPath: $('seo-desktop-path'), desktopTitle: $('seo-desktop-title'), desktopDescription: $('seo-desktop-description'),
    mobileDomain: $('seo-mobile-domain'), mobilePath: $('seo-mobile-path'), mobileTitle: $('seo-mobile-title'), mobileDescription: $('seo-mobile-description'),
    code: $('seo-meta-code'), status: $('seo-meta-status'), example: $('seo-meta-example'), reset: $('seo-meta-reset'), copy: $('seo-meta-copy')
  };
  if (!fields.url || !fields.title || !fields.description) return;

  const examples = {
    es: {url:'https://ejemplo.com/servicios',title:'Diseño web para pequeños negocios | MesterWeb',description:'Crea una página web profesional para tu negocio. Diseño personalizado, adaptación móvil y contacto directo con tus clientes.'},
    en: {url:'https://example.com/services',title:'Website design for small businesses | MesterWeb',description:'Get a professional website for your business. Custom design, mobile-friendly layout and clear ways for customers to contact you.'},
    hu: {url:'https://pelda.hu/szolgaltatasok',title:'Weboldalkészítés kisvállalkozásoknak | MesterWeb',description:'Készíts professzionális weboldalt vállalkozásodnak. Egyedi megjelenés, mobilbarát kialakítás és egyszerű kapcsolatfelvétel az ügyfeleknek.'}
  };
  const initial = {...examples[lang] || examples.es};
  let canvasContext = null;
  try { canvasContext = document.createElement('canvas').getContext('2d'); } catch (_) { /* graceful fallback */ }

  function measure(text, font) {
    if (!text) return 0;
    if (canvasContext) {
      canvasContext.font = font;
      return Math.round(canvasContext.measureText(text).width);
    }
    return Math.round(Array.from(text).reduce((sum, ch) => sum + (ch.charCodeAt(0) > 255 ? 14 : 7), 0));
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function getPageUrl() {
    const raw = fields.url.value.trim();
    try {
      const url = new URL(raw);
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw new Error('scheme');
      return {valid:true, url, host:url.hostname, display:url.origin + url.pathname.replace(/\/$/, '')};
    } catch (_) {
      return {valid:false, url:null, host:'example.com', display:raw || 'https://example.com'};
    }
  }
  function updateMeasure(text, font, maxWidth, countEl, widthEl, meterEl, guidanceEl, fitText, longText) {
    const count = Array.from(text).length;
    const px = measure(text, font);
    countEl.textContent = String(count);
    widthEl.textContent = `${t.width}: ${px} px`;
    const ratio = Math.min(100, maxWidth ? px / maxWidth * 100 : 0);
    meterEl.style.width = `${ratio}%`;
    meterEl.dataset.state = px > maxWidth ? 'long' : 'fit';
    guidanceEl.textContent = px > maxWidth ? longText : fitText;
    guidanceEl.dataset.state = px > maxWidth ? 'long' : 'fit';
  }
  function update() {
    const title = fields.title.value.trim();
    const description = fields.description.value.trim();
    const page = getPageUrl();
    const shownTitle = title || t.emptyTitle;
    const shownDescription = description || t.emptyDescription;
    [fields.desktopTitle, fields.mobileTitle].forEach(el => { el.textContent = shownTitle; });
    [fields.desktopDescription, fields.mobileDescription].forEach(el => { el.textContent = shownDescription; });
    [fields.desktopDomain, fields.mobileDomain].forEach(el => { el.textContent = page.host; });
    [fields.desktopPath, fields.mobilePath].forEach(el => { el.textContent = page.display; });
    updateMeasure(title, '20px Arial, sans-serif', 600, fields.titleChars, fields.titleWidth, fields.titleMeter, fields.titleGuidance, t.titleFit, t.titleLong);
    updateMeasure(description, '14px Arial, sans-serif', 900, fields.descChars, fields.descWidth, fields.descMeter, fields.descGuidance, t.descFit, t.descLong);
    if (!page.valid) {
      fields.status.textContent = t.invalidUrl;
      fields.status.classList.add('is-error');
    } else {
      fields.status.textContent = '';
      fields.status.classList.remove('is-error');
    }
    const titleTag = `<title>${escapeHtml(title || t.emptyTitle)}</title>`;
    const descTag = `<meta name="description" content="${escapeHtml(description || t.emptyDescription)}">`;
    const ogTitle = `<meta property="og:title" content="${escapeHtml(title || t.emptyTitle)}">`;
    const ogDescription = `<meta property="og:description" content="${escapeHtml(description || t.emptyDescription)}">`;
    const ogUrl = page.valid ? `<meta property="og:url" content="${escapeHtml(page.url.href)}">` : '<!-- Add a valid page URL to generate og:url. -->';
    const twitter = '<meta name="twitter:card" content="summary_large_image">';
    fields.code.value = [titleTag, descTag, ogTitle, ogDescription, ogUrl, twitter].join('\n');
  }
  async function copyTags() {
    const value = fields.code.value;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        copied = true;
      }
    } catch (_) { /* try fallback */ }
    if (!copied) {
      fields.code.focus();
      fields.code.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    }
    fields.status.textContent = copied ? t.copied : t.copyError;
    fields.status.classList.toggle('is-error', !copied);
  }
  [fields.url, fields.title, fields.description].forEach(el => el.addEventListener('input', update));
  fields.example?.addEventListener('click', () => {
    fields.url.value = initial.url; fields.title.value = initial.title; fields.description.value = initial.description;
    update(); fields.status.textContent = t.exampleLoaded;
  });
  fields.reset?.addEventListener('click', () => {
    fields.url.value = initial.url; fields.title.value = initial.title; fields.description.value = initial.description;
    update(); fields.status.textContent = t.reset;
  });
  fields.copy?.addEventListener('click', copyTags);
  update();
})();
