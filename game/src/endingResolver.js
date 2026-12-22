// endingResolver: two dawns and one ruined night.
//  - hatch-escape: climb out of the flour-loft hatch carrying the starter.
//  - bake-till-dawn: stay, shape the 200 loaves, bake them for the market.
//  - over-proofed: the dough (or the bell) beat you. The fail state.

export const ENDINGS = {
  "hatch-escape": {
    id: "hatch-escape",
    name: "Out through the flour loft",
    kind: "escape",
    text: "You climb through the hatch into the blue dawn, starter jar hugged to your chest, and drop into Bramble Lane as the market bell begins. The loaves are lost — but forty years of starter lives to bake tomorrow.",
    otherEndingHint: "Another dawn: stay, shape the dough, and bake the 200 loaves till the bell.",
  },
  "bake-till-dawn": {
    id: "bake-till-dawn",
    name: "Two hundred loaves at dawn",
    kind: "bake",
    text: "You stay. Loaf after loaf slides off the peel as the sky pales, and when the market bell rings the racks are full and the starter is singing. The master, dripping from the river ferry, just stares.",
    otherEndingHint: "Another dawn: take the starter jar and climb out of the loft hatch.",
  },
  "over-proofed": {
    id: "over-proofed",
    name: "The dough decides",
    kind: "fail",
    text: "The dough sighs, spreads, and gives up — over-proofed, sour, and flat as a pancake. The market bell rings over an empty rack. Tomorrow night, move faster.",
    otherEndingHint: "Shape the loaves between 40% and 92% proof, then choose your dawn.",
  },
};

export const endingResolver = {
  canEscape(state) {
    return state.locks.loftHatchDial && state.starter.carried && state.starter.fed;
  },
  canBake(state) {
    return state.dough.shaped && state.oven.lit && state.oven.tempF >= 400;
  },
  resolveEnding(state, choice) {
    if (choice === "escape") {
      if (!this.canEscape(state)) return { ok: false, reason: "hatch-or-starter" };
      return { ok: true, ending: ENDINGS["hatch-escape"] };
    }
    if (choice === "bake") {
      if (!this.canBake(state)) return { ok: false, reason: "loaves-or-oven" };
      return { ok: true, ending: ENDINGS["bake-till-dawn"] };
    }
    return { ok: false, reason: "unknown-choice" };
  },
  failEnding() {
    return ENDINGS["over-proofed"];
  },
  debrief(state, ending) {
    return {
      endingId: ending.id,
      endingName: ending.name,
      minutesSpent: state.timer.minutesSpent,
      hintsUsed: state.hints.used,
      locksOpened: Object.values(state.locks).filter(Boolean).length,
      starterHealth: state.starter.health,
      proof: state.dough.proof,
      ovenF: state.oven.tempF,
      fuel: state.oven.fuel,
      otherEndingHint: ending.otherEndingHint,
    };
  },
};
