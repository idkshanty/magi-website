// the tape recorder: the keys behave like the real thing, and everything you hear is made with Web Audio
const RECORDING = "tape.mp3?v=1";

const screen = document.getElementById("screen");
const slot = document.getElementById("slot");
const loose = document.getElementById("loose");
const led = document.getElementById("led");
const counter = document.getElementById("counter");
const volume = document.querySelector("#volume input");
const keys = Object.fromEntries([...document.querySelectorAll("#keys button")].map(k => [k.id, k]));

let ctx, output, hiss, tape, source, whir;
let loaded = false;   // is the cassette in the recorder?
let mode = "stop";    // stop, play, rew or ff
let paused = false;
let position = 0;     // seconds into the tape
let last = 0;
let angle = 0;

const file = fetch(RECORDING).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null);

function noise(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// a few soft notes, used until the real recording is added
function standIn() {
  const notes = [392, 494, 587, 494, 440, 523, 659, 523, 392, 494, 587, 784];
  const buffer = ctx.createBuffer(1, ctx.sampleRate * notes.length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const t = i / ctx.sampleRate;
    const into = t % 1;
    data[i] = 0.35 * Math.sin(2 * Math.PI * notes[Math.floor(t)] * t) * Math.min(1, into * 30) * Math.exp(-2.5 * into);
  }
  return buffer;
}

// set up the sound on the first touch, as browsers require
function wake() {
  if (ctx) {
    ctx.resume();
    return;
  }
  // iPhones: play even with the ringer switch on silent
  if (navigator.audioSession) navigator.audioSession.type = "playback";
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  ctx.resume();

  output = ctx.createGain();
  output.gain.value = volume.value / 100;
  output.connect(ctx.destination);

  file.then(data => data ? ctx.decodeAudioData(data) : null)
    .catch(() => null)
    .then(buffer => {
      tape = buffer || standIn();
      if (mode === "play" && !paused) start();
    });
}

// old tape sound: a narrow range, a bit of crunch
function worn() {
  const low = ctx.createBiquadFilter();
  low.type = "highpass";
  low.frequency.value = 180;
  const crunch = ctx.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) {
    const x = i / (curve.length - 1) * 2 - 1;
    curve[i] = Math.tanh(2.4 * x) / Math.tanh(2.4);
  }
  crunch.curve = curve;
  const high = ctx.createBiquadFilter();
  high.type = "lowpass";
  high.frequency.value = 4600;
  low.connect(crunch).connect(high).connect(output);
  return low;
}

// a loop of filtered noise, for tape hiss and the motor winding
function hum(frequency, level) {
  const src = ctx.createBufferSource();
  src.buffer = noise(2);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = frequency;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.value = level;
  src.connect(filter).connect(gain).connect(output);
  src.start();
  return src;
}

function start() {
  if (!tape) return;
  source = ctx.createBufferSource();
  source.buffer = tape;
  const now = ctx.currentTime;
  // the motor takes a moment to get up to speed
  source.playbackRate.setValueAtTime(0.75, now);
  source.playbackRate.linearRampToValueAtTime(1, now + 0.3);
  // then the speed wavers very slightly
  for (const [rate, depth] of [[0.7, 0.006], [7, 0.002]]) {
    const wobble = ctx.createOscillator();
    const amount = ctx.createGain();
    wobble.frequency.value = rate;
    amount.gain.value = depth;
    wobble.connect(amount).connect(source.playbackRate);
    wobble.start();
    source.addEventListener("ended", () => wobble.stop());
  }
  source.connect(worn());
  source.start(0, position);
  hiss = hum(3500, 0.035);
  last = now;
}

function silence() {
  [source, hiss, whir].forEach(node => node && node.stop());
  source = hiss = whir = null;
}

// the mechanical clunk of a key: two quick knocks
function clunk() {
  [0, 0.055].forEach((delay, i) => {
    const at = ctx.currentTime + delay;
    const snap = ctx.createBufferSource();
    snap.buffer = noise(0.04);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = i ? 1500 : 2800;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(i ? 0.5 : 0.9, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.035);
    snap.connect(filter).connect(gain).connect(output);
    snap.start(at);
    const thump = ctx.createOscillator();
    const soft = ctx.createGain();
    thump.frequency.value = 130;
    soft.gain.setValueAtTime(0.35, at);
    soft.gain.exponentialRampToValueAtTime(0.001, at + 0.06);
    thump.connect(soft).connect(output);
    thump.start(at);
    thump.stop(at + 0.07);
  });
}

function show() {
  for (const name of ["play", "rew", "ff"]) {
    keys[name].classList.toggle("down", mode === name);
    keys[name].setAttribute("aria-pressed", mode === name);
  }
  keys.pause.classList.toggle("down", paused);
  keys.pause.setAttribute("aria-pressed", paused);
  led.classList.toggle("on", mode === "play" && !paused);
}

function say(text) {
  screen.textContent = text;
}

function change(next) {
  silence();
  mode = next;
  last = ctx.currentTime;
  if (mode === "play" && !paused) start();
  if (mode === "rew" || mode === "ff") whir = hum(mode === "ff" ? 1900 : 1500, 0.16);
  say({ play: paused ? "Paused" : "Playing... 💗", rew: "Rewinding", ff: "Fast forwarding", stop: "Press play" }[mode]);
  show();
}

function insert() {
  wake();
  clunk();
  loaded = true;
  loose.hidden = true;
  slot.innerHTML = cassetteArt();
  slot.classList.add("full");
  say("Now press play");
}

function eject() {
  loaded = false;
  position = 0;
  counter.textContent = "000";
  slot.innerHTML = "";
  slot.classList.remove("full");
  loose.hidden = false;
  say("Put the tape in the recorder");
}

function press(name) {
  wake();
  clunk();
  if (name === "rec") return say("The record tab is snapped off, this one can't be taped over 💗");
  if (!loaded) return say("Put the tape in the recorder");
  if (name === "stop") {
    if (mode === "stop" && !paused) return eject();
    paused = false;
    return change("stop");
  }
  if (name === "pause") {
    paused = !paused;
    return mode === "play" ? change("play") : (say(paused ? "Pause is down" : "Press play"), show());
  }
  if (tape && name !== "rew" && position >= tape.duration) return say("End of the tape, rewind it first");
  if (name === "rew" && position <= 0) return say("It's already at the start");
  if (mode !== name) change(name);
}

// move the tape along and turn the reels
function tick() {
  requestAnimationFrame(tick);
  if (!ctx || mode === "stop" || !tape) return;
  const now = ctx.currentTime;
  const passed = now - last;
  last = now;
  const speed = mode === "play" ? (paused ? 0 : 1) : mode === "ff" ? 10 : -10;
  position = Math.min(tape.duration, Math.max(0, position + passed * speed));
  angle += passed * speed * 140;
  slot.querySelectorAll(".reel").forEach(r => r.style.transform = `rotate(${angle}deg)`);
  counter.textContent = String(Math.floor(position)).padStart(3, "0");
  // the key pops back up at either end of the tape
  if ((speed > 0 && position >= tape.duration) || (speed < 0 && position <= 0)) {
    clunk();
    change("stop");
    say(position ? "End of the tape, rewind to hear it again" : "Back at the start, press play");
  }
}

loose.innerHTML = cassetteArt();
loose.addEventListener("click", insert);
Object.entries(keys).forEach(([name, key]) => key.addEventListener("click", () => press(name)));
volume.addEventListener("input", () => { if (output) output.gain.value = volume.value / 100; });
tick();
