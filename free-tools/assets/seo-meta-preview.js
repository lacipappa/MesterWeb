(() => {
  'use strict';
  const lang = (document.documentElement.lang || window.MW_PAGE_LANG || 'es').slice(0, 2);
  const TEXT = {
    es: {
      titleFit: 'El título cabe en esta vista orientativa.', titleLong: 'El título puede aparecer recortado en algunos dispositivos.',
      descFit: 'La descripción cabe en esta vista orientativa.', descLong: 'La descripción puede aparecer recortada en algunos dispositivos.',
      invalidUrl: 'Introduce una URL completa que empiece por http:// o https://.',
      copied: 'Etiquetas HTML copiadas.', copyError: 'No se pudo copiar automáticamente. Selecciona y copia el código.',
      exampleLoaded: 'Ejemplo cargado.', cleared: 'Campos borrados.', emptyTitle: 'El título de tu página aparecerá aquí', emptyDescription: 'La meta descripción aparecerá aquí cuando la escribas.',
      width: 'Ancho aprox.', desktop: 'Ordenador', mobile: 'Móvil', domain: 'tu-dominio.com', path: 'https://tu-dominio.com/pagina',
      enterTitle: 'Escribe el title que quieres previsualizar.', enterDescription: 'Escribe la meta descripción que quieres previsualizar.',
      missingTitle: '<!-- Añade aquí el title SEO de esta página. -->', missingDescription: '<!-- Añade aquí la meta descripción de esta página. -->'
    },
    en: {
      titleFit: 'The title fits this illustrative preview.', titleLong: 'The title may be truncated on some devices.',
      descFit: 'The description fits this illustrative preview.', descLong: 'The description may be truncated on some devices.',
      invalidUrl: 'Enter a complete URL starting with http:// or https://.',
      copied: 'HTML tags copied.', copyError: 'Could not copy automatically. Select and copy the code.',
      exampleLoaded: 'Example loaded.', cleared: 'Fields cleared.', emptyTitle: 'Your page title will appear here', emptyDescription: 'Your meta description will appear here when you enter it.',
      width: 'Approx. width', desktop: 'Desktop', mobile: 'Mobile', domain: 'your-domain.com', path: 'https://your-domain.com/page',
      enterTitle: 'Enter the title you want to preview.', enterDescription: 'Enter the meta description you want to preview.',
      missingTitle: '<!-- Add this page SEO title here. -->', missingDescription: '<!-- Add this page meta description here. -->'
    },
    hu: {
      titleFit: 'A cím belefér ebbe a tájékoztató előnézetbe.', titleLong: 'A cím egyes eszközökön levágódhat.',
      descFit: 'A leírás belefér ebbe a tájékoztató előnézetbe.', descLong: 'A leírás egyes eszközökön levágódhat.',
      invalidUrl: 'Teljes URL-címet adj meg http:// vagy https:// kezdettel.',
      copied: 'A HTML-címkéket kimásoltad.', copyError: 'Az automatikus másolás nem sikerült. Jelöld ki és másold ki a kódot.',
      exampleLoaded: 'A példa betöltve.', cleared: 'A mezők törölve.', emptyTitle: 'Itt jelenik meg az oldal címe', emptyDescription: 'Itt jelenik meg az oldal meta leírása, ha megadod.',
      width: 'Becsült szélesség', desktop: 'Számítógép', mobile: 'Mobil', domain: 'sajat-domain.hu', path: 'https://sajat-domain.hu/oldal',
      enterTitle: 'Add meg az előnézetben megjelenítendő címet.', enterDescription: 'Add meg az előnézetben megjelenítendő meta leírást.',
      missingTitle: '<!-- Ide írd be az oldal SEO title értékét. -->', missingDescription: '<!-- Ide írd be az oldal meta description értékét. -->'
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
    favicons: document.querySelectorAll('.seo-result-favicon'),
    code: $('seo-meta-code'), status: $('seo-meta-status'), example: $('seo-meta-example'), reset: $('seo-meta-reset'), copy: $('seo-meta-copy')
  };
  if (!fields.url || !fields.title || !fields.description) return;

  // Deliberately neutral sample data. It is loaded only after the user clicks "Load example".
  const examples = {
    es: {url:'https://ejemplo.com/servicios',title:'Servicios profesionales para tu hogar | Ejemplo',description:'Descubre servicios profesionales para tu hogar. Atención cercana, soluciones prácticas y contacto sencillo.'},
    en: {url:'https://example.com/services',title:'Professional home services | Example',description:'Discover professional services for your home. Helpful support, practical solutions and an easy way to get in touch.'},
    hu: {url:'https://pelda.hu/szolgaltatasok',title:'Megbízható szolgáltatások otthonodhoz | Példa',description:'Ismerd meg otthonod szolgáltatásait. Segítőkész ügyintézés, praktikus megoldások és egyszerű kapcsolatfelvétel.'}
  };
  let canvasContext = null;
  try { canvasContext = document.createElement('canvas').getContext('2d'); } catch (_) { /* graceful fallback */ }

  function measure(text, font) {
    if (!text) return 0;
    if (canvasContext) { canvasContext.font = font; return Math.round(canvasContext.measureText(text).width); }
    return Math.round(Array.from(text).reduce((sum, ch) => sum + (ch.charCodeAt(0) > 255 ? 14 : 7), 0));
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function getPageUrl() {
    const raw = fields.url.value.trim();
    if (!raw) return {valid:false, empty:true, url:null, host:t.domain, display:t.path};
    try {
      const url = new URL(raw);
      if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw new Error('scheme');
      const display = url.origin + (url.pathname || '/') + url.search;
      return {valid:true, empty:false, url, host:url.hostname, display};
    } catch (_) {
      return {valid:false, empty:false, url:null, host:t.domain, display:raw};
    }
  }
  function updateMeasure(text, font, maxWidth, countEl, widthEl, meterEl, guidanceEl, fitText, longText, emptyText) {
    const count = Array.from(text).length;
    const px = measure(text, font);
    countEl.textContent = String(count);
    widthEl.textContent = `${t.width}: ${px} px`;
    const ratio = Math.min(100, maxWidth ? px / maxWidth * 100 : 0);
    meterEl.style.width = `${ratio}%`;
    meterEl.dataset.state = px > maxWidth ? 'long' : 'fit';
    guidanceEl.textContent = !text ? emptyText : (px > maxWidth ? longText : fitText);
    guidanceEl.dataset.state = text && px > maxWidth ? 'long' : 'fit';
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
    fields.favicons.forEach(el => { el.textContent = page.valid ? page.host.charAt(0).toUpperCase() : '↗'; });
    updateMeasure(title, '20px Arial, sans-serif', 600, fields.titleChars, fields.titleWidth, fields.titleMeter, fields.titleGuidance, t.titleFit, t.titleLong, t.enterTitle);
    updateMeasure(description, '14px Arial, sans-serif', 900, fields.descChars, fields.descWidth, fields.descMeter, fields.descGuidance, t.descFit, t.descLong, t.enterDescription);
    if (!page.valid && !page.empty) {
      fields.status.textContent = t.invalidUrl;
      fields.status.classList.add('is-error');
    } else {
      fields.status.textContent = '';
      fields.status.classList.remove('is-error');
    }

    const tags = [];
    tags.push(title ? `<title>${escapeHtml(title)}</title>` : t.missingTitle);
    tags.push(description ? `<meta name="description" content="${escapeHtml(description)}">` : t.missingDescription);
    if (title) tags.push(`<meta property="og:title" content="${escapeHtml(title)}">`);
    if (description) tags.push(`<meta property="og:description" content="${escapeHtml(description)}">`);
    if (page.valid) tags.push(`<meta property="og:url" content="${escapeHtml(page.url.href)}">`);
    tags.push('<meta name="twitter:card" content="summary_large_image">');
    fields.code.value = tags.join('\n');
  }
  async function copyTags() {
    const value = fields.code.value;
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(value); copied = true; }
    } catch (_) { /* try fallback */ }
    if (!copied) {
      fields.code.focus(); fields.code.select();
      try { copied = document.execCommand('copy'); } catch (_) { copied = false; }
    }
    fields.status.textContent = copied ? t.copied : t.copyError;
    fields.status.classList.toggle('is-error', !copied);
  }
  [fields.url, fields.title, fields.description].forEach(el => el.addEventListener('input', update));
  fields.example?.addEventListener('click', () => {
    const sample = examples[lang] || examples.es;
    fields.url.value = sample.url; fields.title.value = sample.title; fields.description.value = sample.description;
    update(); fields.status.textContent = t.exampleLoaded;
  });
  fields.reset?.addEventListener('click', () => {
    fields.url.value = ''; fields.title.value = ''; fields.description.value = '';
    update(); fields.status.textContent = t.cleared;
  });
  fields.copy?.addEventListener('click', copyTags);

  // Start blank: never prefill another website's branding or metadata.
  fields.url.value = ''; fields.title.value = ''; fields.description.value = '';
  update();
})();
