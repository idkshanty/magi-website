// Episode 1. One line per tap: who is speaking, what they say, and who is on screen.
// Placeholder lines until Shanty writes the real script.
const scenes = [
  { who: "", say: "Once upon a time, a regular guy lived in a regular house.", on: ["shanty"] },
  { who: "Shanty", say: "Another normal day. Nothing ever happens here.", on: ["shanty"] },
  { who: "Princess", say: "Wait... who is that?", on: ["shanty", "princess"] },
  { who: "Shanty", say: "Who, me?", on: ["shanty", "princess"] },
  { who: "Princess", say: "Yes, you. The one in the hoodie.", on: ["shanty", "princess"] },
  { who: "Weather Man", say: "Todays forecast: NO princesses for regular guys!", on: ["shanty", "princess", "weather"], villain: true },
  { who: "", say: "To be continued...", on: ["shanty", "princess", "weather"], villain: true },
];

let at = 0;

function show() {
  const scene = scenes[at];
  document.getElementById("speaker").textContent = scene.who;
  document.getElementById("words").textContent = scene.say;
  ["shanty", "princess", "weather"].forEach(id =>
    document.getElementById(id).classList.toggle("away", !scene.on.includes(id)));
  document.getElementById("stage").classList.toggle("villain", !!scene.villain);
  document.getElementById("count").textContent = `${at + 1} / ${scenes.length}`;
  document.getElementById("back").disabled = at === 0;
  document.getElementById("next").textContent = at === scenes.length - 1 ? "Replay ↺" : "Next ❯";
}

document.getElementById("next").addEventListener("click", () => {
  at = (at + 1) % scenes.length;
  show();
});
document.getElementById("back").addEventListener("click", () => {
  at--;
  show();
});

show();
