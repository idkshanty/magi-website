// Shantys Wordle
{
  const answer = "HAROLD";
  const tries = 6;
  const board = document.getElementById("wd-board");
  const keyboard = document.getElementById("wd-keys");
  const message = document.getElementById("wd-message");
  const section = document.getElementById("wordle");

  let row = 0;
  let guess = "";
  let over = false;

  const rows = Array.from({ length: tries }, () => {
    const line = document.createElement("div");
    line.className = "wd-row";
    for (let i = 0; i < answer.length; i++) line.appendChild(document.createElement("span"));
    board.appendChild(line);
    return [...line.children];
  });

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

  function submit() {
    if (guess.length < answer.length) {
      message.textContent = "Not enough letters";
      return;
    }
    score(guess).forEach((result, i) => {
      rows[row][i].className = result;
      const key = keys[guess[i]];
      if (rank[result] > (rank[key.className] || 0)) key.className = result;
    });

    const won = guess === answer;
    row++;
    guess = "";
    over = won || row === tries;
    if (won) {
      message.textContent = "You got it!! 💗";
      solved("wordle");
    } else if (over) message.textContent = `It was ${answer}`;
    document.getElementById("wd-again").hidden = !over;
  }

  function press(key) {
    if (over) return;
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

  document.getElementById("wd-again").addEventListener("click", e => {
    row = 0;
    guess = "";
    over = false;
    message.textContent = "";
    rows.flat().forEach(tile => { tile.textContent = ""; tile.className = ""; });
    Object.values(keys).forEach(key => {
      if (!key.classList.contains("wide")) key.className = "";
    });
    e.target.hidden = true;
  });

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
