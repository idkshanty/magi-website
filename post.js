// the front desk
const says = document.getElementById("says");
const nameForm = document.getElementById("name-form");
const parcel = document.getElementById("parcel");
const prize = document.getElementById("prize");
const toShop = document.getElementById("to-shop");

says.textContent = "Hello yes, welcome to shantys post office, expecting a mail? can I get a name so I can check for you?";

nameForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!document.getElementById("name").value.trim()) return;
  nameForm.hidden = true;
  says.textContent = "Checking...";
  setTimeout(() => {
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
    let hasRecorder = false;
    try {
      localStorage.setItem("tape", "1");
      hasRecorder = JSON.parse(localStorage.getItem("wardrobe")).owned.includes("gadget:recorder");
    } catch {}
    says.textContent = hasRecorder
      ? "Go pop it in your tape recorder at home"
      : "Please purchase the recorder from the store";
    toShop.textContent = hasRecorder ? "🏠 Go home" : "🛍️ Go to the store";
    toShop.href = hasRecorder ? "MagiHTML.html#home" : "MagiHTML.html#shop";
    toShop.hidden = false;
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
