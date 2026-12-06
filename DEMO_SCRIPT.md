# MediTwinX AI — Live Demo Script (5–7 Minutes)

> **Presenter Reminder:** Emphasize clearly at the start and end of your demonstration that **MediTwinX AI is an educational prototype, NOT a diagnostic system**. It never diagnoses, prescribes medication, or replaces a qualified healthcare professional. All sample records shown are **100% fictional**.

---

## Presentation Flow Overview

| Time | Section | Key Focus |
|---|---|---|
| **0:00 – 0:45** | Introduction & Sign-In Screen | Problem statement, safety notice, and fictional demo mode |
| **0:45 – 1:45** | Overview Dashboard | KPI summary, latest report findings vs AI explanations |
| **1:45 – 3:15** | Upload, Live OCR & Human Review | Uploading a fictional sample image, editing OCR text, and analyzing |
| **3:15 – 4:15** | Urgent Flag Safeguard | Demonstrating how critical warnings trigger emergency guidance |
| **4:15 – 5:30** | Report History & Trend Charts | Multi-date trends vs single-date non-charting rule |
| **5:30 – 6:30** | Profile, Privacy & Wrap-Up | Local storage transparency, Session-Only mode, deletion, & limitations |

---

## Step-by-Step Script

### 1. Introduction & Sign-In Screen (0:00 – 0:45)
- **What to show:** Open `index.html` (via `start-app.bat` or local server) on the Sign-In screen. Point to the top sky-blue banner and the left panel.
- **What to say:**
  > *"Good morning/afternoon. Our final-year project is **MediTwinX AI**, an educational clinical decision-support prototype designed to help users organize medical lab reports and understand them in plain language. Before anything else, notice the safety banner at the top: **this educational prototype does not provide medical advice or a diagnosis**. Users can create a local browser profile, or click **Open Fictional Demo Account** to explore 100% fictional sample records."*
- **Action:** Click **Open Fictional Demo Account**.

### 2. Overview Dashboard (0:45 – 1:45)
- **What to show:** The **Overview** tab (`Alex Rivera (Fictional Demo)`), the **Demo Mode — Fictional Sample Data** badge, the 4 summary cards, and the Latest Report snapshot.
- **What to say:**
  > *"Here in the Overview dashboard, everything is clearly marked as fictional demo data. We see 3 stored reports across multiple dates, total extracted measurements, how many values fell outside the report's printed range, and how many markers have enough dated entries for trend tracking. Notice also the clear split between **Report Findings (Document)**—pure facts from the file—and the **AI-Generated Educational Summary**."*

### 3. Upload Report, Live OCR & Editable Review (1:45 – 3:15)
- **What to show:** Click **Upload Report** in the top navigation bar. Point out the 3-step indicator (`1. Upload → 2. Review & Edit → 3. Summary`), accepted formats (PDF & images up to 15 MB), and click **Fictional Routine Lab Image (for OCR test)**.
- **What to say:**
  > *"Users can drag and drop any PDF or lab photo. For our live demo, I'll click this button which generates a fictional lab report PNG in the browser and runs real client-side OCR via Tesseract.js—watch the live progress bar."*
- **Action:** Once Step 2 loads, point to the **Uploaded Image Preview** on the left and **Extracted Report Text (Editable)** on the right. Make one small intentional edit (for example, adjust `Fasting Glucose` or fix the title) and click **Analyze & Save Report →**.
- **What to say:**
  > *"Because OCR on medical printouts can misread digits, MediTwinX AI never jumps straight to analysis. It lets the user review and correct the extracted text side-by-side with the image first. When we click **Analyze & Save Report**, we see the structured breakdown."*

### 4. Inspecting Report Details & Missing Ranges (3:15 – 4:15)
- **What to show:** Scroll through the measurements on the newly analyzed report (or open the `2026-11-12` fictional report where `Vitamin D (25-OH)` has no range printed). Expand one out-of-range marker (like `LDL Cholesterol` or `Fasting Glucose`).
- **What to say:**
  > *"Each measurement shows whether it is Below, Within, or Above **only the reference range printed on that report**. If a report omits a range—like Vitamin D in our November fictional sample—the app marks it **Range Not Stated** instead of inventing one. It also explains that reference intervals vary by lab and patient, and suggests cautious questions to discuss with a healthcare professional."*
- **Optional Quick Safety Demo (30 sec):**
  - Click **Upload Report** → click **Fictional Report with Urgent Flag (Safety Demo)** (or use **Paste or Type Text Manually** with `CRITICAL VALUE ALERT` and `Potassium: 6.2 mmol/L (Ref: 3.5 - 5.1)`) → click **Analyze & Save Report**.
  - **What to say:** *"If a report contains urgent words like `CRITICAL` or `URGENT`, the red alert card advises contacting a healthcare professional or local emergency service immediately—the prototype never tries to assess emergencies itself."*

### 5. Report History & Conditional Trend Charts (4:15 – 5:30)
- **What to show:** Click **Report History**. Scroll to **Dated Measurement Trends**, switch between `Hemoglobin (Hb)` and `LDL Cholesterol` in the dropdown, and point to the **Single-date measurements (no chart yet)** note.
- **What to say:**
  > *"In Report History, users can search past reports and view dated trends. Crucially, trend charts are plotted **only when two or more dated results exist** for the same marker and unit. Any marker with only a single dated reading—such as Vitamin D—is listed below without a chart so we don't fabricate trends from one point."*

### 6. Profile, Privacy Controls & Closing (5:30 – 6:30)
- **What to show:** Click **Profile**. Show **What MediTwinX AI Stores**, the **Session-Only Memory Mode** toggle, and the **Delete** / **Reset Fictional Demo Reports** buttons.
- **What to say:**
  > *"Finally, in Profile, users have full transparency and control: nothing is sent to a backend server, nothing is exposed in URLs or console logs, users can enable Session-Only mode so nothing persists after closing the tab, and any report can be deleted anytime. To summarize, MediTwinX AI is an educational clinical literacy prototype—not a diagnostic tool—built with transparent OCR review, cautious language, and strict privacy controls. Thank you, and I welcome your questions."*
