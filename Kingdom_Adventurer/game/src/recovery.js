import { maxMp } from './consumables.js?v=77';
import { maxHealth } from './growth.js?v=77';
import { gainSkillExperience } from './skills.js?v=77';

const healAmount = 10;
const mpCost = 10;
export const recoveryDelay = 2;

export function castRecovery(actor) {
  if (actor.hp <= 0 || actor.mp < mpCost || actor.recoveryCooldown > 0) return 0;
  const restored = Math.min(healAmount, maxHealth(actor.level) - actor.hp);
  if (restored <= 0) return 0;
  actor.hp += restored;
  actor.mp -= mpCost;
  actor.recoveryCooldown = recoveryDelay;
  gainSkillExperience(actor, 'restoration', restored);
  return restored;
}

export function advanceRecovery(actor, seconds) {
  if (actor.hp <= 0) return;
  const maxHp = maxHealth(actor.level);
  actor.hp = Math.min(maxHp, actor.hp + maxHp * 0.005 * seconds);
  actor.mp = Math.min(maxMp, actor.mp + maxMp * 0.01 * seconds);
  actor.recoveryCooldown = Math.max(0, actor.recoveryCooldown - seconds);
}
