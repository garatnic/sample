import { maxHealth } from './growth.js?v=91';
import { initialSkill, gainSkillExperience } from './skills.js?v=91';

export const maxMp = 100;
const healAmount = 10;
const baseMpCost = 10;
export const recoveryDelay = 2;
export const oakfleshDuration = 60;
export const oakfleshDefense = 40;

export function castOakflesh(actor) {
  if (actor.hp <= 0 || actor.cooldown > 0) return false;
  const cost = spellMpCost(actor, 55, 'alteration');
  if (actor.mp < cost) return false;
  actor.mp -= cost;
  actor.cooldown = 1.5;
  actor.oakfleshRemaining = oakfleshDuration;
  return true;
}

function recover(current, maximum, amount) {
  return Math.max(0, Math.min(amount, maximum - current));
}

export function restoreResources(actor, hp = 0, mp = 0) {
  if (actor.hp <= 0) return 0;
  const restored = recover(actor.hp, maxHealth(actor.level), hp);
  actor.hp += restored;
  actor.mp += recover(actor.mp, maxMp, mp);
  return restored;
}

export function restoreAtInn(actor) {
  if (actor.hp <= 0) return;
  restoreResources(actor, maxHealth(actor.level), maxMp);
  actor.recoveryCooldown = 0;
  delete actor.oakfleshRemaining;
}

export function spellMpCost(actor, base, school) {
  const skill = actor.skills?.get(school)?.value ?? initialSkill;
  return base * (1 - skill / 400) ** 0.65;
}

export function castRecovery(actor) {
  const mpCost = spellMpCost(actor, baseMpCost, 'restoration');
  if (actor.hp <= 0 || actor.mp < mpCost || actor.recoveryCooldown > 0) return 0;
  const restored = restoreResources(actor, healAmount);
  if (restored <= 0) return 0;
  actor.mp -= mpCost;
  actor.recoveryCooldown = recoveryDelay;
  gainSkillExperience(actor, 'restoration', restored);
  return restored;
}

export function advanceRecovery(actor, seconds) {
  if (actor.hp <= 0) return;
  const maxHp = maxHealth(actor.level);
  restoreResources(actor, maxHp * 0.005 * seconds, maxMp * 0.01 * seconds);
  actor.recoveryCooldown = Math.max(0, actor.recoveryCooldown - seconds);
  if (actor.oakfleshRemaining !== undefined) {
    actor.oakfleshRemaining -= seconds;
    if (actor.oakfleshRemaining <= 0) delete actor.oakfleshRemaining;
  }
}
