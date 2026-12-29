// Shanty's Web3Forms access key: messages from the lounge get emailed to him.
// (This kind of key is meant to be public.)
const WEB3FORMS_KEY = "f51fa7a3-7b5d-44d7-ad92-b454d6b8153b";

// whatever she types is kept on this device until it has been sent
const thought = document.getElementById("thought");
const sent = document.getElementById("sent");
const sendButton = document.getElementById("send");

function keep(text) {
  try {
    localStorage.setItem("loungeMessage", text);
  } catch {}
}

try {
  thought.value = localStorage.getItem("loungeMessage") || "";
} catch {}
thought.addEventListener("input", () => keep(thought.value));

// without a key, hand the message to her phone's share sheet (or copy it)
async function shareIt(text) {
  if (navigator.share) {
    await navigator.share({ text });
    sent.textContent = "Make sure it reached Shanty 💗";
  } else {
    await navigator.clipboard.writeText(text);
    sent.textContent = "Copied! Paste it to Shanty 💗";
  }
}

async function emailIt(text) {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: WEB3FORMS_KEY,
      subject: "A message from the lounge 💌",
      from_name: "Shantys Lounge",
      message: text,
    }),
  });
  const result = await response.json();
  if (!result.success) throw new Error(result.message);
  thought.value = "";
  keep("");
  sent.textContent = "Sent! Shanty will read it soon 💗";
}

document.getElementById("talk").addEventListener("submit", async e => {
  e.preventDefault();
  const text = thought.value.trim();
  if (!text) return;
  sendButton.disabled = true;
  sent.textContent = "";
  try {
    await (WEB3FORMS_KEY ? emailIt(text) : shareIt(text));
  } catch (error) {
    // closing the share sheet isn't a failure
    if (error.name !== "AbortError") sent.textContent = "That didn't send. Your message is still here, try again.";
  }
  sendButton.disabled = false;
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

// the record player asks first, then takes her to the ballroom
const ask = document.getElementById("ball-ask");
const record = document.getElementById("record");
record.addEventListener("click", () => ask.showModal());
record.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  ask.showModal();
});
document.getElementById("ball-yes").addEventListener("click", () => { location.href = "ballroom.html"; });
document.getElementById("ball-no").addEventListener("click", () => ask.close());

// the photo frame asks too
const storyAsk = document.getElementById("story-ask");
const frame = document.getElementById("frame");
frame.addEventListener("click", () => storyAsk.showModal());
frame.addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  storyAsk.showModal();
});
document.getElementById("story-yes").addEventListener("click", () => { location.href = "ourstory.html"; });
document.getElementById("story-no").addEventListener("click", () => storyAsk.close());
