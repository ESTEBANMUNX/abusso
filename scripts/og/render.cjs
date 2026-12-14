// Regenera public/og.jpg (vista previa al compartir el enlace).
// Uso: node scripts/og/render.cjs   (necesita playwright con Chromium)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, 'og.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(800);
  await p.screenshot({ path: path.join(__dirname, '../../public/og.jpg'), type: 'jpeg', quality: 86 });
  await b.close();
})();
