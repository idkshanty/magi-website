// Shanty's top songs. Add a line here to add another.
const MINE = [
  { title: "Only U", artist: "PARTYNEXTDOOR" },
  { title: "For Certain", artist: "PARTYNEXTDOOR" },
  { title: "Some of Your Love", artist: "PARTYNEXTDOOR" },
];

// ask Apple's free song search (no key needed)
let calls = 0;
function search(term, limit) {
  return new Promise((resolve, reject) => {
    const name = `songResults${++calls}`;
    const script = document.createElement("script");
    const finish = () => {
      clearTimeout(timer);
      script.remove();
      window[name] = () => {}; // ignore a late answer
    };
    const fail = () => { finish(); reject(new Error("search failed")); };
    const timer = setTimeout(fail, 8000);
    window[name] = data => { finish(); resolve(data.results); };
    script.onerror = fail;
    script.src = "https://itunes.apple.com/search?media=music&entity=song" +
      `&limit=${limit}&term=${encodeURIComponent(term)}&callback=${name}`;
    document.head.appendChild(script);
  });
}

const toSong = r => ({
  title: r.trackName,
  artist: r.artistName,
  cover: (r.artworkUrl100 || "").replace("100x100", "400x400"),
  link: r.trackViewUrl || "",
});

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}
function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function card(song) {
  const item = document.createElement("div");
  item.className = "song";
  const face = document.createElement(song.link ? "a" : "div");
  if (song.link) {
    face.href = song.link;
    face.target = "_blank";
    face.rel = "noopener";
  }
  const cover = document.createElement(song.cover ? "img" : "div");
  cover.className = "cover";
  if (song.cover) {
    cover.src = song.cover;
    cover.alt = `Cover of ${song.title}`;
  } else {
    cover.textContent = "🎵";
  }
  face.appendChild(cover);
  const title = document.createElement("b");
  title.textContent = song.title;
  const artist = document.createElement("span");
  artist.textContent = song.artist;
  item.append(face, title, artist);
  return item;
}

// his songs, with covers looked up once and then remembered
const covers = load("myCovers", {});
function showMine() {
  document.getElementById("mine").replaceChildren(
    ...MINE.map(song => card({ ...song, ...covers[song.title] })));
}
showMine();

const plain = text => text.toLowerCase().replace(/[^a-z0-9]/g, "");
MINE.filter(song => !covers[song.title]).forEach(async song => {
  try {
    const results = await search(`${song.artist} ${song.title}`, 10);
    const match = results.find(r =>
      plain(r.artistName).includes(plain(song.artist)) && plain(r.trackName).startsWith(plain(song.title)));
    if (!match) return;
    const { cover, link } = toSong(match);
    covers[song.title] = { cover, link };
    store("myCovers", covers);
    showMine();
  } catch {}
});

// her songs
let yours = load("herSongs", []);
function showYours() {
  document.getElementById("yours").replaceChildren(...yours.map((song, i) => {
    const item = card(song);
    const remove = document.createElement("button");
    remove.className = "remove";
    remove.textContent = "✕";
    remove.setAttribute("aria-label", `Remove ${song.title}`);
    remove.addEventListener("click", () => {
      yours.splice(i, 1);
      store("herSongs", yours);
      showYours();
    });
    item.appendChild(remove);
    return item;
  }));
  document.getElementById("empty").hidden = yours.length > 0;
  document.getElementById("yours").parentElement.hidden = yours.length === 0;
}
showYours();

// typing shows matching songs: tap one, then Add
const input = document.getElementById("song");
const list = document.getElementById("suggestions");
const addBtn = document.getElementById("add-btn");
let picked = null;
let waiting;

function suggest(songs) {
  list.replaceChildren(...songs.map(song => {
    const option = document.createElement("button");
    option.type = "button";
    option.textContent = song.artist ? `${song.title} · ${song.artist}` : `“${song.title}”`;
    option.addEventListener("click", () => {
      picked = song;
      [...list.children].forEach(o => o.classList.toggle("on", o === option));
      addBtn.disabled = false;
    });
    return option;
  }));
}

input.addEventListener("input", () => {
  clearTimeout(waiting);
  picked = null;
  addBtn.disabled = true;
  const term = input.value.trim();
  const typed = { title: term, artist: "" }; // what she typed, as it is
  suggest(term ? [typed] : []);
  if (term.length < 3) return;
  waiting = setTimeout(async () => {
    try {
      const results = await search(term, 5);
      if (input.value.trim() !== term) return; // she has typed more since
      suggest([...results.map(toSong), typed]);
    } catch {}
  }, 600);
});

document.getElementById("add").addEventListener("submit", e => {
  e.preventDefault();
  if (!picked) return;
  clearTimeout(waiting);
  yours.push(picked);
  store("herSongs", yours);
  showYours();
  input.value = "";
  picked = null;
  addBtn.disabled = true;
  suggest([]);
  const track = document.getElementById("yours");
  track.scrollLeft = track.scrollWidth;
});

document.querySelectorAll(".carousel").forEach(box => {
  const track = box.querySelector(".track");
  box.querySelector(".prev").addEventListener("click", () => track.scrollBy({ left: -162 }));
  box.querySelector(".next").addEventListener("click", () => track.scrollBy({ left: 162 }));
});

// menu
const nav = document.getElementById("side-nav");
document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.id === "post-btn") location.href = "post.html";
    else if (button.id === "mini-btn") location.href = "mini.html";
    else if (button.id === "stories-btn") location.href = "stories.html";
    else button.textContent = "Coming soon!";
  });
});

document.addEventListener("click", e => {
  if (!e.target.closest("#side-nav, #menu-btn")) nav.classList.remove("open");
});
