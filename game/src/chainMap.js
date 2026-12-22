// chainMap: the interlocked puzzle chain, drawn in the HUD as linked nodes.
// Solved nodes light up, the current node pulses — the whole night's logic
// readable at a glance, in the game and in a screenshot.

export const CHAIN_NODES = [
  { id: "scraper", label: "Bench scraper", short: "Scraper", room: "bake" },
  { id: "drawer", label: "Pry stuck drawer", short: "Drawer key", room: "bake" },
  { id: "padlock", label: "Cold-store padlock", short: "Padlock", room: "bake" },
  { id: "feedStarter", label: "Feed the starter", short: "Feed starter", room: "cold" },
  { id: "recipeCode", label: "Recipe + tally code", short: "Recipe code", room: "bake" },
  { id: "keypad", label: "Smart-lock keypad", short: "Keypad", room: "bake" },
  { id: "fuelChoice", label: "Oak or coal choice", short: "Fuel choice", room: "office" },
  { id: "fireOven", label: "Fire the deck oven", short: "Fire oven", room: "bake" },
  { id: "hatchDial", label: "Loft hatch dial", short: "Hatch dial", room: "loft" },
  { id: "dawnChoice", label: "Choose your dawn", short: "Dawn choice", room: "loft" },
];

export const chainMap = {
  nodeCount() {
    return CHAIN_NODES.length;
  },
  solvedCount(state) {
    return CHAIN_NODES.filter((node) => state.chain[node.id]).length;
  },
  currentNode(state) {
    return CHAIN_NODES.find((node) => !state.chain[node.id]) ?? null;
  },
  nodeStatus(state, nodeId) {
    if (state.chain[nodeId]) return "solved";
    const current = this.currentNode(state);
    return current && current.id === nodeId ? "current" : "locked";
  },
  chainNodesWithStatus(state) {
    return CHAIN_NODES.map((node) => ({ ...node, status: this.nodeStatus(state, node.id) }));
  },
  markSolved(state, nodeId) {
    if (!CHAIN_NODES.some((node) => node.id === nodeId)) throw new Error(`unknown chain node ${nodeId}`);
    state.chain[nodeId] = true;
    return state;
  },
};
