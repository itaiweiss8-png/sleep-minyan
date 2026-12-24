const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");
const { parseTimes } = require("./times");

const URL = "https://www.yeshiva.org.il/calendar/timestable";
const DAYS_AHEAD = 7;          // כמה ימים קדימה צריכים להיות שמורים כדי לא לשאוב
const RETRY_MS = 6 * 3600e3;   // אם השאיבה האחרונה לא כיסתה, לא מנסים שוב לפני כך

let cache = {}, lastOk = 0, lastTry = 0;
let win = null, fetchWin = null, quitting = false;

const cacheFile = () => path.join(app.getPath("userData"), "times-cache.json");
const sleep = ms => new Promise(r => setTimeout(r, ms));

function loadCache() {
  try {
    const j = JSON.parse(fs.readFileSync(cacheFile(), "utf8"));
    cache = j.times || {}; lastOk = j.lastOk || 0; lastTry = j.lastTry || 0;
  } catch (e) { cache = {}; }
}
function saveCache() {
  try { fs.writeFileSync(cacheFile(), JSON.stringify({ times: cache, lastOk, lastTry })); } catch (e) {}
}
function jerKey(offsetDays) {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());
  const p = s.split("-").map(Number);
  return new Date(Date.UTC(p[0], p[1] - 1, p[2] + offsetDays)).toISOString().slice(0, 10);
}
function covered() {
  for (let i = 0; i <= DAYS_AHEAD; i++) if (!cache[jerKey(i)]) return false;
  return true;
}
function stamp(ms) {
  return ms ? new Date(ms).toLocaleString("he-IL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
}

async function fetchTimes() {
  fetchWin = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
  const w = fetchWin;
  try {
    await w.loadURL(URL);
    for (let i = 0; i < 25; i++) {
      if (quitting || w.isDestroyed()) return null;
      const r = parseTimes(await w.webContents.executeJavaScript("document.body.innerText"));
      if (Object.keys(r).length >= 20) return r;
      await sleep(1000);
    }
    return null;
  } catch (e) {
    return null;
  } finally {
    if (!w.isDestroyed()) w.destroy();
    fetchWin = null;
  }
}

function notify(msg) {
  if (win && !win.isDestroyed()) win.webContents.send("times:update", Object.assign({ data: cache }, msg));
}

// שואב מהאתר בכל הפעלה
async function refresh() {
  notify({ state: "loading" });
  lastTry = Date.now();
  const r = await fetchTimes();
  if (r) { Object.assign(cache, r); lastOk = Date.now(); }
  saveCache();
  notify({ ok: !!r, at: stamp(lastOk) });
}

function createWindow() {
  win = new BrowserWindow({
    width: 540,
    height: 900,
    title: "שינה וזמני תפילה",
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, preload: path.join(__dirname, "preload.js") }
  });
  win.loadFile(path.join(__dirname, "index.html"));
  win.webContents.once("did-finish-load", refresh);
  win.on("closed", () => { win = null; app.quit(); });
}

ipcMain.handle("times:get", () => cache);
ipcMain.handle("times:refresh", () => refresh());

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });
  app.whenReady().then(() => { loadCache(); createWindow(); });
}

// סגירת החלון סוגרת את התוכנה לגמרי, בכל מערכת הפעלה
app.on("window-all-closed", () => app.quit());
app.on("before-quit", () => {
  quitting = true;
  if (fetchWin && !fetchWin.isDestroyed()) fetchWin.destroy();
});
