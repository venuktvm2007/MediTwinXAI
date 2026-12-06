# MediTwinX AI

> **Educational Clinical Decision-Support Prototype** (Final-Year Student Project)  
> *This educational prototype does not provide medical advice or a diagnosis. Review results with a qualified healthcare professional.*

MediTwinX AI helps users organize medical laboratory reports, review OCR-extracted text before analysis, inspect measurements alongside reference intervals printed on the report, and track dated measurements over time.

---

## Implemented Features

1. **Local Sign-In & Fictional Demo Account**
   - Create or switch between local browser profiles (`localStorage`), or explore immediately using the **Fictional Demo Account** (`Alex Rivera (Fictional Demo)`) pre-loaded with 100% fictional multi-date reports.
2. **Dashboard Sections**
   - **Overview**: Summary metrics, latest report snapshot, safety notices, and quick navigation.
   - **Upload Report**: Drag-and-drop or keyboard file picker for `.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, and `.bmp` files (up to 15 MB), with live progress tracking, clear error states, and built-in **Fictional Sample Lab Image** generators to test OCR end-to-end.
   - **Report History**: Searchable chronological report list, detailed per-report breakdown, and interactive SVG **Trend Charts** rendered **only when 2 or more dated results exist** for the same measurement and unit.
   - **Profile**: Clear disclosure of what is stored locally, a **Session-Only Memory Mode** toggle (disables `localStorage` persistence), individual report deletion, bulk report deletion, and demo reset.
3. **Human-in-the-Loop Text Review Before Analysis**
   - Extracts text from digital PDFs (PDF.js), scanned PDFs (PDF.js canvas rendering + Tesseract.js OCR), and images (Tesseract.js OCR).
   - Displays an editable review box (plus image preview for uploaded images) so users can correct OCR mistakes, confirm the report title, and set the report date before analysis.
4. **Transparent Analysis & Safety Safeguards**
   - **Strictly separates** *Report Findings (Extracted from Document)* from *AI-Generated Plain-Language Explanations (Educational)*.
   - Compares measurements (**Below**, **Within**, or **Above**) only against reference ranges printed on the report; missing ranges are marked **Range Not Stated** rather than invented.
   - Explains that reference ranges vary by laboratory, equipment, age, and patient context.
   - Detects urgent/critical keywords (e.g., `CRITICAL`, `PANIC`, `URGENT`, `STAT`) and advises contacting a healthcare professional or local emergency service immediately without attempting emergency triage.

---

## Setup & Run Instructions

### Method 1: Instant Browser Launch (No Node.js Required)
1. Double-click `start-app.bat` in `MediTwinXAI`, **or**
2. Open `index.html` directly in Google Chrome, Microsoft Edge, or Firefox.

### Method 2: Local HTTP Server (Recommended for Full Worker Compatibility)
If your browser restricts Web Workers over `file://`, serve the folder over HTTP using any static server (e.g., VS Code **Live Server**, `npx serve .`, or `python -m http.server 8080`) and visit `http://localhost:8080`.

### Method 3: Modular Source (`src/`)
The modular React source code lives under `src/` (`src/data/`, `src/utils/`, `src/components/`, `src/App.jsx`) and mirrors the standalone `index.html` build.

---

## Environment Variables & External Services

- **Environment variables required**: **None.** No API keys or `.env` files are needed.
- **Backend servers required**: **None.** All parsing, storage, and educational summarization run client-side in the browser.
- **External CDN libraries loaded by `index.html`** (requires internet access on first load; manual text entry remains available offline):
  - React 18 & ReactDOM 18 (`unpkg.com`)
  - Babel Standalone (`unpkg.com`)
  - Tailwind CSS CDN (`cdn.tailwindcss.com`)
  - PDF.js `3.11.174` (`cdnjs.cloudflare.com`) for PDF text extraction and page rendering
  - Tesseract.js `v5` (`cdn.jsdelivr.net`) for client-side English OCR

---

## Known Limitations

1. **OCR & Parsing Accuracy**
   - Blurry photos, skewed scans, handwritten notes, multi-column hospital tables, or unusual unit formats can cause OCR misreads (such as `0` vs `O` or `1` vs `l`). Always verify numbers in Step 2 (*Review & Edit Extracted Text*) before relying on the summary.
   - The rule-based parser recognizes common `Name: Value Unit (Ref: Min - Max)` and tabular patterns; uncommon layouts may require minor manual formatting in the review editor.
2. **Privacy & Local Storage**
   - Report text and parsed measurements are stored in browser `localStorage` (unless **Session-Only Memory Mode** is enabled in **Profile**). On shared computers, enable Session-Only Mode or delete reports after use.
   - Browser extensions or local device access could inspect `localStorage`; this prototype does not implement server-side encryption or HIPAA/GDPR-compliant storage.
3. **Medical Interpretation & Scope**
   - MediTwinX AI is an **educational prototype**, not a certified medical device or diagnostic system.
   - Its plain-language summaries use a curated educational glossary for common lab markers and cannot account for clinical history, symptoms, medications, or lab-specific assay differences.
   - It cannot assess medical emergencies. Any urgent or concerning result should be reviewed immediately with a qualified healthcare professional or local emergency service.
