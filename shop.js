// the shop: pan over from the house, try clothes on, then pay from the travel fund
{
  const shop = document.getElementById("shop");
  const checkout = document.getElementById("checkout");
  const arrow = document.getElementById("shop-arrow");
  const options = document.getElementById("shop-options");
  const tabs = document.getElementById("shop-tabs");

  let wardrobe = loadWardrobe();
  let trying = { ...wardrobe.wearing }; // includes things not paid for yet
  let slot = "cap";
  let wantsRecorder = false; // in the basket, not paid for yet
  const RECORDER = { slot: "gadget", id: "recorder", name: "Tape recorder", price: 50 };
  const hasRecorder = () => wardrobe.owned.includes("gadget:recorder");

  const owns = (s, id) => id === "none" || (getItem(s, id).price === 0 && !locked(getItem(s, id))) || wardrobe.owned.includes(`${s}:${id}`);
  const unpaid = () => Object.keys(SHOP)
    .filter(s => trying[s] !== "none" && !owns(s, trying[s]))
    .map(s => ({ slot: s, ...getItem(s, trying[s]) }))
    .concat(wantsRecorder && !hasRecorder() ? [RECORDER] : []);
  const total = () => unpaid().reduce((sum, item) => sum + item.price, 0);

  // only clothes he owns stay on him after leaving the shop
  function save() {
    for (const s in SHOP) {
      if (trying[s] === "none" || owns(s, trying[s])) wardrobe.wearing[s] = trying[s];
    }
    try {
      localStorage.setItem("wardrobe", JSON.stringify(wardrobe));
    } catch {}
  }

  const icons = { cap: "0 0 100 70", bow: "52 14 48 40", shirt: "5 5 90 66", underwear: "22 50 56 34", pants: "20 54 60 58", shoes: "15 92 70 30" };

  function render() {
    // peek under the pants while picking underwear
    dress(slot === "underwear" ? { ...trying, pants: "none" } : trying, shop);
    [...tabs.children].forEach(tab => tab.classList.toggle("on", tab.dataset.slot === slot));
    if (slot === "gadget") {
      const button = document.createElement("button");
      const tag = hasRecorder() ? "Owned" : `$${RECORDER.price}`;
      button.innerHTML = `${recorderIcon}<span>${RECORDER.name}</span><b>${tag}</b>`;
      button.classList.toggle("on", wantsRecorder || hasRecorder());
      button.addEventListener("click", () => {
        if (!hasRecorder()) wantsRecorder = !wantsRecorder;
        render();
      });
      options.replaceChildren(button);
    } else options.replaceChildren(...SHOP[slot].map(item => {
      const button = document.createElement("button");
      const tag = locked(item) ? `🔒 ${item.unlock} logins` : item.id === "none" ? "Free" : owns(slot, item.id) ? "Owned" : `$${item.price}`;
      button.innerHTML = `<svg viewBox="${icons[slot]}">${item.art}</svg><span>${item.name}</span><b>${tag}</b>`;
      button.classList.toggle("on", trying[slot] === item.id);
      button.disabled = locked(item);
      button.addEventListener("click", () => {
        trying[slot] = item.id;
        save();
        render();
      });
      return button;
    }));
    document.getElementById("shop-money").textContent = `$${fund}`;
    document.getElementById("shop-pay").textContent =
      total() ? `Lets check out ($${total()})` : "Lets check out";
  }

  ["cap", "bow", "shirt", "underwear", "pants", "shoes", "gadget"].forEach(s => {
    const tab = document.createElement("button");
    tab.dataset.slot = s;
    tab.textContent = s === "gadget" ? "📼" : s[0].toUpperCase() + s.slice(1);
    if (s === "gadget") tab.setAttribute("aria-label", "Tape recorder");
    tab.addEventListener("click", () => {
      slot = s;
      options.scrollLeft = 0;
      render();
    });
    tabs.appendChild(tab);
  });

  document.getElementById("shop-strip").addEventListener("click", () => {
    Object.assign(trying, { cap: "none", bow: "none", shirt: "none", pants: "none", shoes: "none" });
    save();
    render();
  });

  // turn around to see the back
  const turnButton = document.getElementById("shop-turn");
  function faceBack(back) {
    shop.classList.toggle("back", back);
    turnButton.textContent = back ? "🔄 Face me" : "🔄 Turn around";
  }
  turnButton.addEventListener("click", () => {
    faceBack(!shop.classList.contains("back"));
    render();
  });

  // checkout
  function showCheckout(message = "") {
    const items = unpaid();
    const cost = total();
    const short = cost - fund;
    document.getElementById("bill").replaceChildren(...items.map(item => {
      const line = document.createElement("li");
      line.innerHTML = `<span>${item.name}</span><b>$${item.price}</b>`;
      const remove = document.createElement("button");
      remove.textContent = "✕";
      remove.setAttribute("aria-label", `Remove ${item.name}`);
      remove.addEventListener("click", () => {
        if (item.slot === "gadget") wantsRecorder = false;
        else trying[item.slot] = wardrobe.wearing[item.slot];
        render();
        showCheckout();
      });
      line.appendChild(remove);
      return line;
    }));
    document.getElementById("bill-sums").innerHTML = items.length
      ? `<p>Total <b>$${cost}</b></p><p>Shantys travel fund <b>$${fund}</b></p>` +
        (short > 0 ? `<p class="short">You need $${short} more. Go tap his face!</p>` : `<p>Left after paying <b>$${-short}</b></p>`)
      : `<p>${message || "Nothing new to pay for."}</p>`;
    const pay = document.getElementById("pay");
    pay.hidden = !items.length;
    pay.disabled = short > 0;
    pay.textContent = `Pay $${cost}`;
    checkout.hidden = false;
  }

  document.getElementById("shop-pay").addEventListener("click", () => showCheckout());
  document.getElementById("checkout-back").addEventListener("click", () => checkout.hidden = true);

  document.getElementById("pay").addEventListener("click", () => {
    const cost = total();
    if (!cost || cost > fund) return;
    unpaid().forEach(item => wardrobe.owned.push(`${item.slot}:${item.id}`));
    fund -= cost;
    try {
      localStorage.setItem("travelFund", fund);
    } catch {}
    const boughtRecorder = wantsRecorder && hasRecorder();
    wantsRecorder = false;
    save();
    showFund();
    showRecorder();
    render();
    showCheckout(boughtRecorder
      ? `Paid $${cost}. Your tape recorder is waiting at home! 📼`
      : `Paid $${cost}. Shanty is looking sharp! 💗`);
  });

  // walking between the house and the shop
  arrow.addEventListener("click", () => {
    const toShop = !me.classList.contains("at-shop");
    me.classList.toggle("at-shop", toShop);
    me.classList.remove("pointing");
    arrow.textContent = toShop ? "❯" : "❮";
    arrow.setAttribute("aria-label", toShop ? "Back to the house" : "Go to the shop");
    bubble.textContent = toShop
      ? "Oh wow you have discovered the shop, welcome welcome, Click on the shop and have a great time shopping"
      : "Welcome back!";
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.getElementById("bubble").animate({ scale: [0.6, 1.08, 1] }, 400);
    }
  });

  document.getElementById("storefront").addEventListener("click", () => {
    wardrobe = loadWardrobe();
    trying = { ...wardrobe.wearing };
    slot = "cap";
    wantsRecorder = false;
    faceBack(false);
    render();
    shop.hidden = false;
  });

  document.getElementById("shop-exit").addEventListener("click", () => {
    shop.hidden = true;
    checkout.hidden = true;
    faceBack(false);
    dress(wardrobe.wearing);
  });

  // sent here by the post office to buy the recorder
  if (location.hash === "#shop") {
    arrow.click();
    document.getElementById("storefront").click();
    slot = "gadget";
    render();
  }
}
