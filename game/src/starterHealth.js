// starterHealth: the 40-year-old sourdough starter. Hungry at 2 a.m.,
// revived by yeast and butter from the cold store, scorched if the oak
// fire roars too close to its crock. Both endings grade how it fares.

export const STARTER_START = 62;
export const STARTER_FEED_GAIN = 30;

export const starterHealth = {
  createStarter() {
    return { health: STARTER_START, fed: false, feeds: 0, carried: false };
  },
  feedStarter(starter) {
    starter.fed = true;
    starter.feeds += 1;
    starter.health = Math.min(100, starter.health + STARTER_FEED_GAIN);
    return starter;
  },
  scorchStarter(starter, amount) {
    starter.health = Math.max(0, starter.health - amount);
    return starter;
  },
  carryStarter(starter) {
    starter.carried = true;
    return starter;
  },
  isAlive(starter) {
    return starter.health > 0;
  },
  starterLabel(starter) {
    if (!starter.fed) return "hungry, sluggish";
    if (starter.health >= 85) return "bubbling happily";
    if (starter.health >= 60) return "warm but well";
    if (starter.health > 0) return "struggling";
    return "lost";
  },
};
