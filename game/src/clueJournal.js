// clueJournal: clues hidden in plain sight, written down as you notice them.
// Codes can only be used once their clues are in the journal — no lucky guessing.

export const CLUE_CATALOG = {
  recipeRatios: {
    title: "Recipe card on the wall",
    text: "Chalked ratios: 5 flour · 3 water · 2 salt. Underneath, in pencil: 'the door remembers the recipe.'",
    room: "bake",
  },
  chalkTally: {
    title: "Chalk tally in the cold store",
    text: "Seven chalk strokes on the cold-store door: the starter has been fed 7 times this week.",
    room: "cold",
  },
  clockMarks: {
    title: "Marks on the bake-room clock",
    text: "Three brass pins on the clock face at 3, 1 and 4 — the master's bake times, marked years ago.",
    room: "bake",
  },
  thermometerMarks: {
    title: "Etched oven thermometer",
    text: "As the deck oven heats, three etched marks glow on the thermometer bezel: 3 · 1 · 4.",
    room: "bake",
  },
  sackStencil: {
    title: "Flour-sack stencil in the loft",
    text: "Stencilled on every sack: BRAMBLE LANE No.7 — and a painted arrow pointing at the hatch.",
    room: "loft",
  },
  ledgerNote: {
    title: "Ledger note in the office",
    text: "'Oak for speed, coal for kindness. Oak scorches the crock; coal lets the dough run.'",
    room: "office",
  },
};

export const clueJournal = {
  createJournal() {
    return [];
  },
  recordClue(journal, clueId) {
    if (!CLUE_CATALOG[clueId]) throw new Error(`unknown clue ${clueId}`);
    if (!journal.includes(clueId)) journal.push(clueId);
    return journal;
  },
  hasClue(journal, clueId) {
    return journal.includes(clueId);
  },
  hasAllClues(journal, clueIds) {
    return clueIds.every((id) => journal.includes(id));
  },
  journalEntries(journal) {
    return journal.map((id) => ({ id, ...CLUE_CATALOG[id] }));
  },
  countClues(journal) {
    return journal.length;
  },
};
