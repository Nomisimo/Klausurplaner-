// Text aus Dateien holen. PDF und Word über Bibliotheken von jsDelivr, erst bei Bedarf geladen.
const PDF_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
const PDF_LIB = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
const MAMMOTH = 'https://cdn.jsdelivr.net/npm/mammoth@1.13.0/mammoth.browser.min.js';

const loaded = {};
function loadScript(src) {
  if (!loaded[src]) {
    loaded[src] = new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = res;
      s.onerror = () => rej(new Error('Bibliothek konnte nicht geladen werden: ' + src));
      document.head.appendChild(s);
    });
  }
  return loaded[src];
}

export function fileKind(file) {
  const n = file.name.toLowerCase();
  if (file.type.startsWith('image/')) return 'bild';
  if (file.type === 'application/pdf' || n.endsWith('.pdf')) return 'pdf';
  if (n.endsWith('.docx')) return 'word';
  return 'text';
}

export async function ladePdfjs() {
  // Worker zuerst laden: pdf.js nutzt ihn dann im Hauptthread (Web Worker von fremden Hosts sind gesperrt).
  await loadScript(PDF_WORKER);
  await loadScript(PDF_LIB);
  return window.pdfjsLib;
}

async function pdfText(file, onProgress) {
  const lib = await ladePdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    onProgress && onProgress(`Seite ${i} von ${doc.numPages}`);
    const page = await doc.getPage(i);
    const tc = await page.getTextContent();
    pages.push(tc.items.map((it) => it.str + (it.hasEOL ? '\n' : ' ')).join(''));
  }
  return pages.join('\n\n');
}

async function wordText(file) {
  await loadScript(MAMMOTH);
  const r = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
  return r.value;
}

// Liefert { text, images } – Bilder gehen direkt an Claude.
export async function extract(file, onProgress) {
  const kind = fileKind(file);
  if (kind === 'bild') return { kind, text: '', images: [await shrinkImage(file)] };
  if (kind === 'pdf') return { kind, text: await pdfText(file, onProgress), images: [] };
  if (kind === 'word') return { kind, text: await wordText(file), images: [] };
  return { kind, text: await file.text(), images: [] };
}

// Fotos vor dem Senden auf höchstens 2000 px verkleinern.
export async function shrinkImage(file, max = 2000) {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    if (k === 1 && file.size < 3e6) return file;
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
  } catch (e) {
    return file;
  }
}

// Langen Text in Stücke an Absatzgrenzen teilen.
export function chunkText(text, size = 12000) {
  const parts = [];
  let rest = text.trim();
  while (rest.length > size) {
    let cut = rest.lastIndexOf('\n\n', size);
    if (cut < size / 2) cut = rest.lastIndexOf('\n', size);
    if (cut < size / 2) cut = size;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}
