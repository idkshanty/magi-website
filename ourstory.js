// their photos, in order: { src: "story-photos/01.jpg", caption: "..." }
// an empty src shows a placeholder until the picture arrives
const photos = [
  { src: "story-photos/01.jpg", caption: "Took the flight early, dont know why but something made me" },
  { src: "story-photos/02.jpg", caption: "Our first party together" },
  { src: "story-photos/03.jpg", caption: "When I got you harold at our first state fair together", wide: true },
  { src: "story-photos/04.jpg", caption: "Our first trip together, although it wasnt the best but it made me realize a few things!", wide: true },
  { src: "story-photos/05.jpg", caption: "When we had our first date together, we HAD to try out this place suzanne was talking about" },
  { src: "story-photos/06.jpg", caption: "Now its one of our go to places in kearney" },
  { src: "story-photos/07.jpg", caption: "When we were in the same team for intramurals and thats the first time I played my favourite sport with you" },
  { src: "story-photos/08.jpg", caption: "Our first birthday together, it was yours" },
  { src: "story-photos/09.jpg", caption: "I was so happy to get you gifts for the first time!" },
  { src: "story-photos/10.jpg", caption: "Our first time apart together, I was in mexico" },
  { src: "story-photos/11.jpg", caption: "And you were back in italy!!!" },
  { src: "story-photos/12.jpg", caption: "But after a month, eventhough it felt like an eternity, we made it back together in my first ever flight with you!" },
  { src: "story-photos/13.jpg", caption: "And just like that we were off to our first vacay together to MIAMIIII" },
  { src: "story-photos/14.jpg", caption: "I miss us in miami, when we had to work through the sickness too", wide: true },
  { src: "story-photos/15.jpg", caption: "Whole time I was admiring how beautiful you looked" },
  { src: "story-photos/16.jpg", caption: "Best looking couple?", wide: true },
  { src: "story-photos/17.jpg", caption: "And then we got our tattoos together yay" },
  { src: "story-photos/18.jpg", caption: "When we couldnt keep our hands off each other at the semester end party" },
  { src: "story-photos/19.jpg", caption: "And then you followed me thousands of miles away to see my home for the first time" },
  { src: "story-photos/20.jpg", caption: "Our first time going to the bird park together in malaysia" },
  { src: "story-photos/21.jpg", caption: "We also went to a cute cat cafe together for the very first time, very cute" },
  { src: "story-photos/22.jpg", caption: "We matched rings like couples do" },
  { src: "story-photos/23.jpg", caption: "And then we went swimming together in a pool for the first time!" },
  { src: "story-photos/24.jpg", caption: "Here you are already meeting my parents's friends, big step if you ask me" },
  { src: "story-photos/25.jpg", caption: "I always observed how you scooped rice up with your nails" },
  { src: "story-photos/26.jpg", caption: "Our first vacay with my family together!!!!!" },
  { src: "story-photos/27.jpg", caption: "Our first international trip together to thailand" },
  { src: "story-photos/28.jpg", caption: "First time I had you officially as my passenger princess" },
  { src: "story-photos/29.jpg", caption: "Prettiest passenger princess" },
  { src: "story-photos/30.jpg", caption: "Prettiest person in the whole wide worldddddd", wide: true },
  { src: "story-photos/31.jpg", caption: "And then we came back and visited batu caves together, it was sooooo hot", wide: true },
  { src: "story-photos/32.jpg", caption: "And then you left but I saw you in New York 4 months later, wow I fell in love again" },
  { src: "story-photos/33.jpg", caption: "Dynamic duo??" },
  { src: "story-photos/34.jpg", caption: "We ate indian food while I had $0 to my name!!" },
  { src: "story-photos/35.jpg", caption: "We made the best subway story" },
  { src: "story-photos/36.jpg", caption: "My wife looks so cool!" },
  { src: "story-photos/37.jpg", caption: "We walked everywhere, hand in hand" },
  { src: "story-photos/38.jpg", caption: "And then you came back to kearney!" },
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
    if (photo.wide) {
      // a sideways or extra tall picture keeps the same frame, with a soft blur of itself around it
      const print = document.createElement("div");
      print.className = "wide";
      print.style.setProperty("--photo", `url("${photo.src}")`);
      print.append(image);
      card.append(print);
    } else card.append(image);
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

// our song, played by YouTube's own player
let player;
window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player("yt", {
    videoId: "u7XjPmN-tHw",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
    events: {
      onReady: () => player.playVideo(),
      onStateChange: e => { if (e.data === 0) player.playVideo(); } // round again
    }
  });
};
// if a phone holds the sound back, her first touch anywhere starts it
document.addEventListener("pointerup", () => {
  if (player && player.getPlayerState && player.getPlayerState() !== 1) player.playVideo();
}, { once: true });
