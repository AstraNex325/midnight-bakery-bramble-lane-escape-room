// rooms: four hand-drawn SVG rooms — bake room, cold store, office nook and
// flour loft. Bright cream, amber and teal; every puzzle object is drawn big
// and labelled, so one frame reads as a complete escape room at a glance.

export const ROOM_SCENES = {
  bake: { name: "Bake room", blurb: "Deck oven, bench, starter crock, smart-locked street door." },
  cold: { name: "Cold store", blurb: "Yeast, butter, and seven chalk strokes on the door." },
  office: { name: "Office nook", blurb: "The ledger, the oak faggots, and the coal sack." },
  loft: { name: "Flour loft", blurb: "Sacks, beams, and the hatch with its dial lock." },
};

function tag(x, y, text, anchor = "middle") {
  const w = text.length * 8.4 + 18;
  const left = anchor === "middle" ? x - w / 2 : x;
  return `<g><rect x="${left}" y="${y - 15}" width="${w}" height="24" rx="12" fill="#fff8ea" stroke="#b5762a" stroke-width="1.5"/>
  <text x="${left + w / 2}" y="${y + 2}" text-anchor="middle" font-size="14.5" font-weight="700" fill="#5b3a17" font-family="Georgia,serif">${text}</text></g>`;
}

function lamp(x, y) {
  return `<g><line x1="${x}" y1="0" x2="${x}" y2="${y}" stroke="#7a4a1e" stroke-width="3"/>
  <path d="M ${x - 34} ${y + 26} L ${x} ${y - 8} L ${x + 34} ${y + 26} Z" fill="#14655c"/>
  <circle cx="${x}" cy="${y + 30}" r="13" fill="#ffd98a"/><circle cx="${x}" cy="${y + 30}" r="26" fill="#ffd98a" opacity="0.25"/></g>`;
}

function floorAndWall(wall = "#f7e8c8", tile = "#2e8b7f") {
  let tiles = "";
  for (let x = 0; x < 800; x += 50) tiles += `<rect x="${x}" y="300" width="48" height="58" fill="${tile}" opacity="${x % 100 ? 0.85 : 1}"/>`;
  let planks = "";
  for (let x = -80; x < 880; x += 90) planks += `<line x1="${x}" y1="520" x2="${x + 130}" y2="362" stroke="#a06a34" stroke-width="3" opacity="0.55"/>`;
  return `<rect width="800" height="520" fill="${wall}"/>${tiles}
  <rect y="356" width="800" height="8" fill="#8a5a28"/>
  <rect y="364" width="800" height="156" fill="#c98d4e"/>${planks}
  <rect y="364" width="800" height="156" fill="#e8b877" opacity="0.35"/>`;
}

function bubbles(cx, cy, n, spread) {
  let out = "";
  for (let i = 0; i < n; i += 1) {
    const x = cx + ((i * 37) % spread) - spread / 2;
    const y = cy + ((i * 23) % 14) - 7;
    const r = 3 + (i % 4);
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3d6" stroke="#d9a45b" stroke-width="1.2"/>`;
  }
  return out;
}

export function bakeRoomScene(state, dawn = false) {
  const ovenLit = state.oven.lit;
  const padlockOpen = state.locks.coldStorePadlock;
  const keypadOpen = state.locks.streetDoorKeypad;
  const doughR = 26 + Math.round(state.dough.proof * 0.22);
  const sky = dawn ? "#ffd98a" : "#bfe3ea";
  return `<svg viewBox="0 0 800 520" role="img" aria-label="The bake room in a single frame">
  ${floorAndWall()}
  ${dawn ? "" : `${lamp(210, 34)}${lamp(560, 34)}`}
  <!-- street door with smart-lock keypad -->
  <g><rect x="26" y="92" width="118" height="272" rx="8" fill="#14655c" stroke="#0c453e" stroke-width="5"/>
  <rect x="44" y="112" width="82" height="104" rx="6" fill="${sky}" stroke="#0c453e" stroke-width="4"/>
  <circle cx="104" cy="140" r="${dawn ? 20 : 11}" fill="${dawn ? "#ffb340" : "#eaf6f8"}"/>
  <path d="M44 216 L78 172 L102 198 L126 168 L126 216 Z" fill="#7fb3a8"/>
  <rect x="44" y="232" width="82" height="112" rx="6" fill="#187a6e" stroke="#0c453e" stroke-width="3"/>
  <circle cx="128" cy="292" r="7" fill="#e9b44c"/>
  <rect x="150" y="196" width="46" height="66" rx="7" fill="#33414d" stroke="#10181f" stroke-width="3"/>
  <rect x="157" y="204" width="32" height="13" rx="3" fill="${keypadOpen ? "#8fe3a8" : "#ffd98a"}"/>
  ${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<circle cx="${163 + c * 11}" cy="${230 + r * 11}" r="4" fill="#f7e8c8"/>`).join("")).join("")}
  </g>${tag(85, 74, "STREET DOOR")}${tag(173, 282, "KEYPAD")}
  <!-- recipe chalkboard: the clue in plain sight -->
  <g><rect x="216" y="78" width="204" height="152" rx="8" fill="#274b43" stroke="#8a5a28" stroke-width="7"/>
  <text x="318" y="106" text-anchor="middle" font-size="17.5" font-weight="700" fill="#ffe9b8" font-family="Georgia,serif">BRAMBLE LANE LOAF</text>
  <text x="318" y="146" text-anchor="middle" font-size="34" font-weight="700" fill="#ffffff" font-family="Georgia,serif">5 · 3 · 2</text>
  <text x="318" y="172" text-anchor="middle" font-size="16.5" fill="#cfe8dd" font-family="Georgia,serif">flour · water · salt</text>
  <text x="318" y="198" text-anchor="middle" font-size="15.5" fill="#ffe9b8" font-family="Georgia,serif">the door remembers the recipe</text>
  <text x="318" y="220" text-anchor="middle" font-size="15" fill="#cfe8dd" font-family="Georgia,serif">200 loaves · bell at 5 a.m.</text></g>
  ${tag(318, 250, "RECIPE CARD — CLUE")}
  <!-- clock with brass pins 3 1 4 -->
  <g><circle cx="470" cy="112" r="44" fill="#fff8ea" stroke="#8a5a28" stroke-width="6"/>
  <line x1="470" y1="112" x2="470" y2="84" stroke="#5b3a17" stroke-width="5" stroke-linecap="round"/>
  <line x1="470" y1="112" x2="492" y2="126" stroke="#5b3a17" stroke-width="5" stroke-linecap="round"/>
  <circle cx="502" cy="112" r="6" fill="#e9b44c"/><circle cx="470" cy="76" r="6" fill="#e9b44c"/><circle cx="438" cy="130" r="6" fill="#e9b44c"/>
  <text x="494" y="176" text-anchor="middle" font-size="15" font-weight="700" fill="#5b3a17">pins at 3 · 1 · 4</text></g>
  <!-- cold-store door with padlock -->
  <g><rect x="438" y="196" width="104" height="168" rx="8" fill="#dceef2" stroke="#6d97a3" stroke-width="5"/>
  <rect x="454" y="214" width="72" height="58" rx="6" fill="#bfe0ea"/>
  <path d="M462 262 q14 -26 28 0 q14 -26 28 0" stroke="#ffffff" stroke-width="5" fill="none"/>
  <rect x="478" y="292" width="30" height="36" rx="6" fill="${padlockOpen ? "#8fe3a8" : "#e9b44c"}" stroke="#8a5a28" stroke-width="3"/>
  <path d="M484 292 v-10 a9 9 0 0 1 18 0 ${padlockOpen ? "" : "v10"}" fill="none" stroke="#5b3a17" stroke-width="5"/>
  <circle cx="493" cy="308" r="5" fill="#5b3a17"/></g>
  <!-- deck oven -->
  <g><path d="M566 364 L566 150 Q566 92 648 92 Q730 92 730 150 L730 364 Z" fill="#b4653a" stroke="#7c3f20" stroke-width="5"/>
  ${[130, 176, 222, 268, 314].map((y) => `<line x1="570" y1="${y}" x2="726" y2="${y}" stroke="#8f4c28" stroke-width="3" opacity="0.7"/>`).join("")}
  <path d="M598 330 L598 232 Q598 176 648 176 Q698 176 698 232 L698 330 Z" fill="#3a2415"/>
  <path d="M610 330 L610 240 Q610 192 648 192 Q686 192 686 240 L686 330 Z" fill="${ovenLit ? "#ff9a3c" : "#7a4a28"}"/>
  ${ovenLit ? `<path d="M622 330 Q636 258 648 300 Q660 252 676 330 Z" fill="#ffd23c"/><ellipse cx="648" cy="326" rx="34" ry="10" fill="#ff6b2c"/>` : `<ellipse cx="648" cy="322" rx="32" ry="9" fill="#ff9a3c" opacity="0.6"/><ellipse cx="634" cy="318" rx="12" ry="5" fill="#ffb340" opacity="0.8"/>`}
  <rect x="590" y="330" width="116" height="14" rx="5" fill="#7c3f20"/>
  <circle cx="648" cy="140" r="27" fill="#fff8ea" stroke="#5b3a17" stroke-width="4"/>
  <line x1="648" y1="140" x2="${ovenLit ? 666 : 636}" y2="${ovenLit ? 126 : 150}" stroke="#c33d21" stroke-width="4" stroke-linecap="round"/>
  <text x="648" y="136" text-anchor="middle" font-size="13" font-weight="700" fill="#5b3a17">${state.oven.tempF}°F</text>
  <text x="648" y="186" text-anchor="middle" font-size="14" font-weight="700" fill="#ffe9b8">marks 3·1·4</text></g>
  ${tag(648, 386, "DECK OVEN")}
  <!-- bench with dough bowls and starter crock -->
  <g><rect x="150" y="404" width="470" height="26" rx="6" fill="#9a6530"/>
  <rect x="176" y="430" width="20" height="72" fill="#7c4f22"/><rect x="574" y="430" width="20" height="72" fill="#7c4f22"/>
  <path d="M196 404 L206 356 L286 356 L296 404 Z" fill="#14655c"/>
  <ellipse cx="246" cy="356" rx="42" ry="13" fill="#f2cf9a"/>${state.starter.fed ? bubbles(246, 350, 9, 62) : ""}
  <path d="M330 404 L342 368 L442 368 L454 404 Z" fill="#c98d4e" stroke="#8a5a28" stroke-width="3"/>
  <ellipse cx="392" cy="368" rx="${doughR + 16}" ry="17" fill="#f7dcab" stroke="#d9a45b" stroke-width="2"/>
  <ellipse cx="512" cy="392" rx="46" ry="14" fill="#e8e2d4"/><ellipse cx="512" cy="386" rx="34" ry="11" fill="#ffffff" opacity="0.85"/>
  <rect x="152" y="390" width="56" height="11" rx="3" fill="#cfd6da" stroke="#7c8a91" stroke-width="1.5" transform="rotate(-12 180 395)"/>
  <rect x="166" y="378" width="28" height="12" rx="5" fill="#b5762a" transform="rotate(-12 180 384)"/></g>
  ${tag(392, 486, `DOUGH ${state.dough.proof}%`)}
  ${dawn ? `<g><circle cx="85" cy="150" r="34" fill="#ffb340" opacity="0.35"/><text x="452" y="44" text-anchor="middle" font-size="23" font-weight="700" fill="#8a5a28" font-family="Georgia,serif">DAWN — THE MARKET BELL RINGS</text></g>` : ""}
  </svg>`;
}

export function coldStoreScene(state) {
  const looted = state.flags.coldLooted;
  const shelf = (y) => `<rect x="70" y="${y}" width="520" height="14" rx="4" fill="#8fb6c2"/>`;
  const jar = (x, y, c) => `<g><rect x="${x}" y="${y - 52}" width="40" height="52" rx="8" fill="${c}" stroke="#6d97a3" stroke-width="2.5"/><rect x="${x + 4}" y="${y - 62}" width="32" height="12" rx="4" fill="#e9b44c"/></g>`;
  return `<svg viewBox="0 0 800 520" role="img" aria-label="The cold store">
  ${floorAndWall("#e6f2f4", "#7fb3c2")}
  <rect x="40" y="56" width="560" height="300" rx="12" fill="#f4fbfd" opacity="0.75"/>
  ${shelf(180)}${shelf(292)}
  ${jar(100, 180, "#fff3d6")}${jar(168, 180, "#f7dcab")}${jar(236, 180, "#e8f4e2")}${jar(420, 180, "#fde8e8")}${jar(488, 180, "#fff3d6")}
  ${jar(110, 292, "#e8f4e2")}${jar(470, 292, "#f7dcab")}${jar(528, 292, "#fff3d6")}
  ${looted ? `<text x="330" y="150" text-anchor="middle" font-size="17" fill="#6d97a3" font-family="Georgia,serif">yeast &amp; butter taken</text>` : `
  <g><rect x="292" y="118" width="76" height="58" rx="10" fill="#e8c98a" stroke="#b5762a" stroke-width="3"/>
  <path d="M292 140 h76 M330 118 v58" stroke="#b5762a" stroke-width="2.5"/></g>${tag(330, 204, "YEAST CAKE")}
  <g><rect x="196" y="240" width="92" height="44" rx="10" fill="#ffe9a8" stroke="#d9a45b" stroke-width="3"/>
  <ellipse cx="242" cy="240" rx="46" ry="12" fill="#fff3c4"/></g>${tag(242, 316, "BUTTER PAT")}`}
  <g><rect x="120" y="330" width="150" height="66" rx="8" fill="#b98a52"/><rect x="300" y="330" width="150" height="66" rx="8" fill="#a87c46"/>
  <text x="195" y="370" text-anchor="middle" font-size="16" font-weight="700" fill="#fff8ea">EGGS</text>
  <text x="375" y="370" text-anchor="middle" font-size="16" font-weight="700" fill="#fff8ea">MILK</text></g>
  <!-- tally door -->
  <g><rect x="632" y="76" width="132" height="288" rx="10" fill="#dceef2" stroke="#6d97a3" stroke-width="5"/>
  <text x="698" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#3d6470">STARTER FEEDS</text>
  ${[0, 1, 2, 3, 4, 5].map((i) => `<line x1="${656 + i * 15}" y1="140" x2="${656 + i * 15}" y2="196" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>`).join("")}
  <line x1="648" y1="188" x2="742" y2="148" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
  <text x="698" y="240" text-anchor="middle" font-size="30" font-weight="700" fill="#3d6470">7 strokes</text>
  <text x="698" y="272" text-anchor="middle" font-size="15" fill="#3d6470">this week</text>
  <circle cx="698" cy="322" r="24" fill="#fff8ea" stroke="#6d97a3" stroke-width="4"/>
  <text x="698" y="329" text-anchor="middle" font-size="15" font-weight="700" fill="#3d6470">38°F</text></g>
  ${tag(698, 392, "CHALK TALLY — CLUE")}
  ${lamp(320, 30)}
  <text x="330" y="452" text-anchor="middle" font-size="19" font-weight="700" fill="#3d6470" font-family="Georgia,serif">Cold, clean, and smelling of butter.</text>
  </svg>`;
}

export function officeScene(state) {
  const fuel = state.oven.fuel;
  return `<svg viewBox="0 0 800 520" role="img" aria-label="The office nook">
  ${floorAndWall("#f3e2c2", "#2e8b7f")}
  ${lamp(400, 30)}
  <g><rect x="70" y="84" width="170" height="190" rx="8" fill="#8a5a28"/>
  ${[120, 172, 224].map((y) => `<rect x="84" y="${y}" width="142" height="10" fill="#6e451c"/>`).join("")}
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="${94 + i * 27}" y="88" width="20" height="32" fill="${["#14655c", "#c33d21", "#e9b44c", "#2e6b8b", "#7a4a8b"][i]}"/>`).join("")}
  ${[0, 1, 2, 3].map((i) => `<rect x="${100 + i * 31}" y="140" width="22" height="32" fill="${["#e9b44c", "#14655c", "#c98d4e", "#c33d21"][i]}"/>`).join("")}
  <rect x="96" y="188" width="118" height="34" rx="5" fill="#fff8ea"/><text x="155" y="210" text-anchor="middle" font-size="15" font-weight="700" fill="#5b3a17">ORDERS: 200</text></g>
  ${tag(155, 300, "ORDER BOOK")}
  <!-- desk with ledger -->
  <g><rect x="292" y="330" width="250" height="24" rx="6" fill="#9a6530"/>
  <rect x="312" y="354" width="20" height="86" fill="#7c4f22"/><rect x="502" y="354" width="20" height="86" fill="#7c4f22"/>
  <path d="M330 330 L338 268 L492 268 L500 330 Z" fill="#fff8ea" stroke="#b5762a" stroke-width="3"/>
  <line x1="415" y1="272" x2="415" y2="326" stroke="#d9c8a8" stroke-width="3"/>
  <text x="415" y="294" text-anchor="middle" font-size="16.5" font-weight="700" fill="#5b3a17" font-family="Georgia,serif">Oak for speed,</text>
  <text x="415" y="316" text-anchor="middle" font-size="16.5" font-weight="700" fill="#5b3a17" font-family="Georgia,serif">coal for kindness.</text></g>
  ${tag(415, 382, "THE LEDGER — CLUE")}
  <!-- oak faggots -->
  <g opacity="${fuel === "coal" ? 0.45 : 1}">
  ${[0, 1, 2, 3].map((i) => `<rect x="${586 + i * 8}" y="${238 + i * 26}" width="150" height="22" rx="11" fill="#a06a34" stroke="#7c4f22" stroke-width="2.5"/>`).join("")}
  <rect x="648" y="230" width="16" height="132" fill="#c33d21"/></g>
  ${tag(662, 392, fuel === "oak" ? "OAK FAGGOTS ✓ CHOSEN" : "OAK FAGGOTS — FAST")}
  <!-- coal sack -->
  <g opacity="${fuel === "oak" ? 0.45 : 1}">
  <path d="M96 452 L112 356 Q170 330 228 356 L244 452 Z" fill="#5b4a3a" stroke="#3d2f22" stroke-width="4"/>
  <ellipse cx="170" cy="356" rx="56" ry="16" fill="#2e2a26"/>
  <circle cx="146" cy="350" r="13" fill="#45403a"/><circle cx="178" cy="344" r="15" fill="#38332e"/><circle cx="204" cy="352" r="11" fill="#45403a"/>
  <text x="170" y="420" text-anchor="middle" font-size="19" font-weight="700" fill="#f7e8c8">COAL</text></g>
  ${tag(170, 482, fuel === "coal" ? "COAL SACK ✓ CHOSEN" : "COAL SACK — SLOW")}
  <g><rect x="584" y="84" width="158" height="112" rx="8" fill="#bfe3ea" stroke="#8a5a28" stroke-width="6"/>
  <circle cx="706" cy="112" r="15" fill="#eaf6f8"/><path d="M584 196 L636 142 L676 176 L742 132 L742 196 Z" fill="#7fb3a8"/>
  <line x1="663" y1="84" x2="663" y2="196" stroke="#8a5a28" stroke-width="5"/></g>
  ${tag(663, 222, "RIVER WINDOW")}
  </svg>`;
}

export function loftScene(state) {
  const hatchOpen = state.locks.loftHatchDial;
  const sack = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-52 60 L-42 -34 Q0 -52 42 -34 L52 60 Z" fill="#e8dcc0" stroke="#b09a6a" stroke-width="3.5"/>
    <text y="4" text-anchor="middle" font-size="15" font-weight="700" fill="#7c5a2a">BRAMBLE</text>
    <text y="24" text-anchor="middle" font-size="15" font-weight="700" fill="#7c5a2a">LANE No.7</text></g>`;
  return `<svg viewBox="0 0 800 520" role="img" aria-label="The flour loft">
  <rect width="800" height="520" fill="#f7e8c8"/>
  <path d="M0 150 L400 18 L800 150 L800 0 L0 0 Z" fill="#e0aa6e" opacity="0.65"/>
  <path d="M0 150 L400 18 L800 150" fill="none" stroke="#7c3f20" stroke-width="10"/>
  <path d="M90 118 L400 18 L710 118" fill="none" stroke="#a06a34" stroke-width="6" opacity="0.7"/>
  ${[120, 280, 520, 680].map((x) => `<line x1="${x}" y1="${150 - Math.abs(400 - x) * 0.33}" x2="${x}" y2="364" stroke="#8a5a28" stroke-width="9" opacity="0.65"/>`).join("")}
  <rect y="364" width="800" height="156" fill="#c98d4e"/>
  ${[-40, 90, 220, 350, 480, 610].map((x) => `<line x1="${x}" y1="520" x2="${x + 120}" y2="364" stroke="#a06a34" stroke-width="3" opacity="0.55"/>`).join("")}
  <!-- round window -->
  <g><circle cx="128" cy="196" r="56" fill="#ffe2a8" stroke="#8a5a28" stroke-width="8"/>
  <circle cx="104" cy="178" r="17" fill="#ffb340"/>
  <path d="M78 232 L118 196 L150 222 L182 198 L182 240 L78 240 Z" fill="#7fb3a8"/>
  <line x1="128" y1="140" x2="128" y2="252" stroke="#8a5a28" stroke-width="5"/>
  <line x1="72" y1="196" x2="184" y2="196" stroke="#8a5a28" stroke-width="5"/></g>
  ${tag(128, 282, "DAWN WINDOW")}
  <!-- hatch with dial -->
  <g><rect x="486" y="96" width="218" height="196" rx="12" fill="${hatchOpen ? "#ffe2a8" : "#9a6530"}" stroke="#6e451c" stroke-width="7"/>
  ${hatchOpen ? `<circle cx="640" cy="150" r="26" fill="#ffb340"/><path d="M486 292 L560 214 L620 262 L704 200 L704 292 Z" fill="#7fb3a8"/>` : `
  ${[140, 184, 228].map((y) => `<line x1="492" y1="${y}" x2="698" y2="${y}" stroke="#7c4f22" stroke-width="4"/>`).join("")}`}
  <circle cx="595" cy="194" r="52" fill="#33414d" stroke="#10181f" stroke-width="5"/>
  <circle cx="595" cy="194" r="38" fill="#f7e8c8"/>
  ${Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const x = 595 + Math.cos(a) * 29;
    const y = 194 + Math.sin(a) * 29;
    return `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="700" fill="#5b3a17">${i}</text>`;
  }).join("")}
  <circle cx="595" cy="194" r="11" fill="#c33d21"/>
  <line x1="595" y1="194" x2="595" y2="164" stroke="#c33d21" stroke-width="5" stroke-linecap="round"/></g>
  ${tag(595, 320, hatchOpen ? "HATCH OPEN ✓" : "LOFT HATCH — DIAL LOCK")}
  <!-- ladder -->
  <g stroke="#7c4f22" stroke-width="7" stroke-linecap="round">
  <line x1="420" y1="452" x2="452" y2="300"/><line x1="478" y1="452" x2="504" y2="300"/>
  ${[330, 366, 402, 438].map((y) => `<line x1="${446 - (y - 300) * 0.21}" y1="${y}" x2="${500 - (y - 300) * 0.17}" y2="${y}"/>`).join("")}</g>
  ${tag(452, 482, "LADDER DOWN")}
  ${sack(238, 392)}${sack(348, 404, 0.92)}${sack(292, 306, 0.86)}${sack(668, 402)}
  ${tag(292, 486, "FLOUR SACKS — No.7")}
  ${lamp(400, 66)}
  </svg>`;
}

export function roomSceneSvg(state, dawn = false) {
  if (dawn || state.room === "bake") return bakeRoomScene(state, dawn);
  if (state.room === "cold") return coldStoreScene(state);
  if (state.room === "office") return officeScene(state);
  return loftScene(state);
}

// Clickable hotspots per room, as percentages of the scene frame.
export const ROOM_HOTSPOTS = {
  bake: [
    { id: "recipe", label: "Recipe card", action: "examineRecipe", x: 42, y: 56 },
    { id: "scraper", label: "Bench scraper", action: "takeScraper", x: 21, y: 80 },
    { id: "drawer", label: "Stuck drawer", action: "pryDrawer", x: 64, y: 88 },
    { id: "padlock", label: "Cold-store padlock", action: "unlockPadlock", x: 61.5, y: 59 },
    { id: "starter", label: "Starter crock", action: "feedStarter", x: 31, y: 64 },
    { id: "oven", label: "Deck oven", action: "fireOven", x: 81, y: 46 },
    { id: "shape", label: "Shape loaves", action: "shapeLoaves", x: 49, y: 66 },
    { id: "jar", label: "Take starter jar", action: "takeStarterJar", x: 31, y: 88 },
  ],
  cold: [
    { id: "loot", label: "Yeast & butter", action: "lootColdStore", x: 41, y: 34 },
    { id: "tally", label: "Chalk tally", action: "lootColdStore", x: 87, y: 38 },
  ],
  office: [
    { id: "ledger", label: "Read ledger", action: "readLedger", x: 52, y: 57 },
    { id: "oak", label: "Oak faggots", action: "chooseFuelOak", x: 83, y: 58 },
    { id: "coal", label: "Coal sack", action: "chooseFuelCoal", x: 21, y: 78 },
  ],
  loft: [
    { id: "sacks", label: "Flour sacks", action: "examineSacks", x: 37, y: 72 },
    { id: "hatch", label: "Hatch dial", action: "focusDial", x: 74, y: 37 },
    { id: "escape", label: "Climb out", action: "finalEscape", x: 74, y: 62 },
  ],
};
