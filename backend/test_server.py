import http.client
import json
import tempfile
import threading
import unittest
from pathlib import Path

import server


class PortalAuthorizationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp_dir = tempfile.TemporaryDirectory()
        server.DATABASE = Path(cls.temp_dir.name) / "test.sqlite3"
        server.RATE_LIMIT.clear()
        server.initialize_database()
        server.seed_demo_accounts()
        cls.httpd = server.ThreadingHTTPServer(("127.0.0.1", 0), server.ApiHandler)
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()
        cls.port = cls.httpd.server_address[1]

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.thread.join(timeout=2)
        cls.temp_dir.cleanup()

    def request(self, method, path, body=None, cookie=None):
        connection = http.client.HTTPConnection("127.0.0.1", self.port)
        headers = {"Content-Type": "application/json"}
        if cookie:
            headers["Cookie"] = cookie
        payload = json.dumps(body) if body is not None else None
        connection.request(method, path, payload, headers)
        response = connection.getresponse()
        data = response.read()
        result = json.loads(data) if data else {}
        set_cookie = response.getheader("Set-Cookie", "")
        connection.close()
        return response.status, result, set_cookie

    def register(self, role, email):
        status, result, cookie = self.request(
            "POST",
            "/api/auth/register",
            {
                "name": role.title() + " Example",
                "role": role,
                "email": email,
                "password": "LongTestPassword123!",
            },
        )
        self.assertEqual(status, 200)
        return result["user"], cookie.split(";", 1)[0]

    def test_doctor_can_only_read_explicitly_shared_patient_reports(self):
        patient, patient_cookie = self.register("patient", "patient.one@example.test")
        doctor, doctor_cookie = self.register("doctor", "doctor.one@example.test")
        status, _, _ = self.request(
            "POST",
            "/api/reports",
            {"title": "Fictional test", "reportDate": "2026-01-01", "rawText": "Fictional report value"},
            patient_cookie,
        )
        self.assertEqual(status, 201)

        status, _, _ = self.request(
            "GET", "/api/patients/{}/reports".format(patient["id"]), cookie=doctor_cookie
        )
        self.assertEqual(status, 404)
        status, _, _ = self.request("GET", "/api/reports", cookie=doctor_cookie)
        self.assertEqual(status, 403)

        status, _, _ = self.request(
            "POST",
            "/api/shares",
            {"doctorEmail": doctor["email"]},
            patient_cookie,
        )
        self.assertEqual(status, 201)
        status, reports, _ = self.request(
            "GET", "/api/patients/{}/reports".format(patient["id"]), cookie=doctor_cookie
        )
        self.assertEqual(status, 200)
        self.assertEqual(len(reports["reports"]), 1)
        report_id = reports["reports"][0]["id"]
        status, _, _ = self.request(
            "POST",
            "/api/patients/{}/reports/{}/notes".format(patient["id"], report_id),
            {"body": "Please review this fictional result with your clinician."},
            doctor_cookie,
        )
        self.assertEqual(status, 201)
        status, patient_reports, _ = self.request("GET", "/api/reports", cookie=patient_cookie)
        self.assertEqual(status, 200)
        self.assertEqual(patient_reports["reports"][0]["notes"][0]["author"], doctor["name"])

        status, _, _ = self.request(
            "DELETE", "/api/shares/{}".format(doctor["id"]), cookie=patient_cookie
        )
        self.assertEqual(status, 200)
        status, audit, _ = self.request("GET", "/api/shares/audit", cookie=patient_cookie)
        self.assertEqual(status, 200)
        self.assertEqual([entry["event"] for entry in audit["events"][:2]], ["revoked", "granted"])
        status, _, _ = self.request(
            "GET", "/api/patients/{}/reports".format(patient["id"]), cookie=doctor_cookie
        )
        self.assertEqual(status, 404)
        status, _, _ = self.request("DELETE", "/api/account", cookie=patient_cookie)
        self.assertEqual(status, 200)
        with server.connect() as db:
            retained = db.execute(
                "SELECT COUNT(*) AS count FROM access_audit WHERE patient_id=?",
                (patient["id"],),
            ).fetchone()
        self.assertEqual(retained["count"], 2)

    def test_password_hash_is_salted_and_verifies(self):
        first = server.hash_password("LongTestPassword123!")
        second = server.hash_password("LongTestPassword123!")
        self.assertNotEqual(first, second)
        self.assertTrue(server.verify_password("LongTestPassword123!", first))
        self.assertFalse(server.verify_password("incorrect", first))

    def test_demo_patient_can_restore_only_fictional_sample_reports(self):
        if not server.ENABLE_DEMO_ACCOUNTS:
            self.skipTest("Fictional demo accounts are disabled.")
        status, _, cookie = self.request("POST", "/api/auth/demo", {"role": "patient"})
        self.assertEqual(status, 200)
        demo_cookie = cookie.split(";", 1)[0]
        status, _, _ = self.request("DELETE", "/api/reports", cookie=demo_cookie)
        self.assertEqual(status, 200)
        status, result, _ = self.request(
            "POST", "/api/demo/reset", {}, cookie=demo_cookie
        )
        self.assertEqual(status, 200)
        self.assertGreaterEqual(len(result["reports"]), 2)
        self.assertTrue(all(report["isFictionalDemo"] for report in result["reports"]))

        status, _, doctor_cookie = self.request(
            "POST", "/api/auth/demo", {"role": "doctor"}
        )
        self.assertEqual(status, 200)
        status, _, _ = self.request(
            "POST", "/api/demo/reset", {}, cookie=doctor_cookie.split(";", 1)[0]
        )
        self.assertEqual(status, 403)


if __name__ == "__main__":
    unittest.main()
