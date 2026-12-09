// DevSecOps lab: a tiny feedback board.
// NOTE: this app is intentionally insecure so the scanners have something to find.
const express = require("express");
const _ = require("lodash");
const minimist = require("minimist");

const args = minimist(process.argv.slice(2));
const PORT = args.port || process.env.PORT || 3000;

// Problem 1 (SonarQube / Snyk Code / Gitleaks): a hard-coded secret.
const ADMIN_PASSWORD = "SuperSecret123!";

const app = express();
app.use(express.json());
app.use(express.static("public"));

const feedback = [];

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Problem 2 (SAST): user input is sent back as HTML without escaping (XSS).
app.get("/greet", (req, res) => {
  const name = req.query.name || "friend";
  res.send("<h1>Hello, " + name + "!</h1>");
});

app.get("/api/feedback", (req, res) => {
  res.json(_.takeRight(feedback, 20));
});

app.post("/api/feedback", (req, res) => {
  const text = _.trim(req.body.text);
  if (!text) {
    return res.status(400).json({ error: "text is required" });
  }
  feedback.push({ id: feedback.length + 1, text });
  res.status(201).json({ ok: true });
});

app.post("/api/admin/clear", (req, res) => {
  if (req.body.password !== ADMIN_PASSWORD) {
    return res.status(403).json({ error: "forbidden" });
  }
  feedback.length = 0;
  res.json({ ok: true });
});

if (require.main === module) {
  app.listen(PORT, () => console.log("Lab app running on http://localhost:" + PORT));
}

module.exports = app;
