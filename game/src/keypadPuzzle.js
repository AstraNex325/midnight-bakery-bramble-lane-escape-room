// keypadPuzzle: the street door's smart lock. The master set the code from
// the recipe card ratios (5 flour, 3 water, 2 salt) plus the starter's weekly
// feed tally chalked in the cold store (7). The door remembers the recipe.

export const RECIPE_RATIOS = { flour: 5, water: 3, salt: 2 };
export const STARTER_FEED_TALLY = 7;
export const KEYPAD_CLUES = ["recipeRatios", "chalkTally"];

export function deriveKeypadCode(ratios = RECIPE_RATIOS, tally = STARTER_FEED_TALLY) {
  return `${ratios.flour}${ratios.water}${ratios.salt}${tally}`;
}

export const keypadPuzzle = {
  codeLength: 4,
  createKeypad() {
    return { entry: "", attempts: 0, solved: false };
  },
  pressDigit(keypad, digit) {
    if (keypad.solved) return keypad;
    if (!/^[0-9]$/.test(String(digit))) return keypad;
    if (keypad.entry.length < this.codeLength) keypad.entry += String(digit);
    return keypad;
  },
  clearEntry(keypad) {
    keypad.entry = "";
    return keypad;
  },
  // cluesKnown: both plain-sight clues must be in the journal first.
  submitCode(keypad, cluesKnown) {
    keypad.attempts += 1;
    if (!cluesKnown) {
      keypad.entry = "";
      return { ok: false, reason: "unknown-clues" };
    }
    if (keypad.entry === deriveKeypadCode()) {
      keypad.solved = true;
      return { ok: true, reason: "unlocked" };
    }
    keypad.entry = "";
    return { ok: false, reason: "wrong-code" };
  },
  maskedEntry(keypad) {
    return keypad.entry.padEnd(this.codeLength, "·");
  },
};
