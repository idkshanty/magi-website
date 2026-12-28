// their song, from the moment she walks in
const playButton = document.getElementById("play-song");
let player;

window.onYouTubeIframeAPIReady = () => {
  player = new YT.Player("yt", {
    videoId: "AKnC-W-JPJk",
    playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
    events: {
      onReady: () => {
        player.playVideo();
        // some phones only allow sound after a tap, so offer one if it stayed quiet
        setTimeout(() => { playButton.hidden = player.getPlayerState() === 1; }, 1800);
      },
      onStateChange: e => {
        if (e.data === 1) playButton.hidden = true;
        if (e.data === 0) player.playVideo(); // round again
      }
    }
  });
};

playButton.addEventListener("click", () => {
  playButton.hidden = true;
  player.playVideo();
});
