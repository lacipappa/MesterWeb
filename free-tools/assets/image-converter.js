(() => {
  'use strict';
  const t = window.MW_IMAGE_TEXT || {};
  const $ = (id) => document.getElementById(id);
  const fileInput = $('image-file');
  const dropzone = $('image-dropzone');
  const formatInput = $('image-format');
  const qualityInput = $('image-quality');
  const qualityValue = $('image-quality-value');
  const qualityField = $('image-quality-field');
  const backgroundField = $('image-background-field');
  const convertButton = $('image-convert');
  const downloadButton = $('image-download');
  const resetButton = $('image-reset');
  const status = $('image-status');
  const sourcePreview = $('image-source-preview');
  const outputPreview = $('image-output-preview');
  const sourcePlaceholder = $('image-source-placeholder');
  const outputPlaceholder = $('image-output-placeholder');
  const maxBytes = 30 * 1024 * 1024;
  let selectedFile = null;
  let outputBlob = null;
  let outputUrl = null;
  let sourceUrl = null;
  let outputName = 'image.webp';

  const formatBytes = (bytes) => {
    if (!Number.isFinite(bytes)) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };
  const setStatus = (message, isError = false) => {
    status.textContent = message || '';
    status.classList.toggle('is-error', Boolean(isError));
  };
  const revoke = (url) => { if (url) URL.revokeObjectURL(url); };
  const getExtension = (mime) => mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : 'webp';
  const getMime = (format) => ({ jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[format]);
  const safeBaseName = (name) => (name || 'image').replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'image';

  function updateFormatFields() {
    const fmt = formatInput.value;
    qualityField.hidden = fmt === 'png';
    backgroundField.hidden = fmt !== 'jpg';
  }
  function updateQualityLabel() { qualityValue.textContent = `${qualityInput.value}%`; }

  function setSelectedFile(file) {
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
      setStatus(t.err_file || 'Choose a valid image file.', true); return;
    }
    if (file.size > maxBytes) { setStatus(t.err_size || 'The file exceeds the size limit.', true); return; }
    selectedFile = file;
    outputBlob = null;
    revoke(outputUrl); outputUrl = null;
    downloadButton.disabled = true;
    $('image-file-name').textContent = `${file.name} · ${formatBytes(file.size)}`;
    $('image-source-size').textContent = formatBytes(file.size);
    $('image-output-size').textContent = '—';
    $('image-source-dimensions').textContent = '—';
    $('image-output-dimensions').textContent = '—';
    $('image-saving-value').textContent = '—';
    revoke(sourceUrl); sourceUrl = URL.createObjectURL(file);
    sourcePreview.src = sourceUrl;
    sourcePreview.hidden = false;
    sourcePlaceholder.hidden = true;
    outputPreview.removeAttribute('src'); outputPreview.hidden = true;
    outputPlaceholder.hidden = false;
    outputPlaceholder.textContent = t.no_output || 'The result will appear here after conversion.';
    sourcePreview.onload = () => {
      $('image-source-dimensions').textContent = `${sourcePreview.naturalWidth} × ${sourcePreview.naturalHeight} px`;
    };
    setStatus('');
  }

  function loadBitmap(file) {
    if (typeof createImageBitmap === 'function') {
      return createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => loadImageElement(file));
    }
    return loadImageElement(file);
  }
  function loadImageElement(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve({ width: img.naturalWidth, height: img.naturalHeight, image: img, close() {} }); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('decode')); };
      img.src = url;
    });
  }
  function canvasToBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) return reject(new Error('canvas'));
        if (blob.type !== mime) return reject(new Error('mime'));
        resolve(blob);
      }, mime, quality);
    });
  }

  async function convert() {
    if (!selectedFile) { setStatus(t.err_file || 'Choose an image first.', true); return; }
    convertButton.disabled = true;
    setStatus(t.working || 'Converting image…');
    let bitmap;
    try {
      bitmap = await loadBitmap(selectedFile);
      const originalWidth = bitmap.width;
      const originalHeight = bitmap.height;
      if (!originalWidth || !originalHeight) throw new Error('decode');
      const readDimension = (id, original) => {
        const raw = $(id).value.trim();
        if (!raw) return original;
        const value = Number(raw);
        if (!Number.isInteger(value) || value < 1 || value > 12000) throw new Error('dimensions');
        return value;
      };
      const maxW = readDimension('image-max-width', originalWidth);
      const maxH = readDimension('image-max-height', originalHeight);
      const scale = Math.min(1, maxW / originalWidth, maxH / originalHeight);
      const width = Math.max(1, Math.round(originalWidth * scale));
      const height = Math.max(1, Math.round(originalHeight * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d', { alpha: formatInput.value !== 'jpg' });
      if (!ctx) throw new Error('canvas');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      if (formatInput.value === 'jpg') {
        ctx.fillStyle = $('image-background').value || '#ffffff';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(bitmap.image || bitmap, 0, 0, width, height);
      const mime = getMime(formatInput.value);
      const quality = Number(qualityInput.value) / 100;
      const blob = await canvasToBlob(canvas, mime, quality);
      outputBlob = blob;
      revoke(outputUrl); outputUrl = URL.createObjectURL(blob);
      const ext = getExtension(mime);
      outputName = `${safeBaseName(selectedFile.name)}-converted.${ext}`;
      outputPreview.src = outputUrl; outputPreview.hidden = false; outputPlaceholder.hidden = true;
      $('image-output-size').textContent = formatBytes(blob.size);
      $('image-output-dimensions').textContent = `${width} × ${height} px`;
      const delta = selectedFile.size ? ((selectedFile.size - blob.size) / selectedFile.size) * 100 : 0;
      let savingText = t.same || 'Similar file size';
      if (delta > 0.5) savingText = `${t.saved || 'Reduced'}: ${delta.toFixed(1)}%`;
      else if (delta < -0.5) savingText = `${t.larger || 'Larger'}: ${Math.abs(delta).toFixed(1)}%`;
      $('image-saving-value').textContent = savingText;
      downloadButton.disabled = false;
      setStatus(t.success || 'Image converted successfully.');
      canvas.width = 0; canvas.height = 0;
    } catch (error) {
      outputBlob = null; downloadButton.disabled = true;
      const key = error && error.message === 'decode' ? 'err_decode' : error && error.message === 'canvas' ? 'err_canvas' : error && error.message === 'dimensions' ? 'err_dimensions' : 'err_convert';
      setStatus(t[key] || 'The image could not be converted.', true);
    } finally {
      if (bitmap && typeof bitmap.close === 'function') bitmap.close();
      convertButton.disabled = false;
    }
  }

  fileInput.addEventListener('change', () => setSelectedFile(fileInput.files && fileInput.files[0]));
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fileInput.click(); } });
  ['dragenter', 'dragover'].forEach(name => dropzone.addEventListener(name, (event) => { event.preventDefault(); dropzone.classList.add('is-dragover'); }));
  ['dragleave', 'drop'].forEach(name => dropzone.addEventListener(name, (event) => { event.preventDefault(); dropzone.classList.remove('is-dragover'); }));
  dropzone.addEventListener('drop', (event) => setSelectedFile(event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0]));
  formatInput.addEventListener('change', updateFormatFields);
  qualityInput.addEventListener('input', updateQualityLabel);
  convertButton.addEventListener('click', convert);
  downloadButton.addEventListener('click', () => {
    if (!outputBlob || !outputUrl) { setStatus(t.err_download || 'Convert an image first.', true); return; }
    const link = document.createElement('a'); link.href = outputUrl; link.download = outputName; document.body.appendChild(link); link.click(); link.remove();
  });
  resetButton.addEventListener('click', () => {
    selectedFile = null; outputBlob = null;
    revoke(sourceUrl); revoke(outputUrl); sourceUrl = null; outputUrl = null;
    fileInput.value = ''; $('image-file-name').textContent = t.waiting || 'Choose an image.';
    sourcePreview.removeAttribute('src'); sourcePreview.hidden = true; sourcePlaceholder.hidden = false;
    outputPreview.removeAttribute('src'); outputPreview.hidden = true; outputPlaceholder.hidden = false;
    outputPlaceholder.textContent = t.no_output || 'The result will appear here after conversion.';
    ['image-source-size','image-output-size','image-source-dimensions','image-output-dimensions','image-saving-value'].forEach(id => $(id).textContent = '—');
    downloadButton.disabled = true; setStatus('');
  });
  updateFormatFields(); updateQualityLabel();
  window.addEventListener('beforeunload', () => { revoke(sourceUrl); revoke(outputUrl); });
})();
