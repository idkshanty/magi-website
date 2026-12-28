// he hangs out on the page
document.getElementById("guide").hidden = false;

// menu
const nav = document.getElementById("side-nav");
document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.id === "post-btn") location.href = "post.html";
    else if (button.id === "mini-btn") location.href = "mini.html";
    else if (button.id === "stories-btn") nav.classList.remove("open"); // already here
    else button.textContent = "Coming soon!";
  });
});

document.addEventListener("click", e => {
  if (!e.target.closest("#side-nav, #menu-btn")) document.getElementById("side-nav").classList.remove("open");
});
