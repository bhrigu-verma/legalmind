import { chromium } from 'playwright';
import * as fs from 'fs';

(async () => {
  const b = await chromium.launch({ headless: true });
  const p = await b.newPage();
  p.setDefaultTimeout(60000);
  await p.goto('https://takeuforward.org/dsa/strivers-a2z-sheet-learn-dsa-a-to-z', { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(5000);

  // Dismiss modal
  await p.keyboard.press('Escape');
  await p.waitForTimeout(1000);
  try {
    const ov = p.locator('[data-slot="dialog-overlay"]').first();
    if (await ov.isVisible({ timeout: 1000 })) await ov.click({ force: true });
  } catch {}
  await p.waitForTimeout(500);

  // Expand first accordion only
  const firstBtn = p.locator('button[data-slot="accordion-trigger"]').first();
  await firstBtn.scrollIntoViewIfNeeded();
  await firstBtn.dispatchEvent('click');
  await p.waitForTimeout(3000);

  // Save the HTML after opening first step
  const html = await p.content();
  fs.writeFileSync('/tmp/tuf_expanded.html', html);
  console.log('Saved expanded HTML, size:', html.length);

  // Also get the text of the first open content
  const info = await p.evaluate(() => {
    const c = document.querySelector('div[data-slot="accordion-content"][data-state="open"]');
    if (!c) return { err: 'not found' };
    const html2 = c.innerHTML.replace(/\s+/g, ' ').slice(0, 5000);
    const txt = (c.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 2000);
    const kids = Array.from(c.children).map(k => ({
      tag: k.tagName,
      cls: k.className.slice(0, 60),
      txt: (k.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 100)
    }));
    return { html2, txt, kids };
  });

  console.log('First open content text:', info.txt);
  console.log('Direct children:', info.kids);
  console.log('HTML snippet:', info.html2 ? info.html2.slice(0, 3000) : 'empty');

  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
