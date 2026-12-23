# MediTwinX AI

> **Educational prototype only.** This educational prototype does not provide medical advice or a diagnosis. Review results with a qualified healthcare professional.

MediTwinX AI organizes laboratory reports, lets patients review extracted text and reported measurements, and provides dated trends for comparable measurements. Patients control which doctor accounts can view their reports. Doctors can add dated notes but cannot edit patient reports or extracted values.

All built-in sample records and demo identities are fictional. Do not upload real patient records: this prototype is not a production health-data service.

## Features

- Patient and doctor accounts, password sign-in/out, server-side sessions, reset links, and role-based API authorization.
- Patient profile, report upload and human review, searchable history, educational summaries, and trends limited to at least two distinct report dates for the same marker and unit.
- Patient-controlled doctor sharing and revocation, with an access-event audit history.
- Doctor dashboard for explicitly shared patients, reports, extracted measurements, dated trends, and author/date-attributed notes. Original report text remains read-only to doctors.
- Existing local PDF/image text extraction and OCR review flow; the reviewed text, not the original file binary, is sent to the backend when saved.
- PDF.js and Tesseract.js load from public CDNs for PDF parsing and browser-local OCR; first use needs network access.
- English, Hindi, Kannada, Tamil, and Spanish language selection and persisted language preference.

## Requirements

- Node.js 18.18+ and npm for the Vite frontend.
- Python 3.10+ for the backend. The backend uses only Python standard-library modules.

## Local development

1. Copy the environment template and review its fictional demo credentials:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Install frontend packages:

   ```powershell
   npm install
   ```

3. In one terminal, start the API:

   ```powershell
   npm run backend
   ```

   The API listens on `127.0.0.1:8000`. SQLite creates `backend/meditwinx.sqlite3` on first run. Configure another path using `DATABASE_PATH`.

4. In a second terminal, start the frontend:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:3000`. Vite proxies `/api` requests to the local backend. The source frontend is `src/`; opening the old standalone HTML file directly is no longer supported.

5. Run the backend authorization tests:

   ```powershell
   npm run test:backend
   ```

## Fictional demo accounts

The backend creates these fictional accounts and sample reports when its database is first initialized:

| Role | Email | Password |
| --- | --- | --- |
| Patient | `patient.demo@meditwinxai.example` | `DemoPatient123!` |
| Doctor | `doctor.demo@meditwinxai.example` | `DemoDoctor123!` |

The demo doctor is pre-authorized by the fictional demo patient so the shared-patient flow can be explored. The seeded sample reports are clearly marked fictional and include multiple dates for trend demonstrations. The demo patient can restore the fictional sample reports from Profile after deleting them. Set `DEMO_PATIENT_EMAIL`, `DEMO_PATIENT_PASSWORD`, `DEMO_DOCTOR_EMAIL`, and `DEMO_DOCTOR_PASSWORD` in `.env` before first initialization to override the defaults. Existing demo account passwords are not changed when the database already exists. Demo accounts cannot be deleted from the UI.

Doctor registration does not verify medical credentials. These accounts must not be used to represent licensed clinicians.

## Environment variables

Copy `.env.example` to `.env`; the backend reads it at startup. Values in the template are placeholders except the clearly documented local-demo defaults.

| Variable | Purpose |
| --- | --- |
| `APP_ENV` | `development` locally; set to `production` to require secure-cookie settings and non-default demo passwords. |
| `HOST`, `PORT` | Backend bind address and port. |
| `DATABASE_PATH` | SQLite database file path. |
| `FRONTEND_ORIGINS` | Comma-separated exact browser origins allowed by the API. |
| `FRONTEND_URL` | Frontend origin included in password reset email links. |
| `VITE_API_BASE_URL` | Optional frontend API origin for deployments that do not serve the API at the frontend origin. |
| `SESSION_HOURS` | Server-side session lifetime; default is 8 hours. |
| `COOKIE_SECURE` | Set to `true` behind HTTPS. Must be `true` when `APP_ENV=production`. Local HTTP development uses `false`. |
| `ENABLE_DEMO_ACCOUNTS` | Enables the preseeded fictional demo accounts; true in local development and false by default in production. |
| `DEMO_*` | Fictional demo account emails and optional passwords; set before first database initialization. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM` | Optional STARTTLS mail configuration required for password-reset email delivery. |

When SMTP is not configured, reset requests return a non-enumerating response but no email can be delivered. Do not expose the API publicly without configuring email and deployment protections.

## Backend data and security model

- `users`: unique email, role, display name, and salted scrypt password hash.
- `sessions`: hash of a random session token and expiry; the raw token is only in an `HttpOnly`, `SameSite=Strict` cookie, with `Secure` controlled by `COOKIE_SECURE`.
- `reports`: patient owner, reviewed extracted text, report metadata, and upload time. Original PDF/image binaries are not persisted.
- `shares`: explicit patient/doctor grants and revocations.
- `access_audit`: append-only grant/revoke event rows, retained if an account is deleted.
- `doctor_notes`: report-linked notes with author and creation timestamp.
- `password_resets`: hashed one-time tokens with expiry.

Protected report and note endpoints check the authenticated role and the active patient/doctor grant on the server. The database is local SQLite by default; it is not encrypted at rest. Password reset tokens are short-lived and carried in a URL fragment, not sent to the backend in the HTTP request URL.

The UI stores only the language preference in browser local storage. Passwords, session tokens, and report text are not stored there. Older versions of this project used local browser profiles and may have left legacy `meditwinxai_*` report keys in a browser profile; clear the site’s local storage manually if migrating from that version.

## Deployment and limitations

This repository is a learning prototype, **not configured or verified for production handling of health information**. It does not provide database encryption at rest, managed backups, formal security monitoring, account/email verification, clinician credential verification, a reviewed retention policy, or regulatory compliance. The built-in HTTP server is intended for local development only.

For any deployment experiment, place the API behind a maintained HTTPS reverse proxy, set `APP_ENV=production` and `COOKIE_SECURE=true`, restrict `FRONTEND_ORIGINS`, configure SMTP and unique demo credentials, protect and back up the database, and arrange independent security/privacy review. These steps alone do not establish compliance or production readiness.

Translation coverage is not yet complete across every existing legacy report, upload, voice, and accessibility string. The account, access, and doctor-portal flows have centralized translations, but some existing screens still contain English text in non-English modes. Review all user-facing strings with fluent speakers before presenting this as fully translated.

OCR and report parsing can misread laboratory content. Users must review extracted text and values. Results and reference comparisons are educational and cannot establish disease status, treatment success, or whether someone is improving or worsening.

## GitHub Pages website

The repository includes a GitHub Actions workflow that builds a browser-only demo at `https://<username>.github.io/MediTwinXAI/`.

1. Push this repository to GitHub on the `main` branch.
2. Open **Settings > Pages**.
3. Set **Source** to **GitHub Actions**.
4. Use **Actions** to run or confirm the **Deploy to GitHub Pages** workflow.
5. Open the published URL. You can search for and share that URL through Google.

The Pages build is a fictional, browser-storage-only demo. GitHub Pages does not run the Python API or provide authenticated health-data hosting. Demo accounts, reports, sharing, and notes stay in the visitor's browser and are not synchronized between devices. Do not enter real patient or clinician information.
