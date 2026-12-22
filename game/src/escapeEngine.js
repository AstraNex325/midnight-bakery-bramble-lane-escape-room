// escapeEngine: the night itself. One state, one action entry point, and a
// strictly chain-gated puzzle order — each step needs the one before it:
// scraper -> drawer key -> cold-store padlock -> feed starter -> recipe code
// -> smart-lock keypad -> oak/coal choice -> fire oven -> hatch dial -> dawn.

import { inventorySystem } from "./inventorySystem.js";
import { clueJournal } from "./clueJournal.js";
import { lockChain } from "./lockChain.js";
import { keypadPuzzle, KEYPAD_CLUES } from "./keypadPuzzle.js";
import { dialPuzzle, DIAL_CLUES } from "./dialPuzzle.js";
import { proofingDough } from "./proofingDough.js";
import { deckOven, FUEL_CHOICES } from "./deckOven.js";
import { starterHealth } from "./starterHealth.js";
import { marketBellTimer } from "./marketBellTimer.js";
import { hintSystem } from "./hintSystem.js";
import { endingResolver } from "./endingResolver.js";
import { chainMap, CHAIN_NODES } from "./chainMap.js";

export const ROOM_IDS = ["bake", "cold", "office", "loft"];
export const ROOM_NAMES = {
  bake: "Bake room",
  cold: "Cold store",
  office: "Office nook",
  loft: "Flour loft",
};

export function createBakeryGame() {
  return {
    room: "bake",
    inventory: inventorySystem.createInventory(),
    journal: clueJournal.createJournal(),
    locks: lockChain.createLocks(),
    keypad: keypadPuzzle.createKeypad(),
    dial: dialPuzzle.createDial(),
    dough: proofingDough.createDough(),
    oven: deckOven.createOven(),
    starter: starterHealth.createStarter(),
    timer: marketBellTimer.createTimer(),
    hints: hintSystem.createHints(),
    chain: Object.fromEntries(CHAIN_NODES.map((node) => [node.id, false])),
    flags: { drawerPried: false, coldLooted: false, ledgerRead: false, sacksSeen: false },
    message: "2:00 a.m. The smart lock seals with a cheerful beep. The master is stuck across the river, 200 loaves are promised at dawn, and the dough is already proofing.",
    ending: null,
    debrief: null,
    moves: 0,
  };
}

function spend(state, minutes, proof) {
  marketBellTimer.spendMinutes(state.timer, minutes);
  proofingDough.advanceProof(state.dough, proof);
}

function checkFail(state) {
  if (state.ending) return false;
  if (proofingDough.isOverProofed(state.dough) || marketBellTimer.bellRung(state.timer)) {
    state.ending = endingResolver.failEnding();
    state.debrief = endingResolver.debrief(state, state.ending);
    state.message = state.ending.text;
    return true;
  }
  return false;
}

function done(state, message, sound = "clue") {
  state.message = message;
  const failed = checkFail(state);
  return { ok: true, message: state.message, sound: failed ? "bell" : sound, ending: state.ending };
}

function refuse(state, message, sound = "denied") {
  state.message = message;
  return { ok: false, message, sound, ending: state.ending };
}

export function roomUnlocked(state, roomId) {
  if (roomId === "bake" || roomId === "loft") return true;
  if (roomId === "cold") return lockChain.isOpen(state.locks, "coldStorePadlock");
  if (roomId === "office") return lockChain.isOpen(state.locks, "streetDoorKeypad");
  return false;
}

export function applyBakeryAction(state, action) {
  if (state.ending && action.type !== "restart") {
    return refuse(state, "The night is over. Start a new night to try another dawn.");
  }
  state.moves += 1;
  switch (action.type) {
    case "move": {
      if (!ROOM_IDS.includes(action.room)) return refuse(state, "There is no such room.");
      if (!roomUnlocked(state, action.room)) {
        return refuse(state, action.room === "cold"
          ? "The cold store is padlocked shut."
          : "The office nook door is held by the smart-lock circuit.");
      }
      state.room = action.room;
      spend(state, 1, 0);
      return done(state, `You slip into the ${ROOM_NAMES[action.room].toLowerCase()}.`, "step");
    }
    case "examineRecipe": {
      clueJournal.recordClue(state.journal, "recipeRatios");
      clueJournal.recordClue(state.journal, "clockMarks");
      inventorySystem.addItem(state.inventory, "recipeCard");
      if (clueJournal.hasAllClues(state.journal, KEYPAD_CLUES)) chainMap.markSolved(state, "recipeCode");
      spend(state, 2, 1);
      return done(state, "Recipe card, in plain sight: 5 flour · 3 water · 2 salt. Pencil underneath: 'the door remembers the recipe.' The clock's brass pins sit at 3, 1 and 4.");
    }
    case "takeScraper": {
      if (inventorySystem.hasItem(state.inventory, "benchScraper")) return refuse(state, "The scraper is already in your apron pocket.");
      inventorySystem.addItem(state.inventory, "benchScraper");
      chainMap.markSolved(state, "scraper");
      spend(state, 2, 1);
      return done(state, "Bench scraper in hand. Flat steel, beech handle — a dough tool with ambitions.");
    }
    case "pryDrawer": {
      if (!inventorySystem.hasItem(state.inventory, "benchScraper")) return refuse(state, "The drawer is stuck fast. Something flat and steel might persuade it.");
      if (state.flags.drawerPried) return refuse(state, "The drawer hangs open, empty but for crumbs.");
      state.flags.drawerPried = true;
      inventorySystem.addItem(state.inventory, "brassKey");
      chainMap.markSolved(state, "drawer");
      spend(state, 4, 2);
      return done(state, "The scraper bites, the drawer shrieks open: a heavy brass key, stamped COLD STORE.", "lock");
    }
    case "unlockPadlock": {
      if (!inventorySystem.hasItem(state.inventory, "brassKey")) return refuse(state, "A fat padlock on the cold store. You need its key.");
      if (lockChain.isOpen(state.locks, "coldStorePadlock")) return refuse(state, "The padlock already hangs open.");
      lockChain.openLock(state.locks, "coldStorePadlock");
      chainMap.markSolved(state, "padlock");
      spend(state, 3, 2);
      return done(state, "Click. Lock 1 of 3 open — cold air rolls out of the cold store.", "lock");
    }
    case "lootColdStore": {
      if (!lockChain.isOpen(state.locks, "coldStorePadlock")) return refuse(state, "Padlocked. The yeast and butter are on the other side.");
      if (state.flags.coldLooted) return refuse(state, "Shelves of milk and eggs, but nothing else you need.");
      state.flags.coldLooted = true;
      inventorySystem.addItem(state.inventory, "yeastCake");
      inventorySystem.addItem(state.inventory, "butterPat");
      clueJournal.recordClue(state.journal, "chalkTally");
      if (clueJournal.hasAllClues(state.journal, KEYPAD_CLUES)) chainMap.markSolved(state, "recipeCode");
      spend(state, 4, 2);
      return done(state, "Yeast cake and a butter pat. On the door, seven chalk tally strokes — the starter's feeds this week.");
    }
    case "feedStarter": {
      if (!inventorySystem.hasItem(state.inventory, "yeastCake") || !inventorySystem.hasItem(state.inventory, "butterPat")) {
        return refuse(state, "The starter crock is hungry and sluggish. It wants yeast and butter from the cold store.");
      }
      if (state.starter.fed) return refuse(state, "The starter is already bubbling happily. Don't spoil it.");
      inventorySystem.removeItem(state.inventory, "yeastCake");
      inventorySystem.removeItem(state.inventory, "butterPat");
      starterHealth.feedStarter(state.starter);
      chainMap.markSolved(state, "feedStarter");
      spend(state, 5, 3);
      return done(state, "Yeast crumbled in, butter folded through. The 40-year-old starter sighs and starts to bubble.");
    }
    case "keypadSubmit": {
      const cluesKnown = clueJournal.hasAllClues(state.journal, KEYPAD_CLUES);
      const result = keypadPuzzle.submitCode(state.keypad, cluesKnown);
      spend(state, 2, 1);
      if (!result.ok) {
        return refuse(state, result.reason === "unknown-clues"
          ? "You don't know the code yet. Two clues in plain sight make it: the recipe card, and a tally somewhere cold."
          : "The smart lock buzzes red. Wrong code — the door remembers the recipe.");
      }
      lockChain.openLock(state.locks, "streetDoorKeypad");
      chainMap.markSolved(state, "recipeCode");
      chainMap.markSolved(state, "keypad");
      return done(state, "5-3-2-7. The smart lock releases with a smug chirp — the street door is still jammed by delivery crates, but the same circuit pops the office nook open. Lock 2 of 3.", "lock");
    }
    case "readLedger": {
      if (!lockChain.isOpen(state.locks, "streetDoorKeypad")) return refuse(state, "The office nook is locked.");
      state.flags.ledgerRead = true;
      clueJournal.recordClue(state.journal, "ledgerNote");
      spend(state, 2, 1);
      return done(state, "Ledger, in the master's hand: 'Oak for speed, coal for kindness. Oak scorches the crock; coal lets the dough run.'");
    }
    case "chooseFuel": {
      if (!lockChain.isOpen(state.locks, "streetDoorKeypad")) return refuse(state, "Both fuels are stored in the locked office nook.");
      const result = deckOven.chooseFuel(state.oven, action.fuel);
      if (!result.ok) return refuse(state, result.reason === "already-lit" ? "The oven is already lit." : "Choose oak or coal.");
      inventorySystem.addItem(state.inventory, action.fuel === "oak" ? "oakFaggots" : "coalSack");
      chainMap.markSolved(state, "fuelChoice");
      spend(state, 3, 2);
      const choice = FUEL_CHOICES[action.fuel];
      return done(state, `${choice.name}. ${choice.price} Now lay it in the deck oven and fire it.`);
    }
    case "fireOven": {
      const result = deckOven.fireOven(state.oven);
      if (!result.ok) return refuse(state, result.reason === "no-fuel" ? "The deck oven is cold and empty. Choose a fuel in the office nook first." : "The oven is already roaring.");
      const choice = result.choice;
      starterHealth.scorchStarter(state.starter, Math.max(0, -choice.starterDelta));
      clueJournal.recordClue(state.journal, "thermometerMarks");
      chainMap.markSolved(state, "fireOven");
      spend(state, choice.minutes, choice.proofDelta);
      return done(state, `The deck oven catches and climbs to ${result.tempF}°F. On the thermometer bezel, three etched marks glow: 3 · 1 · 4.${choice.id === "oak" ? " Heat rolls over the starter crock — it bubbles a little too hard." : " The dough, meanwhile, has been rising."}`, "oven");
    }
    case "shapeLoaves": {
      const result = proofingDough.shapeLoaves(state.dough, 200);
      if (!result.ok) {
        return refuse(state, result.reason === "under-proofed"
          ? `Proof is only ${state.dough.proof}%. Shape now and the loaves will be bricks. Wait for 40%.`
          : "Too late — the dough has collapsed.");
      }
      spend(state, 8, 0);
      return done(state, "Two hundred loaves shaped and racked, seams down. The proof clock stops; the oven clock starts.");
    }
    case "examineSacks": {
      state.flags.sacksSeen = true;
      clueJournal.recordClue(state.journal, "sackStencil");
      inventorySystem.addItem(state.inventory, "flourScoop");
      spend(state, 2, 1);
      return done(state, "Every sack stencilled BRAMBLE LANE No.7, with a painted arrow pointing up at the hatch and its dial lock.");
    }
    case "dialSubmit": {
      const cluesKnown = clueJournal.hasAllClues(state.journal, DIAL_CLUES);
      const result = dialPuzzle.submitDial(state.dial, deckOven.isBakeReady(state.oven), cluesKnown);
      spend(state, 2, 1);
      if (!result.ok) {
        return refuse(state, result.reason === "unknown-clues"
          ? "The hatch dial is gummed with flour paste and you don't know its numbers. Heat and a thermometer might tell you."
          : "The dial clicks, unimpressed. Three numbers — think bake times.");
      }
      lockChain.openLock(state.locks, "loftHatchDial");
      chainMap.markSolved(state, "hatchDial");
      return done(state, "3 · 1 · 4. The hatch dial turns like it was oiled yesterday. Lock 3 of 3 — dawn air leaks in around the hatch.", "lock");
    }
    case "takeStarterJar": {
      if (!state.starter.fed) return refuse(state, "Carry it out hungry and it may not survive the lane. Feed the starter first.");
      if (state.starter.carried) return refuse(state, "The starter jar is already hugged to your chest.");
      starterHealth.carryStarter(state.starter);
      inventorySystem.addItem(state.inventory, "starterJar");
      spend(state, 2, 1);
      return done(state, "Starter jar in your arms, bubbling against your apron. Forty years, one crock, no dropping it.");
    }
    case "finalChoice": {
      const result = endingResolver.resolveEnding(state, action.choice);
      if (!result.ok) {
        return refuse(state, action.choice === "escape"
          ? "To climb out you need the hatch dial open and the fed starter jar in your arms."
          : "To bake till dawn you need the loaves shaped and the deck oven bake-ready.");
      }
      state.ending = result.ending;
      chainMap.markSolved(state, "dawnChoice");
      state.debrief = endingResolver.debrief(state, state.ending);
      state.message = state.ending.text;
      return { ok: true, message: state.message, sound: "bell", ending: state.ending };
    }
    case "hint": {
      const node = chainMap.currentNode(state);
      const hint = hintSystem.nextHint(state.hints, node ? node.id : "dawnChoice");
      state.message = `Hint: ${hint.text}`;
      return { ok: true, message: state.message, sound: "clue", ending: null };
    }
    default:
      return refuse(state, "Nothing happens.");
  }
}

export function bakerySummary(state) {
  return {
    room: state.room,
    locksOpened: lockChain.openCount(state.locks),
    chainSolved: chainMap.solvedCount(state),
    chainTotal: chainMap.nodeCount(),
    currentNode: chainMap.currentNode(state)?.id ?? null,
    proof: state.dough.proof,
    ovenF: state.oven.tempF,
    starterHealth: state.starter.health,
    minutesLeft: state.timer.minutesLeft,
    items: inventorySystem.countItems(state.inventory),
    clues: clueJournal.countClues(state.journal),
    ending: state.ending?.id ?? null,
  };
}
