const { chromium } = require("playwright");
const { parseTimes } = require("./times");
const fs = require("fs");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ locale: "he-IL" });
  let r = {};
  try {
    await p.goto("https://www.yeshiva.org.il/calendar/timestable", { waitUntil: "networkidle", timeout: 60000 });
    for (let i = 0; i < 25; i++) {
      r = parseTimes(await p.evaluate(() => document.body.innerText));
      if (Object.keys(r).length >= 20) break;
      await p.waitForTimeout(1000);
    }
  } finally { await b.close(); }
  if (Object.keys(r).length < 20) { console.error("no data found"); process.exit(1); }
  let old = { times: {} };
  try { old = JSON.parse(fs.readFileSync("times.json", "utf8")); } catch (e) {}
  Object.assign(old.times, r);
  fs.writeFileSync("times.json", JSON.stringify({ updated: new Date().toISOString(), times: old.times }));
  console.log("saved", Object.keys(r).length, "days");
})();
