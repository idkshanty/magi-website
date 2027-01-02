// the logbook: a world map she can zoom into and colour, one country at a time.
// Map data: Natural Earth (public domain).
const canvas = document.getElementById("map");
const ctx = canvas.getContext("2d");
const COLOURS = ["#c9ab9a", "#a9b59d", "#bfa5a8", "#a3b1bb", "#cdb98d", "#b6adbd", "#9db5ae", "#c7a98b"];
const WORLD = { x: 0, y: 4000, w: 100000, h: 57000 }; // the inhabited part of the map

let countries = [];
let states = null; // fetched the first time she zooms in
let statesAsked = false;
let visited = new Set();
try {
  visited = new Set(JSON.parse(localStorage.getItem("logbook")) || []);
} catch {}

let width = 0, height = 0, ratio = 1;
let scale = 1, left = 0, top_ = 0; // screen = map * scale + offset
let minScale = 1, maxScale = 1;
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

function colourOf(id) {
  let n = 0;
  for (const letter of id) n = n * 31 + letter.charCodeAt(0);
  return COLOURS[n % COLOURS.length];
}

function draw() {
  waiting = false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale * ratio, 0, 0, scale * ratio, left * ratio, top_ * ratio);
  ctx.lineJoin = ctx.lineCap = "round";

  const view = [-left / scale, -top_ / scale, (width - left) / scale, (height - top_) / scale];
  const seen = ({ box }) => box[2] >= view[0] && box[0] <= view[2] && box[3] >= view[1] && box[1] <= view[3];
  const shown = countries.filter(seen);

  for (const c of shown) {
    if (!visited.has(c.id)) continue;
    const colour = colourOf(c.id);
    const wash = ctx.createLinearGradient(c.box[0], c.box[1], c.box[2], c.box[3]);
    wash.addColorStop(0, colour + "b8");
    wash.addColorStop(0.5, colour);
    wash.addColorStop(1, colour + "cc");
    ctx.fillStyle = wash;
    ctx.fill(c.path);
    ctx.save();
    ctx.clip(c.path);
    ctx.setTransform(ratio, 0, 0, ratio, left * ratio, top_ * ratio); // grain stays fine at any zoom
    ctx.fillStyle = speckle;
    ctx.fillRect(-left, -top_, width, height);
    ctx.restore();
  }

  // state borders fade in once she is close
  const closeness = Math.min(1, Math.max(0, (scale / minScale - 3.5) / 2));
  if (closeness > 0) {
    if (!statesAsked) loadStates();
    if (states) {
      ctx.globalAlpha = closeness * 0.7;
      ctx.strokeStyle = "#8f877a";
      ctx.lineWidth = 0.7 / scale;
      ctx.setLineDash([4 / scale, 3 / scale]);
      for (const s of states) if (seen(s)) ctx.stroke(s.path);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }
  }

  ctx.strokeStyle = "#776e61";
  ctx.lineWidth = Math.min(1.3, 0.6 + (scale / minScale) * 0.08) / scale;
  for (const c of shown) ctx.stroke(c.path);
}

function redraw() {
  if (!waiting) requestAnimationFrame(draw);
  waiting = true;
}

function clamp() {
  scale = Math.min(maxScale, Math.max(minScale, scale));
  const keep = (offset, size, start, length) => {
    const drawn = length * scale;
    if (drawn <= size) return (size - drawn) / 2 - start * scale; // small enough: centre it
    return Math.min(size / 2 - start * scale, Math.max(size / 2 - (start + length) * scale, offset));
  };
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

function showWorld() {
  scale = minScale;
  clamp();
  redraw();
}

// open a little closer than the whole world on a phone, between Italy and Malaysia
function showStart() {
  scale = Math.max(minScale, Math.min(minScale * 2.2, height / WORLD.h));
  left = width / 2 - ((55 + 180) / 360) * WORLD.w * scale;
  top_ = height / 2 - (WORLD.y + WORLD.h / 2) * scale;
  clamp();
  redraw();
}

function resize() {
  ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  minScale = Math.min(width / WORLD.w, height / WORLD.h);
  maxScale = minScale * 500; // close enough to tap Singapore
  showStart();
}

function countText() {
  const n = visited.size;
  document.getElementById("count").textContent =
    n === 0 ? "Tap a country to colour it in" : `${n} ${n === 1 ? "country" : "countries"} coloured in`;
}

let nameTimer;
function showName(text) {
  const label = document.getElementById("name");
  label.textContent = text;
  label.classList.add("show");
  clearTimeout(nameTimer);
  nameTimer = setTimeout(() => label.classList.remove("show"), 2000);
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

function tap(x, y) {
  const country = countryAt(x, y);
  if (!country) return;
  visited.has(country.id) ? visited.delete(country.id) : visited.add(country.id);
  try {
    localStorage.setItem("logbook", JSON.stringify([...visited]));
  } catch {}
  showName(country.name);
  countText();
  redraw();
}

// one finger drags, two fingers pinch, a still touch is a tap
const fingers = new Map();
let travelled = 0, pinched = false;

const spread = () => {
  const [a, b] = [...fingers.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, gap: Math.hypot(a.x - b.x, a.y - b.y) };
};

canvas.addEventListener("pointerdown", e => {
  if (!fingers.size) (travelled = 0), (pinched = false);
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
});

canvas.addEventListener("pointermove", e => {
  const finger = fingers.get(e.pointerId);
  if (!finger) return;
  const before = fingers.size > 1 ? spread() : { ...finger };
  travelled += Math.hypot(e.clientX - finger.x, e.clientY - finger.y);
  finger.x = e.clientX;
  finger.y = e.clientY;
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
  if (fingers.delete(e.pointerId) && !fingers.size && !pinched && travelled < 10) tap(e.clientX, e.clientY);
});
canvas.addEventListener("pointercancel", e => fingers.delete(e.pointerId));
canvas.addEventListener("wheel", e => {
  e.preventDefault();
  zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.002));
}, { passive: false });

document.getElementById("in").addEventListener("click", () => zoomAt(width / 2, height / 2, 2));
document.getElementById("out").addEventListener("click", () => zoomAt(width / 2, height / 2, 0.5));
document.getElementById("world").addEventListener("click", showWorld);
window.addEventListener("resize", resize);

async function load(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(file);
  const list = await response.json();
  for (const item of list) item.path = new Path2D(item.d);
  return list;
}

function loadStates() {
  statesAsked = true;
  load("map-states.json?v=1")
    .then(list => { states = list; redraw(); })
    .catch(() => setTimeout(() => (statesAsked = false), 3000));
}

countText();
resize();
load("map-countries.json?v=1")
  .then(list => {
    countries = list;
    document.getElementById("loading").remove();
    redraw();
  })
  .catch(() => (document.getElementById("loading").textContent = "The map didn't load. Refresh to try again."));
