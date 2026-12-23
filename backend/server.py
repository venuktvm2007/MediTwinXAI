import hashlib
import hmac
import json
import os
import secrets
import smtplib
import sqlite3
import ssl
import threading
import time
import uuid
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse


ROOT = Path(__file__).resolve().parent


def load_dotenv():
    env_file = ROOT.parent / ".env"
    if not env_file.is_file():
        return
    for line in env_file.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip("\"'"))


load_dotenv()
DATABASE = Path(os.environ.get("DATABASE_PATH", ROOT / "meditwinx.sqlite3"))
FRONTEND_ORIGINS = {
    origin.strip().rstrip("/")
    for origin in os.environ.get(
        "FRONTEND_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
    ).split(",")
    if origin.strip()
}
COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "false").lower() == "true"
SESSION_HOURS = min(720, max(1, int(os.environ.get("SESSION_HOURS", "8"))))
ENABLE_DEMO_ACCOUNTS = os.environ.get(
    "ENABLE_DEMO_ACCOUNTS",
    "false" if os.environ.get("APP_ENV", "development") == "production" else "true",
).lower() == "true"
MAX_BODY = 1_000_000
RATE_LIMIT = {}
RATE_LOCK = threading.Lock()


def connect():
    connection = sqlite3.connect(DATABASE, timeout=10)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def initialize_database():
    if os.environ.get("APP_ENV", "development") == "production" and not COOKIE_SECURE:
        raise RuntimeError("COOKIE_SECURE=true is required in production.")
    DATABASE.parent.mkdir(parents=True, exist_ok=True)
    with connect() as db:
        db.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                name TEXT NOT NULL,
                role TEXT NOT NULL CHECK(role IN ('patient', 'doctor')),
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS sessions (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS reports (
                id TEXT PRIMARY KEY,
                patient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                title TEXT NOT NULL,
                report_date TEXT,
                raw_text TEXT NOT NULL,
                source_file_name TEXT,
                extraction_method TEXT,
                is_fictional_demo INTEGER NOT NULL DEFAULT 0,
                uploaded_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS shares (
                id TEXT PRIMARY KEY,
                patient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                doctor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                granted_at TEXT NOT NULL,
                revoked_at TEXT,
                UNIQUE(patient_id, doctor_id)
            );
            CREATE TABLE IF NOT EXISTS access_audit (
                id TEXT PRIMARY KEY,
                patient_id TEXT NOT NULL,
                doctor_id TEXT NOT NULL,
                event TEXT NOT NULL CHECK(event IN ('granted', 'revoked')),
                occurred_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS doctor_notes (
                id TEXT PRIMARY KEY,
                report_id TEXT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
                doctor_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                body TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS password_resets (
                token_hash TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                expires_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS reports_patient_date ON reports(patient_id, report_date);
            CREATE INDEX IF NOT EXISTS shares_doctor_active ON shares(doctor_id, revoked_at);
            """
        )
    seed_demo_accounts()


def hash_password(password):
    salt = secrets.token_bytes(16)
    derived = hashlib.scrypt(password.encode("utf-8"), salt=salt, n=16384, r=8, p=1)
    return "$".join(("scrypt", "16384", "8", "1", salt.hex(), derived.hex()))


def verify_password(password, encoded):
    try:
        algorithm, n, r, p, salt_hex, digest_hex = encoded.split("$")
        if algorithm != "scrypt":
            return False
        derived = hashlib.scrypt(
            password.encode("utf-8"),
            salt=bytes.fromhex(salt_hex),
            n=int(n),
            r=int(r),
            p=int(p),
        )
        return hmac.compare_digest(derived.hex(), digest_hex)
    except (ValueError, TypeError):
        return False


def utc_now():
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def public_user(row):
    demo_emails = {
        os.environ.get("DEMO_PATIENT_EMAIL", "patient.demo@meditwinxai.example").lower(),
        os.environ.get("DEMO_DOCTOR_EMAIL", "doctor.demo@meditwinxai.example").lower(),
    }
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "role": row["role"],
        "createdAt": row["created_at"],
        "isDemo": row["email"].lower() in demo_emails,
    }


def seed_demo_accounts():
    if not ENABLE_DEMO_ACCOUNTS:
        return
    patient_email = os.environ.get("DEMO_PATIENT_EMAIL", "patient.demo@meditwinxai.example")
    doctor_email = os.environ.get("DEMO_DOCTOR_EMAIL", "doctor.demo@meditwinxai.example")
    patient_password = os.environ.get("DEMO_PATIENT_PASSWORD", "DemoPatient123!")
    doctor_password = os.environ.get("DEMO_DOCTOR_PASSWORD", "DemoDoctor123!")
    if os.environ.get("APP_ENV", "development") == "production" and (
        patient_password == "DemoPatient123!" or doctor_password == "DemoDoctor123!"
    ):
        raise RuntimeError("Set unique demo passwords before production.")
    now = utc_now()
    with connect() as db:
        for email, name, role, password in (
            (patient_email, "Alex Rivera (Fictional Demo)", "patient", patient_password),
            (doctor_email, "Dr. Morgan Lee (Fictional Demo)", "doctor", doctor_password),
        ):
            exists = db.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()
            if not exists:
                db.execute(
                    "INSERT INTO users (id,email,name,role,password_hash,created_at) VALUES (?,?,?,?,?,?)",
                    (str(uuid.uuid4()), email, name, role, hash_password(password), now),
                )
        patient = db.execute("SELECT id FROM users WHERE email = ?", (patient_email,)).fetchone()
        doctor = db.execute("SELECT id FROM users WHERE email = ?", (doctor_email,)).fetchone()
        if patient and doctor:
            share = db.execute(
                "SELECT id FROM shares WHERE patient_id=? AND doctor_id=?",
                (patient["id"], doctor["id"]),
            ).fetchone()
            if not share:
                db.execute(
                    "INSERT INTO shares (id,patient_id,doctor_id,granted_at) VALUES (?,?,?,?)",
                    (str(uuid.uuid4()), patient["id"], doctor["id"], now),
                )
                db.execute(
                    "INSERT INTO access_audit (id,patient_id,doctor_id,event,occurred_at) VALUES (?,?,?,?,?)",
                    (str(uuid.uuid4()), patient["id"], doctor["id"], "granted", now),
                )
            sample = db.execute(
                "SELECT id FROM reports WHERE patient_id=? LIMIT 1", (patient["id"],)
            ).fetchone()
            if not sample:
                demo_reports = [
                    (
                        "Comprehensive Checkup Panel (Fictional Sample)",
                        "2026-11-12",
                        "Hemoglobin (Hb): 13.1 g/dL (Ref: 13.5 - 17.5)\n"
                        "White Blood Cells (WBC): 6.4 x10^3/uL (Ref: 4.5 - 11.0)\n"
                        "Platelets: 248 x10^3/uL (Ref: 150 - 450)\n"
                        "Fasting Glucose: 104 mg/dL (Ref: 70 - 99)\n"
                        "LDL Cholesterol: 118 mg/dL (Ref: < 100)\n"
                        "Creatinine: 0.94 mg/dL (Ref: 0.70 - 1.30)",
                    ),
                    (
                        "Follow-Up Metabolic Panel (Fictional Sample)",
                        "2026-08-22",
                        "Hemoglobin (Hb): 13.8 g/dL (Ref: 13.5 - 17.5)\n"
                        "White Blood Cells (WBC): 7.1 x10^3/uL (Ref: 4.5 - 11.0)\n"
                        "Platelets: 256 x10^3/uL (Ref: 150 - 450)\n"
                        "Fasting Glucose: 109 mg/dL (Ref: 70 - 99)\n"
                        "LDL Cholesterol: 129 mg/dL (Ref: < 100)\n"
                        "Creatinine: 0.96 mg/dL (Ref: 0.70 - 1.30)",
                    ),
                    (
                        "Spring Wellness Panel (Fictional Sample)",
                        "2026-05-18",
                        "Hemoglobin (Hb): 14.2 g/dL (Ref: 13.5 - 17.5)\n"
                        "White Blood Cells (WBC): 6.9 x10^3/uL (Ref: 4.5 - 11.0)\n"
                        "Platelets: 240 x10^3/uL (Ref: 150 - 450)\n"
                        "Fasting Glucose: 97 mg/dL (Ref: 70 - 99)\n"
                        "LDL Cholesterol: 136 mg/dL (Ref: < 100)\n"
                        "Creatinine: 0.92 mg/dL (Ref: 0.70 - 1.30)",
                    ),
                ]
                for title, report_date, raw_text in demo_reports:
                    db.execute(
                        """INSERT INTO reports
                        (id,patient_id,title,report_date,raw_text,source_file_name,extraction_method,is_fictional_demo,uploaded_at)
                        VALUES (?,?,?,?,?,?,?,?,?)""",
                        (
                            str(uuid.uuid4()),
                            patient["id"],
                            title,
                            report_date,
                            "FICTIONAL DEMO ONLY - not a real patient record\n"
                            "Patient: Alex Rivera (FICTIONAL SAMPLE)\n"
                            "Collection Date: {}\n".format(report_date)
                            + raw_text,
                            "fictional_sample_report.txt",
                            "Fictional demo seed",
                            1,
                            now,
                        ),
                    )


class ApiHandler(BaseHTTPRequestHandler):
    server_version = "MediTwinXPrototype/1"

    def log_message(self, fmt, *args):
        # Do not log request bodies, URLs, or health data.
        return

    def _headers(self, status=200, cookie=None):
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'")
        self.send_header("Vary", "Origin")
        origin = self.headers.get("Origin", "").rstrip("/")
        if origin in FRONTEND_ORIGINS:
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Access-Control-Allow-Credentials", "true")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()

    def _json(self, data, status=200, cookie=None):
        self._headers(status, cookie)
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode("utf-8"))

    def _error(self, status=400, message="Request could not be completed."):
        self._json({"error": message}, status)

    def _body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length < 0 or length > MAX_BODY:
            raise ValueError("Request is too large.")
        raw = self.rfile.read(length)
        data = json.loads(raw.decode("utf-8") or "{}")
        if not isinstance(data, dict):
            raise ValueError("Invalid request.")
        return data

    def _db(self):
        return connect()

    def _cookie(self, token, clear=False):
        flags = "; Path=/; HttpOnly; SameSite=Strict"
        if COOKIE_SECURE:
            flags += "; Secure"
        if clear:
            return "mt_session=; Max-Age=0" + flags
        return "mt_session={}; Max-Age={}".format(token, SESSION_HOURS * 3600) + flags

    def _user(self):
        token = ""
        for part in self.headers.get("Cookie", "").split(";"):
            key, _, value = part.strip().partition("=")
            if key == "mt_session":
                token = value
                break
        if not token:
            return None
        token_hash = hashlib.sha256(token.encode()).hexdigest()
        with self._db() as db:
            row = db.execute(
                """SELECT u.*,s.expires_at AS session_expires_at FROM sessions s JOIN users u ON u.id=s.user_id
                WHERE s.token_hash=? AND s.expires_at>?""",
                (token_hash, utc_now()),
            ).fetchone()
            if not row:
                return None
            user = public_user(row)
            user["sessionExpiresAt"] = row["session_expires_at"]
            return user

    def _require(self, role=None):
        user = self._user()
        if not user:
            self._error(401, "Please sign in again.")
            return None
        if role and user["role"] != role:
            self._error(403, "You do not have permission to perform this action.")
            return None
        return user

    def _origin_allowed(self):
        origin = self.headers.get("Origin")
        if origin and origin.rstrip("/") not in FRONTEND_ORIGINS:
            self._error(403, "Request origin is not allowed.")
            return False
        return True

    def do_OPTIONS(self):
        self._headers(204)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/health":
            return self._json({"ok": True})
        if path == "/api/me":
            user = self._require()
            if user:
                expires_at = user.pop("sessionExpiresAt")
                self._json({"user": user, "expiresAt": expires_at})
            return
        if path == "/api/reports":
            user = self._require("patient")
            if not user:
                return
            with self._db() as db:
                rows = db.execute(
                    "SELECT * FROM reports WHERE patient_id=? ORDER BY COALESCE(report_date,uploaded_at) DESC",
                    (user["id"],),
                ).fetchall()
                reports = [self._report_json(row) for row in rows]
                for report in reports:
                    notes = db.execute(
                        """SELECT n.id,n.body,n.created_at,u.name author
                        FROM doctor_notes n JOIN users u ON u.id=n.doctor_id
                        JOIN reports r ON r.id=n.report_id
                        WHERE n.report_id=? AND r.patient_id=? ORDER BY n.created_at DESC""",
                        (report["id"], user["id"]),
                    ).fetchall()
                    report["notes"] = [
                        {"id": note["id"], "body": note["body"], "author": note["author"], "createdAt": note["created_at"]}
                        for note in notes
                    ]
            return self._json({"reports": reports})
        if path == "/api/shares":
            user = self._require("patient")
            if not user:
                return
            with self._db() as db:
                rows = db.execute(
                    """SELECT s.id,s.granted_at,s.revoked_at,u.id doctor_id,u.name,u.email
                    FROM shares s JOIN users u ON u.id=s.doctor_id
                    WHERE s.patient_id=? ORDER BY s.granted_at DESC""",
                    (user["id"],),
                ).fetchall()
            return self._json(
                {
                    "shares": [
                        {
                            "id": row["id"],
                            "doctorId": row["doctor_id"],
                            "doctorName": row["name"],
                            "doctorEmail": row["email"],
                            "grantedAt": row["granted_at"],
                            "revokedAt": row["revoked_at"],
                            "active": row["revoked_at"] is None,
                        }
                        for row in rows
                    ]
                }
            )
        if path == "/api/shares/audit":
            user = self._require("patient")
            if not user:
                return
            with self._db() as db:
                events = db.execute(
                    """SELECT a.event,a.occurred_at,u.name,u.email
                    FROM access_audit a LEFT JOIN users u ON u.id=a.doctor_id
                    WHERE a.patient_id=? ORDER BY a.occurred_at DESC,a.rowid DESC""",
                    (user["id"],),
                ).fetchall()
            return self._json(
                {
                    "events": [
                        {
                            "event": event["event"],
                            "occurredAt": event["occurred_at"],
                            "doctorName": event["name"],
                            "doctorEmail": event["email"] or "",
                        }
                        for event in events
                    ]
                }
            )
        if path == "/api/patients":
            user = self._require("doctor")
            if not user:
                return
            with self._db() as db:
                rows = db.execute(
                    """SELECT u.id,u.name,u.email,s.granted_at
                    FROM shares s JOIN users u ON u.id=s.patient_id
                    WHERE s.doctor_id=? AND s.revoked_at IS NULL ORDER BY u.name""",
                    (user["id"],),
                ).fetchall()
            return self._json(
                {
                    "patients": [
                        {
                            "id": row["id"],
                            "name": row["name"],
                            "email": row["email"],
                            "grantedAt": row["granted_at"],
                        }
                        for row in rows
                    ]
                }
            )
        pieces = path.strip("/").split("/")
        if len(pieces) == 4 and pieces[:2] == ["api", "patients"] and pieces[3] == "reports":
            user = self._require("doctor")
            if not user:
                return
            patient_id = pieces[2]
            with self._db() as db:
                allowed = db.execute(
                    "SELECT 1 FROM shares WHERE patient_id=? AND doctor_id=? AND revoked_at IS NULL",
                    (patient_id, user["id"]),
                ).fetchone()
                if not allowed:
                    return self._error(404, "Patient records are unavailable.")
                rows = db.execute(
                    "SELECT * FROM reports WHERE patient_id=? ORDER BY COALESCE(report_date,uploaded_at) DESC",
                    (patient_id,),
                ).fetchall()
                reports = [self._report_json(row) for row in rows]
                for report in reports:
                    notes = db.execute(
                        """SELECT n.id,n.body,n.created_at,u.name author
                        FROM doctor_notes n JOIN users u ON u.id=n.doctor_id
                        WHERE n.report_id=? ORDER BY n.created_at DESC""",
                        (report["id"],),
                    ).fetchall()
                    report["notes"] = [
                        {"id": n["id"], "body": n["body"], "author": n["author"], "createdAt": n["created_at"]}
                        for n in notes
                    ]
            return self._json({"reports": reports})
        return self._error(404, "Not found.")

    def _report_json(self, row):
        return {
            "id": row["id"],
            "title": row["title"],
            "reportDate": row["report_date"],
            "rawText": row["raw_text"],
            "sourceFileName": row["source_file_name"],
            "extractionMethod": row["extraction_method"],
            "isFictionalDemo": bool(row["is_fictional_demo"]),
            "uploadedAt": row["uploaded_at"],
        }

    def do_POST(self):
        if not self._origin_allowed():
            return
        path = urlparse(self.path).path
        try:
            data = self._body()
        except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
            return self._error(400, "Invalid request data.")

        if path == "/api/auth/demo":
            if not ENABLE_DEMO_ACCOUNTS:
                return self._error(404, "Not found.")
            address = self.client_address[0] if self.client_address else "unknown"
            now = time.time()
            with RATE_LOCK:
                attempts = [item for item in RATE_LIMIT.get(address, []) if now - item < 900]
                if len(attempts) >= 20:
                    return self._error(429, "Too many sign-in attempts. Try again later.")
                RATE_LIMIT[address] = attempts + [now]
            role = data.get("role")
            if role not in ("patient", "doctor"):
                return self._error(400, "Invalid demo account role.")
            email = os.environ.get(
                "DEMO_PATIENT_EMAIL" if role == "patient" else "DEMO_DOCTOR_EMAIL",
                "patient.demo@meditwinxai.example" if role == "patient" else "doctor.demo@meditwinxai.example",
            )
            with self._db() as db:
                row = db.execute(
                    "SELECT * FROM users WHERE email=? AND role=?",
                    (email, role),
                ).fetchone()
                if not row:
                    return self._error(404, "Demo account is unavailable.")
                token = secrets.token_urlsafe(32)
                expires = (datetime.now(timezone.utc) + timedelta(hours=SESSION_HOURS)).replace(microsecond=0).isoformat()
                db.execute(
                    "INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)",
                    (hashlib.sha256(token.encode()).hexdigest(), row["id"], expires),
                )
            return self._json(
                {"user": public_user(row), "expiresAt": expires},
                cookie=self._cookie(token),
            )
        if path in ("/api/auth/register", "/api/auth/login"):
            return self._authenticate(path, data)
        if path == "/api/auth/logout":
            token = ""
            for part in self.headers.get("Cookie", "").split(";"):
                key, _, value = part.strip().partition("=")
                if key == "mt_session":
                    token = value
            if token:
                with self._db() as db:
                    db.execute("DELETE FROM sessions WHERE token_hash=?", (hashlib.sha256(token.encode()).hexdigest(),))
            return self._json({"ok": True}, cookie=self._cookie("", clear=True))
        if path == "/api/auth/password/request":
            return self._request_password_reset(data)
        if path == "/api/auth/password/reset":
            return self._reset_password(data)
        if path == "/api/reports":
            user = self._require("patient")
            if not user:
                return
            title = str(data.get("title", "")).strip()
            raw_text = str(data.get("rawText", "")).strip()
            report_date = data.get("reportDate")
            if not title or len(title) > 200 or len(raw_text) < 5 or len(raw_text) > 500_000:
                return self._error(400, "Report title or reviewed text is invalid.")
            if report_date:
                try:
                    datetime.strptime(report_date, "%Y-%m-%d")
                except (TypeError, ValueError):
                    return self._error(400, "Report date is invalid.")
            report_id = str(uuid.uuid4())
            uploaded_at = utc_now()
            with self._db() as db:
                db.execute(
                    """INSERT INTO reports
                    (id,patient_id,title,report_date,raw_text,source_file_name,extraction_method,is_fictional_demo,uploaded_at)
                    VALUES (?,?,?,?,?,?,?,?,?)""",
                    (
                        report_id,
                        user["id"],
                        title,
                        report_date,
                        raw_text,
                        str(data.get("sourceFileName", ""))[:255],
                        str(data.get("extractionMethod", ""))[:100],
                        int(bool(data.get("isFictionalDemo"))),
                        uploaded_at,
                    ),
                )
            return self._json(
                {
                    "report": {
                        "id": report_id,
                        "title": title,
                        "reportDate": report_date,
                        "rawText": raw_text,
                        "sourceFileName": str(data.get("sourceFileName", ""))[:255],
                        "extractionMethod": str(data.get("extractionMethod", ""))[:100],
                        "isFictionalDemo": bool(data.get("isFictionalDemo")),
                        "uploadedAt": uploaded_at,
                    }
                },
                201,
            )
        if path == "/api/demo/reset":
            user = self._require("patient")
            if not user:
                return
            if not user.get("isDemo") or not ENABLE_DEMO_ACCOUNTS:
                return self._error(403, "This action is limited to the fictional demo patient.")
            with self._db() as db:
                db.execute("DELETE FROM reports WHERE patient_id=?", (user["id"],))
            seed_demo_accounts()
            with self._db() as db:
                rows = db.execute(
                    "SELECT * FROM reports WHERE patient_id=? ORDER BY report_date DESC",
                    (user["id"],),
                ).fetchall()
            return self._json({"reports": [self._report_json(row) for row in rows]})
        if path == "/api/shares":
            user = self._require("patient")
            if not user:
                return
            email = str(data.get("doctorEmail", "")).strip().lower()
            with self._db() as db:
                doctor = db.execute(
                    "SELECT id FROM users WHERE email=? AND role='doctor'", (email,)
                ).fetchone()
                if not doctor:
                    return self._error(404, "No doctor account was found for that email.")
                existing = db.execute(
                    "SELECT id,revoked_at FROM shares WHERE patient_id=? AND doctor_id=?",
                    (user["id"], doctor["id"]),
                ).fetchone()
                now = utc_now()
                if existing and existing["revoked_at"] is None:
                    return self._error(409, "This doctor already has access.")
                if existing:
                    db.execute(
                        "UPDATE shares SET granted_at=?,revoked_at=NULL WHERE id=?",
                        (now, existing["id"]),
                    )
                    share_id = existing["id"]
                else:
                    share_id = str(uuid.uuid4())
                    db.execute(
                        "INSERT INTO shares (id,patient_id,doctor_id,granted_at) VALUES (?,?,?,?)",
                        (share_id, user["id"], doctor["id"], now),
                    )
                db.execute(
                    "INSERT INTO access_audit (id,patient_id,doctor_id,event,occurred_at) VALUES (?,?,?,?,?)",
                    (str(uuid.uuid4()), user["id"], doctor["id"], "granted", now),
                )
            return self._json({"id": share_id, "grantedAt": now}, 201)
        pieces = path.strip("/").split("/")
        if (
            len(pieces) == 6
            and pieces[:2] == ["api", "patients"]
            and pieces[3] == "reports"
            and pieces[5] == "notes"
        ):
            user = self._require("doctor")
            if not user:
                return
            patient_id, report_id = pieces[2], pieces[4]
            body = str(data.get("body", "")).strip()
            if not body or len(body) > 5000:
                return self._error(400, "Note must be between 1 and 5000 characters.")
            with self._db() as db:
                report = db.execute(
                    "SELECT patient_id FROM reports WHERE id=?", (report_id,)
                ).fetchone()
                allowed = db.execute(
                    "SELECT 1 FROM shares WHERE patient_id=? AND doctor_id=? AND revoked_at IS NULL",
                    (patient_id, user["id"]),
                ).fetchone()
                if not report or report["patient_id"] != patient_id or not allowed:
                    return self._error(404, "Patient records are unavailable.")
                note_id, created = str(uuid.uuid4()), utc_now()
                db.execute(
                    "INSERT INTO doctor_notes (id,report_id,doctor_id,body,created_at) VALUES (?,?,?,?,?)",
                    (note_id, report_id, user["id"], body, created),
                )
            return self._json(
                {"note": {"id": note_id, "body": body, "author": user["name"], "createdAt": created}},
                201,
            )
        return self._error(404, "Not found.")

    def _authenticate(self, path, data):
        email = str(data.get("email", "")).strip().lower()
        password = data.get("password", "")
        address = self.client_address[0] if self.client_address else "unknown"
        now = time.time()
        with RATE_LOCK:
            attempts = [item for item in RATE_LIMIT.get(address, []) if now - item < 900]
            if len(attempts) >= 20:
                return self._error(429, "Too many sign-in attempts. Try again later.")
            RATE_LIMIT[address] = attempts + [now]
        with self._db() as db:
            if path.endswith("register"):
                name = str(data.get("name", "")).strip()
                role = data.get("role")
                if (
                    len(name) < 2
                    or len(name) > 100
                    or "@" not in email
                    or len(email) > 254
                    or role not in ("patient", "doctor")
                    or not isinstance(password, str)
                    or len(password) < 12
                    or len(password) > 200
                ):
                    return self._error(400, "Enter a valid name, email, role, and password (12 or more characters).")
                try:
                    user_id = str(uuid.uuid4())
                    now_iso = utc_now()
                    db.execute(
                        "INSERT INTO users (id,email,name,role,password_hash,created_at) VALUES (?,?,?,?,?,?)",
                        (user_id, email, name, role, hash_password(password), now_iso),
                    )
                    row = db.execute("SELECT * FROM users WHERE id=?", (user_id,)).fetchone()
                except sqlite3.IntegrityError:
                    return self._error(409, "An account with that email already exists.")
            else:
                row = db.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
                encoded = row["password_hash"] if row else "scrypt$16384$8$1$00000000000000000000000000000000$" + ("0" * 128)
                if not isinstance(password, str) or not verify_password(password, encoded):
                    return self._error(401, "Email or password is incorrect.")
            token = secrets.token_urlsafe(32)
            expires = (datetime.now(timezone.utc) + timedelta(hours=SESSION_HOURS)).replace(microsecond=0).isoformat()
            db.execute(
                "INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)",
                (hashlib.sha256(token.encode()).hexdigest(), row["id"], expires),
            )
        with RATE_LOCK:
            RATE_LIMIT.pop(address, None)
        return self._json(
            {"user": public_user(row), "expiresAt": expires},
            cookie=self._cookie(token),
        )

    def _request_password_reset(self, data):
        address = self.client_address[0] if self.client_address else "unknown"
        rate_key = "password-reset:" + address
        now_epoch = time.time()
        with RATE_LOCK:
            requests = [item for item in RATE_LIMIT.get(rate_key, []) if now_epoch - item < 900]
            if len(requests) >= 5:
                return self._error(429, "Too many reset requests. Try again later.")
            RATE_LIMIT[rate_key] = requests + [now_epoch]
        email = str(data.get("email", "")).strip().lower()
        token = secrets.token_urlsafe(32)
        expires = (datetime.now(timezone.utc) + timedelta(minutes=30)).replace(microsecond=0).isoformat()
        with self._db() as db:
            row = db.execute("SELECT id FROM users WHERE email=?", (email,)).fetchone()
            if row:
                db.execute("DELETE FROM password_resets WHERE user_id=?", (row["id"],))
                db.execute(
                    "INSERT INTO password_resets (token_hash,user_id,expires_at) VALUES (?,?,?)",
                    (hashlib.sha256(token.encode()).hexdigest(), row["id"], expires),
                )
                try:
                    self._send_reset_email(email, token)
                except (OSError, smtplib.SMTPException):
                    db.execute("DELETE FROM password_resets WHERE user_id=?", (row["id"],))
                    return self._error(503, "Password reset email is temporarily unavailable.")
        return self._json({"message": "If that account exists and email is configured, reset instructions will be sent."}, 202)

    def _send_reset_email(self, email, token):
        host = os.environ.get("SMTP_HOST")
        if not host:
            return
        frontend = os.environ.get("FRONTEND_URL", "http://localhost:3000").rstrip("/")
        message = EmailMessage()
        message["Subject"] = "MediTwinX AI password reset"
        message["From"] = os.environ.get("SMTP_FROM", "no-reply@localhost")
        message["To"] = email
        message.set_content(
            "Use this one-time link within 30 minutes to reset your password:\n"
            + frontend
            + "/#reset="
            + token
            + "\nIf you did not request this, ignore this message."
        )
        with smtplib.SMTP(host, int(os.environ.get("SMTP_PORT", "587")), timeout=10) as smtp:
            smtp.starttls(context=ssl.create_default_context())
            username = os.environ.get("SMTP_USERNAME")
            if username:
                smtp.login(username, os.environ.get("SMTP_PASSWORD", ""))
            smtp.send_message(message)

    def _reset_password(self, data):
        token = data.get("token", "")
        password = data.get("password", "")
        if not isinstance(token, str) or len(token) < 32 or not isinstance(password, str) or len(password) < 12:
            return self._error(400, "Reset link or new password is invalid.")
        with self._db() as db:
            row = db.execute(
                "SELECT user_id FROM password_resets WHERE token_hash=? AND expires_at>?",
                (hashlib.sha256(token.encode()).hexdigest(), utc_now()),
            ).fetchone()
            if not row:
                return self._error(400, "Reset link is invalid or expired.")
            db.execute(
                "UPDATE users SET password_hash=? WHERE id=?",
                (hash_password(password), row["user_id"]),
            )
            db.execute("DELETE FROM password_resets WHERE user_id=?", (row["user_id"],))
            db.execute("DELETE FROM sessions WHERE user_id=?", (row["user_id"],))
        return self._json({"ok": True})

    def do_DELETE(self):
        if not self._origin_allowed():
            return
        path = urlparse(self.path).path
        pieces = path.strip("/").split("/")
        if path.startswith("/api/shares/") and len(pieces) == 3:
            user = self._require("patient")
            if not user:
                return
            doctor_id = pieces[2]
            with self._db() as db:
                row = db.execute(
                    "SELECT id FROM shares WHERE patient_id=? AND doctor_id=? AND revoked_at IS NULL",
                    (user["id"], doctor_id),
                ).fetchone()
                if not row:
                    return self._error(404, "Active access was not found.")
                now = utc_now()
                db.execute("UPDATE shares SET revoked_at=? WHERE id=?", (now, row["id"]))
                db.execute(
                    "INSERT INTO access_audit (id,patient_id,doctor_id,event,occurred_at) VALUES (?,?,?,?,?)",
                    (str(uuid.uuid4()), user["id"], doctor_id, "revoked", now),
                )
            return self._json({"ok": True})
        if path.startswith("/api/reports/") and len(pieces) == 3:
            user = self._require("patient")
            if not user:
                return
            with self._db() as db:
                result = db.execute(
                    "DELETE FROM reports WHERE id=? AND patient_id=?", (pieces[2], user["id"])
                )
            if not result.rowcount:
                return self._error(404, "Report was not found.")
            return self._json({"ok": True})
        if path == "/api/reports":
            user = self._require("patient")
            if not user:
                return
            with self._db() as db:
                db.execute("DELETE FROM reports WHERE patient_id=?", (user["id"],))
            return self._json({"ok": True})
        if path == "/api/account":
            user = self._require()
            if not user:
                return
            if user.get("isDemo"):
                return self._error(403, "Fictional demo accounts cannot be deleted.")
            with self._db() as db:
                db.execute("DELETE FROM users WHERE id=?", (user["id"],))
            return self._json({"ok": True}, cookie=self._cookie("", clear=True))
        return self._error(404, "Not found.")

    def do_PATCH(self):
        if not self._origin_allowed():
            return
        if urlparse(self.path).path != "/api/profile":
            return self._error(404, "Not found.")
        try:
            data = self._body()
        except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
            return self._error(400, "Invalid request data.")
        user = self._require()
        if not user:
            return
        name = str(data.get("name", "")).strip()
        email = str(data.get("email", "")).strip().lower()
        if len(name) < 2 or len(name) > 100 or "@" not in email or len(email) > 254:
            return self._error(400, "Enter a valid name and email address.")
        try:
            with self._db() as db:
                db.execute("UPDATE users SET name=?,email=? WHERE id=?", (name, email, user["id"]))
                row = db.execute("SELECT * FROM users WHERE id=?", (user["id"],)).fetchone()
        except sqlite3.IntegrityError:
            return self._error(409, "An account with that email already exists.")
        return self._json({"user": public_user(row)})


def main():
    initialize_database()
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "8000"))
    server = ThreadingHTTPServer((host, port), ApiHandler)
    print("MediTwinX API listening on {}:{} (set COOKIE_SECURE=true behind HTTPS)".format(host, port))
    server.serve_forever()


if __name__ == "__main__":
    main()
