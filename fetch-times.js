const { chromium } = require("playwright");
const { parseTimes } = require("./times");
const fs = require("fs");

const URL = "https://www.yeshiva.org.il/calendar/timestable";

(async () => {
  const b = await chromium.launch();
  // האתר חוסם דפדפן ישן, לכן מזדהים לפי הגרסה האמיתית של Chromium שרץ עכשיו
  const major = b.version().split(".")[0];
  const p = await b.newPage({
    locale: "he-IL",
    userAgent: `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${major}.0.0.0 Safari/537.36`
  });
  let r = {}, text = "";
  try {
    const resp = await p.goto(URL, { waitUntil: "domcontentloaded", timeout: 45000 });
    console.log("HTTP status:", resp && resp.status());
    for (let i = 0; i < 30; i++) {
      text = await p.evaluate(() => document.body.innerText);
      r = parseTimes(text);
      if (Object.keys(r).length >= 20) break;
      await p.waitForTimeout(1000);
    }
  } catch (e) {
    console.error("Navigation error:", e.message);
  }
  console.log("Page title:", await p.title().catch(() => ""));
  console.log("Text length:", text.length, "| sample:", text.replace(/\s+/g, " ").slice(0, 300));
  await b.close();

  if (Object.keys(r).length < 20) {
    console.error("No table data found. Parsed days:", Object.keys(r).length);
    process.exit(1);
  }
  let old = { times: {} };
  try { old = JSON.parse(fs.readFileSync("times.json", "utf8")); } catch (e) {}
  Object.assign(old.times, r);
  fs.writeFileSync("times.json", JSON.stringify({ updated: new Date().toISOString(), times: old.times }));
  console.log("saved", Object.keys(r).length, "days");
})();
