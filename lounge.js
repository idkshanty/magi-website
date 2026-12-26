// whatever she types stays in the box on this device
const thought = document.getElementById("thought");
try {
  thought.value = localStorage.getItem("loungeMessage") || "";
} catch {}
thought.addEventListener("input", () => {
  try {
    localStorage.setItem("loungeMessage", thought.value);
  } catch {}
});

// menu
const nav = document.getElementById("side-nav");
document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.id === "post-btn") location.href = "post.html";
    else if (button.id === "mini-btn") location.href = "mini.html";
    else if (button.id === "stories-btn") location.href = "stories.html";
    else button.textContent = "Coming soon!";
  });
});

document.addEventListener("click", e => {
  if (!e.target.closest("#side-nav, #menu-btn")) nav.classList.remove("open");
});
