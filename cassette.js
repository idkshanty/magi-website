// the cassette, drawn once and used by the post office and the tape recorder
const reel = x => `<g transform="translate(${x} 56)"><circle r="15" fill="#f4efe6"/><g class="reel"><circle r="9" fill="#2a2024"/>` +
  [0, 60, 120, 180, 240, 300].map(a => `<rect x="-2" y="-10" width="4" height="5" fill="#f4efe6" transform="rotate(${a})"/>`).join("") + `</g></g>`;
const cassetteArt = () =>
  `<svg viewBox="0 0 160 102" aria-hidden="true">` +
  `<rect x="2" y="2" width="156" height="98" rx="9" fill="#2a2024" stroke="#7a6a70" stroke-width="2"/>` +
  `<rect x="12" y="10" width="136" height="66" rx="5" fill="#ffd9e2"/>` +
  `<text x="80" y="28" text-anchor="middle" font-family="Caveat, cursive" font-size="14" textLength="118" lengthAdjust="spacingAndGlyphs" fill="#800f2f">for you, my love 💗</text>` +
  `<rect x="30" y="40" width="100" height="32" rx="16" fill="#5a4248"/>` +
  reel(48) + reel(112) +
  `<path d="M34 100 L42 82 H118 L126 100" fill="#3d3035"/>` +
  `<circle cx="58" cy="91" r="3" fill="#000"/><circle cx="102" cy="91" r="3" fill="#000"/>` +
  [8, 152].map(x => `<circle cx="${x}" cy="8" r="2" fill="#998"/><circle cx="${x}" cy="94" r="2" fill="#998"/>`).join("") +
  `</svg>`;
