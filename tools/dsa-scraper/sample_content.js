const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://takeuforward.org/dsa/strivers-a2z-sheet-learn-dsa-a-to-z', { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(5000);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(800);
  
  for (let i = 0; i < 18; i++) {
    const btn = page.locator('button[data-slot="accordion-trigger"]').nth(i);
    try { await btn.scrollIntoViewIfNeeded(); await btn.dispatchEvent('click'); await page.waitForTimeout(150); } catch {}
  }
  await page.waitForTimeout(3000);
  
  const contentSample = await page.evaluate(() => {
    const firstContent = document.querySelector('div[data-slot="accordion-content"][data-state="open"]');
    if (!firstContent) return { error: 'no open content' };
    const subHeadings = Array.from(firstContent.querySelectorAll('h1,h2,h3,h4,h5,h6'))
      .map(h => (h.textContent||'').replace(/\s+/g,' ').trim()).filter(t => t.length > 3 && t.length < 100);
    
    // Look for lecture title spans specifically
    const lecTitles = Array.from(firstContent.querySelectorAll('span[class*="lec"], span[class*="title"], div[class*="lec"], p[class*="lec"]'))
      .map(h => (h.textContent||'').replace(/\s+/g,' ').trim()).filter(t => t.length > 3 && t.length < 100);
    
    // Check text content for "Lec" pattern 
    const allText = (firstContent.textContent||'').replace(/\s+/g,' ').trim().slice(0, 2000);
    
    // What tags are directly inside the content?
    const directChildren = Array.from(firstContent.children).map(c => ({
      tag: c.tagName, cls: c.className.slice(0, 60), text: (c.textContent||'').slice(0,80).replace(/\s+/g,' ')
    }));
    
    return { subHeadings, lecTitles: lecTitles.slice(0,10), allText: allText.slice(0,500), directChildren: directChildren.slice(0,10) };
  });
  
  console.log('Sub-headings:', contentSample.subHeadings);
  console.log('Lec titles:', contentSample.lecTitles);
  console.log('All text:', contentSample.allText);
  console.log('Direct children:');
  (contentSample.directChildren||[]).forEach((c, i) => console.log(i, JSON.stringify(c)));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
