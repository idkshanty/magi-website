// Shantys Crossword
const words = [
  { answer: "BROWNIE",    row: 1,  col: 0,  dir: "across", clue: "One of Magi's fav desserts from Chic" },
  { answer: "MJ",         row: 4,  col: 0,  dir: "across", clue: "The fictional character Maria relates to due to similar initials" },
  { answer: "BALI",       row: 6,  col: 2,  dir: "across", clue: "The vacation spot that was initially planned for the couple when in Malaysia" },
  { answer: "ALEJANDRO",  row: 7,  col: 5,  dir: "across", clue: "The Cuban rat that shouldn't be following you because he likes you and that is not cool" },
  { answer: "ANDREA",     row: 12, col: 7,  dir: "across", clue: "The name of the Italian place's owner who is from Rome" },
  { answer: "ZANZIBAR",   row: 15, col: 9,  dir: "across", clue: "One of the places where Magi wants to marry Shanty" },
  { answer: "VOLLEYBALL", row: 0,  col: 2,  dir: "down",   clue: "The sport that initially got Magi to notice Shant" },
  { answer: "BATMAN",     row: 1,  col: 0,  dir: "down",   clue: "First superhero Shanty portrayed himself as when we first started flirting" },
  { answer: "MIAMI",      row: 5,  col: 5,  dir: "down",   clue: "The couple's first vacation spot" },
  { answer: "MELACCA",    row: 6,  col: 7,  dir: "down",   clue: "The vacation spot the couple went to with Shanty's parents" },
  { answer: "CESSNA",     row: 11, col: 11, dir: "down",   clue: "Referred to as the flying shitbox by Shanty" },
];

const grid = document.getElementById("cw-grid");
const message = document.getElementById("cw-message");
const cells = {};   // "row,col" -> { input, box, letter }
let current = null; // the word being typed

// number the words in reading order
const starts = [...new Set(words.map(w => w.row * 100 + w.col))].sort((a, b) => a - b);
words.forEach(w => w.number = starts.indexOf(w.row * 100 + w.col) + 1);

words.forEach(word => {
  word.cells = [...word.answer].map((letter, i) => {
    const row = word.row + (word.dir === "down" ? i : 0);
    const col = word.col + (word.dir === "across" ? i : 0);
    const key = row + "," + col;

    if (!cells[key]) {
      const box = document.createElement("div");
      box.className = "cw-cell";
      box.style.gridArea = `${row + 1} / ${col + 1}`;

      const input = document.createElement("input");
      input.autocomplete = "off";
      input.autocapitalize = "characters";
      input.spellcheck = false;
      input.setAttribute("aria-label", `Row ${row + 1}, column ${col + 1}`);

      box.appendChild(input);
      grid.appendChild(box);
      cells[key] = { input, box, letter };
    }
    return cells[key];
  });

  const first = word.cells[0].box;
  if (!first.querySelector("span")) {
    const label = document.createElement("span");
    label.textContent = word.number;
    first.appendChild(label);
  }
});

function pick(word) {
  current = word;
  Object.values(cells).forEach(c => c.box.classList.remove("active"));
  word.cells.forEach(c => c.box.classList.add("active"));
  const where = `${word.number} ${word.dir}`;
  document.getElementById("cw-current").textContent =
    `${where}: ${word.clue} (${word.answer.length})`;
}

function step(cell, by) {
  const next = current.cells[current.cells.indexOf(cell) + by];
  if (next) next.input.focus();
  return next;
}

Object.values(cells).forEach(cell => {
  const through = () => words.filter(w => w.cells.includes(cell));

  cell.input.addEventListener("focus", () => {
    if (!current || !current.cells.includes(cell)) pick(through()[0]);
    cell.input.select();
  });

  // tapping a crossing square again switches between across and down
  let wasFocused = false;
  cell.input.addEventListener("pointerdown", () => wasFocused = document.activeElement === cell.input);
  cell.input.addEventListener("click", () => {
    const options = through();
    if (wasFocused && options.length > 1) pick(options.find(w => w !== current));
    cell.input.select();
  });

  cell.input.addEventListener("input", () => {
    cell.input.value = cell.input.value.replace(/[^a-z]/gi, "").slice(-1).toUpperCase();
    cell.box.classList.remove("right", "wrong");
    message.textContent = "";
    if (cell.input.value) step(cell, 1);
    if (Object.values(cells).every(c => c.input.value === c.letter)) {
      message.textContent = "You solved it!! Shanty is so proud of you 💗";
    }
  });

  cell.input.addEventListener("keydown", e => {
    if (e.key === "Backspace" && !cell.input.value) {
      e.preventDefault();
      const back = step(cell, -1);
      if (back) back.input.value = "";
    }
  });
});

// clue lists
words.forEach(word => {
  const item = document.createElement("button");
  item.textContent = `${word.number}. ${word.clue} (${word.answer.length})`;
  item.addEventListener("click", () => {
    pick(word);
    word.cells[0].input.focus();
  });
  document.getElementById("cw-" + word.dir).appendChild(item);
});

document.getElementById("cw-check").addEventListener("click", () => {
  Object.values(cells).forEach(c => {
    c.box.classList.toggle("right", c.input.value === c.letter);
    c.box.classList.toggle("wrong", c.input.value !== "" && c.input.value !== c.letter);
  });
});

// open and close
document.getElementById("crossword-btn").addEventListener("click", () => {
  document.body.classList.add("playing");
  document.getElementById("games").hidden = true;
  document.getElementById("crossword").hidden = false;
});

document.getElementById("cw-back").addEventListener("click", () => {
  document.body.classList.remove("playing");
  document.getElementById("crossword").hidden = true;
  document.getElementById("games").hidden = false;
});
