const wait = ms => new Promise(done => setTimeout(done, ms));

async function guideSays(lines) {
  const guide = document.getElementById("guide");
  const bubble = document.getElementById("guide-bubble");
  guide.hidden = false;
  document.body.style.paddingBottom = "60vh"; // room to scroll past him

  for (const line of lines) {
    bubble.textContent = "";
    for (const letter of line) {
      bubble.textContent += letter;
      await wait(50);
    }
    await wait(2500);
  }
}

const letters = [
  { title: "Merry Christmas 🎄", body: "Welcome to the first website letter??? Yes that, I love you so much and I am currently programming this thinking about your beautiful face and I just feel so sad that I am not there with you, I miss you so damn much and it hurts so bad to be away from you. I really hope these months go by qucick because its genuienly taking my all to get through this idk why. Its been too long ig. I hope that your christmas is going great and you are eating well and taking care of yourself. I hope you are happy too!!! You deserve to be the happiest girl in the world :)). I will write letters here sometimes so make sure you check this website often lol. Happy navigating!! I will let tour guide shant take over from here now" },
];

const box = document.getElementById("letters");

const done = document.createElement("button");
done.id = "done";
done.textContent = "Done reading ✔";
done.hidden = true;

letters.forEach(letter => {
  const envelope = document.createElement("button");
  envelope.textContent = "💌 " + letter.title;
  envelope.addEventListener("click", () => {
    const open = envelope.textContent === letter.body;
    envelope.textContent = open ? "💌 " + letter.title : letter.body;
    done.hidden = open; // only show while the letter is open
  });
  box.appendChild(envelope);
});

box.after(done);

done.addEventListener("click", () => {
  done.remove();
  guideSays([
    "uhm uhm, thank you Shant for handing her to me, I will take good care of her",
    "Now lets move on to the next step, please go to the navigation bar and click on Mini games and I will see you there"
  ]);
});

const nav = document.getElementById("side-nav");
document.getElementById("menu-btn").addEventListener("click", () => nav.classList.toggle("open"));

nav.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", () => {
    if (button.id === "mini-btn") location.href = "mini.html";
    else if (button.id === "post-btn") nav.classList.remove("open"); // already here
    else if (button.id === "stories-btn") location.href = "stories.html";
    else button.textContent = "Coming soon!";
  });
});