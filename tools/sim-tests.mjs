// sim-tests: headless simulation of the whole night. Run: node tools/sim-tests.mjs
// Covers counts, chain gating order, codes derived from clues, the proof /
// oven / starter systems, the bell timer, both endings, the fail state,
// hints, and the save round-trip. Exits non-zero on the first failure count.

import { createBakeryGame, applyBakeryAction, bakerySummary, ROOM_IDS } from "../game/src/escapeEngine.js";
import { CHAIN_NODES, chainMap } from "../game/src/chainMap.js";
import { LOCK_ORDER, lockChain } from "../game/src/lockChain.js";
import { ITEM_CATALOG } from "../game/src/inventorySystem.js";
import { CLUE_CATALOG } from "../game/src/clueJournal.js";
import { deriveKeypadCode, RECIPE_RATIOS, STARTER_FEED_TALLY } from "../game/src/keypadPuzzle.js";
import { deriveDialCode, THERMOMETER_MARKS, CLOCK_PIN_MARKS } from "../game/src/dialPuzzle.js";
import { FUEL_CHOICES, deckOven } from "../game/src/deckOven.js";
import { proofingDough, PROOF_SHAPE_MIN, PROOF_SHAPE_MAX } from "../game/src/proofingDough.js";
import { saveGame } from "../game/src/saveGame.js";
import { ROOM_HOTSPOTS } from "../game/src/rooms.js";

let passed = 0;
let failed = 0;
function check(name, condition) {
  if (condition) { passed += 1; console.log(`ok   ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
}
const act = (s, type, extra = {}) => applyBakeryAction(s, { type, ...extra });

// --- real counts -----------------------------------------------------------
check("4 rooms", ROOM_IDS.length === 4);
check("3 locks", LOCK_ORDER.length === 3 && lockChain.totalLocks() === 3);
check("10 chain nodes", CHAIN_NODES.length === 10 && chainMap.nodeCount() === 10);
check("9 inventory items in catalog", Object.keys(ITEM_CATALOG).length === 9);
check("6 clues in catalog", Object.keys(CLUE_CATALOG).length === 6);
check("hotspots in every room", ROOM_IDS.every((r) => ROOM_HOTSPOTS[r].length >= 2));
check("2 fuel choices", Object.keys(FUEL_CHOICES).length === 2);

// --- codes derived from clues ---------------------------------------------
check("keypad code = recipe ratios + tally", deriveKeypadCode() === `${RECIPE_RATIOS.flour}${RECIPE_RATIOS.water}${RECIPE_RATIOS.salt}${STARTER_FEED_TALLY}` && deriveKeypadCode() === "5327");
check("dial code = thermometer marks = clock pins", JSON.stringify(deriveDialCode()) === "[3,1,4]" && JSON.stringify(THERMOMETER_MARKS) === JSON.stringify(CLOCK_PIN_MARKS));

// --- chain gating: nothing works out of order ------------------------------
{
  const s = createBakeryGame();
  check("drawer refuses without scraper", !act(s, "pryDrawer").ok);
  check("padlock refuses without brass key", !act(s, "unlockPadlock").ok);
  check("cold store refuses while padlocked", !act(s, "move", { room: "cold" }).ok);
  check("starter refuses unfed ingredients", !act(s, "feedStarter").ok);
  s.keypad.entry = "5327";
  check("keypad refuses correct code before clues known", !act(s, "keypadSubmit").ok && !s.locks.streetDoorKeypad);
  check("fuel refuses before office open", !act(s, "chooseFuel", { fuel: "oak" }).ok);
  check("oven refuses with no fuel", !act(s, "fireOven").ok);
  s.dial.wheels = [3, 1, 4];
  check("dial refuses before oven hot / clue known", !act(s, "dialSubmit").ok && !s.locks.loftHatchDial);
  check("escape refuses before hatch + jar", !act(s, "finalChoice", { choice: "escape" }).ok);
  check("bake refuses before loaves + oven", !act(s, "finalChoice", { choice: "bake" }).ok);
  check("shape refuses under-proofed", !act(s, "shapeLoaves").ok);
}

// --- full playthrough to the bake ending (coal: kind, slow) ----------------
function playToFuel(fuel) {
  const s = createBakeryGame();
  act(s, "examineRecipe");
  act(s, "takeScraper");
  act(s, "pryDrawer");
  act(s, "unlockPadlock");
  act(s, "move", { room: "cold" });
  act(s, "lootColdStore");
  act(s, "move", { room: "bake" });
  act(s, "feedStarter");
  s.keypad.entry = deriveKeypadCode();
  act(s, "keypadSubmit");
  act(s, "move", { room: "office" });
  act(s, "readLedger");
  act(s, "chooseFuel", { fuel });
  act(s, "move", { room: "bake" });
  act(s, "fireOven");
  return s;
}
{
  const s = playToFuel("coal");
  check("coal: oven bake-ready at 425F", s.oven.tempF === 425 && deckOven.isBakeReady(s.oven));
  check("coal: starter unharmed after feeding", s.starter.health === 92);
  check("coal: proof raced but shapeable", s.dough.proof >= PROOF_SHAPE_MIN && s.dough.proof <= PROOF_SHAPE_MAX);
  check("locks 2/3 before dial", lockChain.openCount(s.locks) === 2);
  check("shape 200 loaves", act(s, "shapeLoaves").ok && s.dough.loavesShaped === 200);
  act(s, "move", { room: "loft" });
  act(s, "examineSacks");
  s.dial.wheels = deriveDialCode();
  check("dial opens hatch with thermometer code", act(s, "dialSubmit").ok && s.locks.loftHatchDial);
  check("locks 3/3", lockChain.openCount(s.locks) === 3);
  const end = act(s, "finalChoice", { choice: "bake" });
  check("bake-till-dawn ending reachable", end.ok && s.ending.id === "bake-till-dawn");
  check("chain 10/10 at bake ending", chainMap.solvedCount(s) === 10);
  check("debrief complete", s.debrief.locksOpened === 3 && s.debrief.fuel === "coal" && s.debrief.otherEndingHint.length > 10);
  check("timer: night used under 180m", s.timer.minutesSpent < 180 && s.timer.minutesLeft > 0);
}

// --- full playthrough to the escape ending (oak: fast, scorches) -----------
{
  const s = playToFuel("oak");
  check("oak: oven hotter at 475F", s.oven.tempF === 475);
  check("oak: starter scorched by 18", s.starter.health === 92 - 18);
  check("oak: proof lower than coal path", s.dough.proof < 70);
  act(s, "takeStarterJar");
  act(s, "move", { room: "loft" });
  s.dial.wheels = [3, 1, 4];
  act(s, "dialSubmit");
  const end = act(s, "finalChoice", { choice: "escape" });
  check("hatch-escape ending reachable", end.ok && s.ending.id === "hatch-escape");
  check("chain 10/10 at escape ending", chainMap.solvedCount(s) === 10);
  check("inventory holds starter jar", s.inventory.includes("starterJar"));
}

// --- wrong codes, hints, fail state, save ----------------------------------
{
  const s = createBakeryGame();
  act(s, "examineRecipe");
  act(s, "takeScraper"); act(s, "pryDrawer"); act(s, "unlockPadlock");
  act(s, "move", { room: "cold" }); act(s, "lootColdStore"); act(s, "move", { room: "bake" });
  s.keypad.entry = "0000";
  check("wrong keypad code refused, entry cleared", !act(s, "keypadSubmit").ok && s.keypad.entry === "" && s.keypad.attempts === 1);
  const h1 = act(s, "hint");
  const h2 = act(s, "hint");
  check("hints are progressive and counted", h1.ok && h2.ok && s.hints.used === 2 && h1.message !== h2.message);
  const restored = saveGame.deserializeState(saveGame.serializeState(s));
  check("save round-trip preserves locks/inventory/journal",
    restored.locks.coldStorePadlock === true && restored.inventory.includes("brassKey") && restored.journal.includes("chalkTally"));
  check("corrupt save rejected", saveGame.deserializeState("{nope") === null);
}
{
  const s = createBakeryGame();
  // Dawdle: proof climbs past 100 unshaped -> over-proofed fail state.
  for (let i = 0; i < 80 && !s.ending; i += 1) act(s, "examineRecipe");
  check("over-proofed fail state reachable", s.ending?.id === "over-proofed" && proofingDough.isOverProofed(s.dough));
  check("summary reports fail ending", bakerySummary(s).ending === "over-proofed");
}
{
  const s = createBakeryGame();
  const before = { ...s.timer };
  act(s, "takeScraper");
  check("actions spend bell minutes", s.timer.minutesSpent > before.minutesSpent && s.timer.minutesLeft < before.minutesLeft);
  check("current node starts at scraper, advances", chainMap.currentNode(createBakeryGame()).id === "scraper" && chainMap.currentNode(s).id === "drawer");
}

console.log(`\nsim-tests: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
