import { chromium, Browser, Page } from "playwright";
import * as fs from "fs";
import * as path from "path";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Problem {
  topic: string;
  subTopic: string;
  problemName: string;
  leetcodeUrl: string | null;
  videoUrl: string | null;
  articleUrl: string | null;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const TARGET_URL =
  "https://takeuforward.org/dsa/strivers-a2z-sheet-learn-dsa-a-to-z";
const OUTPUT_FILE = path.resolve(__dirname, "a2z_problems.json");

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------
async function scrape(): Promise<void> {
  console.log("🚀  Launching browser…");
  const browser: Browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page: Page = await browser.newPage();
  page.setDefaultTimeout(60_000);

  try {
    console.log(`🌐  Navigating to ${TARGET_URL}`);
    await page.goto(TARGET_URL, { waitUntil: "networkidle", timeout: 90_000 });

    // Let React fully hydrate
    await page.waitForTimeout(5_000);

    // ------------------------------------------------------------------
    // STEP 1: Dismiss the "Latest Features" onboarding modal
    // ------------------------------------------------------------------
    await dismissModal(page);

    // ------------------------------------------------------------------
    // STEP 2: Expand all outer Step accordions (Radix UI, 18 triggers)
    //         Trigger selector: button[data-slot="accordion-trigger"]
    // ------------------------------------------------------------------
    console.log("🔓  Expanding outer Step accordions (Radix UI)…");
    await expandRadixAccordions(page);

    // ------------------------------------------------------------------
    // STEP 3: Expand all inner Lecture sub-rows (.tuf-subrow-btn)
    // ------------------------------------------------------------------
    console.log("🔓  Expanding inner Lecture sub-rows…");
    await expandSubRowButtons(page);

    // ------------------------------------------------------------------
    // STEP 4: Extract structured problem data
    // ------------------------------------------------------------------
    console.log("📋  Extracting problems…");
    const problems = await extractProblems(page);

    // ------------------------------------------------------------------
    // STEP 5: Write output file
    // ------------------------------------------------------------------
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(problems, null, 2), "utf-8");
    console.log(
      `\n✅  Done! Scraped ${problems.length} problems → ${OUTPUT_FILE}`
    );
  } finally {
    await browser.close();
  }
}

// ---------------------------------------------------------------------------
// Dismiss the onboarding modal that intercepts all pointer events
// ---------------------------------------------------------------------------
async function dismissModal(page: Page): Promise<void> {
  console.log("   Dismissing modal…");

  // Press Escape — most reliable for Radix dialogs
  await page.keyboard.press("Escape");
  await page.waitForTimeout(800);

  // Fallback: try clicking known close selectors
  const closeSelectors = [
    '[data-slot="dialog-overlay"]',
    'button[data-slot="dialog-close"]',
    '[aria-label="Close"]',
    'button:has-text("Close")',
    'button:has-text("Skip")',
    'button:has-text("Got it")',
    'button:has-text("Next")',
  ];

  for (const sel of closeSelectors) {
    try {
      const el = page.locator(sel).first();
      if (await el.isVisible({ timeout: 1_000 })) {
        await el.click({ force: true, timeout: 3_000 });
        await page.waitForTimeout(300);
      }
    } catch {
      // continue to next selector
    }
  }

  // Wait for the blocking overlay to disappear
  try {
    await page.waitForSelector(
      '[data-slot="dialog-overlay"][data-state="open"]',
      { state: "hidden", timeout: 5_000 }
    );
  } catch {
    // might already be gone
  }

  await page.waitForTimeout(500);
  console.log("   Modal dismissed.");
}

// ---------------------------------------------------------------------------
// Expand all Radix accordion triggers (the 18 outer Step panels)
// ---------------------------------------------------------------------------
async function expandRadixAccordions(page: Page): Promise<void> {
  const closedSel =
    'button[data-slot="accordion-trigger"][data-state="closed"]';

  for (let pass = 1; pass <= 6; pass++) {
    const closedBtns = page.locator(closedSel);
    const count = await closedBtns.count();
    if (count === 0) break;

    console.log(`   Pass ${pass}: ${count} closed Step triggers`);

    for (let i = 0; i < count; i++) {
      try {
        const btn = closedBtns.nth(i);
        await btn.scrollIntoViewIfNeeded();
        // dispatchEvent bypasses any overlay that might intercept pointer events
        await btn.dispatchEvent("click");
        await page.waitForTimeout(120);
      } catch {
        // ignore individual failures and continue
      }
    }

    // Wait for expanded content to render
    await page.waitForTimeout(2_000);

    // Re-dismiss the modal if it reappeared
    try {
      const dialog = page.locator('[data-slot="dialog-overlay"]');
      if (await dialog.isVisible({ timeout: 500 })) {
        await page.keyboard.press("Escape");
        await page.waitForTimeout(800);
      }
    } catch {}
  }

  const openCount = await page
    .locator('button[data-slot="accordion-trigger"][data-state="open"]')
    .count();
  console.log(`   Steps now open: ${openCount}`);

  // Extra stabilisation wait
  await page.waitForTimeout(3_000);
}

// ---------------------------------------------------------------------------
// Expand all inner Lecture sub-row buttons (.tuf-subrow-btn)
// ---------------------------------------------------------------------------
async function expandSubRowButtons(page: Page): Promise<void> {
  // Inside each open Step, lectures are shown as custom collapsible rows
  // with a button of class "tuf-subrow-btn" and aria-expanded="false".
  const closedSel = 'button.tuf-subrow-btn[aria-expanded="false"]';

  for (let pass = 1; pass <= 6; pass++) {
    const btns = page.locator(closedSel);
    const count = await btns.count();
    if (count === 0) break;

    console.log(`   Sub-row pass ${pass}: ${count} collapsed lectures`);

    for (let i = 0; i < count; i++) {
      try {
        const btn = btns.nth(i);
        await btn.scrollIntoViewIfNeeded();
        await btn.dispatchEvent("click");
        await page.waitForTimeout(100);
      } catch {
        // ignore
      }
    }

    await page.waitForTimeout(2_000);
  }

  const openLectures = await page
    .locator('button.tuf-subrow-btn[aria-expanded="true"]')
    .count();
  console.log(`   Lectures now open: ${openLectures}`);
  await page.waitForTimeout(2_000);
}

// ---------------------------------------------------------------------------
// Extract all problems from the fully-expanded page
// ---------------------------------------------------------------------------
async function extractProblems(page: Page): Promise<Problem[]> {
  const problems: Problem[] = await page.evaluate((): Problem[] => {
    const result: Problem[] = [];

    // -----------------------------------------------------------------------
    // Helpers (executed inside the browser context)
    // -----------------------------------------------------------------------
    function clean(s: string): string {
      return (s || "").replace(/\s+/g, " ").trim();
    }

    function categoriseUrl(
      url: string
    ): "leetcode" | "video" | "article" | null {
      if (
        url.includes("leetcode.com") ||
        url.includes("codingninjas") ||
        url.includes("geeksforgeeks")
      )
        return "leetcode";
      if (url.includes("youtube.com") || url.includes("youtu.be"))
        return "video";
      // takeuforward.org article pages (exclude the /plus/dsa/problems/ practice links)
      if (
        url.includes("takeuforward.org") &&
        !url.includes("/plus/dsa/problems/")
      )
        return "article";
      return null;
    }

    function extractLinks(container: Element): {
      leetcodeUrl: string | null;
      videoUrl: string | null;
      articleUrl: string | null;
    } {
      let leetcodeUrl: string | null = null;
      let videoUrl: string | null = null;
      let articleUrl: string | null = null;

      container.querySelectorAll("a[href]").forEach((a) => {
        const href = (a as HTMLAnchorElement).href;
        if (!href || href === "#") return;
        const cat = categoriseUrl(href);
        if (cat === "leetcode" && !leetcodeUrl) leetcodeUrl = href;
        else if (cat === "video" && !videoUrl) videoUrl = href;
        else if (cat === "article" && !articleUrl) articleUrl = href;
      });

      return { leetcodeUrl, videoUrl, articleUrl };
    }

    // -----------------------------------------------------------------------
    // DOM traversal structure (discovered from live page analysis):
    //
    //   div[data-slot="accordion"].tuf-accordion
    //     └── div[data-slot="accordion-item"]   ← one per Step (18 total)
    //           ├── button[data-slot="accordion-trigger"]
    //           │     └── span.tuf-accordion-title  ← "Learn the basics"
    //           └── div[data-slot="accordion-content"]
    //                 └── div.tuf-accordion-body
    //                       └── ... div.tuf-subrow  ← one per Lecture
    //                                 ├── div.tuf-subrow-row
    //                                 │     └── button.tuf-subrow-btn
    //                                 │           └── span.flex-1  ← "Lec 1: ..."
    //                                 └── div.tuf-subrow-panel
    //                                       └── table > tbody > tr  ← problems
    // -----------------------------------------------------------------------
    const outerAccordion = document.querySelector(
      '[data-slot="accordion"].tuf-accordion'
    );

    const stepItems = Array.from(
      (outerAccordion || document).querySelectorAll(
        '[data-slot="accordion-item"]'
      )
    ).filter((item) => {
      // Keep only top-level items (not nested inside another accordion-item)
      return !item.parentElement?.closest('[data-slot="accordion-item"]');
    });

    stepItems.forEach((stepItem, stepIdx) => {
      // ---------- Topic (Step) name ----------
      const titleSpan = stepItem.querySelector(
        'button[data-slot="accordion-trigger"] .tuf-accordion-title'
      );
      const topic = clean(
        titleSpan?.textContent || `Step ${stepIdx + 1}`
      );

      // ---------- Step content ----------
      const stepContent = stepItem.querySelector(
        'div[data-slot="accordion-content"]'
      );
      if (!stepContent) return;

      // ---------- Sub-rows (lectures) ----------
      const subRows = Array.from(
        stepContent.querySelectorAll("div.tuf-subrow")
      );

      if (subRows.length === 0) {
        // No sub-rows: extract problems directly from any table in step content
        stepContent.querySelectorAll("table").forEach((tbl) => {
          extractTableRows(tbl, topic, topic).forEach((p) => result.push(p));
        });
        return;
      }

      subRows.forEach((subRow, lecIdx) => {
        // ---------- Sub-topic (Lecture) name ----------
        const lecBtn = subRow.querySelector("button.tuf-subrow-btn");
        // The lecture title is in the first meaningful span inside the button
        const lecSpan = lecBtn?.querySelector("span.flex-1");
        const subTopic = clean(
          lecSpan?.textContent ||
            lecBtn?.textContent ||
            `Lec ${lecIdx + 1}`
        );

        // ---------- Problem table ----------
        const panel = subRow.querySelector("div.tuf-subrow-panel");
        if (!panel) return;

        const tables = Array.from(panel.querySelectorAll("table"));

        if (tables.length === 0) {
          // Fallback: div-based row detection
          const divCandidates = Array.from(panel.querySelectorAll("div")).filter(
            (d) => {
              const lc = d.querySelectorAll("a[href]").length;
              return lc >= 1 && lc <= 6;
            }
          );
          // Keep only innermost candidates
          const visited = new Set<Element>();
          divCandidates.forEach((d) => {
            if (visited.has(d)) return;
            const hasChildCandidate = divCandidates.some(
              (c) => c !== d && d.contains(c)
            );
            if (hasChildCandidate) return;
            visited.add(d);
            const pName = clean(
              (d.textContent || "").replace(/https?:\S+/g, "")
            );
            if (!pName || pName.length < 3) return;
            result.push({
              topic,
              subTopic,
              problemName: pName,
              ...extractLinks(d),
            });
          });
          return;
        }

        tables.forEach((tbl) => {
          extractTableRows(tbl, topic, subTopic).forEach((p) =>
            result.push(p)
          );
        });
      });
    });

    return result;

    // -----------------------------------------------------------------------
    // Extract problem rows from a <table> element
    // -----------------------------------------------------------------------
    function extractTableRows(
      table: Element,
      topic: string,
      subTopic: string
    ): Problem[] {
      const rows: Problem[] = [];

      table.querySelectorAll("tbody tr").forEach((tr) => {
        const cells = Array.from(tr.querySelectorAll("td"));
        if (cells.length < 2) return;

        // Problem name is in the 2nd <td> (index 1) — contains an <a> or text
        const nameCell = cells[1] ?? cells[0];
        const nameAnchor = nameCell.querySelector("a");
        const problemName = clean(
          nameAnchor?.textContent || nameCell?.textContent || ""
        );
        if (!problemName || problemName.length < 2) return;

        result.push({
          topic,
          subTopic,
          problemName,
          ...extractLinks(tr),
        });
      });

      return rows;
    }
  });

  console.log(`   Raw extraction: ${problems.length} rows`);

  // De-duplicate by (topic + subTopic + problemName)
  const seen = new Set<string>();
  const deduped: Problem[] = [];
  for (const p of problems) {
    const key = `${p.topic}||${p.subTopic}||${p.problemName}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(p);
    }
  }

  console.log(`   After dedup: ${deduped.length} problems`);
  return deduped;
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------
scrape().catch((err) => {
  console.error("❌  Fatal error:", err);
  process.exit(1);
});
