import { useItem } from '../game/src/consumables.js?v=91';
import { difficultyLevels, mobTypes, settings } from '../game/src/settings.js?v=91';
import { dungeons } from '../game/src/dungeons.js?v=91';
import { advanceRecovery, castOakflesh, castRecovery, restoreAtInn } from '../game/src/recovery.js?v=91';
import { createMobWorld } from '../game/src/mob-world.js?v=91';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSkills, gainSkillExperience, skillDefinitions } from '../game/src/skills.js?v=91';
import { experienceToNextLevel, gainExperience } from '../game/src/growth.js?v=91';
import { playerAttack, recordWeaponHit } from '../game/src/weapon-skill.js?v=91';
import { castFireball, castFirebolt, castFlames, createEncounters, hitMob, markHuntedAnimal, physicalDamage, updateCombat } from '../game/src/combat.js?v=91';
import { areas, makeSave, restoreSave, UnsupportedSaveVersion } from '../game/src/save-data.js?v=91';
import { completeDevSave } from '../game/src/dev-save-migration.js?v=91';
import { field, shopDoors, start } from '../game/src/world.js?v=91';
import { armorDefense, attackInterval, defenseRating, equipItem, items, unequipSlot } from '../game/src/equipment.js?v=91';

const id = 'one-handed';
const twoHanded = 'two-handed';
const required = skillDefinitions.get(id).requiredXp;
const character = () => ({ ...start, level: 1, hp: 100, mp: 100, experience: 0, cooldown: 0,
  pendingPoison: 0, recoveryCooldown: 0, weaponId: null, inventory: new Map(), armor: new Map(), skills: createSkills() });

test('SKILL-01: roster, independent progress, thresholds, cap and inert skills', () => {
  const p = character();
  assert.equal(skillDefinitions.size, 17);
  assert.equal(new Set([...skillDefinitions.values()].map(s => s.group)).size, 3);
  assert.deepEqual(p.skills.get(id), { value: 15, experience: 0 });
  assert(required(25) > required(15));
  assert.equal(gainSkillExperience(p, 'archery', 1e6), 0);
  assert.equal(gainSkillExperience(p, id, required(15) + required(16) + 4), 33);
  assert.deepEqual(p.skills.get(id), { value: 17, experience: 4 });
  assert.equal(p.experience, 33);
  gainSkillExperience(p, id, 1e7);
  assert.deepEqual(p.skills.get(id), { value: 100, experience: 0 });
  assert.equal(gainSkillExperience(p, id, 100), 0);
  assert.deepEqual(p.skills.get('archery'), { value: 15, experience: 0 });
});

test('SKILL-02: base weapon XP, matching damage calculation and level carryover', () => {
  const p = character();
  const sword = items.get('iron-sword');
  assert.equal(playerAttack(p, sword), 7 * 1.075);
  assert.equal(playerAttack(p, items.get('iron-hammer')), 18 * 1.075);
  recordWeaponHit(p, sword, 0);
  recordWeaponHit(p, items.get('iron-hammer'), 31);
  assert.equal(p.skills.get(id).experience, 0);
  assert.equal(p.skills.get(twoHanded).experience, 108);
  recordWeaponHit(p, sword, 23);
  assert.equal(p.skills.get(id).experience, 42);
  p.skills.get(id).value = 100;
  assert.equal(playerAttack(p, sword), 10.5);
  p.skills.get('archery').value = 50;
  assert.equal(playerAttack(p, { bonus: 8, skill: 'archery' }, { bonus: 4 }), 15);
  p.skills.get('heavy-armor').value = 50;
  p.armor.set('shield', 'iron-shield');
  p.armor.set('arm-l', 'leather-left');
  assert.equal(armorDefense(items.get('iron-shield'), p), 49);
  assert.equal(armorDefense(items.get('steel-shield'), p), 24 * 1.2 + 25);
  assert.equal(armorDefense(items.get('iron-helmet'), p), 15 * 1.2 + 25);
  assert.equal(armorDefense(items.get('leather-helmet'), p), 12 * 1.06 + 25);
  assert.equal(playerAttack(p, items.get('steel-warhammer')), 20 * 1.075);
  assert.equal(defenseRating(p), 49 + 4 * 1.06 + 12.5);
  assert.equal(physicalDamage(100, 100, 0.25), 22);
  assert.equal(physicalDamage(100, 1000), 20);
  const target = { kind: 'rat', hp: 100 };
  p.weaponId = 'iron-sword';
  const previousDifficulty = settings.difficulty;
  try {
    settings.difficulty = difficultyLevels.legendary;
    hitMob(p, target, true);
    hitMob(p, target);
    assert.equal(target.hp, 100 - 10.5 * 0.25 - 10.5);
  } finally {
    settings.difficulty = previousDifficulty;
  }

  assert.deepEqual([1, 2, 3, 5, 10, 20, 50].map(experienceToNextLevel), [100, 125, 150, 200, 325, 575, 1325]);
  gainExperience(p, 240);
  assert.deepEqual([p.level, p.experience, p.hp, p.mp, playerAttack(p)], [3, 15, 120, 100, 17]);
});

test('SKILL-03: normal combat grants XP once on a valid hit and keeps kill rewards', () => {
  const p = character();
  Object.assign(p, { x: 350, y: 450, weaponId: 'iron-dagger' });
  const floor = dungeons.find(dungeon => dungeon.id === 'dungeon-011').floors[0];
  const encounters = createEncounters(floor.spawns.slice(0, 1));
  const quest = { status: 'active', assignee: null, targets: { rat: 2 }, progress: {} };
  const state = { area: floor, player: p, encounters, lootDrops: [], guilds: new Map([['guild', { quests: [quest] }]]) };
  updateCombat(state, 0);
  assert.equal(p.skills.get(id).experience, 0);
  const enemy = encounters[0].enemy;
  Object.assign(p, { x: enemy.x + 16, y: enemy.y });
  updateCombat(state, 0);
  updateCombat(state, 0);
  assert.equal(p.skills.get(id).experience, 24);
  assert(enemy.hp > 0);
  p.cooldown = 0;
  p.weaponId = null;
  updateCombat(state, 0);
  p.cooldown = 0;
  updateCombat(state, 0);
  assert.equal(encounters[0].enemy, null);
  assert.equal(p.experience, 0);
  assert.equal(p.skills.get(id).experience, 24);
  assert.equal(state.lootDrops.length, 1);
  assert.equal(quest.progress.rat, 1);
});

test('SKILL-04: current JSON preserves progress and rejects invalid or unsupported data', () => {
  const player = character();
  Object.assign(player, { level: 4, experience: 80, hp: 115, weaponId: 'iron-sword' });
  player.inventory.set('iron-sword', 1);
  player.inventory.set('steel-helmet', 1);
  equipItem(player, 'steel-helmet');
  assert.equal(defenseRating(player), 17 * 1.06 + 25);
  unequipSlot(player, 'head');
  assert.equal(defenseRating(player), 0);
  equipItem(player, 'steel-helmet');
  const greatsword = items.get('iron-greatsword');
  assert.equal(attackInterval(greatsword), 0.84);
  assert.equal(playerAttack(player, greatsword), 15 * 1.075);
  player.skills.set(id, { value: 22, experience: 18 });
  player.skills.set(twoHanded, { value: 16, experience: 84 });
  player.skills.set('restoration', { value: 16, experience: 4.25 });
  player.recoveryCooldown = 1.25;
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const state = { player, area: field, gold: 42, guilds: new Map(), harvest: null,
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, 97])) };
  const data = JSON.parse(JSON.stringify(makeSave(state, areaStates, 0)));
  const restored = restoreSave(data);
  assert.equal(data.version, 25);
  assert.equal(restored.player.armor.get('head'), 'steel-helmet');
  assert.equal(restored.shopStock['weapon-shop'].get('steel-warhammer'), 1);
  assert.equal(restored.shopStock['weapon-shop'].get('leather-helmet'), 1);
  assert.equal(restored.shopStock['weapon-shop'].get('steel-sword'), 1);
  const shipment = structuredClone(data);
  const merchant = shipment.merchants.individuals[0];
  merchant.gold = 0;
  merchant.inventory = [['elm-apple-box', 50]];
  assert.equal(restoreSave(shipment).merchants.individuals[0].inventory.get('elm-apple-box'), 50);
  merchant.inventory.push(['cedar-apple-case', 1]);
  assert.throws(() => restoreSave(shipment), /Invalid save data/);
  assert.deepEqual(restored.player.skills, player.skills);
  assert.equal(restored.player.recoveryCooldown, 1.25);
  const legacy = {
    ...structuredClone(data), version: 21,
    areas: [structuredClone(data.areas[0]), {
      id: 'cave-spider', lootDrops: [],
      encounters: ['cave-west', 'cave-east', 'cave-north'].map(id =>
        ({ id, generation: 0, remaining: 0, enemy: null })),
    }],
  };
  for (const actor of [legacy.player, ...legacy.adventurers.individuals]) {
    actor.skills.push(['block', { value: 15, experience: 0 }]);
  }
  const original = structuredClone(legacy);
  const previous = { ...structuredClone(data), version: 24 };
  for (const room of previous.areas) {
    if (/^dungeon-01[01]-b[12]$/.test(room.id)) continue;
    room.encounters = room.encounters.filter(({ id }, index) => index < 3 || id.endsWith('-boss'));
  }
  assert.deepEqual(completeDevSave(previous), data);
  const visited = structuredClone(previous);
  visited.areas.find(area => area.id === 'dungeon-007-b2').encounters[0].generation = 1;
  assert.throws(() => completeDevSave(visited), UnsupportedSaveVersion);
  assert.throws(() => completeDevSave({ ...previous, area: 'dungeon-007-b2' }), UnsupportedSaveVersion);
  const format22 = { ...structuredClone(previous), version: 22 };
  for (const room of format22.areas.filter(area => /^dungeon-01[01]-b[12]$/.test(area.id))) {
    room.encounters = room.encounters.filter(({ id }, index) => index < 3 || id.endsWith('-boss'));
  }
  for (const actor of [format22.player, ...format22.adventurers.individuals]) {
    actor.skills.push(['block', { value: 15, experience: 0 }]);
  }
  assert.deepEqual(completeDevSave(format22), data);
  assert.deepEqual(completeDevSave(legacy), data);
  assert.deepEqual(restoreSave(completeDevSave(legacy)).player.skills, player.skills);
  assert.deepEqual(legacy, original);
  assert.throws(() => completeDevSave({ ...legacy, area: 'cave-spider' }), UnsupportedSaveVersion);
  legacy.areas[1].encounters[0].generation = 1;
  assert.throws(() => completeDevSave(legacy), UnsupportedSaveVersion);
  assert.throws(() => completeDevSave({ ...original, areas: [] }), SyntaxError);
  for (const version of [15, 26]) {
    assert.throws(() => completeDevSave({ ...original, version }), UnsupportedSaveVersion);
  }
  const contract = structuredClone(data);
  const [first, second] = contract.merchants.individuals;
  first.guard = { id: contract.adventurers.individuals[0].id, hiredAt: 0, joined: true };
  assert.throws(() => restoreSave(contract), /Invalid save data/);
  for (const merchant of [first, second]) {
    merchant.inventory = [['elm-apple-box', 10]];
    merchant.cargoPrice = 10;
  }
  assert.deepEqual(restoreSave(contract).merchants.individuals[0].guard, first.guard);
  second.guard = { ...first.guard, joined: false };
  assert.throws(() => restoreSave(contract), /Invalid save data/);
  second.guard = null;
  first.guard.id = 999;
  assert.throws(() => restoreSave(contract), /Invalid save data/);
  const changingPopulation = structuredClone(data);
  const sample = changingPopulation.adventurers.individuals[0];
  changingPopulation.adventurers.individuals = Array.from({ length: 9 }, (_, i) => ({ ...sample, id: 1 + i }));
  changingPopulation.adventurers.nextId = 10;
  changingPopulation.merchants.individuals = [];
  const population = restoreSave(changingPopulation);
  assert.equal(population.adventurers.individuals.length, 9);
  assert.equal(population.merchants.individuals.length, 0);
  changingPopulation.adventurers.individuals[8].id = 1;
  assert.throws(() => restoreSave(changingPopulation), /Invalid save data/);
  const invalidCooldown = structuredClone(data);
  invalidCooldown.adventurers.individuals[0].recoveryCooldown = 3;
  assert.throws(() => restoreSave(invalidCooldown), /Invalid save data/);
  assert.deepEqual(restored.player.inventory, player.inventory);
  assert.deepEqual([restored.player.level, restored.player.experience, restored.player.hp,
    restored.player.mp, restored.player.weaponId, restored.gold], [4, 80, 115, player.mp, 'iron-sword', 42]);
  for (const version of [...Array.from({ length: 24 }, (_, index) => index + 1), 26]) {
    assert.throws(() => restoreSave({ ...data, version }), UnsupportedSaveVersion);
  }
  for (const key of ['version', 'exploredChunks', 'shopStock', 'nations', 'harvest', 'merchants']) {
    const damaged = structuredClone(data);
    delete damaged[key];
    assert.throws(() => restoreSave(damaged), /Invalid (save|nation simulation) data/);
  }
  const negativeBalance = structuredClone(data);
  negativeBalance.shopGold['goods-shop'] = -1;
  assert.throws(() => restoreSave(negativeBalance), /Invalid save data/);
  data.player.skills[0][1].value = 101;
  assert.throws(() => restoreSave(data));
});

test('SKILL-05: passive wildlife flee when hunted and drop materials', () => {
  for (const kind of ['deer', 'rabbit', 'fox']) {
    const player = { ...character(), x: 3000, y: 3000 };
    const maxHp = { deer: 34, rabbit: 20, fox: 26 }[kind];
    const animal = { id: 'field-1', kind, x: 3009, y: 3000, hp: maxHp, maxHp,
      flash: 0, cooldown: 0, flee: 0, hunted: false, angle: 0, turnIn: 5 };
    const mobWorld = createMobWorld(0, { individuals: [animal] });
    const state = { player, area: field, mobWorld, guilds: new Map(), lootDrops: [] };
    updateCombat(state, 0.04);
    assert.equal(animal.hp, animal.maxHp);
    assert.equal(player.hp, 100);
    updateCombat(state, 0.04, true);
    assert.equal(animal.hp, animal.maxHp - 17);
    assert.equal(animal.flee, 3);
    assert.equal(animal.hunted, true);
    updateCombat(state, 0.04);
    assert.ok(animal.x > 3009);
    assert.equal(player.hp, 100);
    player.x = animal.x;
    player.cooldown = 0;
    updateCombat(state, 0.001);
    assert.equal(mobWorld.mobs.size, 0);
    assert.equal(state.lootDrops[0].gold, 0);
    assert.ok(state.lootDrops[0].materials.length);
  }
});

test('SKILL-06: tapping wildlife marks it outside melee range and through cooldown', () => {
  const player = { ...character(), x: 3000, y: 3000, cooldown: 0.5 };
  const animal = { id: 'field-1', kind: 'deer', x: 3100, y: 3000, hp: 34, maxHp: 34,
    flash: 0, cooldown: 0, flee: 0, hunted: false, angle: 0, turnIn: 5 };
  const mobWorld = createMobWorld(0, { individuals: [animal] });
  const state = { player, area: field, mobWorld, guilds: new Map(), lootDrops: [] };

  markHuntedAnimal(mobWorld, animal.x, animal.y);
  assert.equal(animal.hunted, true);
  updateCombat(state, 0.6);
  assert.equal(animal.hp, 34, 'target remains unharmed outside weapon range');
  assert.equal(animal.flee, 0, 'wildlife only flees after taking damage');

  Object.assign(player, { x: animal.x - 8, cooldown: 0.05 });
  updateCombat(state, 0.01);
  assert.equal(animal.hp, 34);
  updateCombat(state, 0.05);
  assert.ok(animal.hp < 34, 'closing distance triggers the attack without another tap');
  assert.equal(animal.flee, 3);
});


test('SKILL-07: the iron hammer grants two-handed XP and raises character XP on skill advancement', () => {
  const player = character();
  player.weaponId = 'iron-hammer';
  const skill = player.skills.get(twoHanded);
  skill.experience = skillDefinitions.get(twoHanded).requiredXp(skill.value) - 80;
  const floor = dungeons.find(dungeon => dungeon.id === 'dungeon-011').floors[0];
  const encounters = createEncounters(floor.spawns.slice(0, 1));
  Object.assign(player, { x: 350, y: 450 });
  const state = { area: floor, player, encounters, lootDrops: [], guilds: new Map() };
  updateCombat(state, 0);
  assert.equal(skill.value, 15);
  const enemy = encounters[0].enemy;
  Object.assign(player, { x: enemy.x + 16, y: enemy.y });
  updateCombat(state, 0);
  updateCombat(state, 0);
  assert.deepEqual(skill, { value: 16, experience: 28 });
  assert.equal(player.experience, 16);
  assert.equal(player.skills.get(id).experience, 0);
});

test('SKILL-08: recovery caps, actual healing XP, recast wait, regeneration and death', () => {
  const actor = character();
  actor.hp = 95.75;
  actor.skills.get('restoration').experience = 147;
  assert.equal(castRecovery(actor), 4.25);
  assert.equal(actor.hp, 100);
  const firstCost = 10 * (1 - 15 / 400) ** 0.65;
  assert.equal(actor.mp, 100 - firstCost);
  assert.deepEqual(actor.skills.get('restoration'), { value: 16, experience: 1.25 });
  assert.equal(actor.experience, 16);
  actor.hp = 80;
  advanceRecovery(actor, 1.5);
  assert.equal(castRecovery(actor), 0);
  assert.equal(actor.hp, 80.75);
  assert.equal(actor.mp, 100 - firstCost + 1.5);
  advanceRecovery(actor, 0.5);
  assert.equal(castRecovery(actor), 10);
  advanceRecovery(actor, 2);
  actor.mp = 9;
  assert.equal(castRecovery(actor), 0);
  advanceRecovery(actor, 200);
  assert.equal(actor.hp, 100);
  assert.equal(actor.mp, 100);
  assert.equal(castRecovery(actor), 0);
  Object.assign(actor, { hp: 0, mp: 20 });
  advanceRecovery(actor, 200);
  assert.equal(castRecovery(actor), 0);
  assert.equal(actor.hp, 0);
  assert.equal(actor.mp, 20);
  restoreAtInn(actor);
  assert.equal(actor.hp, 0);
  Object.assign(actor, { hp: 99.5, mp: 99.75, recoveryCooldown: 1 });
  actor.inventory.set('bread', 1);
  assert.equal(useItem(actor, 'bread'), true);
  assert.deepEqual([actor.hp, actor.mp], [100, 100]);
  restoreAtInn(actor);
  assert.equal(actor.recoveryCooldown, 0);

  const target = { kind: 'wolf', hp: 100 };
  const wolf = mobTypes.wolf;
  actor.inventory.set('weak-poison', 2);
  assert.equal(useItem(actor, 'weak-poison'), true);
  assert.equal(useItem(actor, 'weak-poison'), false);
  const previousDifficulty = settings.difficulty;
  try {
    settings.difficulty = difficultyLevels.legendary;
    wolf.poisonResistance = 0.5;
    hitMob(actor, target, true);
    const physical = physicalDamage(playerAttack(actor), wolf.defense, 0.25);
    assert.equal(target.hp, 100 - (physical + 1));
    assert.equal(actor.pendingPoison, 0);
    assert.equal(useItem(actor, 'weak-poison'), true);
    wolf.poisonResistance = 1;
    const hpBefore = target.hp;
    hitMob(actor, target, true);
    assert.equal(target.hp, hpBefore - physical);
    assert.equal(actor.pendingPoison, 0);
  } finally {
    settings.difficulty = previousDifficulty;
    delete wolf.poisonResistance;
  }
});

test('SKILL-09: Firebolt selects a hostile in range and spends MP only on a cast', () => {
  const player = character();
  Object.assign(player, { x: 3000, y: 3000, pendingPoison: 8 });
  const wolf = { id: 'field-2', kind: 'wolf', x: 3220, y: 3000, hp: 42, maxHp: 42 };
  const rabbit = { id: 'field-1', kind: 'rabbit', x: 3010, y: 3000, hp: 20, maxHp: 20 };
  const mobWorld = createMobWorld(0, { individuals: [wolf, rabbit], nextId: 3 });
  const state = { area: field, player, mobWorld, lootDrops: [], guilds: new Map() };
  const type = mobTypes.wolf;
  try {
    player.mp = 0;
    assert.equal(castFirebolt(state), false);
    player.mp = 100;
    state.dungeonBlocks = () => true;
    assert.equal(castFirebolt(state), false);
    assert.equal(player.mp, 100);
    state.dungeonBlocks = null;

    type.magicResistance = 0.2;
    type.fireResistance = 0.5;
    assert.equal(castFirebolt(state), true);
    assert.equal(wolf.hp, 32);
    assert.equal(rabbit.hp, 20);
    assert.equal(player.mp, 100 - 41 * (1 - 15 / 400) ** 0.65);
    assert.equal(player.pendingPoison, 8);
    assert.equal(player.cooldown, 1.5);
    assert.equal(castFirebolt(state), false);

    player.cooldown = 0;
    type.spellAbsorption = 1;
    type.maxMp = 50;
    wolf.mp = 20;
    assert.equal(castFirebolt(state, () => 0), true);
    assert.equal(wolf.hp, 32);
    assert.equal(wolf.mp, 50);

    delete type.spellAbsorption;
    player.cooldown = 0;
    player.mp = 100;
    wolf.hp = 10;
    assert.equal(castFirebolt(state), true);
    assert.equal(mobWorld.mobs.has(wolf.id), false);
    assert.equal(state.lootDrops[0].playerClaim, true);
  } finally {
    delete type.magicResistance;
    delete type.fireResistance;
    delete type.spellAbsorption;
    delete type.maxMp;
  }
});

test('SKILL-10: area fire damage hits nearby hostiles once and spends MP once', () => {
  const player = character();
  Object.assign(player, { x: 3000, y: 3000, pendingPoison: 8 });
  const individuals = [
    { id: 'field-1', kind: 'wolf', x: 3240, hp: 42, maxHp: 42 },
    { id: 'field-2', kind: 'rat', x: 3304, hp: 26, maxHp: 26 },
    { id: 'field-3', kind: 'wolf', x: 3305, hp: 42, maxHp: 42 },
    { id: 'field-4', kind: 'rabbit', x: 3250, hp: 20, maxHp: 20 },
  ].map(enemy => ({ ...enemy, y: 3000 }));
  const [primary, secondary, outside, rabbit] = individuals;
  const mobWorld = createMobWorld(0, { individuals, nextId: 5 });
  const state = { area: field, player, mobWorld, lootDrops: [], guilds: new Map() };
  assert.equal(castFireball(state), true);
  assert.equal(primary.hp, 2);
  assert.equal(mobWorld.mobs.has(secondary.id), false);
  assert.equal(outside.hp, 42);
  assert.equal(rabbit.hp, 20);
  assert.equal(player.mp, 100 - 65 * (1 - 15 / 400) ** 0.65);
  assert.equal(player.pendingPoison, 8);
  assert.equal(player.cooldown, 2.5);
  assert.equal(state.lootDrops.length, 1);
  assert.equal(castFireball(state), false);
});

test('SKILL-11: timed armor refreshes, expires, and survives format-25 save restore', () => {
  const player = character();
  const state = { player, area: field, gold: 42, guilds: new Map(), harvest: null,
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, 97])) };
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const old = makeSave(state, areaStates, 0);
  assert.equal(defenseRating(restoreSave(old).player), 0);

  player.mp = 0;
  assert.equal(castOakflesh(player), false);
  player.mp = 100;
  assert.equal(castOakflesh(player), true);
  assert.equal(player.mp, 100 - 55 * (1 - 15 / 400) ** 0.65);
  assert.equal(defenseRating(player), 40);
  assert.ok(Math.abs(physicalDamage(100, defenseRating(player)) - 95.2) < 1e-10);
  assert.equal(castOakflesh(player), false);
  advanceRecovery(player, 12.5);
  player.cooldown = 0;
  player.mp = 100;
  assert.equal(castOakflesh(player), true);
  advanceRecovery(player, 12.5);
  const save = JSON.parse(JSON.stringify(makeSave(state, areaStates, 0)));
  assert.equal(save.version, 25);
  const restored = restoreSave(save).player;
  assert.equal(restored.oakfleshRemaining, 47.5);
  const lodging = structuredClone(restored);
  restoreAtInn(lodging);
  assert.equal(defenseRating(lodging), 0);
  assert.equal(defenseRating(restored), 40);
  advanceRecovery(restored, 47.5);
  assert.equal(defenseRating(restored), 0);
  assert.equal(Object.hasOwn(restored, 'oakfleshRemaining'), false);
  save.player.oakfleshRemaining = 61;
  assert.throws(() => restoreSave(save), /Invalid save data/);
});

test('SKILL-12: periodic fire casts once per second and stops when MP runs out', () => {
  const player = character();
  Object.assign(player, { x: 3000, y: 3000, pendingPoison: 8 });
  const wolf = { id: 'field-1', kind: 'wolf', x: 3080, y: 3000, hp: 42, maxHp: 42 };
  const mobWorld = createMobWorld(0, { individuals: [wolf], nextId: 2 });
  const state = { area: field, player, mobWorld, lootDrops: [], guilds: new Map() };
  assert.equal(castFlames(state), true);
  assert.equal(castFlames(state), false);
  assert.equal(wolf.hp, 34);
  assert.equal(player.flamePulses, 2);
  const firstMp = player.mp;
  updateCombat(state, 0.5);
  assert.equal(player.mp, firstMp);
  updateCombat(state, 0.5);
  assert.equal(wolf.hp, 26);
  assert.equal(player.flamePulses, 1);
  assert.equal(player.mp, firstMp - 14 * (1 - 15 / 400) ** 0.65);
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const saveState = { ...state, mobWorld: createMobWorld(0), gold: 10, harvest: null,
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, 97])) };
  Object.assign(player, start);
  const saved = makeSave(saveState, areaStates, 0);
  assert.equal(restoreSave(saved).player.flamePulses, 1);
  saved.player.flamePulses = 3;
  assert.throws(() => restoreSave(saved), /Invalid save data/);
  Object.assign(player, { x: 3000, y: 3000, mp: 0 });
  updateCombat(state, 1);
  assert.equal(wolf.hp, 26);
  assert.equal(player.pendingPoison, 8);
  assert.equal(Object.hasOwn(player, 'flamePulses'), false);
});

test('SKILL-13: ranged attacks select beyond aggro and consume only compatible ammunition', () => {
  const player = character();
  Object.assign(player, start, { weaponId: 'crossbow', pendingPoison: 8 });
  player.inventory = new Map([['crossbow', 1], ['hunting-bow', 1], ['iron-arrow', 2]]);
  const wolf = { id: 'field-1', kind: 'wolf', x: player.x + 300, y: player.y, hp: 42, maxHp: 42 };
  const mobWorld = createMobWorld(0, { individuals: [wolf], nextId: 2 });
  const state = { area: field, player, mobWorld, lootDrops: [], guilds: new Map() };
  updateCombat(state, 0);
  assert.equal(wolf.hp, 42);
  assert.equal(player.pendingPoison, 8);
  assert.equal(player.inventory.get('iron-arrow'), 2);
  player.inventory.set('steel-bolt', 1);
  updateCombat(state, 0);
  assert.equal(wolf.hp, 42 - (physicalDamage(29 * 1.075, 15) + 8));
  assert.equal(player.inventory.has('steel-bolt'), false);
  assert.equal(player.cooldown, 3);
  player.cooldown = 0;
  player.weaponId = 'hunting-bow';
  updateCombat(state, 0);
  assert.equal(player.inventory.get('iron-arrow'), 2);
  wolf.x = player.x + 256;
  state.dungeonBlocks = () => true;
  updateCombat(state, 0);
  assert.equal(player.inventory.get('iron-arrow'), 2);
  state.dungeonBlocks = null;
  updateCombat(state, 0);
  assert.equal(player.inventory.get('iron-arrow'), 1);
  assert.equal(player.cooldown, 2);

  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const saved = makeSave({ ...state, mobWorld: createMobWorld(0), gold: 10,
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, 97])) }, areaStates, 0);
  const restored = restoreSave(saved);
  assert.equal(restored.player.weaponId, 'hunting-bow');
  assert.equal(restored.player.inventory.get('iron-arrow'), 1);
  assert.equal(restored.shopStock['weapon-shop'].get('steel-bolt'), 20);
});
