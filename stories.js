const wait = ms => new Promise(done => setTimeout(done, ms));

// he stays on screen so she can reread the last message
async function guideSays(lines) {
  const bubble = document.getElementById("guide-bubble");
  document.getElementById("guide").hidden = false;

  for (const [i, line] of lines.entries()) {
    bubble.textContent = line;
    if (i < lines.length - 1) await wait(Math.max(3000, line.length * 50)); // time to read
  }
}

guideSays([
  "This page will display animated stories shortly. Please be patient until they are uploaded.",
  "Thank you for being a great girlfriend and wife. I wish you Merry Christmas, and I hope you liked my little website that I have made for you. I will be changing it constantly, and I'll tell you when to go look at it. I love you, and I miss you a lot."
]);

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
