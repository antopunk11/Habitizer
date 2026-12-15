// Genera los iconos PNG de la PWA a partir de public/icon.svg.
// Uso: node scripts/make-icons.cjs  (requiere Playwright y Chromium instalados)
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const path = require('node:path');

(async () => {
  const svg = readFileSync(path.join(__dirname, '../public/icon.svg'), 'utf8');
  const browser = await chromium.launch();
  for (const size of [192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<style>html,body{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
    await page.screenshot({ path: path.join(__dirname, `../public/icon-${size}.png`) });
    await page.close();
  }
  await browser.close();
})();
