// the front desk
const says = document.getElementById("says");
const nameForm = document.getElementById("name-form");
const trackButton = document.getElementById("track");
const tracker = document.getElementById("tracker");

says.textContent = "Hello yes, welcome to shantys post office, expecting a mail? can I get a name so I can check for you?";

nameForm.addEventListener("submit", e => {
  e.preventDefault();
  if (!document.getElementById("name").value.trim()) return;
  nameForm.hidden = true;
  says.textContent = "Checking...";
  setTimeout(() => {
    says.textContent = "Ah yes there seems to be a tracker for your package here sent by Shanty";
    trackButton.hidden = false;
  }, 1200);
});

// countdown to delivery: midnight at the start of 1 Jan 2027, on her clock
const delivery = new Date(2027, 0, 1);

function showCountdown() {
  const box = document.getElementById("countdown");
  const left = Math.floor((delivery - Date.now()) / 1000);
  if (left <= 0) {
    box.textContent = "The delivery date is here! 💗";
    return;
  }
  const parts = [
    [Math.floor(left / 86400), "days"],
    [Math.floor(left / 3600) % 24, "hours"],
    [Math.floor(left / 60) % 60, "mins"],
    [left % 60, "secs"],
  ];
  box.innerHTML = parts.map(([n, unit]) => `<span><b>${n}</b>${unit}</span>`).join("");
}

showCountdown();
setInterval(showCountdown, 1000);

trackButton.addEventListener("click", () => tracker.showModal());
document.getElementById("tracker-close").addEventListener("click", () => tracker.close());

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
