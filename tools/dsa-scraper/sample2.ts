import { chromium } from 'playwright';

(async () => {
  const b = await chromium.launch({ headless: true });
  const p = await b.newPage();
  await p.goto('https://takeuforward.org/dsa/strivers-a2z-sheet-learn-dsa-a-to-z', { waitUntil: 'networkidle', timeout: 90000 });
  await p.waitForTimeout(4000);
  await p.keyboard.press('Escape');
  await p.waitForTimeout(500);
  // Open first accordion
  const btn = p.locator('button[data-slot="accordion-trigger"]').first();
  await btn.dispatchEvent('click');
  await p.waitForTimeout(2000);

  const r = await p.evaluate(() => {
    const c = document.querySelector('div[data-slot="accordion-content"][data-state="open"]');
    if (!c) return { err: 'no open content found' };
    return {
      text: (c.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 1500),
      directKids: Array.from(c.children).slice(0, 6).map(k => k.tagName + '.' + k.className.slice(0, 60)),
      hasLecText: (/lec\s*\d/i).test(c.textContent || ''),
      lecMatches: ((c.textContent || '').match(/Lec\s*\d+[^.;]*/gi) || []).slice(0, 10)
    };
  });
  console.log(JSON.stringify(r, null, 2));
  await b.close();
})().catch(console.error);
