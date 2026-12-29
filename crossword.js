// Shantys Crossword
const words = [
  { answer: "SINGAPORE", row: 0, col: 6, dir: "across", clue: "The country that doesnt exist but people like it for some reason." },
  { answer: "COPILOT", row: 3, col: 6, dir: "across", clue: "when shanty flies a cessna, magi will be his ____" },
  { answer: "ESTATHE", row: 5, col: 0, dir: "across", clue: "Magis favourite drink" },
  { answer: "SHAGISTAN", row: 6, col: 9, dir: "across", clue: "Shantys hayday username" },
  { answer: "KILL", row: 7, col: 3, dir: "across", clue: "When some guy says he likes magi this is what we shall do to him" },
  { answer: "PINGPONG", row: 10, col: 17, dir: "across", clue: "The sport the couple played so much in the cte ground floor" },
  { answer: "DIWALI", row: 12, col: 9, dir: "across", clue: "festival of lights" },
  { answer: "ROBUR", row: 9, col: 22, dir: "down", clue: "hmm where did magi learn to swim or strength in latin" },
  { answer: "SEYCHELLES", row: 0, col: 6, dir: "down", clue: "The other country magi wants to be married in" },
  { answer: "AIRASIA", row: 2, col: 9, dir: "down", clue: "The airline that the couple took to go to thailand" },
  { answer: "GAGANDEEP", row: 2, col: 17, dir: "down", clue: "Indian name magi knows from italy" },
  { answer: "FRIDAKAHLO", row: 4, col: 13, dir: "down", clue: "Self portrait with thorn necklace and humming bird." },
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
      solved("crossword");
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
