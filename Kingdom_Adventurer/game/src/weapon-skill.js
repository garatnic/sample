import { settings } from './settings.js?v=90';
import { gainSkillExperience, initialSkill } from './skills.js?v=90';

export function playerAttack(player, weapon, ammunition) {
  if (!weapon) return settings.player.damage;
  const base = weapon.bonus + (ammunition?.bonus ?? 0);
  if (!weapon.skill) return base;
  const skill = player.skills?.get(weapon.skill)?.value ?? initialSkill;
  return base * (1 + skill / 200);
}

export function recordWeaponHit(player, weapon, physicalDamage) {
  if (weapon?.skill && physicalDamage > 0) {
    gainSkillExperience(player, weapon.skill, weapon.bonus * 6);
  }
}
