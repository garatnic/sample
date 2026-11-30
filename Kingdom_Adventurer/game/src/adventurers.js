import { distance, movementSteps, walkStep, walkRoute, visitRoute } from './free-npc-movement.js?v=69';
import { settlementBuildings } from './nation-simulation.js?v=72';
import { advanceRecovery, castRecovery } from './recovery.js?v=69';
import { createSkills } from './skills.js?v=63';
import { maxHealth } from './growth.js?v=49';
import { maxMp } from './consumables.js?v=69';
import { gameDay, nextMorningMinute } from './clock.js?v=34';
import { settings, animalTypes, mobTypes } from './settings.js?v=49';
import { equipItem, items, defenseRating } from './equipment.js?v=69';
import { field } from './world.js?v=73';
import { nationLayouts } from './nation-layout.js?v=53';
import { mobsIn, removeMob } from './mob-world.js?v=73';
import { hitMob, physicalDamage } from './combat.js?v=73';
import { acceptQuest, activeNpcQuests, canFundQuest, expireQuests, failQuest, questReady,
  recordQuestDefeat, refreshGuild, reportQuest } from './quests.js?v=70';
import { dropLoot, takeDrop } from './loot.js?v=69';
import { acceptsItem, buyItem, salePrice, sellItem, sellableQuantity, shopInventory } from './shop.js?v=69';

import { adventurerActivities, guardDuration, merchantThreats, rendezvousDuration } from './escort-state.js?v=71';

const range = 520;
const retreatHealthRatio = 0.55;
const travel = new WeakMap();
const escortTargets = new WeakMap();
const unsuccessfulGuildVisits = new WeakMap();
export const weaponClasses = ['one-handed', 'two-handed'];
const starters = ['iron-dagger', 'iron-hammer'];
const towns = nationLayouts.map(layout => ({
  spine: layout.x,
  guild: layout.facilities.find(b => b.kind === 'guild'),
  inn: layout.facilities.find(b => b.kind === 'inn'),
  goods: layout.facilities.find(b => b.kind === 'goods-shop'),
  gear: layout.facilities.find(b => b.kind === 'weapon-shop'),
}));
const inns = towns.map(town => town.inn);
const innEntrances = inns.map(inn => inn.door);
const guilds = new Map(towns.map(town => [town.guild.id, town.guild]));

function spawn(id, weaponClass, town) {
  const weaponId = starters[weaponClasses.indexOf(weaponClass)];
  const skills = createSkills();
  skills.get(weaponClass).value = 25;
  return { id, weaponClass, ...town.inn.door, innId: town.inn.id, sleepUntil: null,
    x: town.inn.door.x + (weaponClass === 'one-handed' ? -12 : 12),
    hp: maxHealth(1), mp: maxMp, level: 1, experience: 0, pendingPoison: 0, cooldown: 0, recoveryCooldown: 0,
    weaponId, inventory: new Map([[weaponId, 1]]), armor: new Map(), skills,
    gold: settings.currency.startingGold, destination: null };
}

export function createAdventurers() {
  const individuals = towns.flatMap((town, i) => weaponClasses.map((kind, j) =>
    spawn(i * weaponClasses.length + j + 1, kind, town)));
  return { individuals, nextId: individuals.length + 1 };
}

export function addAdventurer(group, { x, y }, nationId, weaponRoll) {
  const town = towns[nationLayouts.findIndex(layout => layout.id === nationId)];
  const weaponClass = weaponClasses[Math.floor(weaponRoll * weaponClasses.length)];
  group.individuals.push(Object.assign(spawn(group.nextId++, weaponClass, town), { x, y }));
}

function nearest(actor, candidates, limit = Infinity) {
  let chosen;
  for (const target of candidates) {
    const gap = distance(actor, target);
    if (gap < limit) {
      limit = gap;
      chosen = target;
    }
  }
  return chosen;
}

export function moveAdventurers(state, loot, dt, blockers) {
  for (const actor of state.adventurers.individuals) {
    const intent = travel.get(actor);
    if (!intent || actor.sleepUntil !== null) continue;
    const steps = movementSteps(dt);
    if (intent.route) {
      walkRoute(actor, intent.route, dt, blockers);
      continue;
    }
    const { target, mob, drop, spine } = intent;
    if ((mob && state.mobWorld.mobs.get(target.id) !== target) || (drop && !loot.includes(target))) continue;
    const waypoint = spine !== undefined && actor.y < target.y - 10
      ? { x: spine, y: Math.abs(actor.x - spine) > 6 ? actor.y : target.y }
      : target;
    for (let step = 0; step < steps; step++) walkStep(actor, waypoint, dt / steps, blockers);
  }
}

function upgrade(actor, id) {
  const item = items.get(id);
  if (!item.slot) return false;
  if (item.slot === 'weapon') {
    return item.skill === actor.weaponClass && item.bonus > (items.get(actor.weaponId)?.bonus ?? 0);
  }
  return item.defense > (items.get(actor.armor.get(item.slot))?.defense ?? 0);
}

function market(state, actor, shop, buying = false) {
  const customer = { ...state, player: actor, gold: actor.gold };
  const stock = shopInventory(customer, shop.id);
  if (buying) {
    for (const id of stock.keys()) {
      if (upgrade(actor, id) && actor.gold - settings.inn.price >= items.get(id).price
        && buyItem(customer, shop.id, id)) {
        equipItem(actor, id);
        break;
      }
    }
  }
  for (const id of actor.inventory.keys()) {
    while (sellItem(customer, shop.id, id)) {}
  }
  actor.gold = customer.gold;
}

function nearbyThreats(world, actor) {
  return [...mobsIn(world, actor.x - range, actor.y - range, actor.x + range, actor.y + range)];
}

function fight(actor, enemy, world, loot, quest, escort = false) {
  adventurerActivities.set(actor, 'combat');
  const gap = distance(actor, enemy);
  if (gap <= items.get(actor.weaponId).range && actor.cooldown === 0) {
    hitMob(actor, enemy);
    if (enemy.hp <= 0) {
      if (quest) recordQuestDefeat(quest, enemy.kind);
      removeMob(world, enemy);
      const previousCount = loot.length;
      dropLoot({ lootDrops: loot }, enemy, mobTypes[enemy.kind]);
      if (escort && loot.length > previousCount) {
        const drop = loot.at(-1);
        if (!drop.playerClaim) {
          actor.gold += takeDrop(actor.inventory, loot.pop());
          for (const id of actor.inventory.keys()) if (upgrade(actor, id)) equipItem(actor, id);
        }
      }
    }
  } else {
    travel.set(actor, { target: enemy, mob: true });
  }
}

function wander(actor, town, random) {
  if (!actor.destination || distance(actor, actor.destination) < 32) {
    const angle = random() * 2 * Math.PI;
    const length = 280 + random() * 650;
    actor.destination = {
      x: Math.max(16, Math.min(field.width - 16, actor.x + Math.cos(angle) * length)),
      y: Math.max(16, Math.min(field.height - 16, actor.y + Math.sin(angle) * length)),
    };
    actor.innId = town.inn.id;
  }
  travel.set(actor, { target: actor.destination });
}

function pursueQuest(state, actor, assignment, town, nearby, loot, blockers, previousRoute, random) {
  const { guildId, quest } = assignment;
  if (questReady(quest, actor.inventory)) {
    const destination = guilds.get(quest.deliveryTo ?? guildId);
    if (distance(actor, destination.door) <= 12) reportQuest(state, destination.id, quest, actor);
    else {
      const route = visitRoute(actor, [destination], blockers, previousRoute);
      if (route) travel.set(actor, { route });
    }
    return;
  }

  if (quest.material) {
    const drop = nearest(actor, loot.filter(entry => !entry.playerClaim && entry.materials.includes(quest.material)), range);
    if (drop) {
      if (distance(actor, drop) <= settings.currency.pickupRadius) {
        actor.gold += takeDrop(actor.inventory, drop);
        loot.splice(loot.indexOf(drop), 1);
      } else travel.set(actor, { target: drop, drop: true });
      return;
    }
  }
  const target = nearest(actor, nearby.filter(mob => quest.material
    ? !mob.playerClaim && mobTypes[mob.kind].materials?.includes(quest.material)
    : quest.targets[mob.kind] > (quest.progress[mob.kind] ?? 0)), range);
  if (target) fight(actor, target, state.mobWorld, loot, quest);
  else wander(actor, town, random);
}

function seekQuest(state, actor, guild, nearby, loot, minute, blockers, previousRoute, random) {
  if (!state.guilds || !state.nations || distance(actor, guild.door) >= range) return false;
  const day = gameDay(minute);
  const previous = unsuccessfulGuildVisits.get(actor);
  if (previous?.id === guild.id && previous.day === day) return false;
  if (distance(actor, guild.door) > 12) {
    const route = visitRoute(actor, [guild], blockers, previousRoute);
    if (route) {
      travel.set(actor, { route });
      return true;
    }
  } else {
    const board = refreshGuild(state, guild.id, day);
    const candidates = board.quests.filter(quest => {
      if (quest.status !== 'offered' || !canFundQuest(state, guild.id, quest)) return false;
      if (quest.deliveryTo) return visitRoute(actor, [guilds.get(quest.deliveryTo)], blockers, null) !== null;
      if (quest.material) return questReady(quest, actor.inventory)
        || loot.some(drop => !drop.playerClaim && drop.materials.includes(quest.material) && distance(actor, drop) < range)
        || nearby.some(mob => !mob.playerClaim && mobTypes[mob.kind].materials?.includes(quest.material));
      return Object.keys(quest.targets).every(kind => nearby.some(mob => mob.kind === kind));
    });
    const quest = candidates[Math.floor(random() * candidates.length)];
    if (quest && acceptQuest(state, guild.id, quest, minute, actor)) return true;
  }
  unsuccessfulGuildVisits.set(actor, { id: guild.id, day });
  return false;
}

export function advanceAdventurers(state, loot, minute, dt, random = Math.random) {
  const group = state.adventurers;
  const world = state.mobWorld;
  expireQuests(state, minute);
  const assignments = activeNpcQuests(state);
  let blockers;
  for (let index = 0; index < group.individuals.length; index++) {
    const actor = group.individuals[index];
    const assignment = assignments.get(actor.id);
    const merchant = state.merchants?.individuals.find(({ guard }) => guard?.id === actor.id
      && minute < guard.hiredAt + (guard.joined ? guardDuration : rendezvousDuration));
    const previousTarget = escortTargets.get(actor);
    adventurerActivities.delete(actor);
    const previousRoute = travel.get(actor)?.route;
    travel.delete(actor);
    if (actor.sleepUntil !== null) {
      if (minute < actor.sleepUntil) continue;
      actor.sleepUntil = null;
      actor.hp = maxHealth(actor.level);
      actor.mp = maxMp;
      actor.recoveryCooldown = 0;
    }
    advanceRecovery(actor, dt);
    actor.cooldown = Math.max(0, actor.cooldown - dt);
    const nearby = nearbyThreats(world, actor);
    const hostiles = nearby.filter(mob => !animalTypes[mob.kind]);
    for (const enemy of hostiles) {
      if (enemy.cooldown || distance(actor, enemy) > settings.enemy.reach) continue;
      const type = mobTypes[enemy.kind];
      actor.hp = Math.max(0, actor.hp - physicalDamage(type.damage, defenseRating(actor), settings.difficulty.enemyDamageMultiplier));
      enemy.cooldown = type.attackDelay;
      adventurerActivities.set(actor, 'combat');
      if (!actor.hp) break;
    }
    if (!actor.hp) {
      if (assignment) failQuest(state, assignment.guildId, assignment.board, assignment.quest);
      loot.push({ x: actor.x, y: actor.y, materials: [], gold: actor.gold,
        contents: [...actor.inventory] });
      group.individuals.splice(index--, 1);
      continue;
    }
    if (actor.gold >= settings.inn.price && actor.hp <= maxHealth(actor.level) * retreatHealthRatio) castRecovery(actor);
    const nearbyEnemies = hostiles.filter(mob => distance(actor, mob) < 80);
    const healthRatio = actor.hp / maxHealth(actor.level);
    const retreat = healthRatio <= retreatHealthRatio || nearbyEnemies.length >= 3
      || (healthRatio <= 0.8 && actor.mp <= maxMp * 0.2);
    if (retreat) {
      adventurerActivities.set(actor, 'retreat');
      escortTargets.delete(actor);
      blockers ??= state.nations ? settlementBuildings(state.nations) : [];
      const route = visitRoute(actor, inns, blockers, previousRoute);
      if (route) {
        const { inn } = route;
        if (distance(actor, inn.door) <= 12 && route.next >= route.points.length - 1) {
          if (actor.gold >= settings.inn.price) {
            actor.gold -= settings.inn.price;
            actor.innId = inn.id;
            actor.sleepUntil = nextMorningMinute(minute);
            Object.assign(actor, inn.door);
          }
        } else travel.set(actor, { route });
      }
      continue;
    }
    if (merchant) {
      const threat = merchantThreats.get(merchant);
      const alive = enemy => enemy && world.mobs.get(enemy.id) === enemy;
      const target = merchant.guard.joined
        ? (alive(threat) ? threat : alive(previousTarget) && distance(actor, previousTarget) < range
          ? previousTarget : nearest(actor, nearbyEnemies, 80))
        : nearest(actor, nearbyEnemies, 80);
      if (target) {
        escortTargets.set(actor, target);
        fight(actor, target, world, loot, assignment?.quest, true);
      } else {
        escortTargets.delete(actor);
        if (distance(actor, merchant) > (merchant.guard.joined ? 20 : 8)) {
          blockers ??= settlementBuildings(state.nations);
          const route = visitRoute(actor, [{ door: merchant }], blockers, null);
          if (route) travel.set(actor, { route });
        }
      }
      continue;
    }
    escortTargets.delete(actor);
    const town = towns.find(site => site.inn.door === nearest(actor, innEntrances));
    if (assignment || (state.guilds && state.nations && !nearbyEnemies.length && distance(actor, town.guild.door) < range)) {
      blockers ??= settlementBuildings(state.nations);
      if (assignment) {
        pursueQuest(state, actor, assignment, town, nearby, loot, blockers, previousRoute, random);
        continue;
      }
      if (seekQuest(state, actor, town.guild, nearby, loot, minute, blockers, previousRoute, random)) continue;
    }
    let drop;
    let closestDrop = range;
    for (let i = 0; i < loot.length; i++) {
      const entry = loot[i];
      if (entry.playerClaim || Math.abs(actor.x - entry.x) >= range || Math.abs(actor.y - entry.y) >= range) continue;
      const gap = distance(actor, entry);
      if (gap < closestDrop) {
        drop = entry;
        closestDrop = gap;
      }
    }
    if (drop) {
      if (closestDrop <= settings.currency.pickupRadius) {
        actor.gold += takeDrop(actor.inventory, drop);
        loot.splice(loot.indexOf(drop), 1);
        for (const id of actor.inventory.keys()) if (upgrade(actor, id)) equipItem(actor, id);
      } else {
        travel.set(actor, { target: drop, drop: true });
      }
      continue;
    }
    const shop = [town.goods, town.gear].find(location =>
      [...actor.inventory].some(([id]) => {
        const item = items.get(id);
        return acceptsItem(location.id, item)
          && sellableQuantity(actor, id) > 0 && state.shopGold[location.id] >= salePrice(item);
      }) || location === town.gear && [...state.shopStock[location.id].keys()].some(id =>
        upgrade(actor, id) && actor.gold - settings.inn.price >= items.get(id).price));
    if (shop && !nearbyEnemies.length) {
      if (distance(actor, shop.door) <= 12) market(state, actor, shop, shop === town.gear);
      else travel.set(actor, { target: shop.door, spine: town.spine });
      continue;
    }
    const target = nearest(actor, nearby, range);
    if (target) {
      fight(actor, target, world, loot);
      continue;
    }
    wander(actor, town, random);
  }
}
