// Pure resume logic for the Resume Builder.
// Works in the browser (window.ResumeLogic) and in Node tests (module.exports).
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ResumeLogic = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function clean(value) { return String(value || "").trim().replace(/\s+/g, " "); }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean(value));
  }

  function normaliseUrl(value) {
    const text = clean(value);
    if (!text) return "";
    if (/^[a-z][a-z0-9+.-]*:/i.test(text)) return text;
    return "https://" + text;
  }

  // "React, Node.js , react,  CSS " -> ["React", "Node.js", "CSS"]
  function parseSkills(value) {
    const seen = new Set();
    const out = [];
    for (const part of String(value || "").split(/[,\n]/)) {
      const skill = clean(part);
      const key = skill.toLowerCase();
      if (skill && !seen.has(key)) { seen.add(key); out.push(skill); }
    }
    return out;
  }

  // Keep only entries that have at least a title or organisation.
  function cleanEntries(entries) {
    return (Array.isArray(entries) ? entries : [])
      .map((e) => ({
        title: clean(e && e.title),
        org: clean(e && e.org),
        period: clean(e && e.period),
        details: String((e && e.details) || "").trim(),
      }))
      .filter((e) => e.title || e.org);
  }

  function completeness(resume) {
    const r = resume || {};
    const checks = [
      ["name", Boolean(clean(r.name))],
      ["role", Boolean(clean(r.role))],
      ["email", isValidEmail(r.email)],
      ["phone", clean(r.phone).replace(/\D/g, "").length >= 7],
      ["location", Boolean(clean(r.location))],
      ["summary", clean(r.summary).length >= 40],
      ["skills", parseSkills(r.skills).length >= 3],
      ["experience", cleanEntries(r.experience).length >= 1],
      ["education", cleanEntries(r.education).length >= 1],
    ];
    const done = checks.filter(([, ok]) => ok).map(([name]) => name);
    const missing = checks.filter(([, ok]) => !ok).map(([name]) => name);
    return { percent: Math.round((done.length / checks.length) * 100), done, missing };
  }

  function validate(resume) {
    const r = resume || {};
    const errors = [];
    if (!clean(r.name)) errors.push("Add your full name.");
    if (r.email && !isValidEmail(r.email)) errors.push("Enter a valid email address.");
    if (!clean(r.role)) errors.push("Add your job title / role.");
    return { ok: errors.length === 0, errors };
  }

  function initials(name) {
    return clean(name).split(" ").filter(Boolean).slice(0, 2)
      .map((w) => w[0].toUpperCase()).join("") || "R";
  }

  function fileName(name) {
    const slug = clean(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return (slug || "resume") + "-resume";
  }

  return { clean, isValidEmail, normaliseUrl, parseSkills, cleanEntries, completeness, validate, initials, fileName };
});
