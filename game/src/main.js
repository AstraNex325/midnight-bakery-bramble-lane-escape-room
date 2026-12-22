// main: the bakery floor. Renders the room, gauges, chain map, lock chips,
// keypad, hatch dial and inventory from engine state; every click, tap and
// keypress becomes an engine action. ?shot=1..4 stages deterministic frames
// for the entry screenshots; a plain load starts (or resumes) the night.

import { createBakeryGame, applyBakeryAction, roomUnlocked, ROOM_NAMES } from "./escapeEngine.js";
import { roomSceneSvg, ROOM_HOTSPOTS, ROOM_SCENES } from "./rooms.js";
import { inventorySystem } from "./inventorySystem.js";
import { clueJournal } from "./clueJournal.js";
import { lockChain } from "./lockChain.js";
import { keypadPuzzle } from "./keypadPuzzle.js";
import { dialPuzzle } from "./dialPuzzle.js";
import { deckOven, FUEL_CHOICES } from "./deckOven.js";
import { marketBellTimer } from "./marketBellTimer.js";
import { chainMap } from "./chainMap.js";
import { saveGame } from "./saveGame.js";
import { audioSynth } from "./audioSynth.js";

const app = document.getElementById("app");
const params = new URLSearchParams(location.search);
const shot = params.get("shot");

let state = createBakeryGame();
let overlay = null; // "journal" | "choice" | "ending" | null

const SOUND_FOR = {
  clue: () => audioSynth.clueChime(),
  lock: () => audioSynth.lockClunk(),
  denied: () => audioSynth.deniedBuzz(),
  oven: () => audioSynth.ovenWhoosh(),
  bell: () => audioSynth.marketBell(),
  step: () => audioSynth.tone(392, 0.07, "sine", 0.03),
};

function act(action, { sound = true } = {}) {
  const result = applyBakeryAction(state, action);
  if (sound) (SOUND_FOR[result.sound] ?? SOUND_FOR.clue)();
  if (state.ending) overlay = "ending";
  if (!shot) saveGame.saveToBrowser(state);
  render();
  return result;
}

function itemIconSvg(icon) {
  const shapes = {
    scraper: `<rect x="5" y="14" width="20" height="9" rx="2" fill="#cfd6da" stroke="#7c8a91" stroke-width="2"/><rect x="11" y="5" width="9" height="9" rx="3" fill="#b5762a"/>`,
    key: `<circle cx="11" cy="11" r="6" fill="none" stroke="#c9932b" stroke-width="3.5"/><path d="M15 15 L26 26 M21 21 l5 -2 M24 24 l4 -1" stroke="#c9932b" stroke-width="3.5" stroke-linecap="round"/>`,
    yeast: `<rect x="5" y="8" width="20" height="15" rx="3" fill="#e8c98a" stroke="#b5762a" stroke-width="2"/><path d="M5 15 h20 M15 8 v15" stroke="#b5762a" stroke-width="1.6"/>`,
    butter: `<rect x="4" y="12" width="22" height="11" rx="3" fill="#ffe9a8" stroke="#d9a45b" stroke-width="2"/><ellipse cx="15" cy="12" rx="11" ry="3.5" fill="#fff3c4"/>`,
    card: `<rect x="5" y="5" width="20" height="20" rx="3" fill="#274b43" stroke="#8a5a28" stroke-width="2"/><text x="15" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#ffe9b8">5·3·2</text>`,
    oak: `<rect x="4" y="9" width="22" height="6" rx="3" fill="#a06a34"/><rect x="4" y="17" width="22" height="6" rx="3" fill="#8a5a28"/><rect x="13" y="7" width="4" height="18" fill="#c33d21"/>`,
    coal: `<path d="M6 25 L9 12 Q15 8 21 12 L24 25 Z" fill="#5b4a3a"/><circle cx="13" cy="11" r="4" fill="#2e2a26"/><circle cx="19" cy="10" r="3.4" fill="#45403a"/>`,
    jar: `<path d="M8 9 h14 l2 16 h-18 Z" fill="#14655c"/><ellipse cx="15" cy="9" rx="7" ry="3" fill="#f2cf9a"/><circle cx="12" cy="7" r="2" fill="#fff3d6"/><circle cx="18" cy="6" r="1.6" fill="#fff3d6"/>`,
    scoop: `<path d="M6 8 h16 l-3 12 h-10 Z" fill="#cfd6da" stroke="#7c8a91" stroke-width="2"/><rect x="19" y="5" width="8" height="4" rx="2" fill="#b5762a" transform="rotate(24 23 7)"/>`,
  };
  return `<svg viewBox="0 0 30 30" aria-hidden="true">${shapes[icon] ?? shapes.card}</svg>`;
}

function gaugeHtml(kind, label, value, pct, danger = false) {
  return `<div class="gauge${danger ? " danger" : ""}">
    <div class="g-label"><span>${label}</span><span class="g-value">${value}</span></div>
    <div class="g-bar"><div class="g-fill ${kind}" style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>
  </div>`;
}

function chainMapHtml() {
  const nodes = chainMap.chainNodesWithStatus(state);
  const row = (slice, offset) => `<div class="chain-row">${slice.map((node, i) => `
    <div class="chain-node ${node.status}" title="${node.label}">
      <div class="node-dot">${node.status === "solved" ? "✓" : offset + i + 1}</div>
      <div class="node-label">${node.short}</div>
    </div>`).join("")}</div>`;
  return `<section class="panel" id="chain-panel">
    <h2>Puzzle chain <span class="count">${chainMap.solvedCount(state)}/${chainMap.nodeCount()} solved</span></h2>
    <div id="chain-rows">${row(nodes.slice(0, 5), 0)}${row(nodes.slice(5), 5)}</div>
  </section>`;
}

function lockChipsHtml() {
  const icons = { padlock: "🔒", keypad: "⌨", dial: "◎" };
  const short = { coldStorePadlock: "Cold-store padlock", streetDoorKeypad: "Smart-lock keypad", loftHatchDial: "Hatch dial" };
  return `<section class="panel">
    <h2>Locks <span class="count">${lockChain.openCount(state.locks)}/3 open</span></h2>
    <div id="lock-chips">${lockChain.lockChips(state.locks).map((lock) => `
      <div class="lock-chip ${lock.open ? "open" : "closed"}">
        <div class="lock-icon">${lock.open ? "🔓" : icons[lock.kind]}</div>
        <div class="lock-name">${short[lock.id]}</div>
        <div class="lock-state">${lock.open ? "OPEN ✓" : "LOCKED"}</div>
      </div>`).join("")}</div>
  </section>`;
}

function keypadDialHtml() {
  const keypadDone = state.locks.streetDoorKeypad;
  const dialDone = state.locks.loftHatchDial;
  const digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];
  return `<section class="panel" id="locks-panel">
    <div class="lock-control">
      <h3>Street-door keypad</h3>
      <div id="keypad-display">${keypadDone ? "OPEN ✓" : keypadPuzzle.maskedEntry(state.keypad)}</div>
      <div id="keypad-grid">${digits.map((d) => `<button data-key="${d}" aria-label="keypad ${d}">${d}</button>`).join("")}</div>
      <button class="wide-btn" data-action="keypadSubmit">Enter code</button>
      <div class="lock-note">${keypadDone ? "office nook popped open" : "the door remembers the recipe"}</div>
    </div>
    <div class="lock-control">
      <h3>Loft hatch dial</h3>
      <div id="dial-wheels">${state.dial.wheels.map((n, i) => `
        <div class="dial-wheel">
          <button data-dial="${i}:1" aria-label="dial wheel ${i + 1} up">▲</button>
          <div class="wheel-face">${n}</div>
          <button data-dial="${i}:-1" aria-label="dial wheel ${i + 1} down">▼</button>
        </div>`).join("")}</div>
      <button class="wide-btn" data-action="dialSubmit">Turn the dial</button>
      <div class="lock-note">${dialDone ? "hatch open — dawn air!" : "three bake-time numbers"}</div>
    </div>
  </section>`;
}

function inventoryHtml() {
  const items = inventorySystem.describeInventory(state.inventory);
  if (!items.length) return `<div class="inv-empty">Apron pockets empty — click the glowing hotspots to search the room.</div>`;
  return items.map((item) => `<div class="inv-item" title="${item.blurb}">${itemIconSvg(item.icon)}<span>${item.name}</span></div>`).join("");
}

function overlayHtml() {
  if (overlay === "journal") {
    const entries = clueJournal.journalEntries(state.journal);
    return `<div class="overlay"><div class="overlay-card journal-card" role="dialog" aria-label="Clue journal">
      <h2>Clue journal</h2>
      <p>Clues hidden in plain sight, written down as you notice them.</p>
      ${entries.length ? entries.map((e) => `<div class="journal-entry"><strong>${e.title}</strong><p>${e.text}</p></div>`).join("")
        : `<p>No clues yet. Start with the recipe card on the bake-room wall.</p>`}
      <button class="overlay-close" data-action="closeOverlay">Back to the bakery</button>
    </div></div>`;
  }
  if (overlay === "choice") {
    const card = (choice, facts) => `<button class="choice-card" data-fuel="${choice.id}">
      <div class="choice-name">${choice.name}</div>
      <div class="choice-summary">${choice.summary} · oven ${choice.ovenF}°F · ${choice.minutes} minutes</div>
      <ul>${facts.map((f) => `<li>${f}</li>`).join("")}<li class="price">Price: ${choice.price}</li></ul>
    </button>`;
    return `<div class="overlay"><div class="overlay-card" role="dialog" aria-label="Choose the oven fuel">
      <h2>Fire the deck oven — choose your price</h2>
      <p>The dough is at <strong>${state.dough.proof}% proof</strong>, the starter at <strong>${state.starter.health}% health</strong>,
      and the market bell is <strong>${marketBellTimer.bellLabel(state.timer)}</strong> away. Both fires bake; neither is free.</p>
      <div class="choice-row">
        ${card(FUEL_CHOICES.oak, ["Deck oven roars to 475°F in 10 minutes", "Proof only creeps +6% while it heats", "Starter health −18% from the scorching crock"])}
        ${card(FUEL_CHOICES.coal, ["Deck oven settles at 425°F in 35 minutes", "Starter stays safe and happy", "Proof races +16% while you wait"])}
      </div>
      <button class="overlay-close" data-action="closeOverlay">Not yet</button>
    </div></div>`;
  }
  if (overlay === "ending" && state.ending) {
    const d = state.debrief;
    const stat = (v, l) => `<div class="debrief-stat"><div class="stat-value">${v}</div><div class="stat-label">${l}</div></div>`;
    return `<div class="overlay"><div class="overlay-card" role="dialog" aria-label="Dawn debrief">
      <h2>${state.ending.name}</h2>
      <p>${state.ending.text}</p>
      <div class="debrief-stats">
        ${stat(`${d.locksOpened}/3`, "locks opened")}
        ${stat(`${chainMap.solvedCount(state)}/${chainMap.nodeCount()}`, "chain complete")}
        ${stat(`${d.minutesSpent}m`, "of the night used")}
        ${stat(d.hintsUsed, "hints used")}
        ${stat(`${d.starterHealth}%`, "starter health")}
        ${stat(`${d.ovenF}°F`, d.fuel ? `oven · ${d.fuel} fire` : "oven")}
      </div>
      <div class="other-dawn"><strong>Another dawn exists.</strong> ${state.ending.otherEndingHint}</div>
      <button class="overlay-close" data-action="restart">Start a new night</button>
    </div></div>`;
  }
  return "";
}

function render() {
  const proofDanger = !state.dough.shaped && state.dough.proof > 85;
  const escapeReady = state.locks.loftHatchDial && state.starter.carried;
  const bakeReady = state.dough.shaped && deckOven.isBakeReady(state.oven);
  const hotspots = (ROOM_HOTSPOTS[state.room] ?? []).map((h) => `
    <button class="hotspot" style="left:${h.x}%;top:${h.y}%" data-hotspot="${h.action}">
      <span class="dot"></span>${h.label}
    </button>`).join("");
  app.innerHTML = `
  <header id="hud-top">
    <h1>The Midnight Bakery on Bramble Lane
      <small>keep the starter alive · fire the deck oven · escape before the market bell</small></h1>
    <div class="gauges">
      ${gaugeHtml("proof", "Dough proof", `${state.dough.proof}%`, state.dough.proof, proofDanger)}
      ${gaugeHtml("oven", "Deck oven", `${state.oven.tempF}°F`, (state.oven.tempF / 500) * 100)}
      ${gaugeHtml("starter", "Starter health", `${state.starter.health}%`, state.starter.health, state.starter.health < 45)}
      ${gaugeHtml("bell", "Market bell", marketBellTimer.clockLabel(state.timer).replace(" a.m.", "am"), (state.timer.minutesLeft / 180) * 100, state.timer.minutesLeft < 30)}
    </div>
  </header>
  <div id="stage">
    <div id="scene-wrap">
      <div id="scene">
        ${roomSceneSvg(state, overlay === "ending")}
        <div id="room-name">${ROOM_SCENES[state.room].name} · ${marketBellTimer.bellLabel(state.timer)}</div>
        ${overlay === "ending" ? "" : hotspots}
      </div>
    </div>
    <aside id="sidebar">
      ${chainMapHtml()}
      ${lockChipsHtml()}
      ${keypadDialHtml()}
      <section class="panel" id="message-panel">
        <h2>The night so far <span class="count">${state.ending ? "dawn has come" : `next: ${chainMap.currentNode(state)?.label ?? "dawn"}`}</span></h2>
        <div id="message">${state.message}</div>
        <div id="dawn-row">
          <button data-action="finalEscape" class="${escapeReady ? "ready" : ""}">Climb out with the starter</button>
          <button data-action="finalBake" class="${bakeReady ? "ready" : ""}">Stay &amp; bake 200 loaves</button>
        </div>
      </section>
    </aside>
  </div>
  <footer id="hud-bottom">
    <nav id="room-tabs" aria-label="Rooms">
      ${Object.keys(ROOM_NAMES).map((room, i) => `
        <button data-room="${room}" class="${state.room === room ? "active" : ""} ${roomUnlocked(state, room) ? "" : "locked-room"}">
          ${i + 1} · ${ROOM_NAMES[room]}${roomUnlocked(state, room) ? "" : " 🔒"}</button>`).join("")}
    </nav>
    <section id="inventory">
      <h2>Inventory — what you have found (${inventorySystem.countItems(state.inventory)})</h2>
      <div id="inventory-items">${inventoryHtml()}</div>
    </section>
    <div id="tool-buttons">
      <button data-action="hint">Hint</button>
      <button data-action="journal">Clue journal (${clueJournal.countClues(state.journal)})</button>
      <button data-action="restart">New night</button>
    </div>
  </footer>
  ${overlayHtml()}`;
}

function handleUiAction(name) {
  if (name === "closeOverlay") { overlay = null; render(); return; }
  if (name === "journal") { overlay = "journal"; render(); return; }
  if (name === "restart") {
    state = createBakeryGame();
    overlay = null;
    saveGame.clearBrowserSave();
    render();
    return;
  }
  if (name === "chooseFuelOak" || name === "chooseFuelCoal") {
    if (!state.locks.streetDoorKeypad) { act({ type: "chooseFuel", fuel: "oak" }); return; }
    if (state.oven.lit) { act({ type: "fireOven" }); return; }
    overlay = "choice";
    render();
    return;
  }
  if (name === "focusDial") {
    state.message = "The hatch dial: three wheels, three bake-time numbers. Set them in the dial panel, then turn the dial.";
    render();
    return;
  }
  if (name === "finalEscape") { act({ type: "finalChoice", choice: "escape" }); return; }
  if (name === "finalBake") { act({ type: "finalChoice", choice: "bake" }); return; }
  act({ type: name });
}

app.addEventListener("click", (event) => {
  const keyBtn = event.target.closest("[data-key]");
  if (keyBtn) {
    const key = keyBtn.dataset.key;
    if (key === "C") keypadPuzzle.clearEntry(state.keypad);
    else if (key === "⌫") state.keypad.entry = state.keypad.entry.slice(0, -1);
    else keypadPuzzle.pressDigit(state.keypad, key);
    audioSynth.keypadBeep();
    render();
    return;
  }
  const dialBtn = event.target.closest("[data-dial]");
  if (dialBtn) {
    const [index, delta] = dialBtn.dataset.dial.split(":").map(Number);
    dialPuzzle.turnWheel(state.dial, index, delta);
    audioSynth.tone(520 + state.dial.wheels[index] * 40, 0.06, "square", 0.025);
    render();
    return;
  }
  const fuelBtn = event.target.closest("[data-fuel]");
  if (fuelBtn) {
    overlay = null;
    act({ type: "chooseFuel", fuel: fuelBtn.dataset.fuel });
    return;
  }
  const roomBtn = event.target.closest("[data-room]");
  if (roomBtn) { act({ type: "move", room: roomBtn.dataset.room }); return; }
  const hotspot = event.target.closest("[data-hotspot]");
  if (hotspot) { handleUiAction(hotspot.dataset.hotspot); return; }
  const actionBtn = event.target.closest("[data-action]");
  if (actionBtn) handleUiAction(actionBtn.dataset.action);
});

document.addEventListener("keydown", (event) => {
  if (event.key >= "1" && event.key <= "4" && !event.metaKey && !event.ctrlKey) {
    const rooms = Object.keys(ROOM_NAMES);
    // Digits double as keypad entry while the smart lock is still shut and
    // the entry is started; otherwise they switch rooms.
    if (state.keypad.entry.length > 0 && !state.locks.streetDoorKeypad) {
      keypadPuzzle.pressDigit(state.keypad, event.key);
      render();
    } else {
      act({ type: "move", room: rooms[Number(event.key) - 1] });
    }
  } else if (/^[0-9]$/.test(event.key)) {
    keypadPuzzle.pressDigit(state.keypad, event.key);
    render();
  } else if (event.key === "Enter") {
    act({ type: "keypadSubmit" });
  } else if (event.key.toLowerCase() === "h") {
    act({ type: "hint" });
  } else if (event.key.toLowerCase() === "j") {
    overlay = overlay === "journal" ? null : "journal";
    render();
  } else if (event.key === "Escape") {
    overlay = null;
    render();
  }
});

// Deterministic screenshot staging: real actions through the real engine.
function stageShot(which) {
  const quiet = (action) => applyBakeryAction(state, action);
  const toKeypad = () => {
    quiet({ type: "examineRecipe" });
    quiet({ type: "takeScraper" });
    quiet({ type: "pryDrawer" });
    quiet({ type: "unlockPadlock" });
    quiet({ type: "move", room: "cold" });
    quiet({ type: "lootColdStore" });
    quiet({ type: "move", room: "bake" });
    quiet({ type: "feedStarter" });
  };
  const toOffice = () => {
    toKeypad();
    state.keypad.entry = "5327";
    quiet({ type: "keypadSubmit" });
    quiet({ type: "move", room: "office" });
    quiet({ type: "readLedger" });
  };
  if (which === "1") {
    toKeypad();
    state.keypad.entry = "53";
    state.message = "Starter fed, padlock open, code half-entered: 5 · 3 · 2 plus 7 tally strokes. The smart lock is next.";
  } else if (which === "2") {
    toOffice();
    quiet({ type: "chooseFuel", fuel: "oak" });
    quiet({ type: "move", room: "bake" });
    quiet({ type: "fireOven" });
    quiet({ type: "move", room: "loft" });
    quiet({ type: "examineSacks" });
    dialPuzzle.setWheels(state.dial, [3, 1, 0]);
    state.message = "The oven's heat lit the thermometer marks — 3 · 1 · 4. Up in the flour loft, the hatch dial is the last lock between you and dawn.";
    overlay = "journal";
  } else if (which === "3") {
    toOffice();
    state.message = "Both fuels, and the master's warning. Oak scorches the crock; coal lets the dough race. Choose.";
    overlay = "choice";
  } else if (which === "4") {
    toOffice();
    quiet({ type: "chooseFuel", fuel: "coal" });
    quiet({ type: "move", room: "bake" });
    quiet({ type: "fireOven" });
    quiet({ type: "shapeLoaves" });
    quiet({ type: "move", room: "loft" });
    quiet({ type: "examineSacks" });
    dialPuzzle.setWheels(state.dial, [3, 1, 4]);
    quiet({ type: "dialSubmit" });
    quiet({ type: "move", room: "bake" });
    quiet({ type: "finalChoice", choice: "bake" });
    overlay = "ending";
  }
}

if (shot) {
  stageShot(shot);
} else {
  const saved = saveGame.loadFromBrowser();
  if (saved && !saved.ending) state = saved;
}
render();
window.__bakery = { get state() { return state; }, act };
