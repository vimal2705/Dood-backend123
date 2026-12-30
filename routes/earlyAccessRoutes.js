const fs = require("fs");
const path = require("path");
const express = require("express");

const router = express.Router();
const file = path.join(__dirname, "..", "data", "early-access.json");

const cleanText = (value, max) =>
  String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

const readRows = () => {
  try {
    const rows = JSON.parse(fs.readFileSync(file, "utf8"));
    return Array.isArray(rows) ? rows : [];
  } catch (_error) {
    return [];
  }
};

router.post("/", (req, res) => {
  const email = cleanText(req.body?.email, 120).toLowerCase();
  const name = cleanText(req.body?.name, 80);
  const device = cleanText(req.body?.device, 80);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  const rows = readRows();
  if (!rows.some((row) => row.email === email)) {
    rows.push({
      email,
      name,
      device,
      source: "google-play",
      createdAt: new Date().toISOString(),
    });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(rows, null, 2));
  }
  return res.json({ ok: true });
});

module.exports = router;
