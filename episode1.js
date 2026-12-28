// Episode 1 plays by itself, one scene after another.
// say: the line on screen, who: the speaker, on: which characters are showing
// ("shanty", "princess", "weather"), seconds: how long the scene stays.
const N = "Narrator";
// The song. It starts on "Hopefully never", and the camera lands on Shanty at DROP.
const SONG = "xPEJZ9FeBqs";
const DROP = 21; // seconds into the song where the beat drops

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
  { set: "meet", who: "Princess (under her breath)", say: "Hopefully never.", on: ["princess", "larper"], sad: true, took: true, walk: true, music: true, seconds: 5 },
  { set: "leave", music: true, who: "Princess (thinking)", say: "No one in this town is really fun anymore. Everyone wants me for my possessions and my body.", on: [], seconds: 8 },
  { set: "leave", music: true, who: "Princess (thinking)", say: "I wish I would find one guy that would want me for me, someone sweet and someone caring.", on: [], seconds: 9 },
  { set: "court", music: true, who: N, say: "Then she reaches the volleyball field...", on: [], seconds: 5 },
  { set: "court", music: true, who: "", say: "", on: [], drop: true, him: true, seconds: 8 },
  { set: "court", music: true, who: "", say: "", on: [], seconds: 4 },
  { set: "court", music: true, who: "", say: "", on: [], him: true, seconds: 4 },
  { set: "court", who: "Shanty", say: "Wow, who is that? Is that the princess? She is so pretty, what!!", on: [], him: true, seconds: 7 },
  { set: "court", who: "Shanty", say: "I would imagine my whole life with her, but I don't think she would fancy me. It's okay, I will just be me.", on: [], him: true, seconds: 9 },
  { set: "court", who: N, say: "The princess watches them play volleyball, but for some reason she finds Shanty a little funny.", on: [], seconds: 8 },
  { set: "night", who: N, say: "Then it turns into night, and Shanty finally musters the courage to go talk to the princess.", on: [], top: true, seconds: 7 },
  { set: "night", who: "Shanty", say: "Hey princess, you seem like a really good person. I would like to be friends with you.", on: [], top: true, seconds: 8 },
  { set: "night", who: "Princess", say: "Sure!", on: [], top: true, sure: true, seconds: 4 },
  { set: "night", music: true, who: N, say: "The rest is history.", on: [], top: true, sure: true, seconds: 4 },
  { set: "football", music: true, who: "", say: "", on: [], seconds: 7 },
  { set: "run", music: true, who: "", say: "", on: [], seconds: 7 },
  { set: "picnic", music: true, who: "", say: "", on: [], seconds: 7 },
  { set: "sunset", music: true, who: "", say: "", on: [], seconds: 12 },
  { set: "study", who: "", say: "", on: [], top: true, seconds: 4 },
  { set: "study", who: "Mysterious Man", say: "The princess will be mine.", on: [], top: true, seconds: 5 },
  { set: "study", who: "Mysterious Man", say: "I will end Shanty and steal the princess from him.", on: [], top: true, seconds: 6 },
  { set: "study", who: "Mysterious Man", say: "Muahahahahahaha!", on: [], top: true, laugh: true, seconds: 4 },
  { set: "end", who: "", say: "", on: [], seconds: 6 },
];

// fit the scenes between "Hopefully never" and the drop to the song
const first = scenes.findIndex(s => s.music);
const drop = scenes.findIndex(s => s.drop);
const lead = DROP - 0.5; // the camera takes half a second to get to him
const span = scenes.slice(first, drop).reduce((sum, s) => sum + s.seconds, 0);
if (lead < span) scenes.slice(first, drop).forEach(s => s.seconds *= lead / span);
const songStart = Math.max(0, lead - span);
const songTime = index => songStart + scenes.slice(0, index).reduce((sum, s) => sum + (s.music ? s.seconds : 0), 0);

let player;
let ready = false;
let priming = false;

window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player("yt", {
    videoId: SONG,
    playerVars: { playsinline: 1, rel: 0 },
    events: {
      onReady: () => { ready = true; },
      onStateChange: e => {
        // the silent warm-up from the first tap: stop it again
        if (priming && e.data === 1) {
          priming = false;
          if (!scenes[at].music) { player.pauseVideo(); player.unMute(); }
        }
      }
    }
  });
};

// keep the song in step with the scene on screen
function music() {
  if (!ready) return;
  if (!scenes[at].music) return player.pauseVideo();
  priming = false;
  const time = songTime(at) + scenes[at].seconds - left / 1000;
  if (Math.abs(player.getCurrentTime() - time) > 1.5) player.seekTo(time, true);
  player.unMute();
  player.playVideo();
}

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
  music();
  wait(left);
}

function wait(ms) {
  timer = setTimeout(() => {
    // the drop waits for the song itself, in case it was slow to load
    const state = ready ? player.getPlayerState() : -1;
    if (scenes[at + 1]?.drop && (state === 1 || state === 3) && player.getCurrentTime() < lead) return wait(40);
    if (at < scenes.length - 1) return show(at + 1);
    playing = false;
    left = 0;
    playButton.textContent = "↺ Replay";
  }, ms);
}

function pause() {
  clearTimeout(timer);
  playing = false;
  left -= Date.now() - since;
  stage.classList.add("paused");
  if (ready) player.pauseVideo();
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
  stage.classList.toggle("top", scene.set === "meet" || !!scene.top);
  stage.classList.toggle("him", !!scene.him);
  stage.classList.toggle("sure", !!scene.sure);
  stage.classList.toggle("laugh", !!scene.laugh);
  stage.classList.toggle("took", !!scene.took);
  stage.classList.toggle("turn", !!scene.turn);
  stage.classList.toggle("go", !!scene.walk);
  stage.classList.toggle("spot", !!scene.drop);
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
  if (!startButton.hidden) return start();
  if (playing) pause();
  else if (left > 0) run();
  else {
    document.querySelector(".set.on").classList.remove("on");
    stage.getBoundingClientRect();
    show(0);
  }
});
document.getElementById("back").addEventListener("click", () => (startButton.hidden = true, show(at - 1)));
document.getElementById("next").addEventListener("click", () => (startButton.hidden = true, show(at + 1)));

// nothing plays until she taps, because phones only allow sound after a tap
const startButton = document.getElementById("start");
show(0);
pause();

function start() {
  if (startButton.hidden) return;
  startButton.hidden = true;
  if (ready) {
    priming = true;
    player.mute();
    player.playVideo();
  }
  document.querySelector(".set.on").classList.remove("on");
  stage.getBoundingClientRect();
  show(0);
}
startButton.addEventListener("click", start);
