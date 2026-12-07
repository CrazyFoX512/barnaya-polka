"use strict";

const { categories, items } = window.CATALOG;
const venueData = window.VENUE_DATA;
categories.chacha = {id:"chacha",name:"Чача",family:1,tone:"#68704b",sources:[],cover:"chacha-askaneli-premium"};
items.push(...venueData.items);
const venues = venueData.venues;
let venueId = "";
try { venueId = localStorage.getItem("bar-shelf.venue") || ""; } catch {}
if (!venues.some(venue => venue.id === venueId)) venueId = "";
const venueSets = new Map(venues.map(venue => [venue.id, new Set(venue.items)]));
function activeVenueItems() {
  const members = venueSets.get(venueId);
  return members ? items.filter(item => members.has(item.id)) : items;
}
function examBeerFormats(item, selectedVenue = venueId) {
  const formats = venues.filter(v => (!selectedVenue || v.id === selectedVenue) && venueSets.get(v.id).has(item.id))
    .map(v => v.service?.[item.id]).filter(Boolean);
  return [...new Set(formats.length ? formats : [venueData.metadata[item.id]?.serve].filter(Boolean))];
}
function venueSelector(requireVenue = false, choices = venues) {
  const selected = choices.some(v => v.id === venueId);
  const empty = requireVenue
    ? (selected ? '' : '<option value="" disabled selected>Выбери точку</option>')
    : '<option value="">Все точки</option>';
  return '<label class="venue-select"><span>Точка</span><select data-venue>' +
    empty + choices.map(v => '<option value="' + esc(v.id) + '"' + (v.id === venueId ? ' selected' : '') + '>' +
      esc(v.name) + '</option>').join('') + '</select></label>';
}
document.addEventListener("change", event => {
  if (!event.target.matches("select[data-venue]")) return;
  venueId = event.target.value;
  try { localStorage.setItem("bar-shelf.venue", venueId); } catch {}
  subgroups = {};
  render();
});
function servingGroup(item) {
  if (item.category !== 'beer') return item.group;
  const formats = examBeerFormats(item);
  if (formats.length === 1) return formats.includes('draft') ? 'Разливное пиво' : 'Бутылочное пиво';
  return formats.length > 1 ? 'Бутылочное и разливное' : item.group;
}
const app = document.querySelector("#content");
for (const c of Object.values(categories)) c.count = items.filter(i => i.category === c.id).length;
const idMap = new Map(items.map((item) => [item.id, item]));
const redirects = new Map(Object.entries(window.BOTTLE_REDIRECTS || {}));
const retiredBottles = new Set(["liqueur-4873be410", ...(window.RETIRED_BOTTLES || [])]);
function currentBottleId(id) {
  const target = redirects.get(id) || id;
  return idMap.has(target) ? target : null;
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
function ticketRanges(session) {
  const count = session.ids.length;
  const size = session.ticketSize;
  let lengths = session.ticketLengths;
  if (!Array.isArray(lengths) || !lengths.every(n => Number.isInteger(n) && n > 0 && n <= 10) ||
      lengths.reduce((sum, n) => sum + n, 0) !== count) {
    const uniform = Number.isInteger(size) && size > 0 && size <= 10 && count % size === 0 ? size : 1;
    lengths = Array(count / uniform).fill(uniform);
  }
  let start = 0;
  return lengths.map((length, i) => {
    const range = {start, length, number: i + 1};
    start += length;
    return range;
  });
}
function restoreSession(s) {
  if (!s || !Array.isArray(s.ids) || !s.ids.length || !s.ids.every(id => typeof id === 'string') ||
      !Number.isInteger(s.index) || s.index < 0 || s.index > s.ids.length ||
      !Array.isArray(s.scores) || s.scores.length !== s.index ||
      !s.scores.every(n => Number.isInteger(n) && n >= 0 && n <= 31)) return null;
  const ids = [], ticketLengths = [], questionSlots = [];
  for (const ticket of ticketRanges(s)) {
    const chosen = new Set();
    const before = ids.length;
    for (let position = 0; position < ticket.length; position++) {
      const index = ticket.start + position;
      const id = currentBottleId(s.ids[index]);
      // Keep every recorded score. Skip withdrawn questions and duplicate bottles
      // created by a merge only in the unanswered part of this ticket.
      if (index >= s.index && (!id || chosen.has(id))) {
        if (index === s.index) { s.mask = 0; s.revealed = false; }
        continue;
      }
      if (id) chosen.add(id);
      ids.push(id || s.ids[index]);
      questionSlots.push(s.questionSlots?.[index] ?? s.slots?.[position] ?? null);
    }
    if (ids.length > before) ticketLengths.push(ids.length - before);
  }
  if (!ids.length) return null;
  return {...s, ids, ticketLengths, questionSlots, venue: s.venue ?? '',
    mask: Number.isInteger(s.mask) ? s.mask & 31 : 0,
    verdict: ["pass", "fail"].includes(s.verdict) ? s.verdict : null};
}
try {
  const saved = JSON.parse(localStorage.getItem(key) || "null");
  if (saved && typeof saved === "object") {
    if (Array.isArray(saved.review))
      progress.review = [...new Set(saved.review.map(currentBottleId).filter(Boolean))];
    for (const [oldId, score] of Object.entries(saved.ratings || {})) {
      const id = currentBottleId(oldId);
      if (id && Number.isInteger(score) && score >= 0 && score <= 31 &&
          (oldId === id || !Object.hasOwn(progress.ratings, id))) progress.ratings[id] = score;
    }
    progress.session = restoreSession(saved.session);
    if (Array.isArray(saved.jacksonOrder)) progress.jacksonOrder = saved.jacksonOrder;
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
  const shelf = activeVenueItems().filter(i => i.category === c.id);
  const member =
    shelf.find((i) => i.id === c.cover && photoFor(i)) ||
    shelf.find((i) => photoFor(i));
  return (
    '<a class="cat" href="#/category/' +
    c.id +
    '">' +
    productArt(member) +
    '<div class="catinfo"><h3>' +
    esc(c.name) +
    "</h3><span>" +
    plural(shelf.length) +
    "</span></div></a>"
  );
}
function home() {
  const shelf = activeVenueItems();
  const cats = Object.values(categories).filter(
    (c) => shelf.some(i => i.category === c.id) && (!chosenFilter || c.family === chosenFilter),
  );
  return (
    '<section class="hero"><div class="hero-copy"><div class="eyebrow">Тренажёр бармена</div><h1>Барная <em>полка</em></h1><p>Выбери свою точку, изучи напитки из её меню и потренируй устный ответ перед экзаменом.</p><div class="hero-actions"><a class="primary" href="#/exam">' +
    icon("play") +
    'Начать экзамен</a><button class="quiet" data-action="shelves">К категориям</button></div></div></section><section id="shelves" class="section"><div class="sectionhead"><h2>Категории <span class="count">' +
    cats.length +
    "</span></h2>" +
    finder() +
    '</div>' + venueSelector() + '<div class="filters" aria-label="Группа напитков">' +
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
    plural(activeVenueItems().length) +
    ' в учебной карте</span>' +
    (missingCount ? '<a href="#/photos">Фото для сверки · ' + missingCount + '</a>' : '') +
    '<a href="#/labels">Сверка этикеток</a><a href="#/books">Книги и источники</a><a href="#/install">На экран iPhone</a></div>'
  );
}
function pendingPictures() {
  return activeVenueItems().filter((item) => !photoFor(item));
}
function picturesView() {
  const missing = pendingPictures();
  const title = crumb("Фото для сверки") + '<h1 class="title">Фото для сверки</h1>';
  if (!missing.length)
    return title + '<div class="empty">У всех позиций есть фотография.</div>';
  return (
    title + '<p class="pagelead">Открой позицию, чтобы добавить снимок этикетки. Для разливного пива подойдёт маркировка крана или кега. Снимок появится в каталоге на этом устройстве.</p><p class="small">' +
    plural(missing.length) +
    "</p>" +
    '<div class="grid">' + missing.map(product).join("") + "</div>"
  );
}
function sources(entries) {
  if (!entries?.length) return "";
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
function isDraftOnly(item) {
  if (item?.category !== "beer") return false;
  const formats = examBeerFormats(item);
  return formats.length === 1 && formats[0] === "draft";
}
function productArt(item, detail = false) {
  const frame = detail ? "detailart" : "art";
  const url = item && photoFor(item);
  if (!url) {
    return '<div class="' + frame + ' no-photo"><span>' + icon("book") +
      "<small>" + (isDraftOnly(item) ? "Разливное пиво · фото крана" : "Нужно фото этикетки") + "</small></span></div>";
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
  const all = activeVenueItems().filter((x) => x.category === c.id),
    groups = [...new Set(all.map(servingGroup).filter(Boolean))];
  const group = subgroups[c.id] || "";
  const subset = group
    ? all.filter((x) => (servingGroup(x) || "Остальные") === group)
    : all;
  if (groups.length && all.some((x) => !servingGroup(x))) groups.push("Остальные");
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
    categoryReading(c) +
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
    ...bottleMenuSources(item),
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
    '</div><p class="small">' + esc(venues.filter(v => venueSets.get(v.id).has(item.id)).map(v => v.name).join(' · ')) +
    '</p><div class="actions"><button class="primary" data-test-one="' +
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
    '</button></div></div></aside><div>' +
    (item.dossier?.length ? '<section class="contentcard bottle-dossier"><h2>Подробный разбор</h2>' +
      dossierNotes(item) + '</section>' : '') +
    '<section class="contentcard"><h2>Ответ по билету</h2>' +
    (item.uncertain
      ? '<div class="note">Уточни версию по этикетке на смене.</div>'
      : "") +
    theory(item.lesson) +
    topic(3, prose(item.history)) +
    topic(4, factList(item.facts)) +
    bottleReading(item) + sources(refs) +
    '</section><details class="theory"><summary>Конспект по категории · ' + esc(c.name) +
    '</summary>' + categoryReading(c) + sources(c.sources) + '</details></div></div>'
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
        : isDraftOnly(item) ? "Добавить фото крана" : "Добавить фото бутылки") +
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
          const id = currentBottleId(c.key);
          if (id && c.value instanceof Blob && (id === c.key || !ownPhotos.has(id))) {
            if (ownPhotos.has(id)) URL.revokeObjectURL(ownPhotos.get(id));
            ownPhotos.set(id, URL.createObjectURL(c.value));
          }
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
  const members = venueSets.get(venueId);
  const list = progress.review.map((id) => idMap.get(id)).filter(item => item && (!members || members.has(item.id)));
  return (
    crumb("Повторение") +
    '<h1 class="title">Повторение</h1><p class="pagelead">Здесь собраны бутылки, которые ты сохранил, и билеты с пропущенными пунктами ответа.</p>' +
    (progress.review.length ? venueSelector(true) : '') +
    (list.length
      ? '<div class="actions repeatnote"><button class="primary" data-action="repeat-exam"' + (members ? '' : ' disabled') + '>' +
        icon("play") +
        'Проверить себя</button><span class="small">' +
        plural(list.length) +
        '</span></div><div class="grid">' +
        list.map(product).join("") +
        "</div>"
      : '<div class="empty"><h2 class="subtitle">' + (progress.review.length ? 'Для этой точки пока нет сохранённых позиций' : 'Полка пока пуста') + '</h2><p class="muted">Открой карточку и нажми «В повторение», чтобы вернуться к ней позже.</p><a class="secondary" href="#/">Открыть каталог</a></div>')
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
  const result = activeVenueItems().filter((i) => {
    const blob = norm(
      [
        i.name,
        i.menuName,
        ...(i.aliases || []),
        i.style,
        i.origin,
        servingGroup(i),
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
const examGroups = [
  { key: "spirits", name: "Крепкие напитки", count: 3 },
  { key: "aperitif", name: "Вермут, портвейн, херес, ликёр, биттер или настойка", count: 1 },
  { key: "white", name: "Белое тихое вино", count: 1 },
  { key: "red", name: "Красное тихое вино", count: 1 },
  { key: "champagne", name: "Шампанское", count: 1 },
  { key: "sparkling", name: "Прочее игристое вино", count: 1 },
  { key: "packaged", name: "Бутылочное или баночное пиво", count: 1 },
  { key: "draft", name: "Разливное пиво", count: 1 },
];
function examGroup(item) {
  const {category} = item;
  if (categories[category].family === 1 || (category === "bitter" && /абсент/i.test(item.style))) return "spirits";
  if (["vermouth", "fortified", "liqueur", "bitter", "tincture"].includes(category)) return "aperitif";
  if (category === "champagne" || category === "sparkling") return category;
  if (category === "wine") return window.VENUE_DATA?.metadata?.[item.id]?.color;
}
function examAssortment() {
  return venueSets.has(venueId) ? activeVenueItems().filter(i => !venueData.metadata[i.id]?.nonAlcoholic) : [];
}
function examPools(assortment) {
  const byGroup = new Map(examGroups.map(group => [group.key, []]));
  for (const item of new Map(assortment.map(item => [item.id, item])).values()) {
    if (window.VENUE_DATA?.metadata?.[item.id]?.nonAlcoholic) continue;
    if (item.category === "beer") {
      for (const format of new Set(examBeerFormats(item))) byGroup.get(format)?.push(item);
    } else {
      byGroup.get(examGroup(item))?.push(item);
    }
  }
  // Reserve the only draft beer if that same product is sold in bottles, too.
  const draft = byGroup.get("draft");
  if (draft.length === 1) byGroup.set("packaged", byGroup.get("packaged").filter(i => i.id !== draft[0].id));
  return examGroups.map(group => ({...group, pool: byGroup.get(group.key)}));
}
function examSetup(sel) {
  const session = progress.session;
  const ongoing = session && session.index < session.ids.length;
  const localItems = examAssortment();
  const options = Object.values(categories).filter(c => localItems.some(i => i.category === c.id)).map(c =>
    '<option value="' + esc(c.id) + '" ' + (sel === c.id ? "selected" : "") + '>' + esc(c.name) + '</option>'
  );
  const intro = '<div class="narrow">' + crumb("Экзамен") +
    '<h1 class="title">Устный экзамен</h1><p class="pagelead">Ответь вслух по каждой позиции. После ответа экзаменатор открывает разбор и отмечает, какие пункты прозвучали.</p>' +
    (session ? '<div class="note"><a class="quiet" href="#/exam/ticket">' +
      (ongoing ? "Продолжить начатый экзамен" : "Открыть последний результат") + '</a></div>' : "") +
    venueSelector(true);
  if (!venueSets.has(venueId)) return intro + '</div>';
  return intro + '<form class="contentcard setup" id="examform">' +
    '<label class="field">Формат<select name="category"><option value="">Экзамен по меню точки</option>' +
    (options.length ? '<optgroup label="Тренировка по одной категории">' + options.join("") + '</optgroup>' : '') +
    '</select></label><label class="field"><span id="exam-count-label">Количество билетов</span><select name="length">' +
    [1,2,3,4,5].map(n => '<option value="' + n + '">' + n + '</option>').join("") +
    '</select></label><div id="available"></div><button class="primary" type="submit">' + icon("play") +
    (ongoing ? "Начать новый экзамен" : "Начать") + '</button></form></div>';
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function openExam(ids, slots = null, selectedVenue = venueId) {
  const members = venueSets.get(selectedVenue);
  if (!members || !ids.length || !ids.every(id => members.has(id))) return;
  progress.session = { ids, index: 0, venue: selectedVenue, ticketSize: slots?.length || 1, slots, scores: [], revealed: false, mask: 0, verdict: null };
  save();
  goto("/exam/ticket");
}
function startExam(pool, n, selectedVenue = venueId) {
  const members = venueSets.get(selectedVenue);
  if (!members) return;
  const ids = shuffle([...new Set(pool.map(currentBottleId).filter(id => members.has(id)))]).slice(0, n);
  openExam(ids, null, selectedVenue);
}
function startMenuExam(assortment, count, allowPartial) {
  if (!venueSets.has(venueId) || !Number.isInteger(count) || count < 1 || count > 5) return;
  const menuExam = venues.find(v => v.id === venueId)?.menuExam;
  if (menuExam) {
    const {tickets, slots} = menuExam;
    let order = progress.jacksonOrder;
    if (!Array.isArray(order) || order.length !== tickets.length || new Set(order).size !== tickets.length ||
        !order.every(i => Number.isInteger(i) && i >= 0 && i < tickets.length)) {
      order = shuffle(tickets.map((_, i) => i));
    }
    const ids = [];
    for (let i = 0; i < count; i++) {
      const next = order.shift();
      ids.push(...tickets[next]);
      order.push(next);
    }
    progress.jacksonOrder = order;
    openExam(ids, slots);
    return;
  }
  const groups = examPools(assortment);
  if (!allowPartial && groups.some(g => g.pool.length < g.count)) return;
  const uses = new Map();
  const ids = [];
  for (let ticket = 0; ticket < count; ticket++) {
    const chosen = new Set();
    for (const group of groups) {
      // Draw the least-used bottles first. Shuffle ties so the next exam is fresh.
      const candidates = shuffle(group.pool.filter(item => !chosen.has(item.id)));
      candidates.sort((a, b) => (uses.get(a.id) || 0) - (uses.get(b.id) || 0));
      let draw = candidates;
      if (group.key === "spirits") {
        const kinds = new Set();
        const diverse = candidates.filter(item => {
          if (kinds.has(item.category)) return false;
          kinds.add(item.category);
          return true;
        });
        draw = [...diverse, ...candidates.filter(item => !diverse.includes(item))];
      }
      for (const item of draw.slice(0, group.count)) {
        ids.push(item.id);
        chosen.add(item.id);
        uses.set(item.id, (uses.get(item.id) || 0) + 1);
      }
    }
  }
  const slots = groups.flatMap(g => Array(Math.min(g.count, g.pool.length)).fill(g.key));
  openExam(ids, slots);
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
  const tickets = ticketRanges(s);
  const ticket = tickets.find(t => s.index < t.start + t.length);
  const position = s.index - ticket.start + 1;
  let slotKey = s.questionSlots?.[s.index] ?? s.slots?.[position - 1];
  if (item.category === "beer" && slotKey) {
    const formats = examBeerFormats(item, s.venue);
    if (formats.length === 1) slotKey = formats[0];
  }
  const slot = examGroups.find(g => g.key === slotKey);
  const categoryLabel = item.category === "beer" && slot ? slot.name : categories[item.category].name;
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
        ? "Завершить экзамен"
        : position === ticket.length ? "Следующий билет" : "Следующая позиция") +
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
    ticket.number + (s.venue === "jackson" && s.slots ? "" : " из " + tickets.length) +
    '</span><span>Позиция ' + position + ' из ' + ticket.length + '</span></div><div class="track"><span style="width:' +
    ((s.index + 1) / s.ids.length) * 100 +
    '%"></span></div><div class="exam-question">' +
    productArt(item, true) +
    '<div><div class="eyebrow">' +
    esc(categoryLabel) +
    "</div><h1>" +
    esc(item.name) +
    '</h1></div></div><div class="contentcard">' +
    prompt + (s.revealed && item.dossier?.length ? '<details class="reading exam-dossier"><summary>Подробный разбор этой позиции</summary>' + dossierNotes(item) + '</details>' : '') +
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
function missedBottles(session) {
  return session.ids.filter((id, i) => idMap.has(id) && session.scores[i] !== 31);
}
function practiceSetup(bottleId) {
  const session = progress.session;
  const item = idMap.get(currentBottleId(bottleId));
  const ids = bottleId ? (item ? [item.id] : []) : (session ? missedBottles(session) : []);
  const choices = venues.filter(v => ids.some(id => venueSets.get(v.id).has(id)));
  if (!choices.length) return examSetup('');
  const count = new Set(ids.filter(id => venueSets.get(venueId)?.has(id))).size;
  const action = item ? 'data-test-one="' + esc(item.id) + '"' : 'data-action="start-retry"';
  return '<div class="narrow">' + crumb("Экзамен") + '<h1 class="title">' +
    (item ? esc(item.name) : 'Повторить сложные позиции') + '</h1>' + venueSelector(true, choices) +
    (count ? '<p class="small">В тренировке ' + plural(count) + '.</p>' : '') +
    '<button class="primary" ' + action + (count ? '' : ' disabled') + '>Начать</button></div>';
}
function results(s) {
  const total = s.scores.reduce((sum, mask) => sum + bits(mask), 0);
  const max = s.ids.length * labels.length;
  const percent = Math.round(100 * total / max);
  const retryIds = missedBottles(s);
  const tickets = ticketRanges(s).map(ticket => {
    const rows = s.ids.slice(ticket.start, ticket.start + ticket.length).map((id, offset) => {
      const item = idMap.get(id);
      const title = item ? '<a href="#/bottle/' + esc(id) + '">' + esc(item.name) + '</a>' :
        '<span>Позиция из прежнего меню</span>';
      return '<li>' + title + '<span>' + bits(s.scores[ticket.start + offset]) + ' / ' + labels.length + '</span></li>';
    });
    return '<details class="exam-breakdown"><summary>Билет ' + ticket.number +
      '</summary><ul class="results">' + rows.join('') + '</ul></details>';
  });
  const verdicts = [["pass","Сдал"], ["fail","Не сдал"]];
  const verdict = verdicts.find(([id]) => id === s.verdict);
  return '<div class="narrow">' + crumb("Итоги") + '<h1 class="title">Итоги экзамена</h1>' +
    '<section class="contentcard"><h2>Рейтинг по ответам</h2><strong class="exam-percent">' + percent +
    '%</strong><p>Отмечено ' + total + ' из ' + max + ' пунктов ответа.</p>' +
    tickets.join('') + '</section><section class="contentcard"><h2>Решение экзаменатора</h2>' +
    '<p class="small">Экзаменатор выставляет итог после устного ответа.</p><div class="actions">' +
    verdicts.map(([id,text]) => '<button class="secondary" data-verdict="' + id + '" aria-pressed="' +
      (s.verdict === id) + '">' + text + '</button>').join('') +
    '</div><p class="exam-verdict" role="status">' + (verdict ? verdict[1] : 'Решение ещё не выставлено') +
    '</p></section><div class="actions">' +
    (retryIds.length ? '<button class="secondary" data-action="retry">Повторить сложные позиции</button>' : '') +
    '<a class="primary" href="#/exam">Новый экзамен</a></div></div>';
}
function installPage() {
  return (
    '<div class="narrow">' +
    crumb("На экран iPhone") +
    '<h1 class="title">На экран iPhone</h1><div class="contentcard"><h2>Добавить приложение</h2><ol class="note-list"><li>Открой ссылку на тренажёр в Safari.</li><li>В меню Safari нажми «Поделиться», затем «На экран „Домой“».</li><li>Если видишь переключатель «Открыть как веб-приложение», включи его и нажми «Добавить».</li></ol><p>Открой приложение с новой иконки при подключении к интернету, чтобы загрузить карточки и изображения.</p><p class="appstate" id="offline-state" role="status"></p><p class="small">Прогресс сохраняется на этом устройстве. Тренируйся из одной и той же иконки, чтобы все отметки были вместе.</p></div></div>'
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
  const cat = f.elements.category.value;
  const count = Number(f.elements.namedItem("length").value);
  const assortment = examAssortment();
  const available = f.querySelector("#available");
  const button = f.querySelector('button[type="submit"]');
  const menuExam = venues.find(v => v.id === venueId)?.menuExam;
  f.querySelector("#exam-count-label").textContent = cat ? "Количество позиций" : menuExam ? "Билетов в этой попытке" : "Количество билетов";
  if (cat) {
    const n = Math.min(count, assortment.filter(i => i.category === cat).length);
    available.innerHTML = '<p class="small">В тренировке ' + plural(n) + '.</p>';
    button.disabled = !n;
    return;
  }
  const groups = menuExam ? examGroups.map(g => ({...g, count: menuExam.slots.filter(key => key === g.key).length})).filter(g => g.count) : examPools(assortment);
  const size = menuExam ? menuExam.slots.length : groups.reduce((sum, g) => sum + Math.min(g.count, g.pool.length), 0);
  const limited = menuExam ? [] : groups.filter(g => g.count > g.pool.length);
  const allowPartial = !!f.elements.partial?.checked;
  const shortage = limited.map(g => esc(g.name) + ' (' + g.pool.length + ' из ' + g.count + ')').join(' · ');
  available.innerHTML = '<p>В каждом билете</p><ul class="exam-composition">' +
    groups.map(g => '<li>' + g.count + ' × ' + esc(g.name) + '</li>').join('') + '</ul>' +
    (limited.length ? '<div class="note">В меню недостаточно позиций для полного билета. ' + shortage +
      '.</div>' + (size ? '<label class="exam-partial"><input type="checkbox" name="partial" ' +
      (allowPartial ? 'checked' : '') + '> Составить сокращённые билеты по доступным позициям</label>' : '') : '') +
    '<p class="small">' + (menuExam ? 'В этой попытке ' : plural(count, ["билет","билета","билетов"]) + ' · всего ') +
    plural(count * size) + '.</p>';
  button.disabled = !size || (!!limited.length && !allowPartial);
}
function render(toTop = false) {
  const p = currentPath(),
    [kind, id, bottleId] = p.split("/").filter(Boolean);
  let html;
  if (!kind) html = home();
  else if (kind === "category" && categories[id])
    html = categoryView(categories[id]);
  else if (kind === "bottle" && currentBottleId(id)) {
    const current = currentBottleId(id);
    if (current !== id) location.replace("#/bottle/" + current);
    html = bottle(idMap.get(current));
  } else if (kind === "bottle" && retiredBottles.has(id)) {
    html = '<div class="empty"><h1 class="subtitle">Позиция удалена из меню</h1><a class="quiet" href="#/">К каталогу</a></div>';
  }
  else if (kind === "exam") {
    if (id === "ticket") html = examTicket();
    else if (id === "retry" || (id === "one" && bottleId)) html = practiceSetup(bottleId);
    else html = examSetup(id);
  }
  else if (kind === "review") html = review();
  else if (kind === "search") html = searchPage();
  else if (kind === "install") html = installPage();
  else if (kind === "books") html = bookShelf();
  else if (kind === "labels") html = labelsPage();
  else if (kind === "photos") html = picturesView();
  else
    html =
      '<div class="empty"><h1 class="subtitle">Карточка не найдена</h1><a class="quiet" href="#/">К каталогу</a></div>';
  app.innerHTML = html;
  markNav(p);
  document.title = kind ? (app.querySelector("h1")?.textContent || "Каталог") + " · Барная полка" : "Барная полка";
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
    if (venueSets.get(venueId)?.has(d.testOne)) startExam([d.testOne], 1);
    else goto('/exam/one/' + d.testOne);
    return;
  }
  if (d.action === "repeat-exam") {
    startExam(progress.review, Math.min(5, progress.review.length));
    return;
  }
  if (d.action === "retry" || d.action === "start-retry") {
    const s = progress.session;
    if (!s) return;
    if (d.action === "retry" && !venueSets.has(s.venue)) goto('/exam/retry');
    else startExam(missedBottles(s), s.ids.length, d.action === "retry" ? s.venue : venueId);
    return;
  }
  if (d.action === "reveal") {
    progress.session.revealed = true;
    save();
    render(true);
    return;
  }
  if (d.verdict === "pass" || d.verdict === "fail") {
    const s = progress.session;
    if (s && s.index === s.ids.length) {
      s.verdict = d.verdict;
      save();
      render();
      app.querySelector('[data-verdict="' + d.verdict + '"]')?.focus({preventScroll: true});
    }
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
  if (e.target.name === "partial" && e.target.form?.id === "examform") {
    e.target.form.querySelector('button[type="submit"]').disabled = !e.target.checked;
  } else if (e.target.closest("#examform")) updateLength();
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
    const f = e.target.elements;
    const cat = f.category.value;
    const n = Number(f.namedItem("length").value);
    const assortment = examAssortment();
    if (cat) startExam(assortment.filter(i => i.category === cat).map(i => i.id), n);
    else startMenuExam(assortment, n, !!f.partial?.checked);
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
