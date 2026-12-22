// saveGame: the night survives a closed tab. Plain JSON in localStorage;
// serialize/deserialize are pure so the sim tests can round-trip a save.

export const SAVE_KEY = "midnight-bakery-bramble-lane-save-v1";

export const saveGame = {
  serializeState(state) {
    return JSON.stringify({ version: 1, state });
  },
  deserializeState(text) {
    if (!text) return null;
    try {
      const parsed = JSON.parse(text);
      if (parsed.version !== 1 || !parsed.state || !parsed.state.locks) return null;
      return parsed.state;
    } catch {
      return null;
    }
  },
  saveToBrowser(state) {
    try {
      globalThis.localStorage?.setItem(SAVE_KEY, this.serializeState(state));
      return true;
    } catch {
      return false;
    }
  },
  loadFromBrowser() {
    try {
      return this.deserializeState(globalThis.localStorage?.getItem(SAVE_KEY));
    } catch {
      return null;
    }
  },
  clearBrowserSave() {
    try {
      globalThis.localStorage?.removeItem(SAVE_KEY);
    } catch {
      // A locked-down browser simply starts each night fresh.
    }
  },
};
