import { flameFollowups } from './combat.js?v=89';
import { dungeonFloors, dungeonWalkable, isDungeonWall } from './dungeons.js?v=89';
import { cargoLimit, createMerchants, merchantPosts } from './merchants.js?v=89';
import { tradeGoods } from './trade-settings.js?v=69';
import { stockQuantity } from './trade-stock.js?v=69';
import { deliveryReward, deliverySlot, guildBoardSize, playerActiveQuests, playerGuildLimit, questDuration } from './quests.js?v=89';
import { maxMp, oakfleshDuration, recoveryDelay } from './recovery.js?v=89';
import { createMobWorld, indexSettlement } from './mob-world.js?v=89';
import { mobSettings } from './mob-settings.js?v=51';
import { initialSkill, maxSkill, skillDefinitions } from './skills.js?v=89';
import { field, guildDoors, innDoors, movePlayer, shopDoors } from './world.js?v=89';
import { enemyTypes, mobTypes, settings } from './settings.js?v=89';
import { canEquipItem, items } from './equipment.js?v=89';
import { experienceToNextLevel, maxHealth } from './growth.js?v=89';
import { gameDay } from './clock.js?v=34';
import { findSource, harvestSeconds } from './trees.js?v=89';

import { createNationSimulation } from './nation-simulation.js?v=89';
import { captureNations, restoreNations } from './nation-save.js?v=89';

import { acceptsItem, createShopStock } from './shop.js?v=89';

import { guardDuration, rendezvousDuration } from './escort-state.js?v=71';
import { createAdventurers, weaponClasses } from './adventurers.js?v=89';

export const saveFormat = 'kingdom-adventurer';
export const saveVersion = 23;
export class UnsupportedSaveVersion extends Error {}
export const areas = [field, ...dungeonFloors];

export function makeSave(state, areaStates, clock) {
  const { player, harvest } = state;
  const world = state.mobWorld ?? createMobWorld(clock);
  return structuredClone({
    format: saveFormat, version: saveVersion, clock, nations: captureNations(state.nations ?? createNationSimulation(clock)), area: state.area.id, gold: state.gold,
    player: { x: player.x, y: player.y, hp: player.hp, mp: player.mp,
      level: player.level, experience: player.experience, weaponId: player.weaponId,
      inventory: [...player.inventory], armor: [...player.armor], skills: [...player.skills],
      pendingPoison: player.pendingPoison, cooldown: player.cooldown, recoveryCooldown: player.recoveryCooldown,
      ...(player.flamePulses > 0 && { flamePulses: player.flamePulses }),
      ...(player.oakfleshRemaining > 0 && { oakfleshRemaining: player.oakfleshRemaining }) },
    adventurers: captureAdventurers(state.adventurers ?? createAdventurers()),
    merchants: captureMerchants(state.merchants ?? createMerchants()),
    exploredChunks: [...(state.exploredChunks ?? [])],
    mobs: { minute: world.minute, tick: world.tick, nextId: world.nextId,
      individuals: [...world.mobs.values()].map(({ id, kind, x, y, hp, cooldown, flash, flee, hunted, angle, turnIn, playerClaim = false }) =>
        ({ id, kind, x, y, hp, cooldown, flash, flee, hunted, angle, turnIn, playerClaim })) },
    areas: areas.map(area => captureArea(area, areaStates.get(area))),
    guilds: [...state.guilds], shopGold: state.shopGold,
    shopStock: Object.fromEntries(Object.entries(state.shopStock ?? createShopStock())
      .map(([id, stock]) => [id, [...stock]])),
    harvest: harvest ? { id: harvest.source.id, elapsed: harvest.elapsed } : null,
  });
}

export function captureArea(area, { encounters, lootDrops, unlockedDay, chestOpened }) {
  return {
    id: area.id, lootDrops,
    ...(area.returnDoor ? { unlockedDay: unlockedDay ?? null } : {}),
    ...(area.chest ? { chestOpened: chestOpened ?? false } : {}),
    encounters: encounters.map(({ home, enemy, generation, defeatedDay }) => ({
      id: home.id, generation, defeatedDay,
      enemy: enemy && { x: enemy.x, y: enemy.y, hp: enemy.hp, cooldown: enemy.cooldown, flee: enemy.flee ?? 0, hunted: enemy.hunted ?? false,
        ...(enemy.shotsLeft !== undefined && { shotsLeft: enemy.shotsLeft }),
        ...(enemy.mp !== undefined && { mp: enemy.mp }) },
    })),
  };
}

function check(condition) {
  if (!condition) throw new Error('Invalid save data');
}

const integer = (n, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= min && n <= max;
const number = (n, min = 0, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(n) && n >= min && n <= max;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const position = (value, area) => record(value) && number(value.x, 0, area.width) && number(value.y, 0, area.height);

function entries(value) {
  check(Array.isArray(value) && value.every(entry => Array.isArray(entry) && entry.length === 2));
  const result = new Map(value);
  check(result.size === value.length);
  return result;
}

function restoreSkills(data) {
  const skills = entries(data);
  check(skills.size === skillDefinitions.size);
  for (const [id, { requiredXp }] of skillDefinitions) {
    const skill = skills.get(id);
    check(record(skill) && integer(skill.value, initialSkill, maxSkill));
    if (!requiredXp) check(skill.value === initialSkill && skill.experience === 0);
    else if (skill.value === maxSkill) check(skill.experience === 0);
    else if (id === 'restoration') check(number(skill.experience) && skill.experience < requiredXp(skill.value));
    else check(integer(skill.experience, 0, requiredXp(skill.value) - 1));
  }
  return structuredClone(skills);
}

function restorePlayer(data, area) {
  const requiredXp = experienceToNextLevel(data?.level);
  check(position(data, area) && integer(data.level, 1) && integer(data.experience, 0, requiredXp - 1)
    && number(data.hp, Number.MIN_VALUE, maxHealth(data.level)) && number(data.mp, 0, maxMp)
    && number(data.pendingPoison) && number(data.cooldown) && number(data.recoveryCooldown, 0, recoveryDelay));
  const { hp, mp, level, experience, weaponId, pendingPoison, cooldown, recoveryCooldown } = data;
  const { x, y, oakfleshRemaining, flamePulses } = data;
  check(!Object.hasOwn(data, 'flamePulses') || integer(flamePulses, 1, flameFollowups));
  check(!Object.hasOwn(data, 'oakfleshRemaining') || number(oakfleshRemaining, Number.MIN_VALUE, oakfleshDuration));
  const bounded = { x, y };
  movePlayer(bounded, 0, 0, 0, area);
  check(bounded.x === x && bounded.y === y);
  if (area === field) {
    // A valid position must also be able to move to itself with the normal collision rules.
    const probe = { x: x - 0.001, y };
    movePlayer(probe, 1, 0, 0.001 / settings.player.speed, area);
    check(Math.abs(probe.x - x) < 1e-8);
  } else {
    check(dungeonWalkable(area, x, y, settings.player.radius, (tx, ty) => isDungeonWall(area, tx, ty)));
  }
  const inventory = entries(data.inventory);
  for (const [id, count] of inventory) check(items.has(id) && integer(count, 1));
  const armor = entries(data.armor);
  const player = { id: 'player', x, y, hp, mp, level, experience, weaponId, pendingPoison, cooldown, recoveryCooldown,
    inventory, armor, skills: restoreSkills(data.skills), flash: 0, moving: false,
    ...(flamePulses > 0 && { flamePulses }),
    ...(oakfleshRemaining > 0 && { oakfleshRemaining }) };
  check(weaponId === null || canEquipItem(player, weaponId, 'weapon'));
  for (const [slot, id] of armor) check(slot !== 'weapon' && canEquipItem(player, id, slot));
  return player;
}

function captureAdventurers({ nextId, individuals }) {
  return { nextId, individuals: individuals.map(({ flash, moving, ...actor }) => ({
    ...actor, inventory: [...actor.inventory], armor: [...actor.armor], skills: [...actor.skills],
  })) };
}

function restoreAdventurers(data, clock) {
  check(integer(data?.nextId, 1) && Array.isArray(data.individuals));
  const ids = new Set();
  return { nextId: data.nextId, individuals: data.individuals.map(saved => {
    const { id, weaponClass, gold, sleepUntil, innId, destination } = saved;
    const inn = innDoors[innId];
    check(integer(id, 1, data.nextId - 1) && !ids.has(id) && weaponClasses.includes(weaponClass)
      && items.get(saved.weaponId)?.skill === weaponClass && integer(gold) && Object.hasOwn(innDoors, innId)
      && (destination === null || position(destination, field))
      && (sleepUntil === null || number(sleepUntil, clock - 1, clock + 1440)
        && saved.x === inn.x && saved.y === inn.y));
    ids.add(id);
    const actor = restorePlayer(saved, field);
    check(actor.skills.get(weaponClass).value >= 25);
    return { ...actor, id, weaponClass, gold, sleepUntil, innId, destination };
  }) };
}

function captureMerchants({ nextId, individuals }) {
  return { nextId, individuals: individuals.map(({ inventory, guard, ...actor }) => ({
    ...actor, guard: guard && { ...guard }, inventory: [...inventory],
  })) };
}

function restoreMerchants(data, clock, adventurers) {
  check(integer(data?.nextId, 1) && Array.isArray(data.individuals));
  const ids = new Set();
  const living = new Set(adventurers.individuals.map(actor => actor.id));
  const guards = new Set();
  return { nextId: data.nextId, individuals: data.individuals.map(saved => {
    check(position(saved, field));
    const { id, x, y, gold, hp, mp, postId, waitDay, innId, sleepUntil, guard, refugeId, cargoPrice } = saved;
    check(integer(id, 1, data.nextId - 1) && !ids.has(id) && integer(gold)
      && number(hp, Number.MIN_VALUE, maxHealth(1)) && number(mp, 0, maxMp)
      && merchantPosts.has(postId) && (waitDay === null || integer(waitDay, gameDay(0), gameDay(clock))));
    check(sleepUntil === null ? innId === null
      : Object.hasOwn(innDoors, innId) && number(sleepUntil, clock - 1, clock + 1800)
        && x === innDoors[innId].x && y === innDoors[innId].y);
    const inventory = entries(saved.inventory);
    for (const [itemId, count] of inventory) check(tradeGoods.has(itemId) && integer(count, 1, cargoLimit));
    check(stockQuantity(inventory) <= cargoLimit);
    check(refugeId === null || (Object.hasOwn(innDoors, refugeId) && guard === null));
    check(cargoPrice === null || (integer(cargoPrice, 1) && inventory.size === 1));
    if (guard !== null) {
      check(inventory.size === 1 && cargoPrice !== null
        && record(guard) && living.has(guard.id) && !guards.has(guard.id)
        && typeof guard.joined === 'boolean' && number(guard.hiredAt, 0, clock)
        && clock - guard.hiredAt < (guard.joined ? guardDuration : rendezvousDuration) + 1);
      guards.add(guard.id);
    }
    ids.add(id);
    return { id, x, y, gold, hp, mp, level: 1, recoveryCooldown: 0, postId, waitDay, innId, sleepUntil, inventory, guard: guard && { id: guard.id, hiredAt: guard.hiredAt, joined: guard.joined }, refugeId, cargoPrice };
  }) };
}

function restoreArea(data, area, day) {
  check(data?.id === area.id && Array.isArray(data.encounters) && data.encounters.length === area.spawns.length
    && Array.isArray(data.lootDrops));
  if (area.returnDoor) check(data.unlockedDay === null || integer(data.unlockedDay, gameDay(0), day));
  if (area.chest) check(typeof data.chestOpened === 'boolean');
  const encounters = area.spawns.map((home, index) => {
    const { id, generation, enemy, defeatedDay } = data.encounters[index];
    check(id === home.id && integer(generation)
      && (defeatedDay === null || (integer(defeatedDay, gameDay(0), day) && generation > 0
        && (defeatedDay < day || enemy === null))));
    const { maxHp, rangedShots, castsFlames, maxMp: enemyMaxMp } = mobTypes[home.kind];
    check(enemy === null || (generation > 0 && position(enemy, area) && !isDungeonWall(area, enemy.x, enemy.y)
      && number(enemy.hp, Number.MIN_VALUE, maxHp) && number(enemy.cooldown)
      && number(enemy.flee, 0, 3) && typeof enemy.hunted === 'boolean'
      && (rangedShots ? integer(enemy.shotsLeft, 0, rangedShots) : !Object.hasOwn(enemy, 'shotsLeft'))
      && (castsFlames ? number(enemy.mp, 0, enemyMaxMp) : !Object.hasOwn(enemy, 'mp'))));
    return { home, generation, defeatedDay, enemy: enemy && {
      id: `enemy-${home.id}-${generation}`, kind: home.kind, x: enemy.x, y: enemy.y,
      hp: enemy.hp, maxHp, cooldown: enemy.cooldown, flash: 0, flee: enemy.flee, hunted: enemy.hunted,
      ...(rangedShots && { shotsLeft: enemy.shotsLeft }),
      ...(castsFlames && { mp: enemy.mp }),
    } };
  });
  const lootDrops = data.lootDrops.map(drop => {
    check(position(drop, area) && integer(drop.gold) && Array.isArray(drop.materials)
      && drop.materials.length <= 5 && drop.materials.every(id => items.get(id)?.category === 'materials'));
    const { equipment, contents, playerClaim } = drop;
    check(playerClaim === undefined || typeof playerClaim === 'boolean');
    if (contents !== undefined) {
      const inventory = entries(contents);
      check(inventory.size <= items.size);
      for (const [id, count] of inventory) check(items.has(id) && integer(count, 1));
    }
    check(equipment === undefined || Boolean(items.get(equipment)?.slot));
    return { x: drop.x, y: drop.y, gold: drop.gold, materials: [...drop.materials],
      ...(equipment === undefined ? {} : { equipment }),
      ...(playerClaim === undefined ? {} : { playerClaim }),
      ...(contents === undefined ? {} : { contents: structuredClone(contents) }) };
  });
  return { encounters, lootDrops,
    ...(area.returnDoor ? { unlockedDay: data.unlockedDay } : {}),
    ...(area.chest ? { chestOpened: data.chestOpened } : {}),
  };
}

function restoreMobs(data, clock) {
  const chunkSpan = mobSettings.chunkTiles * settings.tile;
  const chunkCount = Math.ceil(field.width / chunkSpan) * Math.ceil(field.height / chunkSpan);
  const maximum = chunkCount * (Math.ceil(mobSettings.animal.local * mobSettings.animal.worldMaximumFactor)
    + Math.ceil(mobSettings.enemy.local * mobSettings.enemy.worldMaximumFactor));
  check(record(data) && number(data.minute, Math.max(0, clock - mobSettings.tickMinutes - 1e-6), clock)
    && integer(data.tick) && integer(data.nextId, 1) && Array.isArray(data.individuals)
    && data.individuals.length <= maximum);
  const ids = new Set();
  const individuals = data.individuals.map(mob => {
    const numericId = typeof mob?.id === 'string' ? Number(mob.id.slice(6)) : 0;
    check(integer(numericId, 1, data.nextId - 1) && mob.id === `field-${numericId}` && !ids.has(mob.id)
      && Object.hasOwn(mobTypes, mob.kind) && position(mob, field) && mob.x < field.width && mob.y < field.height
      && number(mob.hp, Number.MIN_VALUE, mobTypes[mob.kind].maxHp) && number(mob.cooldown, 0, 10)
      && number(mob.flash, 0, 1) && number(mob.flee, 0, 3) && typeof mob.hunted === 'boolean'
      && typeof mob.playerClaim === 'boolean' && number(mob.angle, 0, 2 * Math.PI) && Number.isFinite(mob.turnIn) && mob.turnIn <= 60 && mob.turnIn >= -1);
    ids.add(mob.id);
    const { id, kind, x, y, hp, cooldown, flash, flee, hunted, angle, turnIn, playerClaim } = mob;
    return { id, kind, x, y, hp, cooldown, flash, flee, hunted, angle, turnIn, ...(playerClaim ? { playerClaim } : {}), maxHp: mobTypes[kind].maxHp };
  });
  return createMobWorld(clock, { minute: data.minute, tick: data.tick, nextId: data.nextId, individuals });
}

function restoreGuilds(data, clock, adventurers) {
  const day = gameDay(clock);
  const assigned = new Set();
  const living = new Set(adventurers.individuals.map(actor => actor.id));
  const guilds = entries(data);
  for (const [id, board] of guilds) {
    check(Object.hasOwn(guildDoors, id) && record(board) && integer(board.gold)
      && integer(board.day, gameDay(0), day) && Array.isArray(board.quests) && board.quests.length === guildBoardSize);
    const ids = new Set();
    let reserved = 0;
    for (const [index, quest] of board.quests.entries()) {
      check(record(quest) && typeof quest.id === 'string' && !ids.has(quest.id)
        && typeof quest.title === 'string' && integer(quest.reward)
        && ['active', 'offered', 'reported', 'failed'].includes(quest.status) && record(quest.progress));
      ids.add(quest.id);
      if (quest.status === 'offered') {
        check(!Object.hasOwn(quest, 'assignee'));
      } else {
        check(quest.assignee === null || integer(quest.assignee, 1, adventurers.nextId - 1));
      }
      if (quest.status === 'active') {
        check(number(quest.deadline, clock, clock + questDuration) && quest.deadline > clock);
        if (quest.assignee !== null) {
          check(living.has(quest.assignee) && !assigned.has(quest.assignee));
          assigned.add(quest.assignee);
        }
        reserved += quest.reward;
      } else check(!Object.hasOwn(quest, 'deadline'));
      if (index === deliverySlot) {
        check(Object.hasOwn(guildDoors, quest.deliveryTo) && quest.deliveryTo !== id
          && quest.reward === deliveryReward && Object.keys(quest.progress).length === 0
          && !Object.hasOwn(quest, 'material') && !Object.hasOwn(quest, 'targets'));
        continue;
      }
      check(!Object.hasOwn(quest, 'deliveryTo'));
      if (quest.material) {
        check(items.get(quest.material)?.category === 'materials' && integer(quest.quantity, 1));
      } else {
        check(typeof quest.templateId === 'string' && record(quest.targets) && Object.keys(quest.targets).length > 0);
        for (const [kind, count] of Object.entries(quest.targets)) check(Object.hasOwn(enemyTypes, kind) && integer(count, 1));
        for (const [kind, count] of Object.entries(quest.progress)) {
          check(Object.hasOwn(quest.targets, kind) && integer(count, 0, quest.targets[kind]));
        }
      }
    }
    const active = playerActiveQuests(board.quests);
    // A pre-limit board may still contain its original six accepted jobs.
    check(active.length <= playerGuildLimit || (active.length === deliverySlot + 1
      && active.every(quest => board.quests.indexOf(quest) <= deliverySlot)));
    check(board.gold === reserved);
  }
  return structuredClone(guilds);
}

export function restoreSave(data) {
  check(data?.format === saveFormat && integer(data.version, 1));
  if (data.version !== saveVersion) throw new UnsupportedSaveVersion();
  check(number(data.clock, 0, 1_000_000_000_000)
    && integer(data.gold) && record(data.shopGold));
  const area = areas.find(entry => entry.id === data.area);
  check(area && Array.isArray(data.areas) && data.areas.length === areas.length);
  const player = restorePlayer(data.player, area);
  const areaStates = new Map(areas.map((entry, index) => [entry, restoreArea(data.areas[index], entry, gameDay(data.clock))]));
  const adventurers = restoreAdventurers(data.adventurers, data.clock);
  const merchants = restoreMerchants(data.merchants, data.clock, adventurers);
  const guilds = restoreGuilds(data.guilds, data.clock, adventurers);
  const shopGold = Object.fromEntries(Object.keys(shopDoors).map(id => {
    check(integer(data.shopGold[id]));
    return [id, data.shopGold[id]];
  }));
  const shopStock = createShopStock();
  check(record(data.shopStock) && Object.keys(data.shopStock).length === Object.keys(shopStock).length);
  for (const shopId of Object.keys(shopStock)) {
    const entries = data.shopStock[shopId];
    check(Array.isArray(entries) && entries.length <= items.size);
    const stock = new Map();
    for (const entry of entries) {
      check(Array.isArray(entry) && entry.length === 2);
      const [id, count] = entry;
      check(acceptsItem(shopId, items.get(id)) && integer(count, 1) && !stock.has(id));
      stock.set(id, count);
    }
    shopStock[shopId] = stock;
  }
  const nations = restoreNations(data.nations, data.clock);
  let harvest = null;
  if (data.harvest !== null) {
    const source = findSource(nations, entry => entry.id === data.harvest?.id)?.source;
    check(area === field && source && source.readyAt <= data.clock
      && number(data.harvest.elapsed, 0, harvestSeconds[source.kind]));
    harvest = { source, elapsed: data.harvest.elapsed };
  }
  const mobWorld = restoreMobs(data.mobs, data.clock);
  indexSettlement(mobWorld, nations);
  const explored = data.exploredChunks;
  check(Array.isArray(explored) && explored.length <= mobWorld.chunks.length
    && explored.every(id => integer(id, 0, mobWorld.chunks.length - 1)));
  const exploredChunks = new Set(explored);
  return { player, area, areaStates, nations, mobWorld, adventurers, merchants, exploredChunks, gold: data.gold, guilds, shopGold, shopStock, harvest, clock: data.clock };
}
