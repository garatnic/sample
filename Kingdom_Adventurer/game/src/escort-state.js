export const guardDuration = 15 * 1440;
export const rendezvousDuration = 60;
export const adventurerActivities = new WeakMap();
export const merchantThreats = new WeakMap();
export const getAdventurerActivity = actor => adventurerActivities.get(actor);
