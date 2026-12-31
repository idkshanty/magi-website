// Shanty's favourite books. Add an entry here: { title: "...", author: "..." }
const HIS = [
  { title: "1984", author: "George Orwell" },
  { title: "The Iliad", author: "Homer" },
  { title: "Animal Farm", author: "George Orwell" },
  { title: "Maze Runner", author: "James Dashner" },
  { title: "The Big Four", author: "Agatha Christie" },
];

const COLOURS = ["#c9184a", "#2f6f62", "#e8b84a", "#6d597a", "#b5651d", "#33618a", "#8f2d3b"];
const $ = id => document.getElementById(id);

let hers = [];
let hasTape = false;
let hasRecorder = false;
try {
  hers = JSON.parse(localStorage.getItem("herBooks")) || [];
} catch {}
try {
  hasRecorder = JSON.parse(localStorage.getItem("wardrobe")).owned.includes("gadget:recorder");
} catch {}
try {
  hasTape = hasRecorder || !!localStorage.getItem("tape");
} catch {}

// the tape shelf
const tapes = $("tapes");
if (hasTape) {
  const tape = document.createElement("button");
  tape.id = "tape";
  tape.type = "button";
  tape.setAttribute("aria-label", "Shanty's tape for you");
  tape.innerHTML = cassetteArt();
  tape.addEventListener("click", () => {
    $("tape-question").textContent = hasRecorder
      ? "Do you want to play this tape?"
      : "You need a tape recorder to play this";
    $("tape-go").textContent = hasRecorder ? "▶ Play it" : "🛍️ Go to the store";
    $("tape-go").href = hasRecorder ? "tape.html#shelf" : "MagiHTML.html#shop";
    $("tape-ask").showModal();
  });
  tapes.appendChild(tape);
} else {
  tapes.innerHTML = `<a id="no-tape" href="post.html">Something is waiting for you at the post office 📮</a>`;
}

// the books
let chosen = -1; // which of her books is open

function spine(book, i) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "book";
  button.style.background = COLOURS[i % COLOURS.length];
  button.style.height = `${148 - (i * 7) % 22}px`;
  const title = document.createElement("span");
  title.textContent = book.title;
  button.appendChild(title);
  return button;
}

function open(book, mine) {
  $("book-name").textContent = book.title;
  $("book-author").textContent = book.author ? `by ${book.author}` : "";
  $("take").hidden = !mine;
  $("book-card").showModal();
}

function shelve() {
  $("hers").replaceChildren(...hers.map((book, i) => {
    const button = spine(book, i);
    button.addEventListener("click", e => {
      e.stopPropagation();
      chosen = i;
      open(book, true);
    });
    return button;
  }));
  $("send-books").hidden = !hers.length;
  $("sent").textContent = "";
}

function keep() {
  try {
    localStorage.setItem("herBooks", JSON.stringify(hers));
  } catch {}
  shelve();
}

$("his").replaceChildren(...HIS.map((book, i) => {
  const button = spine(book, i + 3);
  button.addEventListener("click", () => open(book, false));
  return button;
}));
if (!HIS.length) $("his").innerHTML = `<p class="soon">Shanty is still picking his 📚</p>`;
shelve();

// tapping anywhere on her side of the shelf adds a book
$("hers").parentElement.addEventListener("click", () => {
  $("add").reset();
  $("add-ask").showModal();
});

$("add").addEventListener("submit", e => {
  e.preventDefault();
  const title = $("book").value.trim();
  if (!title) return;
  hers.push({ title, author: $("author").value.trim() });
  $("add-ask").close();
  keep();
  $("hers").scrollLeft = $("hers").scrollWidth;
});

$("take").addEventListener("click", () => {
  hers.splice(chosen, 1);
  $("book-card").close();
  keep();
});

document.querySelectorAll("dialog .close").forEach(button =>
  button.addEventListener("click", () => button.closest("dialog").close()));

// emails her list to Shanty through Web3Forms (this kind of key is meant to be public)
$("send-books").addEventListener("click", async () => {
  const button = $("send-books");
  button.disabled = true;
  $("sent").textContent = "Sending...";
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: "f51fa7a3-7b5d-44d7-ad92-b454d6b8153b",
        subject: "Magis favourite books 📚",
        from_name: "Our shelf",
        message: hers.map(b => b.author ? `${b.title} by ${b.author}` : b.title).join("\n"),
      }),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    $("sent").textContent = "Sent! Shanty will see them soon 💗";
  } catch {
    $("sent").textContent = "That didn't send, try again.";
  }
  button.disabled = false;
});
