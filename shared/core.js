/* Общая логика прототипов: тема, язык, часы, док, окна, маскот */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  const icon = n => (window.MO_ICON ? window.MO_ICON(n) : Pix.icon(n));
  const L = (ru, en) => `<span lang-ru>${ru}</span><span lang-en>${en}</span>`;

  /* ---------- тема и язык ---------- */
  const theme = store.get("mo-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  root.dataset.theme = theme;
  root.lang = store.get("mo-lang") || ((navigator.language || "ru").startsWith("ru") ? "ru" : "en");

  function setTheme(t) {
    const go = () => { root.dataset.theme = t; store.set("mo-theme", t); };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) { const vt = document.startViewTransition(go); vt.ready?.catch(() => {}); vt.finished?.catch(() => {}); vt.updateCallbackDone?.catch(() => {}); } else go();
    say(t === "dark" ? ["Свет выключили. Сплю… zZ", "Lights off. Napping… zZ"] : ["Доброе утро!", "Good morning!"]);
  }
  function setLang(l) { root.lang = l; store.set("mo-lang", l); tick(); say(l === "en" ? ["", "Woof! I speak English too"] : ["Гав! Вернулись на русский", ""]); }

  /* ---------- часы ---------- */
  function tick() {
    const d = new Date(), loc = root.lang === "en" ? "en-GB" : "ru-RU";
    $$("[data-clock]").forEach(el => {
      el.textContent = el.dataset.clock === "date"
        ? d.toLocaleDateString(loc, { day: "numeric", month: "short" }).replace(".", "")
        : d.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
    });
  }

  /* ---------- док ---------- */
  function dockHTML() {
    const b = (id, ic, ru, en) => `<button class="dock__btn" data-open="${id}" aria-label="${ru}">${icon(ic)}<span>${L(ru, en)}</span></button>`;
    return `
      ${b("w-works", "folder", "Работы", "Work")}
      ${b("w-about", "about", "Обо мне", "About")}
      ${b("w-price", "price", "Цены", "Prices")}
      ${b("w-contacts", "mail", "Связь", "Contact")}
      <i class="dock__sep"></i>
      <div class="seg" role="group" aria-label="Language">
        <button data-lang="ru">RU</button><button data-lang="en">EN</button>
      </div>
      <button class="tgl" data-theme-toggle aria-label="Theme"><span class="tgl__knob"><span class="i-sun">${icon("sun")}</span><span class="i-moon">${icon("moon")}</span></span></button>`;
  }

  /* ---------- окна ---------- */
  const PRICE = [
    ["Лендинг", "Landing page", "35 000", "структура · дизайн · сборка", "structure · design · build", ["анимация", "motion"], true],
    ["Многостраничник", "Multi-page site", "75 000", "без каталога, лёгкая анимация", "no catalog, light motion", ["CMS", "CMS"]],
    ["Интернет-магазин", "Online store", "95 000", "каталог · оплата · интеграции", "catalog · payments · integrations", ["e-com", "e-com"]],
    ["Дизайн-макет", "Design mockup", "20 000", "под перенос в код · от 10 дней", "ready for dev · from 10 days", ["Figma", "Figma"]],
    ["AI-фото", "AI photo", "1 500", "за кадр · генерация + Photoshop", "per frame · generation + retouch", ["нейрофотосессия от 5 000", "photoshoot from 5 000"]],
    ["AI-видео", "AI video", "8 000", "за 10 сек · монтаж и цветокор", "per 10 sec · edit & grade", ["рилс", "reels"]],
  ];
  const PROJECTS = [
    ["Лендинг кофейни", "Coffee landing", "web"], ["Магазин керамики", "Ceramics store", "e-com"], ["Нейрофотосессия", "AI photoshoot", "ai photo"],
    ["Рилс для бренда", "Brand reels", "ai video"], ["Сайт студии", "Studio website", "web"], ["Стикерпак", "Sticker pack", "ai art"],
  ];

  function winHTML(id, titleRu, titleEn, metaRu, metaEn, body) {
    return `<section class="win" id="${id}" role="dialog" aria-modal="true" aria-label="${titleRu}">
      <i class="win__grab"></i>
      <header class="win__bar"><span class="win__dots"><i></i><i></i><i></i></span>
        <span class="win__title">${metaRu ? `<span class="mono faint">${L(metaRu, metaEn)}</span>` : ""}<b>${L(titleRu, titleEn)}</b></span>
        <button class="win__x" data-close aria-label="Close">${closeIcon}</button></header>
      <div class="win__body">${body}</div></section>`;
  }
  const closeIcon = `<svg width="14" height="14" viewBox="0 0 14 14"><path d="M2 2l10 10M12 2L2 12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

  function windowsHTML() {
    const works = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px">${PROJECTS.map((p, i) => `
      <button data-open="w-project" data-title-ru="${p[0]}" data-title-en="${p[1]}" style="text-align:left;display:grid;gap:8px">
        <div class="ph" data-ph="cover ${String(i + 1).padStart(2, "0")}" style="aspect-ratio:4/3;border-radius:16px"></div>
        <b style="font-weight:600">${L(p[0], p[1])}</b><span class="mono faint">${p[2]} · 2026</span></button>`).join("")}</div>`;

    const about = `<div class="about"><div class="ph" data-ph="portrait"></div><div style="display:grid;gap:16px;align-content:start">
      <h2 style="margin:0;font-size:clamp(28px,4vw,44px);line-height:1;letter-spacing:-.03em;font-weight:700">${L("Марина Орлова", "Marina Orlova")}</h2>
      <p class="muted" style="margin:0;font-size:17px">${L("Веб-дизайнер и нейрокреатор, 4+ года в веб-дизайне. Делаю сайты, которые продают, и AI-визуал, который запоминают. Здесь будет пара абзацев о подходе, опыте и том, с кем люблю работать.", "Web designer & AI creator, 4+ years in web design. I build websites that sell and AI visuals people remember. A couple of paragraphs about approach, experience and who I love working with will live here.")}</p>
      <div class="chips">${["Figma", "Tilda", "HTML/CSS", "Midjourney", "Nano Banana", "Kling", "Claude"].map(t => `<span class="chip">${t}</span>`).join("")}</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:6px">${[["40+", "проектов", "projects"], ["4+", "года в веб-дизайне", "years in web design"], ["10+", "AI-инструментов", "AI tools"]].map(s => `<div style="padding:14px;border-radius:16px;background:var(--card-2)"><div style="font-size:28px;font-weight:800;letter-spacing:-.03em">${s[0]}</div><div class="mono faint">${L(s[1], s[2])}</div></div>`).join("")}</div>
    </div></div>`;

    const price = `<div class="price">${PRICE.map(p => `<article class="price__item">
      <b style="font-size:17px;font-weight:700;letter-spacing:-.02em">${L(p[0], p[1])}</b>
      <span class="muted" style="font-size:14px">${L(p[3], p[4])}</span>
      <div class="price__n"><small>${L("от", "from")}</small>${p[2]} ₽</div></article>`).join("")}</div>
      <p class="muted" style="margin:16px 0 0;font-size:13px">${L("Ведение сайта — 1 700 ₽ / час", "Site support — 1 700 ₽ / hour")}</p>`;

    const contacts = `<div class="contacts">${[["Telegram — личный", "Telegram — personal", "@username"], ["Telegram — канал", "Telegram — channel", "@omalex_channel"], ["ВКонтакте", "VK", "vk.com/…"], ["Instagram*", "Instagram*", "@marinka_orlova"], ["Почта", "Email", "hello@domain.ru"]].map(c => `
      <a href="#"><span>${L(c[0], c[1])}</span><span class="contacts__r"><span class="faint">${c[2]}</span>${icon("arrow")}</span></a>`).join("")}</div>
      <p class="faint" style="margin:12px 0 0;font-size:11px">${L("* Meta признана экстремистской организацией в РФ", "* Meta is designated extremist in Russia")}</p>`;

    const project = `<div style="display:grid;gap:18px"><p class="muted" style="margin:0;max-width:56ch">${L("Задача, решение и результат проекта в 2–3 предложениях. Ниже — галерея: обложка, экраны, детали, видео.", "Brief, solution and result in 2–3 sentences. Below — gallery: cover, screens, details, video.")}</p>
      <div class="gallery">${["cover 16:9", "screen", "detail", "mobile", "video", "detail"].map(t => `<div class="ph" data-ph="${t}"></div>`).join("")}</div></div>`;

    return `<div class="scrim" data-close></div>
      ${winHTML("w-works", "Работы", "Work", "", "", works)}
      ${winHTML("w-about", "Обо мне", "About me", "", "", about)}
      ${winHTML("w-price", "Услуги и цены", "Services & prices", "", "", price)}
      ${winHTML("w-contacts", "Контакты", "Contacts", "", "", contacts)}
      ${winHTML("w-project", "Проект", "Project", "", "", project)}`;
  }

  let openWin = null, lastFocus = null;
  function open(id, trigger) {
    const w = document.getElementById(id); if (!w) return;
    if (openWin && openWin !== w) openWin.classList.remove("on");
    if (id === "w-project" && trigger?.dataset.titleRu) {
      $(".win__title b", w).innerHTML = L(trigger.dataset.titleRu, trigger.dataset.titleEn);
    }
    lastFocus = trigger || document.activeElement;
    $(".scrim").classList.add("on"); w.classList.add("on"); openWin = w;
    $(".win__x", w).focus({ preventScroll: true });
    const lines = { "w-price": ["Цены честные, я проверял", "Honest prices, I checked"], "w-contacts": ["Пиши — она быстро отвечает", "Write — she replies fast"], "w-works": ["Тут самое вкусное", "The tasty stuff is here"], "w-about": ["Это моя хозяйка!", "That's my human!"], "w-project": ["Нюхаю проект… пахнет хорошо", "Sniffing the project… smells good"] };
    if (lines[id]) say(lines[id]);
  }
  function close() {
    if (!openWin) return;
    openWin.classList.remove("on"); $(".scrim").classList.remove("on"); openWin = null;
    lastFocus?.focus?.({ preventScroll: true });
  }

  /* ---------- маскот ---------- */
  let bubbleT;
  const IDLE = [
    ["Гав! Я тут помогаю", "Woof! I'm the helper here"],
    ["Тыкни на папку — там проекты", "Tap a folder — projects inside"],
    ["Снизу можно сменить тему и язык", "Theme & language are down below"],
    ["Хочешь сайт? Жми «Связь»", "Want a site? Hit “Contact”"],
    ["Почеши за ушком :)", "Scratch behind my ear :)"],
  ];
  let idleI = 0;
  function say(pair) {
    const b = $(".mascot .bubble"); if (!b) return;
    const text = root.lang === "en" ? pair[1] : pair[0]; if (!text) return;
    b.textContent = text; b.classList.add("on");
    const m = $(".mascot"); m.classList.remove("hop"); void m.offsetWidth; m.classList.add("hop");
    clearTimeout(bubbleT); bubbleT = setTimeout(() => b.classList.remove("on"), 3200);
  }
  window.MO = { say, open, close, L };

  /* ---------- сборка ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const dock = $("[data-dock]");
    if (dock) dock.innerHTML = dockHTML();
    if (document.body.dataset.windows !== "off") document.body.insertAdjacentHTML("beforeend", windowsHTML());

    $$("[data-dog]").forEach(el => { el.innerHTML = Pix.dog(el.dataset.dog, el.dataset.dogClass || "dog dog--bob"); });
    $$("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });

    const m = $(".mascot");
    if (m) {
      m.addEventListener("click", () => { say(IDLE[idleI++ % IDLE.length]); });
      setTimeout(() => say(["Привет! Я Пиксель", "Hi! I'm Pixel"]), 900);
    }

    document.addEventListener("click", e => {
      const o = e.target.closest("[data-open]"); if (o) { e.preventDefault(); open(o.dataset.open, o); return; }
      if (e.target.closest("[data-close]")) { close(); return; }
      const lb = e.target.closest("[data-lang]"); if (lb) { setLang(lb.dataset.lang); return; }
      if (e.target.closest("[data-theme-toggle]")) setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

    // свайп вниз закрывает шторку на мобилке
    let y0 = null;
    document.addEventListener("touchstart", e => { if (e.target.closest(".win__bar,.win__grab")) y0 = e.touches[0].clientY; }, { passive: true });
    document.addEventListener("touchend", e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 60) close(); y0 = null; });

    tick(); setInterval(tick, 15000);
  });
})();
