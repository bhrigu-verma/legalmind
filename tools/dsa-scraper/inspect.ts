import { chromium } from "playwright";

async function inspect(): Promise<void> {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  console.log("navigating...");
  await page.goto("https://takeuforward.org/dsa/strivers-a2z-sheet-learn-dsa-a-to-z", {
    waitUntil: "networkidle",
    timeout: 90_000,
  });
  await page.waitForTimeout(4_000);

  // Dismiss modals
  for (const sel of ['button[aria-label*="close" i]', 'button:has-text("Close")', 'button:has-text("Next")', 'button:has-text("Skip")']) {
    try { const b = page.locator(sel).first(); if (await b.isVisible({timeout:800})) await b.click(); } catch {}
  }
  await page.waitForTimeout(500);

  const info = await page.evaluate(() => {
    // Dump all headings on the page
    const headings = Array.from(document.querySelectorAll("h1,h2,h3,h4,h5,h6")).map(h => ({
      tag: h.tagName,
      text: (h.textContent || "").replace(/\s+/g," ").trim().slice(0, 120),
      classes: h.className,
    }));

    // Check for tables
    const tables = Array.from(document.querySelectorAll("table")).length;

    // Check for rows / known sheet-like divs
    const divWithLinks = Array.from(document.querySelectorAll("div")).filter(d => {
      return d.querySelectorAll("a").length >= 2 && d.querySelectorAll("a").length <= 6
        && (d.textContent || "").trim().length > 10 && (d.textContent || "").trim().length < 300;
    }).length;

    // Sample first 5 such divs
    const sampleDivs = Array.from(document.querySelectorAll("div")).filter(d => {
      return d.querySelectorAll("a").length >= 2 && d.querySelectorAll("a").length <= 6
        && (d.textContent || "").trim().length > 10 && (d.textContent || "").trim().length < 300;
    }).slice(0, 10).map(d => ({
      text: (d.textContent||"").replace(/\s+/g," ").trim().slice(0,150),
      links: Array.from(d.querySelectorAll("a")).map(a => (a as HTMLAnchorElement).href),
      class: d.className.slice(0,80),
      tagPath: (() => {
        const path: string[] = [];
        let el: Element | null = d;
        for (let i=0; i<5 && el; i++) {
          path.unshift(el.tagName + (el.id ? "#"+el.id : "") + (el.className ? "."+el.className.split(" ").slice(0,2).join(".") : ""));
          el = el.parentElement;
        }
        return path.join(" > ");
      })(),
    }));

    // Check aria-expanded states
    const expandedCount = document.querySelectorAll('[aria-expanded="true"]').length;
    const closedCount = document.querySelectorAll('[aria-expanded="false"]').length;

    return { headings: headings.slice(0,30), tables, divWithLinks, sampleDivs, expandedCount, closedCount };
  });

  console.log("=== HEADINGS ===");
  info.headings.forEach(h => console.log(`  [${h.tag}] "${h.text}" class="${h.classes.slice(0,60)}"`));
  console.log(`\n=== COUNTS ===`);
  console.log(`Tables: ${info.tables}, DivsWithLinks: ${info.divWithLinks}`);
  console.log(`aria-expanded=true: ${info.expandedCount}, false: ${info.closedCount}`);
  console.log("\n=== SAMPLE DIVs with 2-6 links ===");
  info.sampleDivs.forEach((d,i) => {
    console.log(`\n-- Div ${i+1} --`);
    console.log(`  text: "${d.text}"`);
    console.log(`  links: ${JSON.stringify(d.links)}`);
    console.log(`  path: ${d.tagPath}`);
  });

  await browser.close();
}
inspect().catch(console.error);
