/* ResumeForge — File Upload & Extraction Engine */

const FileHandler = (() => {
  let pdfjsLib = null;

  async function loadPdfJs() {
    if (pdfjsLib) return pdfjsLib;
    if (window.pdfjsLib) { pdfjsLib = window.pdfjsLib; return pdfjsLib; }
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        pdfjsLib = window.pdfjsLib;
        resolve(pdfjsLib);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function loadMammoth() {
    if (window.mammoth) return window.mammoth;
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
      s.onload = () => resolve(window.mammoth);
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function loadTesseract() {
    if (window.Tesseract) return window.Tesseract;
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = () => resolve(window.Tesseract);
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function detectFileType(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    const type = file.type;
    if (ext === 'pdf' || type === 'application/pdf') return 'pdf';
    if (ext === 'docx' || type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') return 'docx';
    if (ext === 'doc') return 'doc';
    if (['png','jpg','jpeg','gif','bmp','webp','tiff','tif'].includes(ext) || type.startsWith('image/')) return 'image';
    if (ext === 'txt' || type === 'text/plain') return 'text';
    return 'unknown';
  }

  async function extractFromPDF(file, onProgress) {
    onProgress?.('Loading PDF library...');
    const lib = await loadPdfJs();
    const arrayBuffer = await file.arrayBuffer();
    onProgress?.('Parsing PDF...');
    const pdf = await lib.getDocument({ data: arrayBuffer }).promise;
    let text = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      onProgress?.(`Reading page ${i}/${pdf.numPages}...`);
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items.map(item => item.str).join(' ');
      text += pageText + '\n\n';
    }
    return text.trim();
  }

  async function extractFromDOCX(file, onProgress) {
    onProgress?.('Loading DOCX library...');
    const mammoth = await loadMammoth();
    const arrayBuffer = await file.arrayBuffer();
    onProgress?.('Extracting text...');
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  }

  async function extractFromImage(file, onProgress) {
    onProgress?.('Loading OCR engine...');
    const Tesseract = await loadTesseract();
    onProgress?.('Recognizing text (this may take a minute)...');
    const result = await Tesseract.recognize(file, 'eng', {
      logger: m => {
        if (m.status === 'recognizing text') {
          onProgress?.(`OCR: ${Math.round((m.progress || 0) * 100)}%`);
        }
      }
    });
    return result.data.text;
  }

  async function extractFromText(file) {
    return await file.text();
  }

  async function extractText(file, onProgress) {
    const type = detectFileType(file);
    switch (type) {
      case 'pdf': return await extractFromPDF(file, onProgress);
      case 'docx': return await extractFromDOCX(file, onProgress);
      case 'image': return await extractFromImage(file, onProgress);
      case 'text': return await extractFromText(file);
      case 'doc': throw new Error('Legacy .doc format is not supported. Please convert to .docx or PDF first.');
      default: throw new Error(`Unsupported file type: ${file.name}`);
    }
  }

  // Drag & drop setup
  function setupDropZone(element, onFile) {
    ['dragenter', 'dragover'].forEach(e => {
      element.addEventListener(e, ev => { ev.preventDefault(); element.classList.add('drag-over'); });
    });
    ['dragleave', 'drop'].forEach(e => {
      element.addEventListener(e, ev => { ev.preventDefault(); element.classList.remove('drag-over'); });
    });
    element.addEventListener('drop', ev => {
      const file = ev.dataTransfer.files[0];
      if (file) onFile(file);
    });
  }

  return { extractText, detectFileType, setupDropZone, extractFromImage, loadTesseract };
})();

if (typeof module !== 'undefined') module.exports = FileHandler;
