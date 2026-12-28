// Episode 1 plays by itself, one scene after another.
// say: the line on screen, who: the speaker, on: which characters are showing
// ("shanty", "princess", "weather"), seconds: how long the scene stays.
const N = "Narrator";
const scenes = [
  { set: "castle", who: N, say: "The kingdom of Magi Land sits on an elevation of 3000 feet.", on: [], seconds: 6 },
  { set: "castle", who: N, say: "Here there is a castle which has a princess who is referred to as the prettiest person in the whole world by its townspeople.", on: [], seconds: 8 },
  { set: "castle", who: N, say: "They all love her, they all love how kind she is and how much she cares for the people of her own kingdom.", on: [], seconds: 8 },
  { set: "throne", who: N, say: "Today is a Monday and is awfully boring.", on: [], seconds: 6 },
  { set: "throne", who: N, say: "The princess decides to take a stroll through the town today.", on: [], seconds: 6 },
  { set: "hill", who: N, say: "She goes down the hill...", on: [], seconds: 8 },
  { set: "town", who: N, say: "...and starts walking through the town and through the shops.", on: [], seconds: 9 },
];

let at = 0;
let playing = true;
let timer;
let left = 0; // milliseconds left in this scene
let since = 0;

const stage = document.getElementById("stage");
const playButton = document.getElementById("play");

function run() {
  clearTimeout(timer);
  playing = true;
  stage.classList.remove("paused");
  playButton.textContent = "⏸ Pause";
  since = Date.now();
  timer = setTimeout(() => {
    if (at < scenes.length - 1) return show(at + 1);
    playing = false;
    left = 0;
    playButton.textContent = "↺ Replay";
  }, left);
}

function pause() {
  clearTimeout(timer);
  playing = false;
  left -= Date.now() - since;
  stage.classList.add("paused");
  playButton.textContent = "▶ Play";
}

function show(index) {
  at = index;
  const scene = scenes[at];
  document.getElementById("line").hidden = !scene.say;
  document.getElementById("speaker").textContent = scene.who;
  document.getElementById("words").textContent = scene.say;
  ["shanty", "princess", "weather"].forEach(id =>
    document.getElementById(id).classList.toggle("away", !scene.on.includes(id)));
  // switching "on" also starts that place's animations from the beginning
  document.querySelectorAll(".set").forEach(set =>
    set.classList.toggle("on", set.id === "set-" + scene.set));
  document.getElementById("back").disabled = at === 0;
  document.getElementById("next").disabled = at === scenes.length - 1;
  left = scene.seconds * 1000;
  run();
}

playButton.addEventListener("click", () => {
  if (playing) pause();
  else if (left > 0) run();
  else {
    document.querySelector(".set.on").classList.remove("on");
    stage.getBoundingClientRect();
    show(0);
  }
});
document.getElementById("back").addEventListener("click", () => show(at - 1));
document.getElementById("next").addEventListener("click", () => show(at + 1));

show(0);
