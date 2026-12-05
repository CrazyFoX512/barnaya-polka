"use strict";

const { categories, items } = window.CATALOG;
const app = document.querySelector("#content");
const idMap = new Map(items.map((item) => [item.id, item]));
const oldGambiniId = "liqueur-4873be410";
const gambini = items.filter((item) => item.name.startsWith("Gambini "));
function currentIds(id) {
  return id === oldGambiniId ? gambini.map((item) => item.id) : [id];
}
const icons = {
  catalog:
    '<path d="M3 19V5m18 14V5M2 19h20M6 17V9l1-2V4h2v3l1 2v8zm7 0v-6l1-2V5h2v4l1 2v6z"/>',
  exam: '<path d="M8 3h8v3H8zM7 5H5v16h14V5h-2M8 12l2 2 5-5M8 17h7"/>',
  repeat: '<path d="M4.4 9a8 8 0 1 1-.2 6M4 4v5h5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  play: '<path d="m8 4 12 8-12 8z"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
  class: '<path d="M3 5h7v6H3zm11 0h7v6h-7zM3 15h7v5H3zm11 0h7v5h-7z"/>',
  tech: '<path d="M9 3h6m-5 0v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3M8 15h8"/>',
  history:
    '<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15"/>',
  star: '<path d="m12 3 2.4 5.7 6.1.5-4.6 4 1.4 6-5.3-3.2L6.7 19l1.4-5.8-4.6-4 6.1-.5z"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  book: '<path d="M5 4h13v17H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 13h13"/>',
};
function icon(key) {
  return (
    '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">' +
    (icons[key] || "") +
    "</svg>"
  );
}
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
const artSrc = (path) => window.INLINE_ASSETS?.[path] || path;
const filters = ["Все", "Крепкие", "Аперитивы и ликёры", "Вино, пиво и сидр"];
const labels = [
  "Классификация",
  "Производство",
  "Регионы",
  "История бутылки",
  "Интересный факт",
];
const symbols = ["class", "tech", "pin", "history", "star"];
const questions = [
  "К какому стилю относится эта бутылка? Что означает обозначение на этикетке?",
  "Из какого сырья делают этот напиток? Какие этапы определяют его вкус?",
  "Откуда этот напиток? Назови страну и, если известно, регион или место производства.",
  "Как появился выпуск или чем известен дом, который его создал?",
  "Какой факт о бутылке запомнится гостю?",
];
const navs = [
  ["/", "catalog", "Каталог"],
  ["/exam", "exam", "Экзамен"],
  ["/review", "repeat", "Повторение"],
];
const key = "jackson.study.v1";
let progress = { review: [], ratings: {}, session: null };
let memoryOnly = false;
try {
  const saved = JSON.parse(localStorage.getItem(key) || "null");
  if (saved && typeof saved === "object") {
    progress.review = Array.isArray(saved.review)
      ? [...new Set(saved.review.flatMap(currentIds).filter((id) => idMap.has(id)))]
      : [];
    progress.ratings =
      saved.ratings && typeof saved.ratings === "object" ? saved.ratings : {};
    const s = saved.session;
    if (
      s &&
      Array.isArray(s.ids) &&
      s.ids.length &&
      s.ids.every((id) => id === oldGambiniId || idMap.has(id)) &&
      Number.isInteger(s.index) &&
      s.index >= 0 &&
      s.index <= s.ids.length &&
      Array.isArray(s.scores) &&
      s.scores.length === s.index &&
      s.scores.every((n) => Number.isInteger(n) && n >= 0 && n <= 31)
    ) {
      s.mask = Number.isInteger(s.mask) ? s.mask & 31 : 0;
      // Completed family-level answers keep their original result. A pending
      // ticket now asks about one named bottle from the former assortment.
      if (s.ids[s.index] === oldGambiniId) {
        s.revealed = false;
        s.mask = 0;
      }
      s.ids = s.ids.map((id, index) =>
        index >= s.index && id === oldGambiniId ? gambini[0].id : id
      );
      progress.session = s;
    }
  }
} catch {
  memoryOnly = true;
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(progress));
  } catch {
    memoryOnly = true;
  }
}
let chosenFilter = 0,
  searchText = "",
  subgroups = {},
  toastTimer = 0;
function notify(s) {
  const node = document.querySelector(".toast");
  node.textContent = s;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (node.textContent = ""), 2100);
}
function plural(n, forms = ["позиция", "позиции", "позиций"]) {
  const a = n % 10,
    b = n % 100;
  return (
    n +
    " " +
    forms[b >= 11 && b <= 14 ? 2 : a === 1 ? 0 : a >= 2 && a <= 4 ? 1 : 2]
  );
}
const currentPath = () => location.hash.slice(1).split("?")[0] || "/";
function goto(path) {
  if (currentPath() === path) render();
  else location.hash = path;
}
function markNav(path) {
  const active = path.startsWith("/exam")
    ? "/exam"
    : path.startsWith("/review")
      ? "/review"
      : "/";
  const nav = navs
    .map(
      ([to, im, label]) =>
        '<a class="navlink ' +
        (active === to ? "active" : "") +
        '" href="#' +
        to +
        '" ' +
        (active === to ? 'aria-current="page"' : "") +
        ">" +
        icon(im) +
        esc(label) +
        "</a>",
    )
    .join("");
  document.querySelector(".topnav").innerHTML = nav;
  document.querySelector(".dock").innerHTML = nav;
}
function crumb(...nodes) {
  return (
    '<div class="crumb"><a href="#/">Каталог</a>' +
    nodes.map((n) => '<span aria-hidden="true">/</span>' + n).join("") +
    "</div>"
  );
}
function finder() {
  return (
    '<button class="finder" data-action="search">' +
    icon("search") +
    '<span class="searchlabel">Найти бутылку</span><span class="labelonly">Поиск по меню</span></button>'
  );
}
const ownPhotos = new Map();
let photoDb = null;
function photoFor(item) {
  return ownPhotos.get(item.id) || (item.photo ? artSrc(item.photo) : "");
}
function categoryTile(c) {
  const member =
    items.find((i) => i.id === c.cover && photoFor(i)) ||
    items.find((i) => i.category === c.id && photoFor(i));
  return (
    '<a class="cat" href="#/category/' +
    c.id +
    '">' +
    productArt(member) +
    '<div class="catinfo"><h3>' +
    esc(c.name) +
    "</h3><span>" +
    plural(c.count) +
    "</span></div></a>"
  );
}
function home() {
  const feature = items.find((i) => i.name === "Frapin VSOP Grande Champagne");
  const cats = Object.values(categories).filter(
    (c) => !chosenFilter || c.family === chosenFilter,
  );
  return (
    '<section class="hero"><div class="hero-copy"><div class="eyebrow">Тренажёр бармена</div><h1>Барная <em>полка</em></h1><p>Изучи бутылки из меню «Джексона» и потренируй устный ответ перед экзаменом.</p><div class="hero-actions"><a class="primary" href="#/exam">' +
    icon("play") +
    'Начать экзамен</a><button class="quiet" data-action="shelves">К категориям</button></div></div><a class="cover-caption" href="#/bottle/' +
    feature.id +
    '">Frapin VSOP · Коньяк</a></section><section id="shelves" class="section"><div class="sectionhead"><h2>Категории <span class="count">' +
    Object.keys(categories).length +
    "</span></h2>" +
    finder() +
    '</div><div class="filters" aria-label="Группа напитков">' +
    filters
      .map(
        (v, i) =>
          '<button class="chip ' +
          (i === chosenFilter ? "active" : "") +
          '" aria-pressed="' +
          (i === chosenFilter) +
          '" data-filter="' +
          i +
          '">' +
          v +
          "</button>",
      )
      .join("") +
    '</div><div class="grid">' +
    cats.map(categoryTile).join("") +
    "</div></section>" +
    footer()
  );
}
function footer() {
  const missingCount = pendingPictures().length;
  return (
    '<div class="bottomline"><span>' +
    plural(items.length) +
    ' в учебной карте</span>' +
    (missingCount ? '<a href="#/photos">Фото для сверки · ' + missingCount + '</a>' : '') +
    '<a href="#/install">На экран iPhone</a></div>'
  );
}
function pendingPictures() {
  return items.filter((item) => !photoFor(item));
}
function picturesView() {
  const missing = pendingPictures();
  const title = crumb("Фото для сверки") + '<h1 class="title">Фото для сверки</h1>';
  if (!missing.length)
    return title + '<div class="empty">У всех позиций есть фотография.</div>';
  return (
    title + '<p class="pagelead">Этим позициям нужна фотография с читаемой этикеткой. Открой карточку и нажми «Добавить фото бутылки». Снимок появится в каталоге на этом устройстве.</p><p class="small">' +
    plural(missing.length) +
    "</p>" +
    '<div class="grid">' + missing.map(product).join("") + "</div>"
  );
}
function sources(entries) {
  const list = entries.filter(
    (s, i, a) =>
      a.findIndex((v) => (v.url || v.title) === (s.url || s.title)) === i,
  );
  return (
    '<details class="sources"><summary>Источники · ' +
    list.length +
    "</summary><ul>" +
    list
      .map(
        (s) =>
          "<li>" +
          (s.url && /^https?:\/\//i.test(s.url)
            ? '<a href="' +
              esc(s.url) +
              '" target="_blank" rel="noopener noreferrer">' +
              esc(s.title) +
              "</a>"
            : esc(s.title)) +
          "</li>",
      )
      .join("") +
    "</ul></details>"
  );
}
function prose(t) {
  return "<p>" + esc(t) + "</p>";
}
function factList(facts) {
  return (
    "<ul>" + facts.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul>"
  );
}
function topic(i, content) {
  return (
    '<section class="topic"><span class="topic-icon">' +
    icon(symbols[i]) +
    "</span><div><h3>" +
    labels[i] +
    "</h3>" +
    content +
    "</div></section>"
  );
}
function theory(c) {
  return (
    topic(0, prose(c.classification)) +
    topic(1, prose(c.production)) +
    topic(2, prose(c.regions))
  );
}
function productArt(item, detail = false) {
  const frame = detail ? "detailart" : "art";
  const url = item && photoFor(item);
  if (!url) {
    return '<div class="' + frame + ' no-photo"><span>' + icon("book") +
      "<small>Нужно фото этикетки</small></span></div>";
  }
  return '<div class="' + frame + ' shelf-art photo-art" style="--tone:' +
    esc(categories[item.category].tone) + '"><img class="shelf-photo bottle-photo" alt="' +
    esc(item.name) + '" src="' + esc(url) + '" loading="lazy"></div>';
}
function product(item) {
  const flag = progress.review.includes(item.id);
  return (
    '<a class="product" href="#/bottle/' +
    item.id +
    '">' +
    productArt(item) +
    (flag
      ? '<span class="tag" aria-label="В повторении">' +
        icon("repeat") +
        "</span>"
      : "") +
    '<div class="catinfo"><h3>' +
    esc(item.name) +
    '</h3><div class="meta">' +
    esc(item.style) +
    "</div></div></a>"
  );
}
function categoryView(c) {
  const all = items.filter((x) => x.category === c.id),
    groups = [...new Set(all.map((i) => i.group).filter(Boolean))];
  const group = subgroups[c.id] || "";
  const subset = group
    ? all.filter((x) => (x.group || "Остальные") === group)
    : all;
  if (groups.length && all.some((x) => !x.group)) groups.push("Остальные");
  return (
    crumb(esc(c.name)) +
    '<div class="pagehero"><div><div class="eyebrow">Категория</div><h1 class="title">' +
    esc(c.name) +
    '</h1><span class="small">' +
    plural(all.length) +
    '</span></div><div class="actions"><a class="secondary" href="#/exam/' +
    c.id +
    '">' +
    icon("exam") +
    'Экзамен по категории</a></div></div><details class="theory"><summary>Конспект по категории</summary>' +
    theory(c) +
    sources(c.sources) +
    "</details>" +
    (groups.length > 1
      ? '<div class="filters">' +
        ["", ...groups]
          .map(
            (g) =>
              '<button class="chip ' +
              (g === group ? "active" : "") +
              '" aria-pressed="' +
              (g === group) +
              '" data-group="' +
              esc(g) +
              '">' +
              esc(g || "Все позиции") +
              "</button>",
          )
          .join("") +
        "</div>"
      : "") +
    '<div class="grid">' +
    subset.map(product).join("") +
    "</div>" +
    footer()
  );
}
function photoLabel(item) {
  return ownPhotos.has(item.id)
    ? "Фото с твоей полки"
    : item.photo
      ? item.photoCredit || "Фотография выпуска"
      : "";
}
function bottle(item) {
  const c = categories[item.category],
    saved = progress.review.includes(item.id);
  const refs = [
    ...item.lesson.sources,
    ...item.sources,
    ...(item.photoSource && !ownPhotos.has(item.id)
      ? [{ title: "Источник фотографии", url: item.photoSource }]
      : []),
  ];
  return (
    crumb(
      '<a href="#/category/' + c.id + '">' + esc(c.name) + "</a>",
      "Карточка",
    ) +
    '<div class="detail-layout"><aside class="product-intro"><div>' +
    productArt(item, true) +
    '<p class="pic-type">' +
    photoLabel(item) +
    (photoFor(item) ? ' · <button class="enlarge-photo" data-enlarge="' +
      item.id + '">Увеличить фото</button>' : '') +
    "</p>" +
    photoControl(item) +
    '</div><div class="introcopy"><span class="style">' +
    esc(item.style) +
    '</span><h1 class="title">' +
    esc(item.name) +
    "</h1>" +
    (item.menuName && norm(item.name) !== norm(item.menuName)
      ? '<p class="menu-alias">' + esc(item.menuName) + "</p>"
      : "") +
    '<div class="origin">' +
    icon("pin") +
    esc(item.origin) +
    '</div><div class="actions"><button class="primary" data-test-one="' +
    item.id +
    '">' +
    icon("exam") +
    'Проверить себя</button><button class="secondary" data-remember="' +
    item.id +
    '" aria-pressed="' +
    saved +
    '">' +
    icon(saved ? "check" : "repeat") +
    (saved ? "В повторении" : "В повторение") +
    '</button></div></div></aside><div><section class="contentcard"><h2>Об этой бутылке</h2>' +
    (item.uncertain
      ? '<div class="note">Уточни версию по этикетке на смене.</div>'
      : "") +
    theory(item.lesson) +
    topic(3, prose(item.history)) +
    topic(4, factList(item.facts)) +
    sources(refs) +
    '</section><details class="theory"><summary>Конспект по категории · ' + esc(c.name) +
    '</summary>' + theory(c) + sources(c.sources) + '</details></div></div>'
  );
}
function photoControl(item) {
  if (!photoDb) return "";
  return (
    '<label class="photo-control">' +
    (ownPhotos.has(item.id)
      ? "Заменить своё фото"
      : item.photo
        ? "Фото с моей полки"
        : "Добавить фото бутылки") +
    '<input type="file" accept="image/*" data-local-photo="' +
    item.id +
    '"></label>'
  );
}
async function setLocalPhoto(input) {
  const file = input.files?.[0],
    id = input.dataset.localPhoto;
  if (!file || !idMap.has(id) || !photoDb) return;
  const local = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = local;
    await img.decode();
    const scale = Math.min(
      1,
      768 / Math.max(img.naturalWidth, img.naturalHeight),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.84),
    );
    if (!blob) throw new Error("image");
    await new Promise((resolve, reject) => {
      const tx = photoDb.transaction("photos", "readwrite");
      tx.objectStore("photos").put(blob, id);
      tx.oncomplete = resolve;
      tx.onerror = reject;
      tx.onabort = reject;
    });
    if (ownPhotos.has(id)) URL.revokeObjectURL(ownPhotos.get(id));
    ownPhotos.set(id, URL.createObjectURL(blob));
    render();
    notify("Фото сохранено на этом устройстве");
  } catch {
    notify("Не удалось сохранить снимок. Попробуй JPEG или PNG.");
  } finally {
    URL.revokeObjectURL(local);
    input.value = "";
  }
}
function loadLocalPhotos() {
  try {
    const open = indexedDB.open("jackson-shelf-photos", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("photos");
    open.onsuccess = () => {
      photoDb = open.result;
      const tx = photoDb.transaction("photos"),
        cursor = tx.objectStore("photos").openCursor();
      cursor.onsuccess = () => {
        const c = cursor.result;
        if (c) {
          if (idMap.has(c.key) && c.value instanceof Blob)
            ownPhotos.set(c.key, URL.createObjectURL(c.value));
          c.continue();
        }
      };
      tx.oncomplete = () => {
        if (
          currentPath().startsWith("/bottle/") ||
          (ownPhotos.size && !currentPath().startsWith("/search"))
        )
          render();
      };
    };
  } catch {}
}
function review() {
  const list = progress.review.map((id) => idMap.get(id)).filter(Boolean);
  return (
    crumb("Повторение") +
    '<h1 class="title">Повторение</h1><p class="pagelead">Здесь собраны бутылки, которые ты сохранил, и билеты с пропущенными пунктами ответа.</p>' +
    (list.length
      ? '<div class="actions repeatnote"><button class="primary" data-action="repeat-exam">' +
        icon("play") +
        'Проверить себя</button><span class="small">' +
        plural(list.length) +
        '</span></div><div class="grid">' +
        list.map(product).join("") +
        "</div>"
      : '<div class="empty"><h2 class="subtitle">Полка пока пуста</h2><p class="muted">Открой карточку и нажми «В повторение», чтобы вернуться к ней позже.</p><a class="secondary" href="#/">Открыть каталог</a></div>')
  );
}
function norm(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zа-я0-9]+/g, " ")
    .trim();
}
function searchResults(q) {
  const words = norm(q).split(" ").filter(Boolean);
  const result = items.filter((i) => {
    const blob = norm(
      [
        i.name,
        i.menuName,
        i.style,
        i.origin,
        i.group,
        categories[i.category].name,
      ].join(" "),
    );
    const compact = blob.replaceAll(" ", "");
    return words.every((w) => blob.includes(w) || compact.includes(w));
  });
  return (
    '<p class="small" role="status">' +
    plural(result.length) +
    "</p>" +
    (result.length
      ? '<div class="grid">' + result.map(product).join("") + "</div>"
      : '<div class="empty">Попробуй часть названия, страну или категорию.</div>')
  );
}
function searchPage() {
  return (
    crumb("Поиск") +
    '<h1 class="title">Найти бутылку</h1><label class="searchfield"><span class="labelonly">Название, категория или страна</span>' +
    icon("search") +
    '<input id="lookup" type="search" placeholder="Например, Джеймсон или Ирландия" value="' +
    esc(searchText) +
    '" autocomplete="off"></label><div id="matches">' +
    searchResults(searchText) +
    "</div>"
  );
}
function options(cats, sel) {
  return (
    '<option value="">Вся барная карта</option>' +
    cats
      .map(
        (c) =>
          '<option value="' +
          c.id +
          '" ' +
          (c.id === sel ? "selected" : "") +
          ">" +
          esc(c.name) +
          " · " +
          c.count +
          "</option>",
      )
      .join("")
  );
}
function examSetup(sel) {
  const ongoing =
    progress.session && progress.session.index < progress.session.ids.length;
  return (
    '<div class="narrow">' +
    crumb("Экзамен") +
    '<div class="eyebrow">Устная тренировка</div><h1 class="title">Экзамен у стойки</h1><p class="pagelead">Тебе выпадет бутылка из меню. Ответь вслух, открой разбор и отметь, что удалось вспомнить.</p>' +
    (ongoing
      ? '<div class="note">Есть незаконченная тренировка. <a class="quiet" href="#/exam/ticket">Продолжить</a></div>'
      : "") +
    '<form class="contentcard setup" id="examform"><label class="field">Какие позиции повторим?<select name="category">' +
    options(Object.values(categories), sel) +
    '</select></label><label class="field">Билетов в тренировке<select name="length"><option value="1">Один билет</option><option value="3">Три билета</option><option value="5" selected>Пять билетов</option><option value="10">Десять билетов</option></select></label><p class="small" id="available"></p><button class="primary" type="submit">' +
    icon("play") +
    (ongoing ? "Начать новую тренировку" : "Вытянуть билет") +
    "</button></form></div>"
  );
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function startExam(pool, n) {
  const ids = shuffle([...new Set(pool.flatMap(currentIds))]).slice(0, n);
  if (!ids.length) return;
  progress.session = { ids, index: 0, scores: [], revealed: false, mask: 0 };
  save();
  goto("/exam/ticket");
}
function answerParts(item) {
  const c = item.lesson;
  return [
    prose(c.classification),
    prose(c.production),
    prose(c.regions),
    prose(item.history),
    factList(item.facts),
  ];
}
function examTicket() {
  const s = progress.session;
  if (!s) return examSetup("");
  if (s.index >= s.ids.length) return results(s);
  const item = idMap.get(s.ids[s.index]),
    parts = s.revealed ? answerParts(item) : [];
  const prompt = s.revealed
    ? '<h2>Что прозвучало в ответе?</h2><p class="small">Отметь пункты, которые вспомнил до подсказки. Для последнего достаточно одного факта.</p><div class="checklist">' +
      labels
        .map(
          (v, i) =>
            '<label class="checkrow"><input type="checkbox" data-point="' +
            i +
            '" ' +
            (s.mask & (1 << i) ? "checked" : "") +
            "><span><strong>" +
            v +
            "</strong>" +
            parts[i] +
            "</span></label>",
        )
        .join("") +
      '</div><div class="actions"><button class="primary" data-action="grade">' +
      (s.index + 1 === s.ids.length
        ? "Завершить тренировку"
        : "Следующий билет") +
      "</button></div>"
    : '<h2>Расскажи о бутылке</h2><ol class="prompts">' +
      questions.map((q) => "<li>" + q + "</li>").join("") +
      '</ol><div class="actions"><button class="primary" data-action="reveal">' +
      icon("book") +
      "Сверить ответ</button></div>";
  return (
    '<div class="narrow">' +
    crumb('<a href="#/exam">Экзамен</a>', "Билет") +
    '<div class="examhead"><span>Билет ' +
    (s.index + 1) +
    " из " +
    s.ids.length +
    '</span><span>Устный ответ</span></div><div class="track"><span style="width:' +
    ((s.index + 1) / s.ids.length) * 100 +
    '%"></span></div><div class="exam-question">' +
    productArt(item, true) +
    '<div><div class="eyebrow">' +
    esc(categories[item.category].name) +
    "</div><h1>" +
    esc(item.name) +
    '</h1></div></div><div class="contentcard">' +
    prompt +
    "</div></div>"
  );
}
function bits(mask) {
  return labels.reduce((cnt, _, i) => cnt + Number(!!(mask & (1 << i))), 0);
}
function grade() {
  const s = progress.session;
  if (!s || !s.revealed || s.index >= s.ids.length) return;
  const id = s.ids[s.index],
    mask = s.mask;
  progress.review = progress.review.filter((k) => k !== id);
  if (mask !== 31) progress.review.push(id);
  progress.ratings[id] = mask;
  s.scores.push(mask);
  s.index++;
  s.mask = 0;
  s.revealed = false;
  save();
  render(true);
}
function results(s) {
  const total = s.scores.reduce((a, m) => a + bits(m), 0),
    miss = labels.filter((_, i) => s.scores.some((m) => !(m & (1 << i))));
  return (
    '<div class="narrow">' +
    crumb("Итоги") +
    '<div class="eyebrow">Тренировка завершена</div><h1 class="title">' +
    total +
    " из " +
    s.ids.length * 5 +
    '</h1><p class="pagelead">Столько пунктов ты вспомнил по своей оценке.</p><div class="contentcard"><h2>Твои билеты</h2><ul class="results">' +
    s.ids
      .map(
        (id, i) =>
          '<li><a href="#/bottle/' +
          id +
          '">' +
          esc(id === oldGambiniId ? "Gambini в ассортименте" : idMap.get(id).name) +
          "</a><span>" +
          bits(s.scores[i]) +
          " / 5</span></li>",
      )
      .join("") +
    "</ul>" +
    (miss.length
      ? '<p class="small">Темы для повторения: ' +
        miss.map((v) => v.toLowerCase()).join(", ") +
        ".</p>"
      : '<p class="small">В каждом билете прозвучали все пять пунктов.</p>') +
    '<div class="actions">' +
    (miss.length
      ? '<button class="primary" data-action="retry">Повторить сложные билеты</button>'
      : "") +
    '<a class="secondary" href="#/exam">Новая тренировка</a></div></div></div>'
  );
}
function installPage() {
  return (
    '<div class="narrow">' +
    crumb("На экран iPhone") +
    '<h1 class="title">На экран iPhone</h1><div class="contentcard"><h2>Добавить приложение</h2><ol class="note-list"><li>Открой ссылку на тренажёр в Safari и войди в аккаунт, если появится запрос.</li><li>В меню Safari нажми «Поделиться», затем «На экран „Домой“».</li><li>Если видишь переключатель «Открыть как веб-приложение», включи его и нажми «Добавить».</li></ol><p>Открой приложение с новой иконки при подключении к интернету, чтобы загрузить карточки и изображения.</p><p class="appstate" id="offline-state" role="status"></p><p class="small">Прогресс сохраняется на этом устройстве. Тренируйся из одной и той же иконки, чтобы все отметки были вместе.</p></div></div>'
  );
}
let offlineState = "Проверяю доступность офлайн…";
function setOffline(t) {
  offlineState = t;
  const a = document.querySelector("#offline-state");
  if (a) a.textContent = t;
}
function updateLength() {
  const f = document.querySelector("#examform");
  if (!f) return;
  const cat = f.elements.category.value,
    n = Number(f.elements.namedItem("length").value),
    available = cat ? categories[cat].count : items.length;
  document.querySelector("#available").textContent =
    "В этой тренировке " +
    plural(Math.min(n, available), ["билет", "билета", "билетов"]) +
    ". Бутылки не повторяются.";
}
function render(toTop = false) {
  const p = currentPath(),
    [kind, id] = p.split("/").filter(Boolean);
  let html;
  if (!kind) html = home();
  else if (kind === "category" && categories[id])
    html = categoryView(categories[id]);
  else if (kind === "bottle" && id === oldGambiniId)
    html = crumb('<a href="#/category/liqueur">Ликёры</a>', "Gambini") +
      '<h1 class="title">Gambini</h1><div class="grid">' +
      gambini.map(product).join("") + "</div>";
  else if (kind === "bottle" && idMap.has(id)) html = bottle(idMap.get(id));
  else if (kind === "exam")
    html = id === "ticket" ? examTicket() : examSetup(id);
  else if (kind === "review") html = review();
  else if (kind === "search") html = searchPage();
  else if (kind === "install") html = installPage();
  else if (kind === "photos") html = picturesView();
  else
    html =
      '<div class="empty"><h1 class="subtitle">Карточка не найдена</h1><a class="quiet" href="#/">К каталогу</a></div>';
  app.innerHTML = html;
  markNav(p);
  document.title =
    (app.querySelector("h1")?.textContent || "Каталог") + " · Джексон";
  updateLength();
  setOffline(offlineState);
  if (memoryOnly && !app.querySelector(".memory-note"))
    app.insertAdjacentHTML(
      "beforeend",
      '<p class="note memory-note">Хранилище браузера недоступно. Отметки сохраняются до закрытия страницы.</p>',
    );
  if (toTop) {
    window.scrollTo({ top: 0, behavior: "instant" });
    app.focus({ preventScroll: true });
  }
}
document.addEventListener("click", (e) => {
  if (e.target.closest(".skip")) {
    e.preventDefault();
    app.focus();
    return;
  }
  const btn = e.target.closest("button");
  if (!btn) return;
  const d = btn.dataset;
  if (d.enlarge) {
    const item = idMap.get(d.enlarge);
    const dialog = document.querySelector("#photo-viewer");
    const picture = dialog.querySelector("img");
    picture.src = photoFor(item);
    picture.alt = item.name;
    dialog.querySelector("h2").textContent = item.name;
    dialog.showModal();
    return;
  }
  if (d.action === "shelves") {
    document.getElementById("shelves")?.scrollIntoView();
    return;
  }
  if (d.action === "search") {
    goto("/search");
    setTimeout(() => document.getElementById("lookup")?.focus(), 50);
    return;
  }
  if (d.filter !== undefined) {
    chosenFilter = Number(d.filter);
    const top = document.getElementById("shelves")?.getBoundingClientRect().top;
    render();
    if (top !== undefined)
      window.scrollBy(
        0,
        document.getElementById("shelves").getBoundingClientRect().top - top,
      );
    return;
  }
  if (d.group !== undefined) {
    subgroups[currentPath().split("/")[2]] = d.group;
    render();
    return;
  }
  if (d.remember) {
    const id = d.remember,
      has = progress.review.includes(id);
    progress.review = has
      ? progress.review.filter((x) => x !== id)
      : [...progress.review, id];
    save();
    render();
    notify(has ? "Убрано из повторения" : "Добавлено в повторение");
    return;
  }
  if (d.testOne) {
    startExam([d.testOne], 1);
    return;
  }
  if (d.action === "repeat-exam") {
    startExam(progress.review, Math.min(5, progress.review.length));
    return;
  }
  if (d.action === "retry") {
    const s = progress.session;
    startExam(
      s.ids.filter((_, i) => s.scores[i] !== 31),
      s.ids.length,
    );
    return;
  }
  if (d.action === "reveal") {
    progress.session.revealed = true;
    save();
    render(true);
    return;
  }
  if (d.action === "grade") grade();
});
document.addEventListener("change", (e) => {
  if (e.target.hasAttribute("data-local-photo")) {
    setLocalPhoto(e.target);
    return;
  }
  if (e.target.hasAttribute("data-point") && progress.session?.revealed) {
    const bit = 1 << Number(e.target.dataset.point);
    progress.session.mask = e.target.checked
      ? progress.session.mask | bit
      : progress.session.mask & ~bit;
    save();
  }
  if (e.target.closest("#examform")) updateLength();
});
document.addEventListener("input", (e) => {
  if (e.target.id === "lookup") {
    searchText = e.target.value;
    document.querySelector("#matches").innerHTML = searchResults(searchText);
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id === "examform") {
    e.preventDefault();
    const f = e.target.elements,
      cat = f.category.value;
    startExam(
      items.filter((i) => !cat || i.category === cat).map((i) => i.id),
      Number(f.namedItem("length").value),
    );
  }
});
window.addEventListener("hashchange", () => render(true));
document.querySelector(".search-icon").innerHTML = icon("search");
render();
loadLocalPhotos();
if (
  !window.INLINE_ASSETS &&
  "serviceWorker" in navigator &&
  /^https?:$/.test(location.protocol)
) {
  navigator.serviceWorker
    .register("./sw.js")
    .then((reg) => {
      const ready = () =>
        setOffline(
          "Карточки и изображения сохранены для занятий без интернета.",
        );
      const track = (w) => {
        if (w)
          w.addEventListener("statechange", () => {
            if (w.state === "activated") ready();
            if (w.state === "redundant" && !reg.active)
              setOffline(
                "Офлайн-копия не загрузилась. Открой приложение ещё раз при устойчивом подключении.",
              );
          });
      };
      track(reg.installing);
      reg.addEventListener("updatefound", () => track(reg.installing));
      navigator.serviceWorker.ready.then(ready);
    })
    .catch(() => setOffline("Офлайн-копия недоступна в этом браузере."));
} else {
  setOffline(
    window.INLINE_ASSETS
      ? "Все карточки и изображения находятся внутри этого файла."
      : "Для сохранения офлайн-копии открой приложение в Safari по HTTPS.",
  );
}
