// the front desk
const says = document.getElementById("says");
const nameForm = document.getElementById("name-form");
const parcel = document.getElementById("parcel");
const prize = document.getElementById("prize");
const toShop = document.getElementById("to-shop");
const letter = document.getElementById("letter");
const letterButton = document.getElementById("letter-open");

// once she has collected the tape, his letter is here for her
const saved = key => {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
};

function storeLink() {
  const hasRecorder = saved("wardrobe").includes("gadget:recorder");
  toShop.textContent = hasRecorder ? "🏠 Go home" : "🛍️ Go to the store";
  toShop.href = hasRecorder ? "MagiHTML.html#home" : "MagiHTML.html#shop";
  toShop.hidden = false;
  return hasRecorder;
}

document.querySelectorAll("#pages img").forEach(page =>
  page.addEventListener("click", () => page.classList.toggle("zoomed")));
letterButton.addEventListener("click", () => letter.showModal());
document.getElementById("letter-close").addEventListener("click", () => letter.close());

says.textContent = "Hello yes, welcome to shantys post office, expecting a mail? can I get a name so I can check for you?";

nameForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!document.getElementById("name").value.trim()) return;
  nameForm.hidden = true;
  says.textContent = "Checking...";
  setTimeout(() => {
    if (saved("tape")) {
      says.textContent = "There is a letter for you";
      letterButton.hidden = false;
      storeLink();
      return;
    }
    says.textContent = "There is a package for you";
    parcel.hidden = false; // he hands it over the counter
  }, 1200);
});

parcel.addEventListener("click", () => {
  if (parcel.classList.contains("open")) return;
  parcel.classList.add("open");
  says.textContent = "Ooh, what could it be...";
  setTimeout(() => {
    parcel.hidden = true;
    prize.innerHTML = cassetteArt() + "<span>A tape for a tape recorder!</span>";
    prize.hidden = false;
    try {
      localStorage.setItem("tape", "1");
    } catch {}
    says.textContent = storeLink()
      ? "Go pop it in your tape recorder at home, and there is a letter for you too"
      : "Please purchase the recorder from the store, and there is a letter for you too";
    letterButton.hidden = false;
  }, 2600);
});

const nav = document.getElementById("side-nav");
document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.id === "mini-btn") location.href = "mini.html";
    else if (button.id === "post-btn") nav.classList.remove("open"); // already here
    else if (button.id === "stories-btn") location.href = "stories.html";
    else button.textContent = "Coming soon!";
  });
});

document.addEventListener("click", e => {
  if (!e.target.closest("#side-nav, #menu-btn")) document.getElementById("side-nav").classList.remove("open");
});
