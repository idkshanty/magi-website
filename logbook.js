// the logbook: a world map she can zoom into and colour, countries from far away
// and states up close. Map data: Natural Earth (public domain).

// The colours are kept in a Firebase Realtime Database, so every phone sees the same ones.
const SYNC_URL = "https://logbook-20031-default-rtdb.asia-southeast1.firebasedatabase.app";

const canvas = document.getElementById("map");
const ctx = canvas.getContext("2d");
// one to four taps; a fifth tap clears
const MARKS = [
  null,
  { name: "Visited together", colour: "#7fb49a" }, // jade
  { name: "Magi's adventures", colour: "#d77b7c" }, // the pink of her lips
  { name: "Shanty's adventures", colour: "#a892bd" }, // purple
  { name: "Visit together in 2027", colour: "#a5a29d" }, // gray
];
const WORLD = { x: 0, y: 800, w: 100000, h: 50700 }; // the inhabited part of the map

let countries = [];
let states = null; // fetched the first time she zooms in
let statesAsked = false;

// what has been coloured: { "ITA": 1, "ITA-5260": 2 }, and what isn't online yet
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};
let marks = read("logbookMarks", null);
let unsent = read("logbookUnsent", {});
if (!marks) {
  // countries coloured before there were three colours count as visited together
  marks = Object.fromEntries(read("logbook", []).map(id => [id, 1]));
  unsent = { ...marks };
}
function keep() {
  try {
    localStorage.setItem("logbookMarks", JSON.stringify(marks));
    localStorage.setItem("logbookUnsent", JSON.stringify(unsent));
  } catch {}
}
keep();

let width = 0, height = 0, ratio = 1;
let scale = 1, left = 0, top_ = 0; // screen = map * scale + offset
let minScale = 1, maxScale = 1;
let baseScale = 1; // the scale at which the whole width of the world would fit
let waiting = false;

// a speckle of paper grain, so the colours look washed on
const grain = document.createElement("canvas");
grain.width = grain.height = 96;
const g = grain.getContext("2d");
for (let i = 0; i < 1400; i++) {
  g.fillStyle = i % 2 ? "rgba(255,255,255,0.28)" : "rgba(110,95,75,0.10)";
  g.fillRect(Math.random() * 96, Math.random() * 96, 1.4, 1.4);
}
const speckle = ctx.createPattern(grain, "repeat");

// a darker shade of a colour, for the side of a raised country
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const part = shift => Math.round(((n >> shift) & 255) * amount);
  return `rgb(${part(16)}, ${part(8)}, ${part(0)})`;
}

// a coloured country pops up with a little bounce
const popped = new Map(); // id -> when it was tapped
function rise(id) {
  const t = Math.min(1, (performance.now() - (popped.get(id) || -1000)) / 420);
  if (t < 1) redraw();
  else popped.delete(id);
  return 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // overshoots, then settles
}

// 0 while a country is seen from far away, 1 once she has zoomed into it.
// Its colour fades out on the way and its states take over.
function closeUp(c) {
  const states_ = states && states[c.id];
  if (!states_ || c.size * scale < 110) return 0;
  return Math.min(1, Math.max(0, (scale / baseScale - 9) / 1.5));
}

// a colour with a little paper grain, washed over a shape
function washOver({ path, box }, colour, strength) {
  ctx.save();
  ctx.globalAlpha = strength;
  const wash = ctx.createLinearGradient(box[0], box[1], box[2], box[3]);
  wash.addColorStop(0, colour + "c4");
  wash.addColorStop(0.5, colour);
  wash.addColorStop(1, colour + "d8");
  ctx.fillStyle = wash;
  ctx.fill(path);
  ctx.clip(path);
  // a glossy rim along the top edges
  ctx.translate(0, 3 / scale);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 5 / scale;
  ctx.stroke(path);
  ctx.setTransform(ratio, 0, 0, ratio, left * ratio, top_ * ratio); // grain stays fine at any zoom
  ctx.fillStyle = speckle;
  ctx.fillRect(-left, -top_, width, height);
  ctx.restore();
}

// fill a shape moved down the screen by some pixels
function fillAt(path, pixels, colour) {
  ctx.save();
  ctx.translate(0, pixels / scale);
  ctx.fillStyle = colour;
  ctx.fill(path);
  ctx.restore();
}

function draw() {
  waiting = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale * ratio, 0, 0, scale * ratio, left * ratio, top_ * ratio);
  ctx.lineJoin = ctx.lineCap = "round";

  const view = [-left / scale, -top_ / scale, (width - left) / scale, (height - top_) / scale];
  const margin = 20 / scale; // room for the sides and shadow
  const seen = ({ box }) =>
    box[2] >= view[0] - margin && box[0] <= view[2] + margin && box[3] >= view[1] - margin && box[1] <= view[3] + margin;
  const shown = countries.filter(seen);

  const zoom = scale / baseScale;
  const depth = Math.min(8, 2 + Math.log2(zoom) * 1.1); // how thick the land looks, in pixels
  const lift = depth * 0.9; // how much higher a coloured country stands
  const outline = Math.min(2.2, 0.7 + Math.log2(zoom) * 0.28);

  // state borders fade in once she is close
  const closeness = Math.min(1, Math.max(0, (zoom - 8) / 2));
  if (closeness > 0 && !statesAsked) loadStates();

  function top(c) {
    ctx.fillStyle = "#faf7f0";
    ctx.fill(c.path);
    const near = closeUp(c);
    const own = states && states[c.id];
    if (near > 0) {
      ctx.save();
      ctx.clip(c.path);
      for (const s of own.areas) {
        if (marks[s.id] && seen(s)) washOver(s, MARKS[marks[s.id]].colour, near * Math.min(1, Math.max(0, rise(s.id))));
      }
      ctx.restore();
    }
    if (marks[c.id] && near < 1) washOver(c, MARKS[marks[c.id]].colour, 1 - near);
    if (closeness > 0 && own) {
      ctx.globalAlpha = closeness * 0.75;
      ctx.strokeStyle = "#8a7f6e";
      ctx.lineWidth = 1 / scale;
      ctx.setLineDash([1 / scale, 4 / scale]);
      ctx.stroke(own.path);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = "#5f5548";
    ctx.lineWidth = outline / scale;
    ctx.stroke(c.path);
  }

  // first the soft shadow on the sea, then the sides, then the tops
  for (const c of shown) fillAt(c.path, depth * 2, "rgba(95, 80, 60, 0.13)");
  for (const c of shown) {
    fillAt(c.path, depth, "#a99c87");
    fillAt(c.path, depth / 2, "#b9ad99");
  }
  // coloured countries stand higher, and settle flat as she zooms into them
  const raised = shown.filter(c => marks[c.id] && closeUp(c) < 1);
  for (const c of shown) if (!raised.includes(c)) top(c);

  raised.sort((a, b) => a.box[3] - b.box[3]); // the nearer ones overlap the farther ones
  for (const c of raised) {
    const up = lift * Math.min(rise(c.id), 1.2) * (1 - closeUp(c));
    const side = shade(MARKS[marks[c.id]].colour, 0.68);
    for (let step = 0; step <= 3; step++) fillAt(c.path, depth - ((depth + up) * step) / 3, side);
    ctx.save();
    ctx.translate(0, -up / scale);
    top(c);
    ctx.restore();
  }
}

function redraw() {
  if (!waiting) requestAnimationFrame(draw);
  waiting = true;
}

function clamp() {
  scale = Math.min(maxScale, Math.max(minScale, scale));
  // the map always covers both pages, so she can't drag past its edge
  const keep = (offset, size, start, length) =>
    Math.min(-start * scale, Math.max(size - (start + length) * scale, offset));
  left = keep(left, width, WORLD.x, WORLD.w);
  top_ = keep(top_, height, WORLD.y, WORLD.h);
}

function zoomAt(x, y, factor) {
  const next = Math.min(maxScale, Math.max(minScale, scale * factor));
  left = x - ((x - left) * next) / scale;
  top_ = y - ((y - top_) * next) / scale;
  scale = next;
  clamp();
  redraw();
}

// as far out as the book goes, between Italy and Malaysia on an upright phone
function showWorld() {
  scale = minScale;
  left = width / 2 - ((55 + 180) / 360) * WORLD.w * scale;
  top_ = -WORLD.y * scale;
  clamp();
  redraw();
}

function resize() {
  if (document.body.classList.contains("page-two")) return;
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  baseScale = width / WORLD.w;
  minScale = Math.max(width / WORLD.w, height / WORLD.h); // fill the pages
  maxScale = baseScale * 500; // close enough to tap Singapore
  showWorld();
}

function countText() {
  const keys = Object.keys(marks);
  const inStates = keys.filter(k => k.includes("-") && /\d|X/.test(k.split("-")[1])).length;
  const inCountries = keys.length - inStates;
  const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  document.getElementById("count").textContent = keys.length
    ? `${many(inCountries, "country", "countries")} · ${many(inStates, "state", "states")}`
    : "Tap to colour, zoom in for states";
}

let nameTimer;
function showName(text) {
  const label = document.getElementById("name");
  label.textContent = text;
  label.classList.add("show");
  clearTimeout(nameTimer);
  nameTimer = setTimeout(() => label.classList.remove("show"), 2200);
}

function countryAt(x, y) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const mx = (x - left) / scale, my = (y - top_) / scale;
  const hit = countries.find(c => ctx.isPointInPath(c.path, mx, my));
  if (hit) return hit;
  // tiny countries are hard to hit with a finger, so allow a near miss
  let best = null, nearest = 14 / scale;
  for (const c of countries) {
    const [x1, y1, x2, y2] = c.box;
    if ((x2 - x1) * scale > 24 || (y2 - y1) * scale > 24) continue;
    const distance = Math.hypot((x1 + x2) / 2 - mx, (y1 + y2) / 2 - my);
    if (distance < nearest) [best, nearest] = [c, distance];
  }
  return best;
}

// the country under her finger, or the state if she has zoomed into it
function placeAt(x, y) {
  const country = countryAt(x, y);
  if (!country || closeUp(country) < 0.5) return country;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const mx = (x - left) / scale, my = (y - top_) / scale;
  const state = states[country.id].areas.find(s => ctx.isPointInPath(s.path, mx, my));
  return state && { id: state.id, name: [state.name, country.name].filter(Boolean).join(", ") };
}

function tap(x, y) {
  const place = placeAt(x, y);
  if (!place) return;
  const next = ((marks[place.id] || 0) + 1) % MARKS.length;
  if (next) marks[place.id] = next;
  else delete marks[place.id];
  unsent[place.id] = next || null;
  keep();
  popped.set(place.id, performance.now());
  showName(next ? `${place.name} · ${MARKS[next].name}` : `${place.name} · cleared`);
  countText();
  redraw();
  sync();
}

// page two: what each of them likes best, written on the lines
let notes = read("logbookNotes", {}); // { "magi-country-0": "Italy" }
let unsentNotes = read("logbookUnsentNotes", {});
const lines = new Map();
function keepNotes() {
  try {
    localStorage.setItem("logbookNotes", JSON.stringify(notes));
    localStorage.setItem("logbookUnsentNotes", JSON.stringify(unsentNotes));
  } catch {}
}
function fillLines() {
  for (const [key, line] of lines) {
    if (line === document.activeElement || line.readOnly) continue;
    line.value = notes[key] || "";
    if (banned(line.value)) crossOutSoon(key, line);
  }
}

// one country can't be written in this book, however it's spelled
function banned(text) {
  const plain = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/(.)\1+/g, "$1");
  return /\bgr(e|ea|ei|ey|ie|i)(c|s|k|z|q)|\b(helas|helen(ic|es)|elada|yunani)|ελλ|ελλάδα/.test(plain);
}

function forget(key) {
  delete notes[key];
  unsentNotes[key] = null;
  keepNotes();
}

const crossing = new Map(); // line -> the pause before it gets crossed out
const pause = time => new Promise(done => setTimeout(done, time));
function crossOutSoon(key, line) {
  clearTimeout(crossing.get(line));
  crossing.set(line, setTimeout(() => crossOut(key, line), 700));
}

// a pen stroke goes through the word, then it rubs away letter by letter
async function crossOut(key, line) {
  if (line.readOnly || !banned(line.value)) return;
  line.readOnly = true;
  line.blur();
  forget(key);
  const row = line.parentElement;
  const pen = document.createElement("canvas").getContext("2d");
  pen.font = getComputedStyle(line).font;
  const full = Math.min(pen.measureText(line.value).width, line.clientWidth - 8);
  row.style.setProperty("--strike", `${full + 6}px`);
  row.classList.add("struck");
  await pause(1400);
  while (line.value) {
    line.value = line.value.slice(0, -1);
    row.style.setProperty("--strike", `${line.value ? Math.min(pen.measureText(line.value).width + 6, full + 6) : 0}px`);
    await pause(220);
  }
  row.classList.remove("struck");
  line.readOnly = false;
  sync();
}

let typing;
for (const list of document.querySelectorAll("ol[data-list]")) {
  for (let i = 0; i < 5; i++) {
    const key = `${list.dataset.list}-${i}`;
    const line = document.createElement("input");
    line.maxLength = 40;
    line.autocomplete = "off";
    line.setAttribute("aria-label", `${list.getAttribute("aria-label")} ${i + 1}`);
    line.addEventListener("input", () => {
      if (line.value) notes[key] = line.value;
      else delete notes[key];
      unsentNotes[key] = line.value || null;
      keepNotes();
      clearTimeout(crossing.get(line));
      if (banned(line.value)) {
        forget(key); // never saved
        crossOutSoon(key, line);
      }
      clearTimeout(typing);
      typing = setTimeout(sync, 800);
    });
    lines.set(key, line);
    list.appendChild(document.createElement("li")).appendChild(line);
  }
}
fillLines();

document.getElementById("turn").addEventListener("click", e => {
  const open = document.body.classList.toggle("page-two");
  e.currentTarget.textContent = open ? "← Map" : "Next page →";
  if (!open) resize();
  sync();
});

// send what's new, then fetch what the other phone has. Returns what is online now.
async function trade(path, pending, valid) {
  const address = `${SYNC_URL.replace(/\/$/, "")}/${path}.json`;
  const sending = { ...pending };
  let refused = false;
  if (Object.keys(sending).length) {
    const sent = await fetch(address, { method: "PATCH", body: JSON.stringify(sending) });
    if (sent.ok) {
      for (const id in sending) if (pending[id] === sending[id]) delete pending[id];
    } else refused = true; // still show what the other phone has
  }
  const response = await fetch(address, { cache: "no-store" });
  if (!response.ok) throw new Error(response.status);
  const online = (await response.json()) || {};
  for (const id in online) if (!valid(online[id])) delete online[id];
  for (const id in pending) pending[id] ? (online[id] = pending[id]) : delete online[id];
  return { online, refused };
}

let syncing = false, again = false;
async function sync() {
  const note = document.getElementById("saved");
  if (!SYNC_URL) return (note.textContent = "Saved on this phone only");
  if (syncing) return (again = true);
  syncing = true;
  let refused = false;
  try {
    const map = await trade("logbook", unsent, value => Boolean(MARKS[value]));
    marks = map.online;
    keep();
    countText();
    redraw();
    refused = map.refused;
  } catch {
    refused = true;
  }
  try {
    const page = await trade("favourites", unsentNotes, value => typeof value === "string");
    notes = page.online;
    keepNotes();
    fillLines();
    refused = refused || page.refused;
  } catch {
    refused = true;
  }
  note.textContent = refused ? "Not saved online yet, will try again" : "Saved for both of you";
  syncing = false;
  if (again) (again = false), sync();
}
setInterval(() => document.hidden || sync(), 15000);
document.addEventListener("visibilitychange", () => document.hidden || sync());
window.addEventListener("online", sync);

// one finger drags, two fingers pinch, a still touch is a tap
const onPage = e => {
  const page = canvas.getBoundingClientRect();
  return { x: e.clientX - page.left, y: e.clientY - page.top };
};
const fingers = new Map();
let travelled = 0, pinched = false;

const spread = () => {
  const [a, b] = [...fingers.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.hypot(a.x - b.x, a.y - b.y) };
};

canvas.addEventListener("pointerdown", e => {
  if (!fingers.size) (travelled = 0), (pinched = false);
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, onPage(e));
});

canvas.addEventListener("pointermove", e => {
  const finger = fingers.get(e.pointerId);
  if (!finger) return;
  const before = fingers.size > 1 ? spread() : { ...finger };
  const now = onPage(e);
  travelled += Math.hypot(now.x - finger.x, now.y - finger.y);
  Object.assign(finger, now);
  const after = fingers.size > 1 ? spread() : finger;
  left += after.x - before.x;
  top_ += after.y - before.y;
  if (fingers.size > 1) {
    pinched = true;
    zoomAt(after.x, after.y, after.gap / (before.gap || after.gap));
  } else {
    clamp();
    redraw();
  }
});

canvas.addEventListener("pointerup", e => {
  if (fingers.delete(e.pointerId) && !fingers.size && !pinched && travelled < 10) {
    const { x, y } = onPage(e);
    tap(x, y);
  }
});
canvas.addEventListener("pointercancel", e => fingers.delete(e.pointerId));
canvas.addEventListener("wheel", e => {
  e.preventDefault();
  const { x, y } = onPage(e);
  zoomAt(x, y, Math.exp(-e.deltaY * 0.002));
}, { passive: false });

document.getElementById("in").addEventListener("click", () => zoomAt(width / 2, height / 2, 2));
document.getElementById("out").addEventListener("click", () => zoomAt(width / 2, height / 2, 0.5));
document.getElementById("world").addEventListener("click", showWorld);
window.addEventListener("resize", resize);

async function load(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(file);
  return response.json();
}

function loadStates() {
  statesAsked = true;
  load("map-states.json?v=4")
    .then(all => {
      for (const country of Object.values(all)) {
        country.path = new Path2D(country.lines);
        for (const area of country.areas) area.path = new Path2D(area.d);
      }
      states = all;
      redraw();
    })
    .catch(() => setTimeout(() => (statesAsked = false), 3000));
}

countText();
resize();
sync();
load("map-countries.json?v=3")
  .then(list => {
    for (const c of list) c.path = new Path2D(c.d);
    countries = list;
    document.getElementById("loading").remove();
    redraw();
  })
  .catch(() => (document.getElementById("loading").textContent = "The map didn't load. Refresh to try again."));
