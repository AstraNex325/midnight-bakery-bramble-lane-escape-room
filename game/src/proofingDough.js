// proofingDough: the dough on the bench is proofing whether you act or not.
// Shape it in the window (40–92%) and it holds; let it reach 100% unshaped
// and the night is ruined — the over-proofed fail state.

export const PROOF_START = 32;
export const PROOF_SHAPE_MIN = 40;
export const PROOF_SHAPE_MAX = 92;
export const PROOF_FAIL_AT = 100;

export const proofingDough = {
  createDough() {
    return { proof: PROOF_START, shaped: false, loavesShaped: 0 };
  },
  advanceProof(dough, amount) {
    if (dough.shaped) return dough;
    dough.proof = Math.min(PROOF_FAIL_AT, dough.proof + amount);
    return dough;
  },
  canShape(dough) {
    return !dough.shaped && dough.proof >= PROOF_SHAPE_MIN && dough.proof <= PROOF_SHAPE_MAX;
  },
  shapeLoaves(dough, loaves = 200) {
    if (!this.canShape(dough)) return { ok: false, reason: dough.proof < PROOF_SHAPE_MIN ? "under-proofed" : "over-proofed" };
    dough.shaped = true;
    dough.loavesShaped = loaves;
    return { ok: true, loaves };
  },
  isOverProofed(dough) {
    return !dough.shaped && dough.proof >= PROOF_FAIL_AT;
  },
  proofLabel(dough) {
    if (dough.shaped) return `${dough.loavesShaped} loaves shaped`;
    if (dough.proof < PROOF_SHAPE_MIN) return "still rising";
    if (dough.proof <= PROOF_SHAPE_MAX) return "ready to shape";
    return "about to collapse";
  },
};
