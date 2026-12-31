// splash screen
const splash = document.getElementById("splash");

function hideSplash() {
  splash.classList.add("hide");
}

splash.addEventListener("click", hideSplash);
setTimeout(hideSplash, 6500); // long enough for the name to finish writing

// lock screen
const PASSWORD = "1808";
const lock = document.getElementById("lock");
const dots = document.getElementById("dots");
const keypad = document.getElementById("keypad");
let typed = "";

function updateDots() {
  [...dots.children].forEach((dot, i) => {
    dot.classList.toggle("filled", i < typed.length);
  });
}

// once she has typed it, she isn't asked again until the tab is closed
let unlocked = false;
try {
  unlocked = sessionStorage.getItem("unlocked") === "1";
} catch {}

function checkPassword() {
  if (typed === PASSWORD) {
    try {
      sessionStorage.setItem("unlocked", "1");
    } catch {}
    // sent here from another page: carry on to where she was going
    const next = new URLSearchParams(location.search).get("next");
    if (/^[\w-]+\.html(#\w*)?$/.test(next || "")) return location.replace(next);
    if (location.hash) return location.reload();
    lock.classList.add("hide");
    showMe();
  } else {
    dots.classList.add("wrong");
    setTimeout(() => {
      dots.classList.remove("wrong");
      typed = "";
      updateDots();
    }, 400);
  }
}

function press(key) {
  if (key === "⌫") {
    typed = typed.slice(0, -1);
  } else if (typed.length < 4) {
    typed += key;
    if (typed.length === 4) setTimeout(checkPassword, 200);
  }
  updateDots();
}

["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].forEach(key => {
  const button = document.createElement("button");
  button.textContent = key;
  if (key === "") button.style.visibility = "hidden";
  button.addEventListener("click", () => press(key));
  keypad.appendChild(button);
});

// typing on a laptop keyboard
document.addEventListener("keydown", e => {
  if (lock.classList.contains("hide")) return;
  if (e.key >= "0" && e.key <= "9") press(e.key);
  if (e.key === "Backspace") press("⌫");
});

// events
const list = document.getElementById("list");
const today = new Date();
today.setHours(0, 0, 0, 0);

events
  .map(e => ({ ...e, day: new Date(e.date + "T00:00") }))
  .filter(e => e.day >= today)
  .sort((a, b) => a.day - b.day)
  .forEach(e => {
    const left = Math.round((e.day - today) / 86400000);
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <h2>${e.title}</h2>
      <p>${e.day.toDateString()} · ${left === 0 ? "Today!" : "days left: " + left}</p>
      <p>${e.note}</p>`;
    list.appendChild(card);
  });

// pop-up after the right password
const wait = ms => new Promise(done => setTimeout(done, ms));
const me = document.getElementById("me");
const bubble = document.getElementById("bubble-text");

async function showMe() {
  countVisit();
  me.classList.add("show", "home");
  bubble.textContent = "Heyy you are back, welcome back, Shanty has new things for you";
  await wait(4000); // time to read
  bubble.textContent = "";
  await wait(500);
  if (me.classList.contains("at-shop")) return; // she already walked off to the shop
  bubble.textContent = "This is the new feature that will let you tap on shanty's head and provide him with the funds to go see his wife";
  me.classList.add("pointing"); // he points at the bar
  aimArm();
  await wait(8000);
  me.classList.remove("pointing");
}

// stretch his arm from the shoulder up to just under the bar, on any screen size
function aimArm() {
  if (!me.classList.contains("pointing")) return;
  const svg = document.getElementById("body");
  const bar = document.getElementById("fund").getBoundingClientRect();
  const tip = new DOMPoint(bar.right - 22, bar.bottom + 34)
    .matrixTransform(svg.getScreenCTM().inverse());
  document.getElementById("arm-path").setAttribute("d", `M68 18 L${tip.x} 22 L${tip.x} ${tip.y}`);
  const hand = document.getElementById("arm-hand");
  hand.setAttribute("x", tip.x);
  hand.setAttribute("y", tip.y);
}
addEventListener("resize", aimArm);
document.querySelector("#head img").addEventListener("load", aimArm);

// travel fund: every tap on his face adds $5
const GOAL = 1000;
const STEP = 5;
let fund = 0;
try {
  fund = Math.min(GOAL, Number(localStorage.getItem("travelFund")) || 0);
} catch {}

function showFund() {
  const track = document.getElementById("fund-track");
  track.setAttribute("aria-valuemax", GOAL);
  track.setAttribute("aria-valuenow", fund);
  document.getElementById("fund-fill").style.width = `${fund / GOAL * 100}%`;
  document.getElementById("fund-text").textContent = `$${fund} / $${GOAL}`;
}

document.getElementById("fund-face").addEventListener("click", () => {
  // little wobble on every tap, even once the fund is full
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelector("#fund-face img").animate(
      { rotate: ["0deg", "-14deg", "12deg", "-7deg", "4deg", "0deg"] },
      { duration: 400, easing: "ease-in-out" }
    );
  }
  if (fund >= GOAL) return;
  fund = Math.min(GOAL, fund + STEP);
  try {
    localStorage.setItem("travelFund", fund);
  } catch {}
  showFund();
  if (fund === GOAL) {
    me.classList.remove("pointing");
    bubble.textContent = "The fund is full!! Shanty is on his way to his wife 💗";
  }
});

showFund();

// menu
const nav = document.getElementById("side-nav");

document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    nav.classList.remove("open");
    if (button.id === "post-btn") location.href = "post.html";
    else if (button.id === "mini-btn") location.href = "mini.html";
    else if (button.id === "stories-btn") location.href = "stories.html";
    else document.getElementById("bubble-text").textContent = button.textContent + " is coming soon!";
  });
});

// today's login, and the little calendar that shows it
function countVisit() {
  recordLogin();
  const now = new Date();
  const total = loginDays().length;
  document.getElementById("cal-month").textContent = now.toLocaleDateString("en", { month: "short" });
  document.getElementById("cal-date").textContent = now.getDate();
  document.getElementById("cal-count").textContent = `💗 ${total} ${total === 1 ? "day" : "days"}`;
}

// a tab left open overnight still counts the new day when she comes back to it
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && lock.classList.contains("hide")) countVisit();
});

// coming back from the post office: skip the intro
if (unlocked && (location.hash === "#home" || location.hash === "#shop")) {
  splash.style.display = "none";
  lock.classList.add("hide");
  me.classList.add("show", "home");
  bubble.textContent = "Welcome back!";
  countVisit();
}

// the tape recorder sits beside him once she has bought it
const recorderIcon =
  `<svg viewBox="0 0 100 80" aria-hidden="true">` +
  `<path d="M28 18 V8 Q28 4 34 4 H66 Q72 4 72 8 V18" fill="none" stroke="#5a4248" stroke-width="5"/>` +
  `<rect x="4" y="16" width="92" height="60" rx="9" fill="#c9c4c8" stroke="#5a4248" stroke-width="3"/>` +
  `<rect x="30" y="24" width="60" height="32" rx="4" fill="#2a2024"/>` +
  `<circle cx="46" cy="40" r="8" fill="#f4efe6"/><circle cx="74" cy="40" r="8" fill="#f4efe6"/><circle cx="46" cy="40" r="3" fill="#2a2024"/><circle cx="74" cy="40" r="3" fill="#2a2024"/>` +
  `<path d="M10 28 H24 M10 35 H24 M10 42 H24 M10 49 H24" stroke="#5a4248" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M31 66 h9 M45 66 h9 M59 66 h9 M73 66 h9" stroke="#800f2f" stroke-width="8"/>` +
  `</svg>`;

function showRecorder() {
  const deck = document.getElementById("deck");
  deck.innerHTML = recorderIcon + "<span>Tape recorder</span>";
  deck.hidden = !loadWardrobe().owned.includes("gadget:recorder");
}
showRecorder();
addEventListener("pageshow", showRecorder);

// days apart, counted from the last time we saw each other
const lastSeen = new Date(2026, 0, 11); // 11 January 2026 (months start at 0)

function updateApart() {
  const now = new Date();
  // compare calendar dates, so daylight saving can't shift the count
  const day = d => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const two = n => String(n).padStart(2, "0");
  document.getElementById("apart-days").textContent = (day(now) - day(lastSeen)) / 86400000;
  document.getElementById("apart-clock").textContent =
    `${two(now.getHours())}h ${two(now.getMinutes())}m ${two(now.getSeconds())}s`;
}

updateApart();
setInterval(updateApart, 1000);

document.addEventListener("click", e => {
  if (!e.target.closest("#side-nav, #menu-btn")) document.getElementById("side-nav").classList.remove("open");
});
