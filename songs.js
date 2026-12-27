// Shanty's top songs. Add an entry here to add another.
const MINE = [
  {
    title: "Only U",
    artist: "PARTYNEXTDOOR",
    cover: "https://cdn-images.dzcdn.net/images/cover/10f33f922e266ccb6e5d76f07d93de63/500x500-000000-80-0-0.jpg",
    link: "https://music.apple.com/us/album/only-u/6800903576?i=6800903778",
  },
  {
    title: "For Certain",
    artist: "PARTYNEXTDOOR",
    cover: "https://cdn-images.dzcdn.net/images/cover/0fa427f56dffe98c584e7a7b6c4fc2a7/500x500-000000-80-0-0.jpg",
    link: "https://music.apple.com/us/album/f-o-r-c-e-r-t-a-i-n/1738702582?i=1738703118",
  },
  {
    title: "Some of Your Love",
    artist: "PARTYNEXTDOOR",
    cover: "https://cdn-images.dzcdn.net/images/cover/0c218ca025ff3a0f27f0a435f1f9870c/500x500-000000-80-0-0.jpg",
    link: "https://music.apple.com/us/album/some-of-your-love/6803235614?i=6803236411",
    ribbon: "Recommended",
  },
];

// Deezer's free song search (no key needed). Apple's did not work on iPhone.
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
    window[name] = reply => {
      if (!reply.data) return fail();
      finish();
      resolve(reply.data);
    };
    script.onerror = fail;
    script.src = "https://api.deezer.com/search?output=jsonp" +
      `&limit=${limit}&q=${encodeURIComponent(term)}&callback=${name}`;
    document.head.appendChild(script);
  });
}

const toSong = r => ({
  title: r.title,
  artist: r.artist.name,
  cover: r.album.cover_big,
  link: `https://music.apple.com/search?term=${encodeURIComponent(`${r.title} ${r.artist.name}`)}`,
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
  if (song.ribbon) {
    const ribbon = document.createElement("em");
    ribbon.className = "ribbon";
    ribbon.textContent = song.ribbon;
    face.classList.add("has-ribbon");
    face.appendChild(ribbon);
  }
  const title = document.createElement("b");
  title.textContent = song.title;
  const artist = document.createElement("span");
  artist.textContent = song.artist;
  item.append(face, title, artist);
  return item;
}

// his songs
document.getElementById("mine").replaceChildren(...MINE.map(card));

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
  document.getElementById("send-songs").hidden = yours.length === 0;
  document.getElementById("sent").textContent = ""; // the list has changed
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

// emails her list to Shanty through Web3Forms (this kind of key is meant to be public)
const WEB3FORMS_KEY = "f51fa7a3-7b5d-44d7-ad92-b454d6b8153b";

document.getElementById("send-songs").addEventListener("click", async e => {
  const button = e.currentTarget;
  const sent = document.getElementById("sent");
  button.disabled = true;
  sent.textContent = "Sending...";
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: WEB3FORMS_KEY,
        subject: "Songs for you to listen to 🎶",
        from_name: "Some Sexy Songs For You",
        message: yours.map((song, i) =>
          `${i + 1}. ${song.title}${song.artist ? ` by ${song.artist}` : ""}${song.link ? `\n${song.link}` : ""}`
        ).join("\n\n"),
      }),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    sent.textContent = "Sent! Shanty will give them a listen 💗";
  } catch {
    sent.textContent = "That didn't send. Your songs are still here, try again.";
  }
  button.disabled = false;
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
