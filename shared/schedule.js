/* ==========================================================
   Рабочий график Марины → переводится во время посетителя.
   Править только блок НАСТРОЙКИ.
   Проверить чужой пояс: добавь к адресу ?tz=America/New_York
   ========================================================== */
(function () {
  /* ---------- НАСТРОЙКИ ---------- */
  const WORK = {
    offsetMin: 180,          // Москва = UTC+3 круглый год
    start: 12, end: 18,      // 12:00–18:00 по Москве
    days: [1, 2, 3, 4, 5],   // пн–пт (0 = вс)
  };
  // Выходные и праздничные дни РФ (по производственному календарю — сверять каждый год)
  const HOLIDAYS = [
    ["2026-01-01", "2026-01-11"], "2026-02-23", "2026-03-09", "2026-05-01", "2026-05-11",
    "2026-06-12", "2026-11-04", "2026-12-31",
    ["2027-01-01", "2027-01-08"], "2027-02-23", "2027-03-08", "2027-05-03", "2027-05-10",
    "2027-06-14", "2027-11-04", "2027-12-31",
  ];
  // Отпуска: просто добавляй диапазоны, например ["2027-02-10", "2027-02-20"]
  const VACATIONS = [["2026-11-30", "2026-12-11"]];

  /* ---------- логика ---------- */
  const key = (y, m, d) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const inList = (list, k) => list.some(x => Array.isArray(x) ? k >= x[0] && k <= x[1] : k === x);
  const qs = new URLSearchParams(location.search);
  const visitorTZ = qs.get("tz") || Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Moscow";

  // «московские» дата и время для момента t
  const msk = t => { const d = new Date(t + WORK.offsetMin * 6e4); return { y: d.getUTCFullYear(), m: d.getUTCMonth(), d: d.getUTCDate(), wd: d.getUTCDay(), h: d.getUTCHours() + d.getUTCMinutes() / 60 }; };
  const utcAt = (y, m, d, h) => Date.UTC(y, m, d, h) - WORK.offsetMin * 6e4;

  function dayType(y, m, d) {
    const k = key(y, m, d), wd = new Date(Date.UTC(y, m, d)).getUTCDay();
    if (inList(VACATIONS, k)) return "vacation";
    if (inList(HOLIDAYS, k)) return "holiday";
    if (!WORK.days.includes(wd)) return "weekend";
    return "work";
  }

  function offsetOf(tz, t) {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(t)
      .reduce((a, x) => (a[x.type] = +x.value, a), {});
    return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(t / 6e4) * 6e4) / 6e4;
  }

  function status(now = Date.now()) {
    const n = msk(now);
    const today = dayType(n.y, n.m, n.d);
    if (today === "work" && n.h >= WORK.start && n.h < WORK.end)
      return { online: true, until: utcAt(n.y, n.m, n.d, WORK.end), reason: "work" };
    for (let i = 0; i < 40; i++) {
      const x = msk(now + i * 864e5);
      if (dayType(x.y, x.m, x.d) !== "work") continue;
      const s = utcAt(x.y, x.m, x.d, WORK.start);
      if (s > now) return { online: false, next: s, reason: i === 0 ? "early" : (today === "work" ? "evening" : today) };
    }
    return { online: false, next: null, reason: today };
  }

  function fmtTime(t, lang, tz = visitorTZ) {
    return new Date(t).toLocaleTimeString(lang === "en" ? "en-GB" : "ru-RU", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  }
  function fmtDay(t, lang, tz = visitorTZ) {
    const loc = lang === "en" ? "en-GB" : "ru-RU";
    const f = x => new Date(x).toLocaleDateString("en-CA", { timeZone: tz });
    const diff = Math.round((Date.parse(f(t)) - Date.parse(f(Date.now()))) / 864e5);
    if (diff === 0) return lang === "en" ? "today" : "сегодня";
    if (diff === 1) return lang === "en" ? "tomorrow" : "завтра";
    return new Date(t).toLocaleDateString(loc, { timeZone: tz, weekday: "short", day: "numeric", month: "short" }).replace(/\./g, "");
  }
  function city(tz = visitorTZ) { return tz.split("/").pop().replace(/_/g, " "); }
  function sameAsMoscow(t = Date.now()) { return offsetOf(visitorTZ, t) === WORK.offsetMin; }

  // окно работы «сегодня/ближайший рабочий день» во времени посетителя
  function localWindow(lang) {
    const n = msk(Date.now());
    const s = utcAt(n.y, n.m, n.d, WORK.start), e = utcAt(n.y, n.m, n.d, WORK.end);
    const dayShift = (a, b) => Math.round((Date.parse(new Date(b).toLocaleDateString("en-CA", { timeZone: visitorTZ })) - Date.parse(new Date(a).toLocaleDateString("en-CA", { timeZone: visitorTZ }))) / 864e5);
    return { from: fmtTime(s, lang), to: fmtTime(e, lang), cross: dayShift(s, e) };
  }

  function month(t = Date.now()) {
    const n = msk(t), now = msk(Date.now()), first = new Date(Date.UTC(n.y, n.m, 1)).getUTCDay(), len = new Date(Date.UTC(n.y, n.m + 1, 0)).getUTCDate();
    const cells = [];
    for (let i = 0; i < (first + 6) % 7; i++) cells.push(null);
    for (let d = 1; d <= len; d++) cells.push({ d, type: dayType(n.y, n.m, d), today: n.y === now.y && n.m === now.m && d === now.d });
    return { y: n.y, m: n.m, cells };
  }

  // дата старта новых проектов: если отпуск идёт сейчас или начнётся в ближайшие 14 дней — первый рабочий день после него
  function startDate(now = Date.now()) {
    for (const v of VACATIONS) {
      const [a, b] = Array.isArray(v) ? v : [v, v];
      const s = Date.parse(a + "T00:00:00+03:00"), e = Date.parse(b + "T23:59:59+03:00");
      if (now <= e && s - now < 14 * 864e5) {
        for (let i = 1; i < 40; i++) { const x = msk(e + i * 864e5); if (dayType(x.y, x.m, x.d) === "work") return Date.UTC(x.y, x.m, x.d, 9); }
      }
    }
    return null;
  }
  const nextMonth = () => { const n = msk(Date.now()); return month(Date.UTC(n.y, n.m + 1, 15)); };
  window.Sched = { nextMonth, startDate, WORK, status, fmtTime, fmtDay, city, sameAsMoscow, localWindow, month, visitorTZ };
})();
