// Episode 1 plays by itself, one scene after another.
// say: the line on screen, who: the speaker, on: which characters are showing
// ("shanty", "princess", "weather"), seconds: how long the scene stays.
const scenes = [
  { who: "", say: "", on: [], seconds: 9 }, // the castle on the hill and the town below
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
  // start the camera move again
  const castle = document.getElementById("castle");
  castle.style.animation = "none";
  castle.getBoundingClientRect();
  castle.style.animation = "";
  document.getElementById("back").disabled = at === 0;
  document.getElementById("next").disabled = at === scenes.length - 1;
  left = scene.seconds * 1000;
  run();
}

playButton.addEventListener("click", () => {
  if (playing) pause();
  else if (left > 0) run();
  else show(0);
});
document.getElementById("back").addEventListener("click", () => show(at - 1));
document.getElementById("next").addEventListener("click", () => show(at + 1));

show(0);
