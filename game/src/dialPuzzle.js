// dialPuzzle: the flour-loft hatch dial lock. Three numbers, read off the
// etched thermometer bezel once the deck oven is hot (and pinned on the
// bake-room clock all along): 3 · 1 · 4 — the master's bake times.

export const THERMOMETER_MARKS = [3, 1, 4];
export const CLOCK_PIN_MARKS = [3, 1, 4];
export const DIAL_CLUES = ["thermometerMarks"];

export function deriveDialCode(marks = THERMOMETER_MARKS) {
  return [...marks];
}

export const dialPuzzle = {
  createDial() {
    return { wheels: [0, 0, 0], attempts: 0, solved: false };
  },
  turnWheel(dial, index, delta) {
    if (dial.solved) return dial;
    if (index < 0 || index > 2) return dial;
    dial.wheels[index] = (dial.wheels[index] + delta + 10) % 10;
    return dial;
  },
  setWheels(dial, wheels) {
    dial.wheels = wheels.map((n) => ((Number(n) % 10) + 10) % 10);
    return dial;
  },
  // ovenHot: the dial is gummed with flour paste until the oven's heat and
  // the glowing thermometer marks tell you the numbers.
  submitDial(dial, ovenHot, cluesKnown) {
    dial.attempts += 1;
    if (!ovenHot || !cluesKnown) return { ok: false, reason: "unknown-clues" };
    const code = deriveDialCode();
    if (dial.wheels.every((n, i) => n === code[i])) {
      dial.solved = true;
      return { ok: true, reason: "unlocked" };
    }
    return { ok: false, reason: "wrong-code" };
  },
};
