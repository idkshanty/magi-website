// their photos, in order: { src: "story-photos/01.jpg", caption: "..." }
// an empty src shows a placeholder until the picture arrives
const photos = [
  { src: "", caption: "" },
  { src: "", caption: "" },
  { src: "", caption: "" },
  { src: "", caption: "" },
];

const album = document.getElementById("album");
photos.forEach((photo, i) => {
  const slide = document.createElement("section");
  slide.className = "slide";
  const card = document.createElement("figure");
  card.style.setProperty("--tilt", `${i % 2 ? 2 : -2}deg`);
  if (photo.src) {
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.caption || `Our photo ${i + 1}`;
    card.append(image);
  } else {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = `Photo ${i + 1}`;
    card.append(empty);
  }
  const words = document.createElement("figcaption");
  words.textContent = photo.caption || "♥";
  card.append(words);
  slide.append(card);
  album.append(slide);
});

// the picture underneath sinks back and dims as the next one slides over it
const slides = [...album.children];
function settle() {
  slides.forEach((slide, i) => {
    const next = slides[i + 1];
    if (!next) return;
    const covered = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / innerHeight));
    const card = slide.firstElementChild;
    card.style.scale = 1 - covered * 0.08;
    card.style.filter = `brightness(${1 - covered * 0.55})`;
  });
}
addEventListener("scroll", () => requestAnimationFrame(settle), { passive: true });
addEventListener("resize", settle);
settle();

// our song: put the file name here once it arrives, e.g. "our-story.mp3"
const SONG = "";
if (SONG) {
  const song = new Audio(SONG);
  song.loop = true;
  // if the phone holds sound back, her first touch starts it
  const start = () => song.play().then(() => removeEventListener("pointerup", start), () => {});
  addEventListener("pointerup", start);
  start();
}
