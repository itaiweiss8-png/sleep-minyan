// קורא את טקסט הדף "זמני החודש" של אתר ישיבה ומחזיר {yyyy-mm-dd: "הנץ קשמגא קשגרא תפמגא תפגרא חצות שקיעה צאת"}
function toMin(s) { const a = s.split(":"); return +a[0] * 60 + +a[1]; }

function parseTimes(text) {
  const t = String(text).split(/\s+/).filter(Boolean);
  const out = {};
  for (let i = 0; i < t.length; i++) {
    const d = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t[i]);
    if (!d) continue;
    const r = t.slice(i + 1, i + 15);
    if (r.length < 14 || !r.every(x => /^\d{1,2}:\d{2}$/.test(x))) continue;
    const m = r.map(toMin);
    // סדר העמודות באתר: עלות, טלית, הנץ, הנץ במישור, קש מגא, קש גרא, תפילה מגא, תפילה גרא, חצות, מנחה ג, מנחה ק, פלג, שקיעה, צאת
    const ok = m[2] < m[4] && m[4] < m[5] && m[5] < m[6] && m[6] < m[7] && m[7] < m[8] && m[8] < m[12] && m[12] < m[13];
    if (!ok) continue;
    const key = d[3] + "-" + d[2].padStart(2, "0") + "-" + d[1].padStart(2, "0");
    out[key] = [2, 4, 5, 6, 7, 8, 12, 13].map(k => r[k]).join(" ");
  }
  return out;
}
module.exports = { parseTimes };
