// deckOven: the old stone deck oven, and the night's priced choice.
// Oak faggots fire it fast and hot but scorch the starter crock nearby;
// a slow coal fire is kind to the starter while the dough races ahead.

export const OVEN_START_F = 120;
export const OVEN_BAKE_MIN_F = 400;

export const FUEL_CHOICES = {
  oak: {
    id: "oak",
    name: "Burn the last oak faggots",
    summary: "Fast, fierce heat",
    ovenF: 475,
    minutes: 10,
    proofDelta: 6,
    starterDelta: -18,
    price: "The crock by the oven overheats — starter health falls.",
  },
  coal: {
    id: "coal",
    name: "Lay a slow coal fire",
    summary: "Gentle, steady heat",
    ovenF: 425,
    minutes: 35,
    proofDelta: 16,
    starterDelta: 0,
    price: "Slow to heat — the dough proofs hard while you wait.",
  },
};

export const deckOven = {
  createOven() {
    return { tempF: OVEN_START_F, fuel: null, lit: false, firings: 0 };
  },
  chooseFuel(oven, fuelId) {
    if (!FUEL_CHOICES[fuelId]) return { ok: false, reason: "unknown-fuel" };
    if (oven.lit) return { ok: false, reason: "already-lit" };
    oven.fuel = fuelId;
    return { ok: true, choice: FUEL_CHOICES[fuelId] };
  },
  // Firing applies the priced consequences; the engine routes proof/starter.
  fireOven(oven) {
    if (!oven.fuel) return { ok: false, reason: "no-fuel" };
    if (oven.lit) return { ok: false, reason: "already-lit" };
    const choice = FUEL_CHOICES[oven.fuel];
    oven.lit = true;
    oven.firings += 1;
    oven.tempF = choice.ovenF;
    return { ok: true, choice, tempF: oven.tempF };
  },
  temperatureCurve(oven, minutes) {
    if (!oven.lit) return OVEN_START_F;
    const target = FUEL_CHOICES[oven.fuel].ovenF;
    const ramp = Math.min(1, minutes / FUEL_CHOICES[oven.fuel].minutes);
    return Math.round(OVEN_START_F + (target - OVEN_START_F) * ramp);
  },
  isBakeReady(oven) {
    return oven.lit && oven.tempF >= OVEN_BAKE_MIN_F;
  },
  ovenLabel(oven) {
    if (!oven.lit) return oven.fuel ? "laid, unlit" : "cold";
    return oven.tempF >= OVEN_BAKE_MIN_F ? "bake-ready" : "warming";
  },
};
