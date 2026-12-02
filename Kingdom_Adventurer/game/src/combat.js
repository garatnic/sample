import { clearDungeonLine, dungeonWalkable } from './dungeons.js?v=89';
import { animalTypes, mobTypes, settings } from './settings.js?v=89';
import { playerAttack, recordWeaponHit } from './weapon-skill.js?v=89';
import { field } from './world.js?v=89';
import { mobsIn, moveNearbyMobs, removeMob } from './mob-world.js?v=89';
import { availableAmmo, attackInterval, defenseRating, items } from './equipment.js?v=89';
import { recordDefeat } from './quests.js?v=89';
import { maxMp, spellMpCost } from './recovery.js?v=89';
import { dropLoot } from './loot.js?v=89';

export function physicalDamage(attack, defense, damageMultiplier = 1) {
  const reductionBasisPoints = Math.min(8000, Math.max(0, defense) * 12);
  const remainingFraction = (10000 - reductionBasisPoints) / 10000;
  return attack * remainingFraction * damageMultiplier;
}

export function mobDefense(type) {
  return type.armor ? defenseRating(type) : type.defense;
}

export function mobAttackDamage(type, defense, multiplier, weaponId = type.weaponId) {
  const weapon = items.get(weaponId);
  const damage = weapon ? playerAttack(type, weapon, items.get(weapon.ammoId)) : type.damage;
  return physicalDamage(damage, defense, multiplier);
}

export function mobAttackInterval(type, weaponId = type.weaponId) {
  return weaponId ? attackInterval(items.get(weaponId)) : type.attackDelay;
}

export function createEncounters(spawns = field.spawns) {
  return spawns.map(home => ({ home, enemy: null, defeatedDay: null, generation: 0 }));
}

function canChase(player, enemy, home, config) {
  return Math.hypot(player.x - enemy.x, player.y - enemy.y) < config.aggro
    && Math.hypot(player.x - home.x, player.y - home.y) < config.leash;
}

function* localEncounters(state, range = settings.enemy.aggro) {
  if (state.area !== field || !state.mobWorld) {
    yield* state.encounters;
    return;
  }
  const { x, y } = state.player;
  for (const enemy of mobsIn(state.mobWorld, x - range, y - range, x + range, y + range)) {
    yield { enemy };
  }
}

export function inCombat(state) {
  if (state.strike) return true;
  for (const { home, enemy } of localEncounters(state)) {
    if (!enemy || animalTypes[enemy.kind]) continue;
    if (home && state.dungeonBlocks && !clearDungeonLine(state.player, enemy, state.dungeonBlocks)) continue;
    if (home ? canChase(state.player, enemy, home, settings.enemy)
      : Math.hypot(state.player.x - enemy.x, state.player.y - enemy.y) < settings.enemy.aggro) return true;
  }
  return false;
}

export function markHuntedAnimal(world, x, y) {
  const hitRadius = 22;
  let nearest = hitRadius;
  let target = null;
  for (const mob of mobsIn(world, x - hitRadius, y - hitRadius, x + hitRadius, y + hitRadius)) {
    if (!Object.hasOwn(animalTypes, mob.kind)) continue;
    const distance = Math.hypot(x - mob.x, y - mob.y);
    if (distance > nearest) continue;
    nearest = distance;
    target = mob;
  }
  if (target) target.hunted = true;
}

export function updateCombat(state, dt, hunt = false) {
  const { player } = state;
  const config = settings.enemy;
  const { enemyDamageMultiplier } = settings.difficulty;
  const outdoors = (state.area ?? field) === field;
  if (outdoors && state.mobWorld) moveNearbyMobs(state.mobWorld, player, dt);
  const encounters = [...localEncounters(state)];
  const day = state.dungeonDay ?? 0;
  player.cooldown = Math.max(0, player.cooldown - dt);

  for (const encounter of encounters) {
    const { home } = encounter;
    if (home && !encounter.enemy && encounter.defeatedDay !== day) {
      const type = mobTypes[home.kind];
      encounter.enemy = { id: `enemy-${home.id}-${++encounter.generation}`,
        kind: home.kind, x: home.x, y: home.y, hp: type.maxHp, maxHp: type.maxHp, cooldown: 0, flash: 0, flee: 0, hunted: false,
        ...(type.rangedShots && { shotsLeft: type.rangedShots }),
        ...(type.castsFlames && { mp: type.maxMp }) };
    }
    const enemy = encounter.enemy;
    if (!enemy || animalTypes[enemy.kind]) continue;
    const type = mobTypes[enemy.kind];
    if (home) {
      enemy.flash = Math.max(0, enemy.flash - dt);
      enemy.cooldown = Math.max(0, enemy.cooldown - dt);
      if (type.castsFlames) enemy.mp = Math.min(type.maxMp, enemy.mp + type.maxMp * 0.01 * dt);
    }
    const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    const chasing = home
      ? canChase(player, enemy, home, config)
        && (!state.dungeonBlocks || clearDungeonLine(player, enemy, state.dungeonBlocks))
      : distance < config.aggro;
    const rangedWeapon = home && enemy.shotsLeft > 0 ? type.rangedWeaponId : undefined;
    const spellCost = home && type.castsFlames ? spellMpCost(type, flames.baseMp, 'destruction') : Infinity;
    const casting = enemy.mp >= spellCost;
    const reach = casting ? flames.range : rangedWeapon ? type.rangedReach : config.reach;
    if (chasing && distance <= reach + 1e-6) {
      if (enemy.cooldown === 0) {
        let damage;
        if (casting) {
          enemy.mp -= spellCost;
          enemy.cooldown = flames.interval;
          damage = fireSpellDamage(player, maxMp, flames, enemyDamageMultiplier, Math.random);
        } else {
          damage = mobAttackDamage(type, defenseRating(player), enemyDamageMultiplier, rangedWeapon);
          enemy.cooldown = mobAttackInterval(type, rangedWeapon);
          if (rangedWeapon) enemy.shotsLeft--;
        }
        player.hp = Math.max(0, player.hp - (damage ?? 0));
        if (damage > 0) player.flash = 0.22;
        if (player.hp === 0) return;
      }
    } else if (home) {
      const goal = chasing ? player : home;
      const dx = goal.x - enemy.x;
      const dy = goal.y - enemy.y;
      const length = Math.hypot(dx, dy);
      if (length > 0) {
        const step = Math.min(type.speed * dt, length) / length;
        const next = { x: enemy.x + dx * step, y: enemy.y + dy * step };
        if (!state.dungeonBlocks) {
          Object.assign(enemy, next);
        } else {
          const canMove = (x, y) => dungeonWalkable(state.area, x, y, 6, state.dungeonBlocks, enemy);
          if (canMove(next.x, enemy.y)) enemy.x = next.x;
          if (canMove(enemy.x, next.y)) enemy.y = next.y;
        }
      }
    }
  }

  if (player.cooldown > 0) return;
  if (player.flamePulses > 0) {
    const remaining = player.flamePulses - 1;
    delete player.flamePulses;
    const cast = castFireSpell(state, flames, Math.random);
    if (cast && remaining > 0) player.flamePulses = remaining;
    return;
  }
  const weapon = items.get(player.weaponId);
  if (weapon?.ammoId && !availableAmmo(player, weapon)) return;
  const range = weapon?.range ?? settings.player.range;
  const candidates = outdoors && state.mobWorld && range > config.aggro ? localEncounters(state, range) : encounters;
  const nearest = closestTarget(state, candidates, range, enemy => {
    const animal = Boolean(animalTypes[enemy.kind]);
    return hunt ? animal : !animal || enemy.hunted;
  });
  if (!nearest) return;
  const enemy = nearest.enemy;
  const levelBeforeHit = player.level;
  state.strike = { x: enemy.x, y: enemy.y, remaining: 0.16 };
  hitMob(player, enemy, true);
  if (enemy.hp <= 0) finishPlayerDefeat(state, nearest, day);
  if (player.level > levelBeforeHit) {
    state.notice = { text: `レベルアップ！ Lv.${player.level}`, remaining: 2.5, leveledUp: true };
  }
}

function closestTarget(state, encounters, range, accepts) {
  const { player, dungeonBlocks } = state;
  let nearest = null;
  for (const encounter of encounters) {
    const { enemy } = encounter;
    if (!enemy || enemy.hp <= 0 || !accepts(enemy)) continue;
    const distance = Math.hypot(player.x - enemy.x, player.y - enemy.y);
    if (distance > range || (dungeonBlocks && !clearDungeonLine(player, enemy, dungeonBlocks))) continue;
    range = distance;
    nearest = encounter;
  }
  return nearest;
}

function finishPlayerDefeat(state, encounter, day) {
  const { enemy, home } = encounter;
  if (!animalTypes[enemy.kind]) recordDefeat(state, enemy.kind);
  if (home) {
    encounter.enemy = null;
    encounter.defeatedDay = day;
  } else {
    removeMob(state.mobWorld, enemy);
  }
  dropLoot(state, enemy, mobTypes[enemy.kind]);
  state.notice = { text: `${mobTypes[enemy.kind].name}を撃破`, remaining: 1.7 };
}

const firebolt = { name: '火炎弾', damage: 25, baseMp: 41, interval: 1.5, range: 8 * settings.tile };
const fireball = { name: '爆裂火球', damage: 40, baseMp: 65, interval: 2.5, range: 8 * settings.tile, radius: 2 * settings.tile };

const flames = { name: '火炎放射', damage: 8, baseMp: 14, interval: 1, range: 3 * settings.tile };
export const flameFollowups = 2;

export function castFlames(state) {
  if (state.player.flamePulses > 0 || !castFireSpell(state, flames, Math.random)) return false;
  state.player.flamePulses = flameFollowups;
  return true;
}

export function castFirebolt(state, random = Math.random) {
  return castFireSpell(state, firebolt, random);
}

export function castFireball(state, random = Math.random) {
  return castFireSpell(state, fireball, random);
}

function castFireSpell(state, spell, random) {
  const { player, dungeonBlocks } = state;
  if (player.hp <= 0 || player.cooldown > 0) return false;
  const cost = spellMpCost(player, spell.baseMp, 'destruction');
  if (player.mp < cost) return false;

  const radius = spell.radius ?? 0;
  const encounters = [...localEncounters(state, spell.range + radius)];
  const target = closestTarget(state, encounters, spell.range, enemy => !animalTypes[enemy.kind]);
  if (!target) return false;

  const impact = target.enemy;
  const targets = radius ? encounters.filter(({ enemy }) =>
    enemy && enemy.hp > 0 && !animalTypes[enemy.kind]
      && Math.hypot(enemy.x - impact.x, enemy.y - impact.y) <= radius
      && (!dungeonBlocks || clearDungeonLine(impact, enemy, dungeonBlocks))) : [target];

  player.mp -= cost;
  player.cooldown = spell.interval;
  state.strike = { x: impact.x, y: impact.y, remaining: 0.16 };
  let total = 0;
  let absorbed = 0;
  let defeated = 0;
  for (const encounter of targets) {
    const { enemy } = encounter;
    const profile = mobTypes[enemy.kind];
    const damage = fireSpellDamage(enemy, profile.maxMp, spell, settings.difficulty.playerDamageMultiplier, random, profile);
    if (damage === null) {
      absorbed++;
      continue;
    }
    if (damage <= 0) continue;
    total += damage;
    enemy.hp = Math.max(0, enemy.hp - damage);
    enemy.playerClaim = true;
    enemy.flash = 0.18;
    if (enemy.hp === 0) {
      finishPlayerDefeat(state, encounter, state.dungeonDay ?? 0);
      defeated++;
    }
  }
  if (radius || defeated === 0) {
    const shown = total > 0 && total < 1 ? '1未満' : Math.round(total);
    const result = radius ? `${targets.length}体、合計${shown}ダメージ（撃破${defeated}・吸収${absorbed}）`
      : absorbed ? '吸収された' : `${shown}ダメージ`;
    state.notice = { text: `${spell.name}：${result}`, remaining: 1.5 };
  }
  return true;
}

function fireSpellDamage(target, targetMaxMp, spell, multiplier, random, type = target) {
  const absorption = Math.min(1, type.spellAbsorption ?? 0);
  if (absorption > 0 && random() < absorption) {
    if (Number.isFinite(target.mp) && Number.isFinite(targetMaxMp)) {
      target.mp = Math.min(targetMaxMp, target.mp + spell.baseMp);
    }
    return null;
  }
  if (type.fireImmune) return 0;
  const magic = 1 - Math.min(0.85, type.magicResistance ?? 0);
  const fire = 1 - Math.min(0.85, type.fireResistance ?? 0);
  return spell.damage * magic * fire * multiplier;
}

export function hitMob(actor, enemy, playerHit = false) {
  const weapon = items.get(actor.weaponId);
  const ammunition = availableAmmo(actor, weapon);
  if (weapon?.ammoId && !ammunition) return;
  if (ammunition) {
    const count = actor.inventory.get(weapon.ammoId);
    if (count === 1) actor.inventory.delete(weapon.ammoId);
    else actor.inventory.set(weapon.ammoId, count - 1);
  }
  actor.cooldown = attackInterval(weapon);
  const type = mobTypes[enemy.kind];
  const multiplier = playerHit ? settings.difficulty.playerDamageMultiplier : 1;
  const damage = physicalDamage(playerAttack(actor, weapon, ammunition), mobDefense(type), multiplier);
  const poison = (actor.pendingPoison ?? 0) * Math.max(0, 1 - (type.poisonResistance ?? 0)) * multiplier;
  const total = damage + poison;
  actor.pendingPoison = 0;
  enemy.hp = Math.max(0, enemy.hp - total);
  if (playerHit && total > 0) enemy.playerClaim = true;
  recordWeaponHit(actor, weapon, damage);
  enemy.flash = 0.18;
  if (animalTypes[enemy.kind] && total > 0) {
    enemy.hunted = true;
    enemy.flee = 3;
  }
}
