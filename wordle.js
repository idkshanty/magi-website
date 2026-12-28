// Shantys Wordle
{
  // add a line here for another puzzle
  const puzzles = [
    { answer: "CASPER", clue: "it's a name 👀" },
    { answer: "KRABI", clue: "Place the couple has visited" },
  ];
  const tries = 6;
  const board = document.getElementById("wd-board");
  const keyboard = document.getElementById("wd-keys");
  const message = document.getElementById("wd-message");
  const section = document.getElementById("wordle");

  // each puzzle keeps its own guesses, so she can switch back and forth
  // saved, so reloading the page doesn't give her a fresh go
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem("wordle")) || {};
  } catch {}
  const played = puzzles.map(p => (saved.played && saved.played[p.answer]) || []);
  let lastDone = saved.lastDone || 0;
  const wait = 24 * 60 * 60 * 1000;
  function keep() {
    try {
      localStorage.setItem("wordle", JSON.stringify({
        played: Object.fromEntries(puzzles.map((p, i) => [p.answer, played[i]])),
        lastDone,
      }));
    } catch {}
  }
  const finished = i => played[i].includes(puzzles[i].answer) || played[i].length === tries;
  // how long until she may play an unfinished puzzle
  const waitLeft = () => finished(current) ? 0 : Math.max(0, lastDone + wait - Date.now());
  let current = 0;
  let answer, rows, row, guess, over;

  const keys = {};
  ["QWERTYUIOP", "ASDFGHJKL", "⏎ZXCVBNM⌫"].forEach(letters => {
    const line = document.createElement("div");
    [...letters].forEach(letter => {
      const name = letter === "⏎" ? "Enter" : letter === "⌫" ? "Backspace" : letter;
      const key = document.createElement("button");
      key.textContent = name === "Enter" ? "ENTER" : letter;
      if (name.length > 1) key.className = "wide";
      key.addEventListener("click", () => {
        key.blur();
        press(name);
      });
      keys[name] = key;
      line.appendChild(key);
    });
    keyboard.appendChild(line);
  });

  // green first, then yellow only for letters that are still unused
  function score(word) {
    const left = [...answer];
    const result = [...word].map((letter, i) => {
      if (letter !== answer[i]) return "absent";
      left[i] = null;
      return "correct";
    });
    [...word].forEach((letter, i) => {
      const at = left.indexOf(letter);
      if (result[i] === "absent" && at !== -1) {
        result[i] = "present";
        left[at] = null;
      }
    });
    return result;
  }

  const rank = { absent: 1, present: 2, correct: 3 };

  function mark(word, at) {
    score(word).forEach((result, i) => {
      rows[at][i].textContent = word[i];
      rows[at][i].className = result;
      const key = keys[word[i]];
      if (rank[result] > (rank[key.className] || 0)) key.className = result;
    });
  }

  function finish() {
    const won = played[current].includes(answer);
    over = won || row === tries;
    message.textContent = won ? "You got it!! 💗" : over ? `It was ${answer}` : "";
    return won;
  }

  // draw the chosen puzzle, with whatever she has guessed so far
  function show(index) {
    current = index;
    answer = puzzles[current].answer;
    board.replaceChildren();
    // keep the tiles small enough for the keyboard to stay on screen
    board.style.maxWidth = `min(${answer.length * 52}px, ${answer.length * 5}vh)`;
    rows = Array.from({ length: tries }, () => {
      const line = document.createElement("div");
      line.className = "wd-row";
      line.style.gridTemplateColumns = `repeat(${answer.length}, 1fr)`;
      for (let i = 0; i < answer.length; i++) line.appendChild(document.createElement("span"));
      board.appendChild(line);
      return [...line.children];
    });
    Object.values(keys).forEach(key => {
      if (!key.classList.contains("wide")) key.className = "";
    });
    played[current].forEach(mark);
    row = played[current].length;
    guess = "";
    document.getElementById("wd-clue").textContent = `Clue: ${puzzles[current].clue}`;
    document.getElementById("wd-number").textContent = `Wordle ${current + 1} of ${puzzles.length}`;
    document.getElementById("wd-prev").disabled = current === 0;
    document.getElementById("wd-next").disabled = current === puzzles.length - 1;
    finish();
    showWait();
  }

  function showWait() {
    const left = Math.ceil(waitLeft() / 1000);
    const timer = document.getElementById("wd-timer");
    if (left) {
      const two = n => String(n).padStart(2, "0");
      timer.textContent = `⏳ Next wordle in ${two(Math.floor(left / 3600))}h ${two(Math.floor(left / 60) % 60)}m ${two(left % 60)}s`;
    } else {
      timer.textContent = finished(current) && puzzles.every((p, i) => finished(i))
        ? "You've done them all, more coming soon 💗" : "";
    }
    section.classList.toggle("waiting", left > 0);
  }
  setInterval(showWait, 1000);

  function submit() {
    if (guess.length < answer.length) {
      message.textContent = "Not enough letters";
      return;
    }
    mark(guess, row);
    played[current].push(guess);
    row++;
    guess = "";
    const won = finish();
    if (over) lastDone = Date.now();
    keep();
    showWait();
    if (won) solved("wordle");
  }

  function press(key) {
    if (over || waitLeft()) return;
    message.textContent = "";
    if (key === "Enter") return submit();
    if (key === "Backspace") guess = guess.slice(0, -1);
    else if (guess.length < answer.length) guess += key;
    rows[row].forEach((tile, i) => {
      tile.textContent = guess[i] || "";
      tile.className = guess[i] ? "filled" : "";
    });
  }

  document.addEventListener("keydown", e => {
    if (section.hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter" && e.target.closest("a, button")) return; // let buttons work
    if (e.key === "Enter" || e.key === "Backspace") press(e.key);
    else if (/^[a-z]$/i.test(e.key)) press(e.key.toUpperCase());
  });

  [["wd-prev", -1], ["wd-next", 1]].forEach(([id, step]) => {
    document.getElementById(id).addEventListener("click", e => {
      e.currentTarget.blur();
      show(current + step);
    });
  });

  show(0);

  // open and close
  document.getElementById("wordle-btn").addEventListener("click", e => {
    e.currentTarget.blur();
    document.body.classList.add("playing");
    document.getElementById("games").hidden = true;
    section.hidden = false;
  });

  document.getElementById("wd-back").addEventListener("click", () => {
    document.body.classList.remove("playing");
    section.hidden = true;
    document.getElementById("games").hidden = false;
  });
}
