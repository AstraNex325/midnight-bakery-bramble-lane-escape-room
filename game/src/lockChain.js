// lockChain: the three locks between the apprentice and dawn, each gated by
// an earlier puzzle. Padlock (cold store) -> keypad smart lock (street door,
// whose release also pops the office nook) -> dial lock (flour-loft hatch).

export const LOCK_CATALOG = {
  coldStorePadlock: {
    name: "Cold-store padlock",
    kind: "padlock",
    room: "bake",
    opensRoom: "cold",
    gatedBy: "brass key from the stuck bench drawer",
  },
  streetDoorKeypad: {
    name: "Street-door smart lock",
    kind: "keypad",
    room: "bake",
    opensRoom: "office",
    gatedBy: "recipe ratios + chalk tally code",
  },
  loftHatchDial: {
    name: "Flour-loft hatch dial",
    kind: "dial",
    room: "loft",
    opensRoom: "roof",
    gatedBy: "thermometer marks once the oven is hot",
  },
};

export const LOCK_ORDER = ["coldStorePadlock", "streetDoorKeypad", "loftHatchDial"];

export const lockChain = {
  createLocks() {
    return { coldStorePadlock: false, streetDoorKeypad: false, loftHatchDial: false };
  },
  isOpen(locks, lockId) {
    return locks[lockId] === true;
  },
  openLock(locks, lockId) {
    if (!(lockId in LOCK_CATALOG)) throw new Error(`unknown lock ${lockId}`);
    locks[lockId] = true;
    return locks;
  },
  openCount(locks) {
    return LOCK_ORDER.filter((id) => locks[id]).length;
  },
  totalLocks() {
    return LOCK_ORDER.length;
  },
  nextClosedLock(locks) {
    return LOCK_ORDER.find((id) => !locks[id]) ?? null;
  },
  lockChips(locks) {
    return LOCK_ORDER.map((id) => ({ id, ...LOCK_CATALOG[id], open: locks[id] === true }));
  },
};
