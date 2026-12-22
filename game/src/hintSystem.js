// hintSystem: progressive hints, one rung at a time, keyed to the current
// chain node. Asking costs nothing but pride; the debrief counts hints used.

export const HINT_RUNGS = {
  scraper: ["Something flat and steel lives on the bench.", "Take the bench scraper — dough tools open more than dough."],
  drawer: ["The bench drawer has been stuck since Michaelmas.", "Pry the stuck drawer with the bench scraper."],
  padlock: ["The cold store is padlocked, and its key is somewhere warm.", "Use the brass key from the drawer on the cold-store padlock."],
  feedStarter: ["The starter is hungry, and its supper is kept cold.", "Take the yeast cake and butter from the cold store, then feed the starter crock."],
  recipeCode: ["Two clues in plain sight make one code.", "Recipe ratios 5·3·2, plus the 7 chalk tally strokes in the cold store."],
  keypad: ["The smart lock remembers the recipe.", "Enter 5-3-2-7 on the street-door keypad."],
  fuelChoice: ["The office nook holds both fuels — and a warning in the ledger.", "Oak is fast but scorches the crock; coal is kind but the dough races. Choose."],
  fireOven: ["A laid fire still needs lighting.", "Fire the deck oven, then watch the thermometer bezel."],
  hatchDial: ["Three numbers glow on the hot thermometer.", "Set the loft hatch dial to 3 · 1 · 4."],
  dawnChoice: ["The hatch is open and the dough is waiting. Both cannot wait forever.", "Shape the loaves and stay to bake, or take the starter jar and climb out."],
};

export const hintSystem = {
  createHints() {
    return { used: 0, rungByNode: {} };
  },
  nextHint(hints, nodeId) {
    const rungs = HINT_RUNGS[nodeId] ?? ["Look at the chain map — the pulsing node is next."];
    const rung = Math.min(hints.rungByNode[nodeId] ?? 0, rungs.length - 1);
    hints.rungByNode[nodeId] = rung + 1;
    hints.used += 1;
    return { text: rungs[rung], rung: rung + 1, rungs: rungs.length };
  },
  hintCount(hints) {
    return hints.used;
  },
};
