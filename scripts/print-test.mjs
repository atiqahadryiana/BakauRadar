import { chromium } from 'playwright';
import fs from 'fs';

const SITE = 'https://d19tt9nvaoleg4.cloudfront.net';
const CONDITION = process.argv[2] || 'FAIR';
const OUT = `test-report-${CONDITION.toLowerCase()}.pdf`;

const browser = await chromium.launch();
const page = await browser.newPage();

page.on('console', (msg) => console.log('  [browser]', msg.text()));
page.on('pageerror', (err) => console.log('  [pageerror]', err.message));

await page.goto(`${SITE}/?t=${Date.now()}`, { waitUntil: 'networkidle' });

console.log(`\n=== ${CONDITION} ===`);

// Load a sample record on the Inspection tab
await page.selectOption('#try-sample-select', CONDITION);
await page.waitForTimeout(300);

// Submit the form to generate an assessment (switches to Preview tab)
await page.click('button:has-text("Generate & Save Assessment")');

// Wait for the Preview tab's content to actually render (handles slower
// network-backed synthesis instead of a fixed timeout).
await page.waitForSelector('text=Assessment Summary', { timeout: 20000 });
console.log('  Assessment generated, Preview tab loaded.');

// Read the synthesis method banner while on the Preview tab
const synthesisText = await page.evaluate(() => {
  const match = document.body.innerText.match(/(AI-Enhanced Synthesis[^\n]*|Offline Rules Engine[^\n]*)/);
  return match ? match[0] : 'NOT FOUND';
});
console.log('  Synthesis banner:', synthesisText);
const fallbackReasonText = await page.evaluate(() => {
  const match = document.body.innerText.match(/(Groq synthesis failed[^\n]*|GROQ.*not configured[^\n]*|No AI API key configured[^\n]*)/i);
  return match ? match[0] : null;
});
if (fallbackReasonText) console.log('  Fallback reason:', fallbackReasonText);

// Go to Report tab
await page.click('button[aria-label="Report tab"]');
await page.waitForSelector('#report-printable', { timeout: 10000 });

// Make sure Full Report view is active (it's the default)
const fullReportBtn = page.locator('button:has-text("Full Report")');
if (await fullReportBtn.count() > 0) {
  await fullReportBtn.first().click();
  await page.waitForTimeout(300);
}

// Measure the printable container's height against A4 content area
const onscreen = await page.evaluate(() => {
  const el = document.querySelector('#report-printable');
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return { height: rect.height, width: rect.width };
});
console.log('  On-screen #report-printable size:', onscreen);

// Switch to print media emulation — this is what actually drives @media print CSS.
// Also constrain the viewport to the real A4 printable width (210mm - 12mm*2
// margins = 186mm) so text wraps exactly as it will in the actual PDF —
// otherwise measuring at the default 1280px-wide viewport undercounts height
// because less text wraps than it would at true print width.
const PX_PER_MM_SETUP = 96 / 25.4;
const PRINT_WIDTH_PX = Math.round((210 - 12 * 2) * PX_PER_MM_SETUP);
await page.setViewportSize({ width: PRINT_WIDTH_PX, height: 2000 });
await page.emulateMedia({ media: 'print' });
await page.waitForTimeout(200);
const printMetrics = await page.evaluate(() => {
  const el = document.querySelector('#report-printable');
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  return { heightPx: rect.height, widthPx: rect.width, scrollHeightPx: el.scrollHeight };
});
const A4_HEIGHT_MM = 297;
const MARGIN_TOP_MM = 10;
const MARGIN_BOTTOM_MM = 10;
const PX_PER_MM = 96 / 25.4; // CSS px at 96dpi
const contentHeightMm = A4_HEIGHT_MM - MARGIN_TOP_MM - MARGIN_BOTTOM_MM;
const contentHeightPx = contentHeightMm * PX_PER_MM;
console.log('  Print-media #report-printable size (px):', printMetrics);
console.log(`  A4 usable content height: ${contentHeightMm}mm = ${contentHeightPx.toFixed(0)}px`);
if (printMetrics) {
  const used = printMetrics.scrollHeightPx;
  const pct = (used / contentHeightPx * 100).toFixed(1);
  console.log(`  Content fills ${pct}% of the page (${used.toFixed(0)}px of ${contentHeightPx.toFixed(0)}px)`);
}

// Render the actual print PDF (same engine as "Save as PDF")
await page.pdf({
  path: OUT,
  format: 'A4',
  printBackground: true,
});

await browser.close();

// Count pages by counting "/Type /Page" (not "/Pages") objects in the raw PDF
const buf = fs.readFileSync(OUT);
const text = buf.toString('latin1');
const pageMatches = text.match(/\/Type\s*\/Page[^s]/g) || [];
console.log('  PDF page count (approx):', pageMatches.length);
console.log('  PDF file size:', buf.length, 'bytes');
