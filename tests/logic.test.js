const { test } = require("node:test");
const assert = require("node:assert/strict");
const L = require("../src/logic.js");

test("parseSkills trims, dedupes case-insensitively", () => {
  assert.deepEqual(L.parseSkills("React, Node.js , react,  CSS "), ["React", "Node.js", "CSS"]);
  assert.deepEqual(L.parseSkills(""), []);
});

test("cleanEntries drops empty rows and trims fields", () => {
  const out = L.cleanEntries([
    { title: " Dev ", org: " Acme ", period: "2024", details: " Built things " },
    { title: "", org: "", period: "", details: "" },
    null,
  ]);
  assert.equal(out.length, 1);
  assert.equal(out[0].title, "Dev");
  assert.equal(out[0].details, "Built things");
});

test("completeness reaches 100 for a full resume", () => {
  const r = L.completeness({
    name: "Asha Verma", role: "Designer", email: "asha@example.com",
    phone: "+91 98765 43210", location: "Ranchi",
    summary: "Designer with five years of product and brand work for startups.",
    skills: "Figma, CSS, Branding",
    experience: [{ title: "Designer", org: "Studio" }],
    education: [{ title: "B.Des", org: "University" }],
  });
  assert.equal(r.percent, 100);
  assert.deepEqual(r.missing, []);
});

test("completeness reports missing parts", () => {
  const r = L.completeness({ name: "Asha" });
  assert.ok(r.percent < 50);
  assert.ok(r.missing.includes("email"));
  assert.ok(r.missing.includes("experience"));
});

test("validate requires name and role, checks email format", () => {
  assert.equal(L.validate({ name: "Asha", role: "Dev", email: "a@b.co" }).ok, true);
  assert.equal(L.validate({ name: "", role: "Dev" }).ok, false);
  assert.equal(L.validate({ name: "Asha", role: "Dev", email: "nope" }).ok, false);
});

test("normaliseUrl adds https and initials/fileName behave", () => {
  assert.equal(L.normaliseUrl("example.com"), "https://example.com");
  assert.equal(L.normaliseUrl(""), "");
  assert.equal(L.initials("asha verma"), "AV");
  assert.equal(L.initials(""), "R");
  assert.equal(L.fileName("Asha Verma!"), "asha-verma-resume");
});
