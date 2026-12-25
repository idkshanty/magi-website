const wait = ms => new Promise(done => setTimeout(done, ms));

async function guideSays(line) {
  const guide = document.getElementById("guide");
  const bubble = document.getElementById("guide-bubble");
  guide.hidden = false;

  for (const letter of line) {
    bubble.textContent += letter;
    await wait(50);
  }

  await wait(2500);
  guide.hidden = true; // he leaves
}

async function guideSays(lines) {
  const guide = document.getElementById("guide");
  const bubble = document.getElementById("guide-bubble");
  guide.hidden = false;

  for (const line of lines) {
    bubble.textContent = "";
    for (const letter of line) {
      bubble.textContent += letter;
      await wait(50);
    }
    await wait(2500);
  }
  guide.hidden = true; // he leaves
}

const intro = guideSays([
  "Ahhh yes, Shanty knows how much you love these so he made them special for you",
  "Aha, welcome to your own mini games designed and run by Shant!!!!!, I will leave you here so you can go have fun and then I will come back to pick you up in a little bit!!!"
]);

// once both puzzles are solved, he comes back
const done = new Set();
try {
  JSON.parse(localStorage.getItem("solved") || "[]").forEach(game => done.add(game));
} catch {}
let congratulated = false;

async function solved(game) {
  done.add(game);
  try {
    localStorage.setItem("solved", JSON.stringify([...done]));
  } catch {}
  if (congratulated || !done.has("crossword") || !done.has("wordle")) return;
  congratulated = true;

  await intro; // let him finish his first speech
  const guide = document.getElementById("guide");
  guide.classList.add("finale"); // show him even during a game
  await guideSays([
    "Congratulations, you have completed Shanty's puzzles. There will be more uploaded soon, so you can do them and enjoy.",
    "Now, go ahead and click on the Stories tab."
  ]);
  guide.classList.remove("finale");
}

// menu
const nav = document.getElementById("side-nav");
document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.id === "post-btn") location.href = "post.html";
    else if (button.id === "mini-btn") nav.classList.remove("open"); // already here
    else if (button.id === "stories-btn") location.href = "stories.html";
    else button.textContent = "Coming soon!";
  });
});