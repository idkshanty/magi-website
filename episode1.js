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
  { set: "meet", who: N, say: "As she passes the fruit stall, a voice calls out from down the street.", on: ["princess"], seconds: 6 },
  { set: "meet", who: "Carter the Larper", say: "Ms princess! Ms princess!", on: ["princess", "larper"], seconds: 5 },
  { set: "meet", who: "Princess (to herself)", say: "Oh no, it's Carter the Larper, the most boring person in this whole town.", on: ["princess", "larper"], sad: true, turn: true, seconds: 7 },
  { set: "meet", who: "Princess (to herself)", say: "I've heard stories that a snail had reached home faster than words have left his mouth.", on: ["princess", "larper"], sad: true, seconds: 8 },
  { set: "meet", who: N, say: "This is Carter the Larper, the most boring person in the town. Everyone knows he has a thing for the princess.", on: ["princess", "larper"], sad: true, seconds: 8 },
  { set: "meet", who: N, say: "He is always trying to talk to her and impress her, but she is never interested.", on: ["princess", "larper"], sad: true, seconds: 7 },
  { set: "meet", who: N, say: "Carter reaches into his pocket and pulls out a tomato.", on: ["princess", "larper"], sad: true, offer: true, seconds: 5 },
  { set: "meet", who: "Carter the Larper", say: "Princess, I grew this tomato for you. My family has the same ethnicity as you, maybe we would be a good match.", on: ["princess", "larper"], sad: true, offer: true, seconds: 9 },
  { set: "meet", who: "Princess", say: "Thank you a lot for the tomato, Carter, but I have to go.", on: ["princess", "larper"], sad: true, took: true, seconds: 7 },
  { set: "meet", who: "Carter the Larper", say: "So when can I see you again?", on: ["princess", "larper"], sad: true, took: true, seconds: 5 },
  { set: "meet", who: "Princess", say: "Soon.", on: ["princess", "larper"], sad: true, took: true, seconds: 4 },
  { set: "meet", who: "Princess (under her breath)", say: "Hopefully never.", on: ["princess", "larper"], sad: true, took: true, seconds: 5 },
  { set: "leave", who: N, say: "And with that, the princess walks away.", on: [], seconds: 6 },
  { set: "leave", who: "Princess (thinking)", say: "No one in this town is really fun anymore. Everyone wants me for my possessions and my body.", on: [], seconds: 8 },
  { set: "leave", who: "Princess (thinking)", say: "I wish I would find one guy that would want me for me, someone sweet and someone caring.", on: [], seconds: 9 },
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
  ["shanty", "princess", "weather", "larper"].forEach(id =>
    document.getElementById(id).classList.toggle("away", !scene.on.includes(id)));
  // switching "on" also starts that place's animations from the beginning
  document.querySelectorAll(".set").forEach(set =>
    set.classList.toggle("on", set.id === "set-" + scene.set));
  stage.classList.toggle("talk", scene.set === "meet");
  stage.classList.toggle("took", !!scene.took);
  stage.classList.toggle("turn", !!scene.turn);
  document.getElementById("princess").src = scene.sad ? "story-princess-unimpressed.svg" : "story-princess.svg";
  const larper = document.getElementById("larper");
  larper.src = scene.offer ? "story-larper-tomato.svg" : "story-larper.svg";
  larper.classList.toggle("run", scene.say.startsWith("Ms princess"));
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
