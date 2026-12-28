// UI wiring for the Resume Builder. Pure logic lives in logic.js.
(function () {
  "use strict";
  const L = window.ResumeLogic;
  const $ = (id) => document.getElementById(id);
  const fields = ["name", "role", "email", "phone", "location", "website", "summary", "skills"];
  const STORAGE_KEY = "razy-resume-builder-v1";

  function entryBlock(kind, data) {
    const wrap = document.createElement("div");
    wrap.className = "entry";
    wrap.dataset.kind = kind;
    const labels = kind === "experience"
      ? ["Job title", "Company", "Period (e.g. 2024 – Present)", "What you did"]
      : ["Degree / course", "School / university", "Period (e.g. 2020 – 2024)", "Notes (optional)"];
    wrap.innerHTML =
      '<label>' + labels[0] + ' <input data-f="title" type="text"></label>' +
      '<label>' + labels[1] + ' <input data-f="org" type="text"></label>' +
      '<label>' + labels[2] + ' <input data-f="period" type="text"></label>' +
      '<label>' + labels[3] + ' <textarea data-f="details" rows="3"></textarea></label>' +
      '<button type="button" class="remove">Remove</button>';
    const d = data || {};
    wrap.querySelectorAll("[data-f]").forEach((el) => { el.value = d[el.dataset.f] || ""; });
    wrap.querySelector(".remove").addEventListener("click", () => { wrap.remove(); render(); });
    wrap.addEventListener("input", render);
    return wrap;
  }

  function readEntries(kind) {
    return Array.from(document.querySelectorAll('.entry[data-kind="' + kind + '"]')).map((wrap) => {
      const out = {};
      wrap.querySelectorAll("[data-f]").forEach((el) => { out[el.dataset.f] = el.value; });
      return out;
    });
  }

  function readResume() {
    const r = {};
    fields.forEach((f) => { r[f] = $(f).value; });
    r.experience = readEntries("experience");
    r.education = readEntries("education");
    return r;
  }

  function renderEntries(el, entries) {
    el.innerHTML = "";
    L.cleanEntries(entries).forEach((e) => {
      const item = document.createElement("div");
      item.className = "item";
      const head = document.createElement("div");
      head.className = "item-head";
      const title = document.createElement("strong");
      title.textContent = e.title || e.org;
      const period = document.createElement("span");
      period.className = "period";
      period.textContent = e.period;
      head.append(title, period);
      item.appendChild(head);
      if (e.title && e.org) {
        const org = document.createElement("p");
        org.className = "org";
        org.textContent = e.org;
        item.appendChild(org);
      }
      if (e.details) {
        const details = document.createElement("p");
        details.className = "details";
        details.textContent = e.details;
        item.appendChild(details);
      }
      el.appendChild(item);
    });
  }

  function render() {
    const r = readResume();
    $("pName").textContent = L.clean(r.name) || "Your Name";
    $("pRole").textContent = L.clean(r.role) || "Your role";
    $("avatar").textContent = L.initials(r.name);
    const contact = [r.email, r.phone, r.location, r.website].map(L.clean).filter(Boolean);
    $("pContact").textContent = contact.join("  ·  ");

    $("pSummary").textContent = r.summary.trim();
    $("pSummaryWrap").style.display = r.summary.trim() ? "" : "none";

    const skills = L.parseSkills(r.skills);
    $("pSkills").innerHTML = "";
    skills.forEach((s) => {
      const chip = document.createElement("span");
      chip.className = "chip";
      chip.textContent = s;
      $("pSkills").appendChild(chip);
    });
    $("pSkillsWrap").style.display = skills.length ? "" : "none";

    renderEntries($("pExperience"), r.experience);
    $("pExpWrap").style.display = L.cleanEntries(r.experience).length ? "" : "none";
    renderEntries($("pEducation"), r.education);
    $("pEduWrap").style.display = L.cleanEntries(r.education).length ? "" : "none";

    const score = L.completeness(r);
    $("meterFill").style.width = score.percent + "%";
    $("meterText").textContent = score.percent + "%";
    $("meterHint").textContent = score.missing.length
      ? "Still to add: " + score.missing.join(", ") + "."
      : "Looks complete — print it or save as PDF.";

    const check = L.validate(r);
    $("error").textContent = L.clean(r.name) || L.clean(r.role) ? check.errors.join(" ") : "";

    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(r)); } catch (e) { /* private mode */ }
  }

  function load(data) {
    fields.forEach((f) => { $(f).value = (data && data[f]) || ""; });
    $("experienceList").innerHTML = "";
    $("educationList").innerHTML = "";
    const exp = data && data.experience && data.experience.length ? data.experience : [{}];
    const edu = data && data.education && data.education.length ? data.education : [{}];
    exp.forEach((e) => $("experienceList").appendChild(entryBlock("experience", e)));
    edu.forEach((e) => $("educationList").appendChild(entryBlock("education", e)));
    render();
  }

  fields.forEach((f) => $(f).addEventListener("input", render));
  $("addExp").addEventListener("click", () => { $("experienceList").appendChild(entryBlock("experience")); });
  $("addEdu").addEventListener("click", () => { $("educationList").appendChild(entryBlock("education")); });
  $("clearBtn").addEventListener("click", () => load(null));
  $("printBtn").addEventListener("click", () => {
    document.title = L.fileName($("name").value);
    window.print();
  });
  $("sampleBtn").addEventListener("click", () => load({
    name: "Asha Verma",
    role: "Full Stack Developer",
    email: "asha@example.com",
    phone: "+91 98765 43210",
    location: "Ranchi, India",
    website: "asha.example.com",
    summary: "Full stack developer who builds fast, clean websites and web apps for small businesses, from first sketch to launch.",
    skills: "JavaScript, React, Node.js, UI Design, SEO",
    experience: [{ title: "Web Developer", org: "Freelance", period: "2024 – Present", details: "Built business websites and dashboards.\nFocused on speed, mobile layout and clear calls to action." }],
    education: [{ title: "B.Sc Computer Science", org: "Example University", period: "2020 – 2023", details: "" }],
  }));

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch (e) { saved = null; }
  load(saved);
})();
