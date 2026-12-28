// Shanty's clothes. Used by every page, so the outfit stays on him everywhere.
// Body drawings use the 100 x 120 body; hats use a 100 x 70 box over his hair.
const legs = (color, end) =>
  `<path d="M30 58 H70 L${end > 90 ? 71 : 72} ${end} H56 L50 74 L44 ${end} H${end > 90 ? 29 : 28} Z" fill="${color}"/>`;
const shirtArt = (color, long, extra = "") => {
  const x = long ? [15, 85, 48] : [23, 77, 29];
  return `<path class="sleeve-l" d="M32 16 L${x[0]} ${x[2]}" stroke="${color}" stroke-width="13" stroke-linecap="round"/>` +
    `<path class="sleeve-r" d="M68 16 L${x[1]} ${x[2]}" stroke="${color}" stroke-width="13" stroke-linecap="round"/>` +
    `<rect x="28" y="12" width="44" height="54" rx="13" fill="${color}"/>${extra}`;
};
const feet = (shape) => shape(32) + shape(68);
const briefs = (color, extra = "") =>
  `<path d="M29 57 H71 L69 77 H55 L50 68 L45 77 H31 Z" fill="${color}" stroke="#00000033"/>${extra}`;
const thong = (color, extra = "") =>
  `<path d="M29 58 Q50 63 71 58" fill="none" stroke="${color}" stroke-width="3"/>` +
  `<path d="M39 60 Q50 63 61 60 L52 76 H48 Z" fill="${color}" stroke="#00000033"/>${extra}`;
const emoji = (e, x, y, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${e}</text>`;
const cap = (color, brim) =>
  `<path d="M14 52 Q14 8 50 8 Q86 8 86 52 Z" fill="${color}"/>` +
  `<path d="M10 52 Q50 42 90 52 Q94 66 50 62 Q6 66 10 52 Z" fill="${brim}"/>` +
  `<circle cx="50" cy="9" r="4" fill="${brim}"/>`;

// a hair bow, clipped to the side
const bow = (color) =>
  `<g transform="translate(76 34) rotate(18)" stroke="#00000055" stroke-linejoin="round">` +
  `<path d="M0 0 L-17 -11 Q-22 0 -17 11 Z M0 0 L17 -11 Q22 0 17 11 Z M-3 3 L-10 19 L-2 16 Z M3 3 L10 19 L2 16 Z" fill="${color}"/>` +
  `<circle r="5" fill="${color}"/></g>`;

// seen from behind: a thong leaves a bit of cheek showing
const skin = "#a86b4c";
const briefsBack = (color) => briefs(color, `<path d="M50 60 V68" stroke="#00000055" stroke-width="1.5"/>`);
const thongBack = (color) =>
  `<g fill="${skin}" stroke="#7a4a33" stroke-width="1.2"><ellipse cx="40.5" cy="68" rx="10.5" ry="9"/><ellipse cx="59.5" cy="68" rx="10.5" ry="9"/></g>` +
  `<path d="M29 60 Q50 63 71 60" fill="none" stroke="${color}" stroke-width="3"/>` +
  `<path d="M45 61 H55 L51 68 V76 H49 V68 Z" fill="${color}"/>`;
const capBack = (color, strap) =>
  `<path d="M14 52 Q14 8 50 8 Q86 8 86 52 Z" fill="${color}"/>` +
  `<path d="M36 52 Q36 34 50 34 Q64 34 64 52 Z" fill="#3a281e"/>` +
  `<rect x="34" y="47" width="32" height="6" rx="2" fill="${strap}"/>` +
  `<circle cx="50" cy="9" r="4" fill="${strap}"/>`;

// the days she has visited, as "2026-12-28"
const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function loginDays() {
  try {
    const days = JSON.parse(localStorage.getItem("logins"));
    return Array.isArray(days) ? days : [];
  } catch {
    return [];
  }
}
function recordLogin() {
  const days = loginDays();
  if (days.includes(dayKey())) return;
  try {
    localStorage.setItem("logins", JSON.stringify([...days, dayKey()]));
  } catch {}
}
// reward clothes stay locked until she has logged in on enough days
const locked = item => !!item.unlock && loginDays().length < item.unlock;

const SHOP = {
  cap: [
    { id: "none", name: "No cap", price: 0, art: "" },
    { id: "red", name: "Red cap", price: 15, art: cap("#d62839", "#a4161a"), back: capBack("#d62839", "#a4161a") },
    { id: "black", name: "Black cap", price: 15, art: cap("#2b2b2b", "#111"), back: capBack("#2b2b2b", "#111") },
    { id: "beanie", name: "Beanie", price: 20, art: `<path d="M16 50 Q16 6 50 6 Q84 6 84 50 Z" fill="#3a6ea5"/><rect x="13" y="44" width="74" height="16" rx="7" fill="#274c77"/>` },
    { id: "santa", name: "Santa hat", price: 25, art: `<path d="M16 50 Q30 0 62 8 Q90 14 92 46 Q76 24 80 50 Z" fill="#d62839"/><rect x="12" y="44" width="74" height="16" rx="8" fill="#fff"/><circle cx="91" cy="48" r="8" fill="#fff"/>` },
    { id: "crown", name: "Crown", price: 60, art: `<path d="M22 56 L18 14 L36 34 L50 6 L64 34 L82 14 L78 56 Z" fill="#ffd23f" stroke="#c99700" stroke-width="2"/><circle cx="50" cy="44" r="5" fill="#d62839"/>` },
    { id: "frog", name: "Frog hat", price: 0, unlock: 5, art: `<path d="M20 48 Q22 12 50 12 Q78 12 80 48 Z" fill="#7ac74f"/><path d="M6 56 Q50 34 94 56 Q90 68 50 58 Q10 68 6 56 Z" fill="#5da83a"/><circle cx="32" cy="14" r="11" fill="#7ac74f"/><circle cx="68" cy="14" r="11" fill="#7ac74f"/><circle cx="32" cy="13" r="6" fill="#fff"/><circle cx="68" cy="13" r="6" fill="#fff"/><circle cx="33" cy="14" r="3" fill="#222"/><circle cx="67" cy="14" r="3" fill="#222"/><path d="M42 30 Q50 37 58 30" fill="none" stroke="#2d5a1b" stroke-width="2.5" stroke-linecap="round"/><circle cx="34" cy="31" r="3.5" fill="#ff8fab"/><circle cx="66" cy="31" r="3.5" fill="#ff8fab"/>` },
  ],
  bow: [
    { id: "none", name: "No bow", price: 0, art: "" },
    { id: "pink", name: "Pink bow", price: 10, art: bow("#ff70a6") },
    { id: "red", name: "Red bow", price: 10, art: bow("#d62839") },
    { id: "blue", name: "Blue bow", price: 10, art: bow("#4cc9f0") },
    { id: "purple", name: "Purple bow", price: 10, art: bow("#9d4edd") },
    { id: "yellow", name: "Yellow bow", price: 10, art: bow("#ffd23f") },
    { id: "white", name: "White bow", price: 10, art: bow("#ffffff") },
  ],
  shirt: [
    { id: "heart", name: "Heart tee", price: 0, art: shirtArt("#c9184a", false, emoji("❤️", 50, 45, 20)), back: shirtArt("#c9184a", false) },
    { id: "magi", name: "Magi tee", price: 30, art: shirtArt("#ffc2d1", false, `<image href="girl.png" x="34" y="23" width="32" height="37.5"/>`), back: shirtArt("#ffc2d1", false) },
    { id: "white", name: "White tee", price: 20, art: shirtArt("#f4f4f4", false) },
    { id: "hoodie", name: "Black hoodie", price: 45, art: shirtArt("#232323", true, `<path d="M38 12 Q50 28 62 12" fill="none" stroke="#555" stroke-width="4"/><path d="M36 48 H64 L68 62 H32 Z" fill="#333"/>`), back: shirtArt("#232323", true, `<path d="M36 13 Q34 40 50 42 Q66 40 64 13 Z" fill="#333" stroke="#555" stroke-width="1.5"/>`) },
    { id: "hawaii", name: "Hawaiian", price: 35, art: shirtArt("#1b998b", false, emoji("🌺", 39, 32, 13) + emoji("🌺", 61, 45, 13) + emoji("🌺", 42, 60, 13)) },
    { id: "xmas", name: "Xmas sweater", price: 40, art: shirtArt("#1f6f43", true, `<path d="M29 46 l7-6 7 6 7-6 7 6 7-6 7 6" fill="none" stroke="#fff" stroke-width="3"/>` + emoji("🎄", 50, 36, 17)), back: shirtArt("#1f6f43", true, `<path d="M29 46 l7-6 7 6 7-6 7 6 7-6 7 6" fill="none" stroke="#fff" stroke-width="3"/>`) },
    { id: "suit", name: "Suit", price: 80, art: shirtArt("#1d2a44", true, `<path d="M42 12 L50 46 L58 12 Z" fill="#fff"/><path d="M50 18 L46 40 L50 46 L54 40 Z" fill="#c9184a"/>`), back: shirtArt("#1d2a44", true) },
    { id: "face", name: "Shanty tee", price: 0, unlock: 10, art: shirtArt("#ffd166", false, `<circle cx="50" cy="40" r="19" fill="#fff" stroke="#c9184a" stroke-width="2"/><image href="head3.png" x="37" y="22" width="26" height="35"/>`), back: shirtArt("#ffd166", false) },
    { id: "royal", name: "Royal robe", price: 0, unlock: 20, art: shirtArt("#7b0f2b", true, `<path d="M46 14 H54 V66 H46 Z" fill="#fff"/><path d="M45 14 V66 M55 14 V66" stroke="#ffd23f" stroke-width="3"/><path d="M29 16 Q50 36 71 16 L68 10 Q50 24 32 10 Z" fill="#fff" stroke="#ddd"/><path d="M38 22 h.1 M50 27 h.1 M62 22 h.1" stroke="#222" stroke-width="3" stroke-linecap="round"/>` + emoji("♥", 37, 50, 14).replace("<text", '<text fill="#ffd23f"') + emoji("♥", 63, 50, 14).replace("<text", '<text fill="#ffd23f"')), back: shirtArt("#7b0f2b", true, `<path d="M32 10 Q50 28 68 10" fill="none" stroke="#fff" stroke-width="7"/>` + emoji("👑", 50, 48, 18)) },
  ],
  underwear: [
    { id: "white", name: "White briefs", price: 0, art: briefs("#fff"), back: briefsBack("#fff") },
    { id: "black", name: "Black briefs", price: 10, art: briefs("#222"), back: briefsBack("#222") },
    { id: "hearts", name: "Heart boxers", price: 15, art: briefs("#ffb3c6", emoji("❤️", 38, 70, 8) + emoji("❤️", 62, 70, 8)) },
    { id: "santa", name: "Santa boxers", price: 20, art: briefs("#d62839", `<rect x="29" y="57" width="42" height="5" fill="#fff"/>` + emoji("🎅", 50, 68, 9)) },
    { id: "thong-pink", name: "Pink thong", price: 15, art: thong("#ff5c8a"), back: thongBack("#ff5c8a") },
    { id: "thong-black", name: "Black thong", price: 15, art: thong("#222"), back: thongBack("#222") },
    { id: "thong-red", name: "Red thong", price: 15, art: thong("#d62839"), back: thongBack("#d62839") },
    { id: "thong-xmas", name: "Xmas thong", price: 20, art: thong("#1f6f43", emoji("🎄", 50, 70, 9)), back: thongBack("#1f6f43") },
  ],
  pants: [
    { id: "none", name: "No pants", price: 0, art: "" },
    { id: "jeans", name: "Jeans", price: 0, art: legs("#33415c", 108) },
    { id: "black", name: "Black pants", price: 30, art: legs("#1c1c1c", 108) },
    { id: "shorts", name: "Shorts", price: 25, art: legs("#c2a878", 85) },
    { id: "joggers", name: "Joggers", price: 35, art: legs("#8d99ae", 108) + `<path d="M32 62 L31 106 M68 62 L69 106" stroke="#fff" stroke-width="2.5"/>` },
    { id: "pyjama", name: "Pyjamas", price: 30, art: legs("#b5179e", 108) + emoji("⭐", 38, 82, 8) + emoji("⭐", 63, 96, 8) },
  ],
  shoes: [
    { id: "none", name: "Barefoot", price: 0, art: "" },
    { id: "black", name: "Black shoes", price: 0, art: feet(x => `<ellipse cx="${x}" cy="113" rx="13" ry="6" fill="#222"/>`) },
    { id: "sneakers", name: "Sneakers", price: 45, art: feet(x => `<ellipse cx="${x}" cy="112" rx="14" ry="7" fill="#fff" stroke="#888"/><path d="M${x - 9} 112 q9 5 18 -2" fill="none" stroke="#d62839" stroke-width="2.5"/>`) },
    { id: "boots", name: "Boots", price: 60, art: feet(x => `<path d="M${x - 8} 96 H${x + 8} V108 Q${x + 15} 110 ${x + 13} 118 H${x - 12} Z" fill="#7f5539"/>`) },
    { id: "crocs", name: "Crocs", price: 30, art: feet(x => `<ellipse cx="${x}" cy="112" rx="14" ry="7" fill="#70e000"/><path d="M${x - 6} 110 h.1 M${x} 109 h.1 M${x + 6} 110 h.1" stroke="#2d6a00" stroke-width="3" stroke-linecap="round"/>`) },
    { id: "bunny", name: "Bunny slippers", price: 25, art: feet(x => `<path d="M${x - 5} 110 l-4 -13 M${x + 5} 110 l4 -13" stroke="#ffc2d1" stroke-width="5" stroke-linecap="round"/><ellipse cx="${x}" cy="113" rx="13" ry="7" fill="#ffc2d1"/>` + emoji("··", x, 114, 11)) },
    { id: "cloud", name: "Cloud slippers", price: 0, unlock: 15, art: feet(x => `<g fill="#fff" stroke="#8ab6e8" stroke-width="1.5"><circle cx="${x - 8}" cy="113" r="6"/><circle cx="${x + 8}" cy="113" r="6"/><circle cx="${x}" cy="109" r="8"/><ellipse cx="${x}" cy="115" rx="12" ry="5"/></g><path d="M${x - 4} 110 h.1 M${x + 4} 110 h.1" stroke="#333" stroke-width="2.5" stroke-linecap="round"/><path d="M${x - 2.5} 113 q2.5 2.5 5 0" fill="none" stroke="#333" stroke-width="1"/>`) },
  ],
};

const DEFAULT_OUTFIT = { cap: "none", bow: "none", shirt: "heart", underwear: "white", pants: "jeans", shoes: "black" };
const getItem = (slot, id) => SHOP[slot].find(item => item.id === id);

// what he has on, and what has been paid for
function loadWardrobe() {
  const wardrobe = { wearing: { ...DEFAULT_OUTFIT }, owned: [] };
  try {
    const saved = JSON.parse(localStorage.getItem("wardrobe"));
    for (const slot in SHOP) {
      const item = getItem(slot, saved.wearing[slot]);
      if (item && !locked(item)) wardrobe.wearing[slot] = saved.wearing[slot];
    }
    wardrobe.owned = [...saved.owned];
  } catch {}
  return wardrobe;
}

// what an item looks like from the chosen side
const side = (item, back) => (back && item.back) || item.art;

function bodyArt(outfit, sitting = false, back = false) {
  const shirt = outfit.shirt === "none"
    ? `<rect x="28" y="12" width="44" height="54" rx="14" fill="#a86b4c"/>` + (back
      ? `<path d="M50 24 V54" stroke="#7a4a33" stroke-width="1.5" stroke-linecap="round"/>`
      : `<circle cx="50" cy="50" r="1.5" fill="#7a4a33"/>`)
    : side(getItem("shirt", outfit.shirt), back);
  // seen from the front, sitting legs look a bit shorter and further apart
  const lower = art => sitting
    ? `<g transform="translate(50 66) scale(1.15 0.95) translate(-50 -66)">${art}</g>`
    : art;
  const bare = `<path d="M40 66 L36 108 M60 66 L64 108" stroke="#a86b4c" stroke-width="11" stroke-linecap="round"/>`;
  const clothed = getItem("pants", outfit.pants).art + getItem("shoes", outfit.shoes).art;
  // when sitting, everything below the knee is drawn again for each leg so it can swing
  const legsOf = art => sitting
    ? `<g clip-path="url(#thighs)">${art}</g>` +
      `<g class="shin left" clip-path="url(#shin-left)">${art}</g>` +
      `<g class="shin right" clip-path="url(#shin-right)">${art}</g>`
    : art;
  return lower(legsOf(bare)) +
    `<rect x="28" y="40" width="44" height="27" rx="8" fill="#a86b4c"/>` +
    (back
      // from behind the top stops higher up, so the underwear shows below it
      ? `<g transform="translate(0 12) scale(1 0.88) translate(0 -12)">${shirt}</g>` + side(getItem("underwear", outfit.underwear), back)
      : getItem("underwear", outfit.underwear).art + shirt) +
    lower(legsOf(clothed));
}

// draw an outfit onto every character inside `root`
function dress(outfit, root = document) {
  const back = !!root.classList?.contains("back"); // turned around in the shop
  root.querySelectorAll(".head img").forEach(img => img.setAttribute("src", back ? "headback.png" : "head3.png"));
  root.querySelectorAll(".clothes").forEach(g => g.innerHTML = bodyArt(outfit, g.classList.contains("sitting"), back));
  const bowArt = getItem("bow", outfit.bow).art;
  root.querySelectorAll("svg.cap").forEach(svg => svg.innerHTML = side(getItem("cap", outfit.cap), back) +
    (back ? `<g transform="translate(100 0) scale(-1 1)">${bowArt}</g>` : bowArt));
}

dress(loadWardrobe().wearing);
// coming back with the browser's Back button
addEventListener("pageshow", () => dress(loadWardrobe().wearing));
