// Builds Nalanda-School-Management-Roadmap-and-Technical-Design.pdf from the two Markdown files.
// Run from the repo root: node docs/school-management/build-pdf.mjs
// shortcut: loads `marked` from a CDN inside the page (needs internet) instead of adding a dependency for docs.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL(".", import.meta.url));
const docs = ["01-roadmap.md", "02-technical-design.md"].map((f) => readFileSync(dir + f, "utf8"));
const out = dir + "Nalanda-School-Management-Roadmap-and-Technical-Design.pdf";

const css = `
@page { size: A4; margin: 18mm 16mm; }
body { font: 10.5pt/1.5 -apple-system, "Segoe UI", Helvetica, Arial, sans-serif; color: #14213d; }
h1 { color: #002d67; font-size: 22pt; border-bottom: 3px solid #82040e; padding-bottom: 6px; }
h2 { color: #002d67; font-size: 15pt; margin-top: 22px; page-break-after: avoid; }
h3 { color: #82040e; font-size: 12pt; page-break-after: avoid; }
table { border-collapse: collapse; width: 100%; margin: 8px 0 14px; font-size: 9pt; }
tr { page-break-inside: avoid; }
th { background: #002d67; color: #fff; text-align: left; }
th, td { border: 1px solid #d8dce5; padding: 5px 7px; vertical-align: top; }
tr:nth-child(even) td { background: #f2f5fa; }
pre { background: #f2f5fa; border-radius: 6px; padding: 10px; font-size: 7.6pt; line-height: 1.25; white-space: pre; overflow: hidden; page-break-inside: avoid; }
code { font-family: Menlo, monospace; font-size: 8.5pt; }
blockquote { border-left: 4px solid #dcb35f; background: #f6ecd6; margin: 10px 0; padding: 6px 12px; }
.break { page-break-after: always; }
a { color: #002d67; }`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Nalanda School Management System – Roadmap and Technical Design</title><style>${css}</style><body></body></html>`,
);
await page.addScriptTag({ url: "https://cdn.jsdelivr.net/npm/marked@15/marked.min.js" });
await page.evaluate((mds) => {
  document.body.innerHTML = mds.map((m) => `<section>${window.marked.parse(m)}</section>`).join('<div class="break"></div>');
}, docs);
await page.pdf({ path: out, format: "A4", printBackground: true, tagged: true });
await browser.close();
console.log("Wrote", out);
