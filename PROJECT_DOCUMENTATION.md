# MediTwinX AI — Final-Year Project Documentation

> **Safety Notice:** *This educational prototype does not provide medical advice or a diagnosis. Review results with a qualified healthcare professional.*

---

## 1. Project Title and Abstract

**Project Title:** MediTwinX AI — An Educational Clinical Report Organizer and Plain-Language Decision-Support Prototype

**Abstract:**  
Patients and students frequently receive laboratory reports formatted with dense medical abbreviations, unit notations, and reference intervals that can be difficult to interpret without clinical training. **MediTwinX AI** is a responsive, local-first web application developed as a final-year student project to help users organize dated medical reports, review extracted text from PDFs or images, compare measured values against printed laboratory reference intervals, and read cautious plain-language educational explanations. To avoid black-box diagnostic claims, the system separates factual document findings from AI-generated educational context, never invents missing reference ranges, plots trend charts only when two or more dated results exist for the same measurement, and keeps all data inside the user's browser.

---

## 2. Problem Statement

Clinical laboratory reports are typically delivered as multi-column PDFs or scanned image printouts containing abbreviated biomarker names, varied units, and lab-specific intervals. Users trying to understand their reports face three core challenges:
1. **Low readability:** Technical terminology and raw numeric tables obscure what a test measures.
2. **Fragmented history:** Comparing a lab marker across multiple visits is tedious when reports live in separate files.
3. **Unsafe automated tools:** Generic chatbots may hallucinate reference intervals, fabricate explanations, or use overconfident diagnostic language.

There is a need for an accessible, transparent educational prototype that pairs client-side OCR with human-in-the-loop text verification and strict non-diagnostic safety guardrails.

---

## 3. Objectives

- Build an intuitive, accessible, responsive dashboard with **Overview**, **Upload Report**, **Report History**, and **Profile** sections.
- Provide a clearly labeled **Fictional Demo Account** with longitudinal sample reports so evaluators can explore all features without real patient data.
- Support client-side **PDF text extraction and image OCR** with clear progress feedback, helpful error states, and an editable review step before analysis.
- Extract measurements, units, dates, and reference ranges strictly as printed on the report without inventing missing values or ranges.
- Clearly distinguish **Report Findings (Document Facts)** from **AI-Generated Plain-Language Explanations (Educational)**.
- Render **dated trend charts** only when at least two dated measurements exist for the same marker and unit.
- Enforce privacy-conscious browser storage (with opt-in **Session-Only Memory Mode** and user-controlled deletion) and visible medical safety disclaimers.

---

## 4. Scope and Intended Users

- **Intended Users:** Final-year project evaluators, healthcare informatics students, and individuals exploring how structured lab-report literacy tools work.
- **In Scope:** Client-side PDF/image text extraction, interactive OCR correction, deterministic reference-range comparison, curated plain-language educational summaries, longitudinal trend visualization, and browser-local storage controls.
- **Out of Scope:** Clinical diagnosis, ruling out conditions, medication prescribing, emergency triage, prognosis prediction, or HIPAA/GDPR-certified clinical data hosting.

---

## 5. Main Features

| Section / Module | Key Capabilities |
|---|---|
| **Sign-In & Demo Mode** | Local browser profile sign-in (`localStorage`) plus a one-click **Open Fictional Demo Account** pre-loaded with 3 dated fictional reports (`2026-05-18`, `2026-08-22`, `2026-11-12`). |
| **Overview** | KPI summary cards (stored reports, extracted measurements, latest out-of-range count, trendable markers), latest report snapshot, urgent-warning alert check, and privacy scope reminder. |
| **Upload Report** | Drag-and-drop or keyboard file picker (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp`, `.bmp`, max 15 MB), live progress bar, clear error recovery, built-in **Fictional Sample Lab Image** OCR test presets, and an editable review step with image preview. |
| **Report Detail** | Side-by-side separation of **Report Findings** vs **AI-Generated Educational Summary**, per-marker status badges (**Below**, **Within**, **Above**, **Range Not Stated**), visual interval gauges, lab-variance notice, urgent-flag alert card, and delete confirmation. |
| **Report History & Trends** | Searchable timeline of reports and interactive SVG **Trend Charts** displayed strictly when 2+ dated results exist for a marker/unit; single-date markers are listed separately without a chart. |
| **Profile & Privacy** | Transparent explanation of locally stored fields, **Session-Only Memory Mode** toggle, individual report deletion, bulk report deletion, demo reset, and local account deletion. |

---

## 6. Technology Stack and Architecture

- **Frontend UI:** React 18, Tailwind CSS, responsive accessible HTML/SVG components.
- **Document & OCR Processing (Client-Side):**
  - **PDF.js (`3.11.174`)** for reading embedded PDF text layers (grouped by Y-coordinate rows) and rendering scanned PDF pages to canvas.
  - **Tesseract.js (`v5`)** for client-side English OCR on uploaded images and scanned PDF pages.
- **State & Persistence:** Browser `localStorage` scoped per local profile ID, with an optional in-memory **Session-Only Mode**. No backend server or external database is used.
- **Distribution Modes:**
  - **Standalone Launcher (`index.html` + `start-app.bat`):** Runs directly in modern browsers using React 18 UMD, Babel Standalone, Tailwind CDN, PDF.js, and Tesseract.js without requiring Node.js.
  - **Modular Source (`src/`):** Cleanly organized ES modules (`src/data/`, `src/utils/`, `src/components/`, `src/App.jsx`) mirrored into `index.html`.

```
MediTwinXAI/
├── index.html                  # Zero-build standalone browser application
├── start-app.bat               # Windows 1-click browser launcher
├── README.md                   # Quick-start & limitations guide
├── PROJECT_DOCUMENTATION.md    # Academic project report & test cases
├── DEMO_SCRIPT.md              # 5-7 minute presentation guide
├── package.json                # Project metadata & Vite scripts
└── src/
    ├── App.jsx                 # Root state, routing, & trend aggregation
    ├── data/demoData.js        # Strictly fictional demo user, reports, & OCR presets
    ├── utils/
    │   ├── fileExtractor.js    # PDF.js + Tesseract.js extraction & file validation
    │   ├── reportParser.js     # Measurement/date/range parser, urgent detector, & XAI text
    │   └── storage.js          # Privacy-safe localStorage & session-only helpers
    └── components/
        ├── AuthScreen.jsx
        ├── Navbar.jsx
        ├── SafetyNoticeBanner.jsx
        ├── OverviewSection.jsx
        ├── UploadSection.jsx
        ├── ReportDetail.jsx
        ├── HistorySection.jsx
        ├── TrendChart.jsx
        ├── ProfileSection.jsx
        └── Footer.jsx
```

---

## 7. How Report Upload, Text Extraction, and Educational Analysis Work

1. **File Validation:** `validateUploadFile()` checks file presence, non-zero byte size, 15 MB size limit, and allowed PDF/image extensions before processing.
2. **Text Extraction (`fileExtractor.js`):**
   - For **PDFs**, PDF.js extracts text items and clusters them into horizontal lines by Y-coordinate so tabular measurements stay readable. If fewer than 30 characters are embedded (scanned PDF), pages are rendered to `<canvas>` at 2x scale and passed to Tesseract.js OCR (capped at 5 pages for browser responsiveness).
   - For **Images**, an offscreen `<canvas>` normalizes resolution/contrast and runs Tesseract.js OCR with live percentage updates.
3. **Human Review & Correction (`UploadSection.jsx`):** Extracted text is placed in an editable `<textarea>` alongside an image preview (for image uploads), editable title, and editable date input so the user can fix OCR typos before analysis.
4. **Parsing & Range Comparison (`reportParser.js`):**
   - `extractReportDate()` detects labeled dates (`Date:`, `Collection Date:`, `Report Date:`) in ISO, slash, or text formats using local calendar arithmetic.
   - `detectUrgentFlags()` scans for critical/urgent terms (`CRITICAL`, `PANIC`, `URGENT`, `STAT`, `IMMEDIATE ATTENTION`).
   - `parseMeasurements()` extracts marker names, numeric values, units, and printed reference intervals (`min - max`, `< max`, `<= max`, `> min`, `>= min`). If no reference range is printed, `refText` remains `null` and status is marked `Range Not Stated`.
   - `normalizeMarkerInfo()` uses exact-match followed by longest word-boundary alias matching so markers like `LDL Cholesterol` vs `Total Cholesterol`, or `Creatine Kinase` vs `Potassium (K)`, are matched accurately.
5. **Educational Summary & Trend Aggregation:**
   - Generates separate `reportFindings` (factual counts and out-of-range lines) and `aiExplanations` (cautious glossary notes, laboratory variability reminder, and discussion questions).
   - `buildTrendCollections()` groups measurements by normalized marker key + normalized unit and includes a trend chart **only when 2 or more dated results exist**.

---

## 8. Privacy and Safety Considerations

- **No External Data Transmission:** Report text and parsed values are processed locally in the browser and are never sent to a remote backend or third-party LLM API.
- **Clean URLs & Logs:** Sensitive health details are never written to URL query parameters, hashes, or `console.log`.
- **User Control:** Users can switch on **Session-Only Memory Mode** (reports stay only in RAM until tab close), delete individual reports, wipe all reports, or delete their local profile. Original uploaded PDF/image binaries are not persisted after text extraction.
- **Medical Safety Guardrails:**
  - Prominent persistent disclaimer: *"This educational prototype does not provide medical advice or a diagnosis. Review results with a qualified healthcare professional."*
  - Non-diagnostic language throughout; zero treatment or prognosis claims.
  - Urgent-warning banner directs users to contact a qualified healthcare professional or local emergency service immediately rather than attempting automated triage.
  - All demonstration profiles and sample lab panels are explicitly labeled as fictional.

---

## 9. Limitations

1. **OCR & Layout Sensitivity:** Handwritten notes, glare, blurry camera photos, skewed scans, or complex multi-column lab tables can cause OCR errors or missed rows. Manual review in Step 2 is essential.
2. **Parser Pattern Coverage:** The rule-based parser handles standard `Marker: value unit (Ref: min - max)` and tabular formats; unconventional layouts may require quick editing in the review box.
3. **Local Storage Security:** Browser `localStorage` is not encrypted at rest and should not be used for sensitive personal records on shared computers.
4. **Educational Glossary Scope:** Plain-language notes cover ~20 common clinical markers (`Hb`, `WBC`, `RBC`, `HCT`, `Platelets`, `Glucose`, `HbA1c`, `Cholesterol`, `LDL`, `HDL`, `Triglycerides`, `Creatinine`, `BUN`, `eGFR`, `Sodium`, `Potassium`, `TSH`, `Vitamin D`, `ALT`, `AST`). Unlisted markers receive a neutral fallback message.
5. **CDN Dependency in Standalone Mode:** Opening `index.html` without Node.js requires internet access on first load to fetch React, Babel, Tailwind, PDF.js, and Tesseract.js from public CDNs.

---

## 10. Setup and Run Instructions

1. **Direct Launch (Recommended for Quick Demo):**
   - Double-click `start-app.bat` (Windows) or open `index.html` in Google Chrome, Microsoft Edge, or Firefox.
2. **Local Static Server (Recommended if `file://` restricts Web Workers):**
   - Run any local static server in the `MediTwinXAI` folder (e.g., VS Code **Live Server**, `npx serve .`, or `python -m http.server 8080`) and navigate to `http://localhost:8080`.
3. **Requirements:** A modern web browser and internet connection (for CDN libraries). No `.env` file, API key, or database setup is required.

---

## 11. Test Cases for a Student Demonstration

| ID | Test Scenario | Steps | Expected Result |
|---|---|---|---|
| **TC-01** | Fictional Demo Login | Click **Open Fictional Demo Account** on the sign-in screen. | Overview loads with **Demo Mode — Fictional Sample Data** badge, 3 reports, and permanent safety notice. |
| **TC-02** | Conditional Trend Charts | Open **Report History**. | Trend chart dropdown lists markers with 3 dated points (e.g., `Hemoglobin`, `LDL Cholesterol`); `Vitamin D (25-OH)` (1 date) appears under *Single-date measurements (no chart yet)*. |
| **TC-03** | Missing Range Non-Invention | Open the `2026-11-12` demo report and inspect `Vitamin D (25-OH)`. | Displays `27 ng/mL`, **No reference range printed on report**, and **Range Not Stated** badge. |
| **TC-04** | Live Image OCR + Edit | Open **Upload Report** → click **Fictional Routine Lab Image (for OCR test)** → wait for OCR → edit a number in Step 2 → click **Analyze & Save Report**. | Progress bar completes; image preview and editable text appear; analysis reflects the user-edited value and saves to history. |
| **TC-05** | Invalid File Error State | In **Upload Report**, upload a `.txt` file or unsupported format. | Stays on Step 1 and displays a clear unsupported-format error alert with an **Enter Text Manually Instead** option. |
| **TC-06** | Urgent Warning Safeguard | Run **Fictional Report with Urgent Flag (Safety Demo)** (or paste `CRITICAL VALUE ALERT`) and analyze. | Displays red **Urgent Warning Text Detected in Report** banner advising immediate contact with a healthcare professional or emergency service. |
| **TC-07** | Privacy & Deletion Controls | Open **Profile** → toggle **Session-Only Memory Mode** ON → delete a report → click **Reset Fictional Demo Reports**. | Persistence updates cleanly; confirmation banners appear; URL remains free of sensitive report details. |

---

## 12. Future Improvements

- **Full Offline Bundle:** Pre-bundle React, Tailwind, PDF.js, and Tesseract.js worker assets locally via Vite so the app runs 100% offline with zero CDN dependency.
- **Encrypted Local Vault / Consent-Based Cloud Sync:** Optional WebCrypto passphrase encryption for `localStorage` exports or authenticated backend storage.
- **Expanded Medical Terminology Mapping:** LOINC/SNOMED-CT code lookup and multi-language OCR support.
- **Unit Conversion Engine:** Safe unit conversion (e.g., `mg/dL` ↔ `mmol/L`) when comparing historical reports from different laboratories.
- **Printable Doctor Visit Summary:** Export a clean, non-diagnostic PDF summary with extracted findings and discussion questions for clinical appointments.
