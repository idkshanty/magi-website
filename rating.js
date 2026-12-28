// the end card: she rates the episode out of 10 and it gets emailed to Shanty
const RATING_KEY = "f51fa7a3-7b5d-44d7-ad92-b454d6b8153b";
const episode = document.body.dataset.episode;
const saved = `episode${episode}Rating`;

const rateButton = document.getElementById("rate");
const stars = document.getElementById("scores");
const thanks = document.getElementById("rated");

function label() {
  const score = localStorage.getItem(saved);
  rateButton.textContent = score ? `⭐ You rated it ${score}/10` : "⭐ Rate this episode";
}

for (let score = 1; score <= 10; score++) {
  const button = document.createElement("button");
  button.textContent = score;
  button.setAttribute("aria-label", `${score} out of 10`);
  button.addEventListener("click", () => send(score));
  stars.append(button);
}

rateButton.addEventListener("click", () => {
  rateButton.hidden = true;
  thanks.textContent = "";
  stars.hidden = false;
});

async function send(score) {
  stars.hidden = true;
  thanks.textContent = "Sending...";
  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: RATING_KEY,
        subject: `Episode ${episode} got ${score}/10 ⭐`,
        from_name: "Shantys Stories",
        message: `Episode ${episode} was rated ${score} out of 10.`,
      }),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    localStorage.setItem(saved, score);
    thanks.textContent = `${score}/10! Shanty will see it 💗`;
  } catch {
    thanks.textContent = "That didn't send, try again";
  }
  label();
  rateButton.hidden = false;
}

label();
