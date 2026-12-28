// the days she has logged in, and the challenges
const days = loginDays();

// calendar, one month at a time, weeks starting on Monday
const shown = new Date();
shown.setDate(1);

function showMonth() {
  document.getElementById("month").textContent =
    shown.toLocaleDateString("en", { month: "long", year: "numeric" });
  const cells = [..."MTWTFSS"].map(letter => Object.assign(document.createElement("b"), { textContent: letter }));
  for (let i = (shown.getDay() + 6) % 7; i > 0; i--) cells.push(document.createElement("i"));
  const length = new Date(shown.getFullYear(), shown.getMonth() + 1, 0).getDate();
  for (let n = 1; n <= length; n++) {
    const key = dayKey(new Date(shown.getFullYear(), shown.getMonth(), n));
    const cell = document.createElement("span");
    cell.textContent = n;
    if (days.includes(key)) {
      cell.className = "in";
      cell.setAttribute("aria-label", `${n}, logged in`);
    }
    if (key === dayKey()) cell.classList.add("today");
    cells.push(cell);
  }
  document.getElementById("days").replaceChildren(...cells);
}

[["prev", -1], ["next", 1]].forEach(([id, step]) => {
  document.getElementById(id).addEventListener("click", () => {
    shown.setMonth(shown.getMonth() + step);
    showMonth();
  });
});

showMonth();
document.getElementById("total").textContent =
  `💗 Logged in on ${days.length} ${days.length === 1 ? "day" : "days"}`;

const bar = (done, goal) =>
  `<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(done, goal)}">` +
  `<i style="width:${Math.min(done / goal, 1) * 100}%"></i></div><p>${Math.min(done, goal)} / ${goal}</p>`;

// login rewards, with a picture of what gets unlocked
const views = { cap: "0 0 100 70", shirt: "5 5 90 66", shoes: "15 92 70 30" };
const prizes = Object.entries(SHOP)
  .flatMap(([slot, items]) => items.filter(item => item.unlock).map(item => ({ slot, ...item })))
  .sort((a, b) => a.unlock - b.unlock);

document.getElementById("rewards").innerHTML = prizes.map(prize => `
  <div class="card challenge">
    <div>
      <b>Log in ${prize.unlock} times</b>
      ${bar(days.length, prize.unlock)}
    </div>
    <div class="prize${locked(prize) ? " locked" : ""}">
      <svg viewBox="${views[prize.slot]}">${prize.art}</svg>
      ${locked(prize) ? "🔒" : "🎉"} ${prize.name}
    </div>
  </div>`).join("");

// the other challenges are ticked off by her
let state = {};
try {
  state = JSON.parse(localStorage.getItem("challenges")) || {};
} catch {}
state.snaps = state.snaps || 0;
state.meals = state.meals || [];

function keep() {
  try {
    localStorage.setItem("challenges", JSON.stringify(state));
  } catch {}
}

// meals logged on back-to-back days, counting up to today or yesterday
function mealStreak() {
  const day = new Date();
  if (!state.meals.includes(dayKey(day))) day.setDate(day.getDate() - 1);
  let count = 0;
  while (state.meals.includes(dayKey(day))) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}

function card(title, note, done, goal, buttons) {
  const box = document.createElement("div");
  box.className = "card challenge";
  box.innerHTML = `<div><b>${title}</b>${note ? `<p>${note}</p>` : ""}${bar(done, goal)}<div class="actions"></div></div>`;
  buttons.forEach(([label, off, click, main]) => {
    const button = document.createElement("button");
    button.textContent = label;
    button.disabled = off;
    if (main) button.className = "main";
    button.addEventListener("click", () => {
      click();
      keep();
      showExtras();
    });
    box.querySelector(".actions").appendChild(button);
  });
  return box;
}

function showExtras() {
  const ateToday = state.meals.includes(dayKey());
  const meals = state.mealsDone ? 3 : mealStreak();
  document.getElementById("extras").replaceChildren(
    card("📸 Send shanty snaps", "", state.snaps, 20, [
      [state.snaps >= 20 ? "All 20 sent 💗" : "+1 snap sent", state.snaps >= 20, () => state.snaps++, true],
      ["Undo", state.snaps === 0, () => state.snaps--],
    ]),
    card("🤳 Post shanty on story", "Not close friends, he needs the other guys to see [ego]", state.story ? 1 : 0, 1, [
      [state.story ? "Posted 💗 (tap to undo)" : "I posted him", false, () => state.story = !state.story, true],
    ]),
    card("🍝 Eat a proper meal 3 days in a row", "", meals, 3, [
      [state.mealsDone ? "Done, proud of you 💗" : ateToday ? "Logged for today 💗" : "I ate a proper meal today",
        state.mealsDone || ateToday, () => {
          state.meals.push(dayKey());
          if (mealStreak() >= 3) state.mealsDone = true;
        }, true],
    ]),
  );
}

showExtras();
