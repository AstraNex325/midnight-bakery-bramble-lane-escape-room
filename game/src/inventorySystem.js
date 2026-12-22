// inventorySystem: everything the apprentice has found and is carrying.
// Items are data; the HUD bar renders icon + name for each one held.

export const ITEM_CATALOG = {
  benchScraper: { name: "Bench scraper", icon: "scraper", blurb: "A flat steel blade with a beech handle. Made for dough, handy for stuck drawers." },
  brassKey: { name: "Brass key", icon: "key", blurb: "Heavy, warm from the drawer. Stamped COLD STORE." },
  yeastCake: { name: "Yeast cake", icon: "yeast", blurb: "A firm, fragrant cake of fresh yeast from the cold store." },
  butterPat: { name: "Butter pat", icon: "butter", blurb: "Cold, pale gold. The starter's favourite treat." },
  recipeCard: { name: "Recipe card", icon: "card", blurb: "The master's ratios, in chalk and pencil: 5 flour, 3 water, 2 salt." },
  oakFaggots: { name: "Oak faggots", icon: "oak", blurb: "Bundles of split oak. They catch fast and burn fierce." },
  coalSack: { name: "Coal sack", icon: "coal", blurb: "Slow, steady coal. Gentle heat, but the clock keeps walking." },
  starterJar: { name: "Starter jar", icon: "jar", blurb: "Forty years of Bramble Lane in one bubbling crock. Do not drop it." },
  flourScoop: { name: "Flour scoop", icon: "scoop", blurb: "A tin scoop from the loft, dusted white." },
};

export const inventorySystem = {
  createInventory() {
    return [];
  },
  addItem(inventory, itemId) {
    if (!ITEM_CATALOG[itemId]) throw new Error(`unknown item ${itemId}`);
    if (!inventory.includes(itemId)) inventory.push(itemId);
    return inventory;
  },
  removeItem(inventory, itemId) {
    const at = inventory.indexOf(itemId);
    if (at >= 0) inventory.splice(at, 1);
    return inventory;
  },
  hasItem(inventory, itemId) {
    return inventory.includes(itemId);
  },
  describeInventory(inventory) {
    return inventory.map((id) => ({ id, ...ITEM_CATALOG[id] }));
  },
  countItems(inventory) {
    return inventory.length;
  },
};
