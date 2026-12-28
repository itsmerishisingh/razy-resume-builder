# RAZY Resume Builder

A clean one-page resume builder that runs entirely in the browser. Type on the left, see the finished resume update live on the right, then print it or save it as a PDF — nothing is uploaded to a server.

## Features

- Live A4-style preview with initials avatar, contact line, summary, skill chips, experience and education
- Completeness meter that tells you exactly what is still missing
- Add / remove experience and education entries
- One-click sample resume to see the format, and a clear button to start again
- Print stylesheet: only the resume prints, named after you when saved as PDF
- Auto-saves to local storage, so a refresh does not lose your work
- Responsive layout that works on phones and desktops
- Private by design: your details never leave the device

## Tech

- Plain HTML, CSS and JavaScript — no build step, no dependencies
- Pure logic in `src/logic.js` (validation, completeness, skill parsing), covered by Node tests
- UI wiring in `src/app.js`, print rules in `styles.css`

## Run locally

```bash
npm start        # serves the folder
# or open index.html in a browser
```

## Test

```bash
npm test         # node --test tests/*.test.js
```

## Project structure

```
index.html      Page markup
styles.css      Styling + print layout
src/logic.js    Pure resume logic (browser + Node)
src/app.js      UI wiring
tests/          Node test suite for the logic
```

## Author

Rishi Singh — Full Stack Developer | Product & Brand Designer, building **RAZY** (websites, apps & UI/UX).
Portfolio: https://www.razy.dpdns.org

## Licence

MIT — see [LICENSE](LICENSE).
