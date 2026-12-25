// splash screen
const splash = document.getElementById("splash");

function hideSplash() {
  splash.classList.add("hide");
}

splash.addEventListener("click", hideSplash);
setTimeout(hideSplash, 4000);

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

function checkPassword() {
  if (typed === PASSWORD) {
    lock.classList.add("hide");
    showMe();
  } else {
    dots.classList.add("shake");
    setTimeout(() => {
      dots.classList.remove("shake");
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

async function typeInto(box, line) {
  box.textContent = "";
  for (const letter of line) {
    box.textContent += letter;
    await wait(50);
  }
}

async function showMe() {
  const me = document.getElementById("me");
  const text = document.getElementById("bubble-text");
  const head = document.getElementById("head");
  const girl = document.getElementById("girl");
  const girlBubble = document.getElementById("girl-bubble");
  new Image().src = "head2.png"; // load it early

  const lines = [
    "Oh wow congrats on guessing the password.....",
    "You must be wondering what this thing is, but worry not, I wanted to make something crazy for you and here it is.",
    "I have put a lot of effort and thinking (I have twisted the gray gears in my head too much) and this is the result",
    "Moving on, I am Shantyy your tourguide and I welcome you to your own personalized website!!!!"
  ];

  me.classList.add("show");
  await wait(1200);

  for (let i = 0; i < lines.length; i++) {
    await typeInto(text, lines[i]);
    await wait(2500); // time to read

    // move to the side after the first line
    if (i === 0) {
      text.textContent = "";
      me.classList.add("side");
      await wait(1200);
    }
  }

  // the girl pops in
  text.textContent = "";
  girl.classList.add("in");
  head.src = "head2.png";
  await wait(1000);
  await typeInto(girlBubble, "Can you hurry up, shes busy she doesnt have time to listen to ur yapping");
  await wait(2500);

  // she leaves
  girl.classList.remove("in");
  await wait(1000);
  head.src = "head.png";

  // night falls and the house appears
  me.classList.add("night", "hush");
  await wait(3000);
  me.classList.remove("hush");

  // next scene
  const homeLines = [
    "Oh shit my bad my bad, That right there is my wife by the way, I love her too much but moving on",
    "This right is your home page, welcome to the home page, this is where you will find mine and my wifes home",
    "I apologise, my wife that scolded me just now isnt there in real life, shes just a figment of my imagination",
    "She is currently working in the mountains and not with me so I will now cry",
    "But yes, this is where I live, since I will be updating this website often, the state of the house will tell you the state of shantys mind",
    "So now as you can see its christmas and there is snow, but shanty feels a little bit sad because his wife is not there with him."
  ];

  for (let i = 0; i < homeLines.length; i++) {
    await typeInto(text, homeLines[i]);
    await wait(3000);

    // clear between lines, but keep the last one on screen
    if (i < homeLines.length - 1) {
      text.textContent = "";
      await wait(600);
    }
  }

  // mailbox scene
  text.textContent = "";
  me.classList.add("mail");
  document.getElementById("mailbox").classList.add("show");
  await wait(1500);
  await typeInto(text, "Omg look, it looks like there is a mail in there for you. Maybe you should check it out heheheheheeheheh");

  // show the menu
  me.classList.add("home");
}

// menu and mailbox
const nav = document.getElementById("side-nav");
const openPost = () => location.href = "post.html";

document.getElementById("mailbox").addEventListener("click", openPost);
document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    nav.classList.remove("open");
    if (button.id === "post-btn") openPost();
    else if (button.id === "stories-btn") location.href = "stories.html";
    else document.getElementById("bubble-text").textContent = button.textContent + " is coming soon!";
  });
});

// coming back from the post office: skip the intro
if (location.hash === "#home") {
  splash.style.display = "none";
  lock.classList.add("hide");
  document.getElementById("me").classList.add("show", "side", "night", "mail", "home");
  document.getElementById("mailbox").classList.add("show");
  document.getElementById("bubble-text").textContent = "Welcome back!";
}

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
