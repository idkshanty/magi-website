// the logbook: a world map she can zoom into and colour, one country at a time.
// Map data: Natural Earth (public domain).
const canvas = document.getElementById("map");
const ctx = canvas.getContext("2d");
const COLOURS = ["#c9ab9a", "#a9b59d", "#bfa5a8", "#a3b1bb", "#cdb98d", "#b6adbd", "#9db5ae", "#c7a98b"];
const WORLD = { x: 0, y: 800, w: 100000, h: 50700 }; // the inhabited part of the map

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

function colourOf(id) {
  let n = 0;
  for (const letter of id) n = n * 31 + letter.charCodeAt(0);
  return COLOURS[n % COLOURS.length];
}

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
  const closeness = Math.min(1, Math.max(0, (zoom - 5) / 2));
  if (closeness > 0 && !statesAsked) loadStates();

  function top(c, colour) {
    ctx.fillStyle = "#faf7f0";
    ctx.fill(c.path);
    if (colour) {
      const wash = ctx.createLinearGradient(c.box[0], c.box[1], c.box[2], c.box[3]);
      wash.addColorStop(0, colour + "b8");
      wash.addColorStop(0.5, colour);
      wash.addColorStop(1, colour + "cc");
      ctx.fillStyle = wash;
      ctx.fill(c.path);
      ctx.save();
      ctx.clip(c.path);
      // a glossy rim along the top edges
      ctx.translate(0, 3 / scale);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 5 / scale;
      ctx.stroke(c.path);
      ctx.setTransform(ratio, 0, 0, ratio, left * ratio, top_ * ratio); // grain stays fine at any zoom
      ctx.fillStyle = speckle;
      ctx.fillRect(-left, -top_, width, height);
      ctx.restore();
    }
    const borders = closeness > 0 && states && states.get(c.id);
    if (borders) {
      ctx.globalAlpha = closeness * 0.75;
      ctx.strokeStyle = "#8a7f6e";
      ctx.lineWidth = 1 / scale;
      ctx.setLineDash([1 / scale, 4 / scale]);
      ctx.stroke(borders.path);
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
  const raised = shown.filter(c => visited.has(c.id));
  for (const c of shown) if (!visited.has(c.id)) top(c);

  raised.sort((a, b) => a.box[3] - b.box[3]); // the nearer ones overlap the farther ones
  for (const c of raised) {
    const colour = colourOf(c.id);
    const up = lift * rise(c.id);
    const side = shade(colour, 0.68);
    for (let step = 0; step <= 3; step++) fillAt(c.path, depth - ((depth + up) * step) / 3, side);
    ctx.save();
    ctx.translate(0, -up / scale);
    top(c, colour);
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
  if (visited.has(country.id)) visited.delete(country.id);
  else {
    visited.add(country.id);
    popped.set(country.id, performance.now());
  }
  try {
    localStorage.setItem("logbook", JSON.stringify([...visited]));
  } catch {}
  showName(country.name);
  countText();
  redraw();
}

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
  const list = await response.json();
  for (const item of list) item.path = new Path2D(item.d);
  return list;
}

function loadStates() {
  statesAsked = true;
  load("map-states.json?v=2")
    .then(list => { states = new Map(list.map(s => [s.id, s])); redraw(); })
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
