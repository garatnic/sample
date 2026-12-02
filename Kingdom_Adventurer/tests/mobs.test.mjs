import { dungeons } from '../game/src/dungeons.js?v=89';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createSkills } from '../game/src/skills.js?v=89';
import { gameDay, nextMorningMinute } from '../game/src/clock.js?v=34';
import { createEncounters, hitMob, mobAttackDamage, mobAttackInterval, mobDefense, updateCombat } from '../game/src/combat.js?v=89';
import { chunkAt, advanceMobWorld, createMobWorld, mobGroup, removeMob } from '../game/src/mob-world.js?v=89';
import { mobSettings } from '../game/src/mob-settings.js?v=51';
import { advanceNations, createNationSimulation, residentPosition } from '../game/src/nation-simulation.js?v=89';
import { areas, makeSave, restoreSave } from '../game/src/save-data.js?v=89';
import { mobTypes } from '../game/src/settings.js?v=89';
import { collectLoot, dropLoot } from '../game/src/loot.js?v=89';
import { items } from '../game/src/equipment.js?v=89';
import { field, inTown, shopDoors, start, terrainAt } from '../game/src/world.js?v=89';

const floor = dungeons[0].floors[0];

function rng(seed = 28) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

function animalAt(id, kind, x, y) {
  const maxHp = mobTypes[kind].maxHp;
  return { id: `field-${id}`, kind, x, y, hp: maxHp, maxHp, angle: 0, turnIn: 6,
    cooldown: 0, flash: 0, flee: 0, hunted: false };
}

function gameState(nations, mobWorld) {
  return { nations, mobWorld, area: floor, gold: 30, harvest: null, guilds: new Map(),
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, 100])),
    player: { ...dungeons[0].portal.arrival, level: 1, hp: 100, mp: 100, experience: 0, cooldown: 0, pendingPoison: 0, recoveryCooldown: 0,
      skills: createSkills(), inventory: new Map(), armor: new Map(), weaponId: null } };
}

test('MOB-01: chunk borders, initial density, terrain and occupied spawn tiles', () => {
  const nations = createNationSimulation();
  const world = createMobWorld(0);
  advanceMobWorld(world, nations, 0, start, rng());
  assert.equal(world.chunks.length, 256);
  assert.equal(world.chunks.filter(chunk => chunk.protected).length, 27);
  assert.equal(world.chunks.reduce((sum, chunk) => sum + chunk.tiles.length, 0), 65536);
  assert.notEqual(chunkAt(world, 511, 1).id, chunkAt(world, 512, 1).id);
  assert.equal(chunkAt(world, 8192, 0), undefined);
  assert.equal(world.counts.animal, 104);
  assert.equal(world.counts.enemy - world.protectedCounts.enemy, 192);
  assert.ok([21, 22].includes(world.protectedCounts.animal));
  assert.ok([0, 1].includes(world.protectedCounts.enemy));
  assert.equal(new Set([...world.mobs.values()].map(mob => `${mob.x}:${mob.y}`)).size, world.mobs.size);
  for (const mob of world.mobs.values()) {
    const chunk = chunkAt(world, mob.x, mob.y);
    assert.equal(mob.chunkId, chunk.id);
    assert.ok(chunk.mobs[mobGroup(mob.kind)].has(mob));
    assert.ok(mobSettings.terrain[terrainAt(mob.x, mob.y)][mobGroup(mob.kind)][mob.kind] > 0);
    assert.ok(chunk.blockers.every(b => mob.x < b.x || mob.x > b.x + b.w || mob.y < b.y || mob.y > b.y + b.h));
  }
});

test('MOB-02: offscreen movement crosses chunks and carries a hostile into town', () => {
  const nations = createNationSimulation();
  const animal = animalAt(1, 'rabbit', 510, 500);
  let edge = start.x;
  while (inTown({ x: edge, y: 2100 })) edge--;
  const enemy = animalAt(2, 'wolf', edge - 1, 2100);
  const world = createMobWorld(0, { tick: 1, individuals: [animal, enemy], nextId: 3 });
  advanceMobWorld(world, nations, 0.4, null, rng());
  assert.equal(animal.chunkId, chunkAt(world, 520, 500).id);
  assert.equal(world.chunks[0].mobs.animal.size, 0);
  assert.ok(inTown(enemy));
  assert.equal(world.mobs.get(enemy.id), enemy);

  // Chunk order sees the merchant first, but an equal-distance adventurer has priority.
  const wolf = animalAt(1, 'wolf', 511, 500);
  const deer = animalAt(2, 'deer', 511, 650);
  deer.flee = 2;
  const indexed = createMobWorld(0, { tick: 1, individuals: [wolf, deer], nextId: 3 });
  const adventurers = [
    { x: 521, y: 500, sleepUntil: 700 },
    { x: 551, y: 500, sleepUntil: null },
    { x: 551, y: 650, sleepUntil: null },
  ];
  const merchants = [{ x: 471, y: 500, sleepUntil: null }];
  advanceMobWorld(indexed, createNationSimulation(), 0.4, null, rng(), undefined, undefined, adventurers, merchants);
  assert.ok(wolf.x > 511);
  assert.ok(deer.x < 511);

  const boundary = animalAt(3, 'wolf', 512, 500);
  const boundaryWorld = createMobWorld(0, { tick: 1, individuals: [boundary], nextId: 4 });
  advanceMobWorld(boundaryWorld, createNationSimulation(), 0.4, null, rng(), undefined, undefined,
    [{ x: 512, y: 675, sleepUntil: null }]);
  assert.equal(boundary.y, 500);
});

test('MOB-03: resident combat in an unloaded region persists through save and releases claims', () => {
  const nations = createNationSimulation();
  const nation = nations.nations[0];
  const city = nation.cities[0];
  const resident = city.residents[0];
  advanceNations(nations, 0.1);
  const contact = residentPosition(city, resident, 0.4);
  const world = createMobWorld(0, { tick: 1, individuals: [animalAt(1, 'wolf', contact.x, contact.y)], nextId: 2 });
  advanceMobWorld(world, nations, 0.4, null, rng());
  assert.equal(resident.hp, 41);
  const enemy = world.mobs.get('field-1');
  assert.ok(enemy.hp < enemy.maxHp);
  resident.hp = 1;
  resident.cooldown = 1;
  enemy.cooldown = 0;
  const secondContact = residentPosition(city, resident, 0.8);
  assert.equal(chunkAt(world, secondContact.x, secondContact.y).id, enemy.chunkId);
  Object.assign(enemy, secondContact === resident ? { x: resident.x, y: resident.y } : secondContact);
  advanceMobWorld(world, nations, 0.8, null, rng());
  assert.ok(!city.residents.includes(resident));
  assert.ok(city.buildings.some(b => b.id === resident.homeId));
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const state = gameState(nations, world);
  const data = makeSave(state, areaStates, nations.minute);
  const restored = restoreSave(JSON.parse(JSON.stringify(data)));
  assert.deepEqual(makeSave(restored, restored.areaStates, restored.clock), data);
  assert.ok(restored.mobWorld.chunks[enemy.chunkId].mobs.enemy.has(restored.mobWorld.mobs.get(enemy.id)));
});

test('MOB-04: overnight replenishment remains finite, and dungeon defeat day restores', () => {
  const nations = createNationSimulation();
  const world = createMobWorld(0);
  const random = rng();
  advanceMobWorld(world, nations, 0, start, random);
  for (const mob of [...world.mobs.values()].filter(mob => mobGroup(mob.kind) === 'enemy').slice(0, 60)) removeMob(world, mob);
  const result = world.counts.enemy;
  advanceMobWorld(world, nations, nextMorningMinute(0), null, random);
  assert.ok(world.counts.enemy > result);
  for (const group of ['animal', 'enemy']) {
    const count = world.chunks.reduce((sum, chunk) => sum + chunk.mobs[group].size, 0);
    assert.equal(count, world.counts[group]);
    assert.ok(count <= world.limits[group].maximum);
  }

  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  areaStates.get(floor).encounters[0].enemy = null;
  areaStates.get(floor).encounters[0].defeatedDay = gameDay(0);
  areaStates.get(floor).encounters[0].generation = 2;
  const restored = restoreSave(JSON.parse(JSON.stringify(makeSave(gameState(nations, world), areaStates, nations.minute))));
  assert.equal(restored.areaStates.get(floor).encounters[0].defeatedDay, gameDay(0));
  assert.equal(restored.areaStates.get(floor).encounters[0].generation, 2);
  assert.equal(restored.areaStates.get(field).encounters.length, 0);
  assert.deepEqual(restored.mobWorld.counts, world.counts);
});

test('MOB-05: road bandits drop gold and one inexpensive equipment item that survives reload', () => {
  const nations = createNationSimulation();
  const world = createMobWorld(0);
  advanceMobWorld(world, nations, 0, null, rng());
  const bandits = [...world.mobs.values()].filter(mob => mob.kind === 'bandit');
  assert.ok(bandits.length > 0);
  assert.ok(bandits.every(mob => terrainAt(mob.x, mob.y) === 'road' && mobGroup(mob.kind) === 'enemy'));

  const loot = { lootDrops: [] };
  for (let id = 1; id <= 20; id++) dropLoot(loot, { ...bandits[0], id: `field-${id}` }, mobTypes.bandit);
  assert.ok(new Set(loot.lootDrops.map(drop => drop.equipment)).size > 1);
  assert.ok(loot.lootDrops.every(drop => drop.gold === 5 && items.get(drop.equipment).slot
    && items.get(drop.equipment).price <= 10 && drop.materials.length === 0));

  assert.equal(mobDefense(mobTypes.bandit), 20 * 1.06 + 25);
  assert.equal(mobAttackDamage(mobTypes.bandit, 0), 7 * 1.075);
  assert.equal(mobAttackInterval(mobTypes.bandit), 0.64);
  assert.equal(mobAttackDamage(mobTypes.wolf, 0), 9);
  assert.equal(mobDefense(mobTypes.wolf), 15);

  const bandit = animalAt(1, 'bandit', 3000, 3000);
  bandit.hp = 1;
  const state = gameState(nations, createMobWorld(0, { individuals: [bandit], nextId: 2 }));
  Object.assign(state, { area: field, lootDrops: [] });
  Object.assign(state.player, { x: 3012, y: 3000 });
  updateCombat(state, 0);
  assert.equal(state.player.hp, 100 - 7 * 1.075);
  assert.equal(bandit.cooldown, 0.64);
  assert.equal(state.mobWorld.mobs.size, 0);
  assert.equal(state.lootDrops.length, 1);
  const [drop] = state.lootDrops;
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns),
    lootDrops: area === field ? state.lootDrops : [] }]));
  const restored = restoreSave(JSON.parse(JSON.stringify(makeSave(state, areaStates, 0))));
  const loaded = { ...restored, lootDrops: restored.areaStates.get(field).lootDrops };
  assert.deepEqual(loaded.lootDrops, [drop]);
  collectLoot(loaded);
  collectLoot(loaded);
  assert.equal(loaded.gold, 35);
  assert.equal(loaded.player.inventory.get(drop.equipment), 1);
});

test('MOB-06: fractional regional density, bounded respawns and current save round trip', () => {
  let protectedEnemies = 0;
  for (const seed of [28, 115, 2026, 9001, 1729, 65535]) {
    const nations = createNationSimulation();
    const world = createMobWorld(0);
    const random = rng(seed);
    advanceMobWorld(world, nations, 0, start, random);
    protectedEnemies += world.protectedCounts.enemy;
    const normalAnimals = world.counts.animal - world.protectedCounts.animal;
    assert.ok([82, 83].includes(normalAnimals));
    assert.equal(world.counts.enemy - world.protectedCounts.enemy, 192);
    assert.ok([21, 22].includes(world.protectedCounts.animal));
    assert.ok(world.protectedCounts.enemy <= 1);

    const state = gameState(nations, world);
    const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
    const restored = restoreSave(JSON.parse(JSON.stringify(makeSave(state, areaStates, 0))));
    assert.deepEqual(restored.mobWorld.mobs, world.mobs);
    assert.deepEqual(restored.mobWorld.protectedCounts, world.protectedCounts);
    assert.equal(restored.mobWorld.tick, world.tick);
    assert.equal(restored.mobWorld.nextId, world.nextId);

    for (const group of ['animal', 'enemy']) {
      const victims = [...world.mobs.values()].filter(mob => mobGroup(mob.kind) === group
        && !world.chunks[mob.chunkId].protected).slice(0, 30);
      for (const mob of victims) removeMob(world, mob);
    }
    advanceMobWorld(world, nations, 5.9, null, random);
    const nextId = world.nextId;
    advanceMobWorld(world, nations, 6.1, null, random);
    const replacements = [...world.mobs.values()].filter(mob => Number(mob.id.slice(6)) >= nextId);
    assert.equal(replacements.filter(mob => mobGroup(mob.kind) === 'animal').length, 2);
    assert.equal(replacements.filter(mob => mobGroup(mob.kind) === 'enemy').length, 5);
  }
  assert.ok(protectedEnemies > 0 && protectedEnemies <= 6);
});

test('MOB-07: initial catalog additions use existing combat, loot and save paths', () => {
  const spider = animalAt(1, 'large-spider', 3000, 3000);
  const skeleton = animalAt(2, 'skeleton', 3010, 3000);
  const individuals = [spider, skeleton];
  const world = createMobWorld(0, { individuals, nextId: 3 });
  const nations = createNationSimulation();
  const state = gameState(nations, world);
  Object.assign(state, { area: field, lootDrops: [] });
  Object.assign(state.player, start, { pendingPoison: 8 });
  hitMob(state.player, skeleton, true);
  assert.equal(skeleton.hp, 33);
  assert.equal(state.player.pendingPoison, 0);
  assert.equal(mobAttackDamage(mobTypes.skeleton, 0), 7 * 1.075);
  assert.equal(mobAttackDamage(mobTypes['large-spider'], 0), 14);
  assert.equal(mobDefense(mobTypes['large-spider']), 35);
  for (const enemy of individuals) dropLoot(state, enemy, mobTypes[enemy.kind]);
  assert.deepEqual(state.lootDrops.map(drop => drop.materials), [['spider-silk', 'venom-sac'], ['small-bone']]);
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns),
    lootDrops: area === field ? state.lootDrops : [] }]));
  const restored = restoreSave(makeSave(state, areaStates, 0));
  assert.equal(restored.mobWorld.mobs.get(spider.id).maxHp, 150);
  assert.equal(restored.mobWorld.mobs.get(skeleton.id).hp, 33);
});

test('MOB-08: dungeon archers respect cover, persist arrows and switch to melee', () => {
  const home = floor.spawns[0];
  const originalKind = home.kind;
  home.kind = 'bandit-archer';
  try {
    const state = gameState(createNationSimulation(), createMobWorld(0));
    const areaStates = new Map(areas.map(area => [area, {
      encounters: createEncounters(area.spawns), lootDrops: [],
    }]));
    Object.assign(state, areaStates.get(floor));
    Object.assign(state.player, { x: home.x + 120, y: home.y, cooldown: 10 });
    state.dungeonBlocks = () => true;
    updateCombat(state, 0);
    const enemy = state.encounters[0].enemy;
    assert.equal(enemy.shotsLeft, 12);
    assert.equal(state.player.hp, 100);

    state.dungeonBlocks = null;
    updateCombat(state, 0);
    assert.equal(enemy.shotsLeft, 11);
    assert.equal(state.player.hp, 100 - 14 * 1.075);
    assert.equal(enemy.cooldown, 2);
    Object.assign(state.player, { x: home.x, y: home.y });
    const saved = makeSave(state, areaStates, 0);
    assert.equal(restoreSave(saved).areaStates.get(floor).encounters[0].enemy.shotsLeft, 11);

    enemy.shotsLeft = 0;
    enemy.cooldown = 0;
    const hp = state.player.hp;
    updateCombat(state, 0);
    assert.equal(state.player.hp, hp - 4 * 1.075);
    assert.equal(enemy.cooldown, 0.5);
  } finally {
    home.kind = originalKind;
  }
});

test('MOB-09: dungeon fire mages spend and restore MP, respect cover and fall back to melee', () => {
  const home = floor.spawns[0];
  const originalKind = home.kind;
  home.kind = 'novice-fire-mage';
  try {
    const state = gameState(createNationSimulation(), createMobWorld(0));
    const areaStates = new Map(areas.map(area => [area, {
      encounters: createEncounters(area.spawns), lootDrops: [],
    }]));
    Object.assign(state, areaStates.get(floor));
    Object.assign(state.player, { x: home.x + 80, y: home.y, cooldown: 10, fireResistance: 0.5 });
    state.dungeonBlocks = () => true;
    updateCombat(state, 0);
    const enemy = state.encounters[0].enemy;
    assert.equal(enemy.mp, 100);
    assert.equal(state.player.hp, 100);

    state.dungeonBlocks = null;
    updateCombat(state, 0);
    const mpAfterCast = 100 - 14 * (1 - 15 / 400) ** 0.65;
    assert.equal(enemy.mp, mpAfterCast);
    assert.equal(enemy.cooldown, 1);
    assert.equal(state.player.hp, 96);
    updateCombat(state, 0.25);
    assert.equal(enemy.mp, mpAfterCast + 0.25);
    assert.equal(state.player.hp, 96);

    Object.assign(state.player, { x: home.x, y: home.y });
    const data = makeSave(state, areaStates, 0);
    const restored = restoreSave(data).areaStates.get(floor).encounters[0].enemy;
    assert.equal(restored.mp, mpAfterCast + 0.25);
    assert.equal(restored.cooldown, 0.75);
    data.areas.find(area => area.id === floor.id).encounters[0].enemy.mp = 101;
    assert.throws(() => restoreSave(data), /Invalid save data/);

    Object.assign(enemy, { mp: 0, cooldown: 0 });
    const hp = state.player.hp;
    updateCombat(state, 0);
    assert.equal(enemy.mp, 0);
    assert.equal(enemy.cooldown, 0.5);
    assert.equal(state.player.hp, hp - 4 * 1.075);
  } finally {
    home.kind = originalKind;
  }
});
