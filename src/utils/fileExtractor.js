/**
 * MediTwinXAI - Client-Side PDF & Image OCR Extractor
 *
 * - Supports PDF (embedded text layer via PDF.js, with automatic OCR fallback for scanned pages)
 * - Supports Images (PNG, JPG, JPEG, WEBP, BMP via Tesseract.js OCR)
 * - Emits structured progress updates and actionable error messages
 * - Never logs extracted report contents to console
 */

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_PDF_PAGES = 5;

export const ACCEPTED_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg', '.webp', '.bmp'];

export function validateUploadFile(file) {
  if (!file) {
    return { valid: false, error: 'No file was selected. Please choose a PDF or image file.' };
  }

  if (file.size === 0) {
    return { valid: false, error: 'The selected file appears to be empty (0 bytes).' };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File size (${mb} MB) exceeds the 15 MB prototype limit. Please upload a smaller file or fewer pages.`,
    };
  }

  const nameLower = (file.name || '').toLowerCase();
  const isPdf = file.type === 'application/pdf' || nameLower.endsWith('.pdf');
  const isImage =
    file.type.startsWith('image/') ||
    ['.png', '.jpg', '.jpeg', '.webp', '.bmp'].some((ext) => nameLower.endsWith(ext));

  if (!isPdf && !isImage) {
    return {
      valid: false,
      error:
        'Unsupported file format. Please upload a PDF (.pdf) or an image (.png, .jpg, .jpeg, .webp, .bmp).',
    };
  }

  return { valid: true, kind: isPdf ? 'pdf' : 'image' };
}

function groupPdfItemsIntoLines(items) {
  const rows = [];
  const yTolerance = 4;

  for (const item of items) {
    const str = (item.str || '').trim();
    if (!str) continue;
    const x = item.transform ? item.transform[4] : 0;
    const y = item.transform ? item.transform[5] : 0;

    let targetRow = rows.find((row) => Math.abs(row.y - y) <= yTolerance);
    if (!targetRow) {
      targetRow = { y, cells: [] };
      rows.push(targetRow);
    }
    targetRow.cells.push({ x, str });
  }

  rows.sort((a, b) => b.y - a.y);
  return rows
    .map((row) => {
      row.cells.sort((a, b) => a.x - b.x);
      return row.cells.map((c) => c.str).join('  ');
    })
    .join('\n');
}

async function runTesseractOcr(imageSource, onProgress, stageLabel) {
  const tesseract = window.Tesseract;
  if (!tesseract || typeof tesseract.recognize !== 'function') {
    throw new Error(
      'OCR engine (Tesseract.js) is unavailable in this browser session. If you are offline, you can paste or type the report text directly in the review box below.'
    );
  }

  const result = await tesseract.recognize(imageSource, 'eng', {
    logger: (msg) => {
      if (msg && typeof msg.progress === 'number' && onProgress) {
        const pct = Math.round(25 + msg.progress * 70);
        onProgress({
          percent: Math.min(pct, 95),
          stage: stageLabel || 'Running OCR text recognition...',
          detail: msg.status ? `OCR status: ${msg.status}` : 'Processing characters',
        });
      }
    },
  });

  return (result?.data?.text || '').trim();
}

function preprocessImageToCanvas(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const scale = img.width < 900 ? 2 : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas);
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file. It may be corrupted or unsupported.'));
    };
    img.src = url;
  });
}

async function loadPdfDocument(arrayBuffer) {
  const pdfjs = window.pdfjsLib;
  if (!pdfjs || typeof pdfjs.getDocument !== 'function') {
    throw new Error(
      'PDF reader (PDF.js) is unavailable in this browser session. If you are offline, you can paste or type the report text in the review box below.'
    );
  }

  try {
    return await pdfjs.getDocument({ data: arrayBuffer }).promise;
  } catch {
    // Fallback when cross-origin worker is blocked (e.g., file:// protocol)
    return await pdfjs.getDocument({ data: arrayBuffer, disableWorker: true }).promise;
  }
}

export async function extractReportFromFile(file, onProgress) {
  const check = validateUploadFile(file);
  if (!check.valid) {
    throw new Error(check.error);
  }

  if (onProgress) {
    onProgress({
      percent: 8,
      stage: 'Validating file...',
      detail: `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`,
    });
  }

  if (check.kind === 'image') {
    if (onProgress) {
      onProgress({
        percent: 18,
        stage: 'Preparing image for OCR...',
        detail: 'Scaling and normalizing contrast',
      });
    }
    const canvas = await preprocessImageToCanvas(file);
    const text = await runTesseractOcr(canvas, onProgress, 'Extracting text from image (OCR)...');

    if (!text) {
      throw new Error(
        'No readable text was detected in this image. Try a clearer, well-lit photo or enter the text manually in the review panel.'
      );
    }

    if (onProgress) {
      onProgress({ percent: 100, stage: 'Extraction complete', detail: 'Ready for your review' });
    }
    return {
      text,
      method: 'OCR (Tesseract.js)',
      pageCount: 1,
      warning: null,
    };
  }

  // PDF handling
  if (onProgress) {
    onProgress({
      percent: 15,
      stage: 'Opening PDF document...',
      detail: 'Reading embedded text layer',
    });
  }

  const buffer = await file.arrayBuffer();
  const pdfDoc = await loadPdfDocument(buffer);
  const totalPages = pdfDoc.numPages;
  const pagesToRead = Math.min(totalPages, MAX_PDF_PAGES);
  const pageWarning =
    totalPages > MAX_PDF_PAGES
      ? `This PDF has ${totalPages} pages; only the first ${MAX_PDF_PAGES} pages were processed in this browser prototype.`
      : null;

  const textChunks = [];
  for (let p = 1; p <= pagesToRead; p += 1) {
    if (onProgress) {
      onProgress({
        percent: Math.round(20 + (p / pagesToRead) * 35),
        stage: `Extracting PDF text (page ${p} of ${pagesToRead})...`,
        detail: 'Checking embedded text layer',
      });
    }
    const page = await pdfDoc.getPage(p);
    const content = await page.getTextContent();
    const pageText = groupPdfItemsIntoLines(content.items || []);
    if (pageText.trim()) {
      textChunks.push(pageText);
    }
  }

  const embeddedText = textChunks.join('\n\n').trim();
  if (embeddedText.length >= 30) {
    if (onProgress) {
      onProgress({ percent: 100, stage: 'PDF text extracted', detail: 'Ready for your review' });
    }
    return {
      text: embeddedText,
      method: 'PDF Text Layer (PDF.js)',
      pageCount: pagesToRead,
      warning: pageWarning,
    };
  }

  // Scanned PDF fallback -> render pages to canvas and OCR
  const ocrPages = [];
  for (let p = 1; p <= pagesToRead; p += 1) {
    if (onProgress) {
      onProgress({
        percent: Math.round(55 + ((p - 1) / pagesToRead) * 35),
        stage: `Scanned PDF detected — running OCR (page ${p} of ${pagesToRead})...`,
        detail: 'Rendering page image for OCR',
      });
    }
    const page = await pdfDoc.getPage(p);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');
    await page.render({ canvasContext: ctx, viewport }).promise;
    const pageOcrText = await runTesseractOcr(
      canvas,
      onProgress,
      `Running OCR on scanned PDF page ${p} of ${pagesToRead}...`
    );
    if (pageOcrText) ocrPages.push(pageOcrText);
  }

  const finalOcr = ocrPages.join('\n\n').trim();
  if (!finalOcr) {
    throw new Error(
      'No readable text could be extracted from this PDF. If it is password-protected or very blurry, please paste the text manually in the review box.'
    );
  }

  if (onProgress) {
    onProgress({ percent: 100, stage: 'Scanned PDF OCR complete', detail: 'Ready for your review' });
  }

  return {
    text: finalOcr,
    method: 'PDF Render + OCR (PDF.js + Tesseract.js)',
    pageCount: pagesToRead,
    warning: pageWarning,
  };
}

/**
 * Generates a crisp PNG File of a fictional lab report so students/evaluators
 * can test the real image upload + OCR + edit + analysis pipeline anytime.
 */
export function generateSampleReportImageFile(preset) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1100;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, 78);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('MEDITWINXAI FICTIONAL SAMPLE LAB REPORT', 44, 48);

    ctx.fillStyle = '#0f172a';
    ctx.font = '22px Courier New, monospace';
    let y = 135;
    for (const line of preset.lines) {
      ctx.fillText(line, 44, y);
      y += 46;
    }

    ctx.fillStyle = '#475569';
    ctx.font = '16px Arial, sans-serif';
    ctx.fillText('FICTIONAL DEMO IMAGE - FOR EDUCATIONAL OCR TESTING ONLY', 44, 675);

    canvas.toBlob((blob) => {
      const file = new File([blob], `${preset.id}-fictional-sample.png`, {
        type: 'image/png',
      });
      resolve(file);
    }, 'image/png');
  });
}
