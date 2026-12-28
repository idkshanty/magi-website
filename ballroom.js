// their song, from the moment she walks in
let player;

window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player("yt", {
    videoId: "AKnC-W-JPJk",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
    events: {
      onReady: () => player.playVideo(),
      onStateChange: e => {
        if (e.data === 0) player.playVideo(); // round again
      }
    }
  });
};

// no button: if a phone holds the sound back, her first touch anywhere starts it
document.addEventListener("pointerup", () => {
  if (player && player.getPlayerState && player.getPlayerState() !== 1) player.playVideo();
}, { once: true });
