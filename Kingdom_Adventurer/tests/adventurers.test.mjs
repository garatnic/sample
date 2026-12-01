import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceAdventurers, createAdventurers, moveAdventurers } from '../game/src/adventurers.js?v=84';
import { nearestInnRoute } from '../game/src/inn-route.js?v=77';
import { hitMob } from '../game/src/combat.js?v=84';
import { advanceMobWorld, createMobWorld } from '../game/src/mob-world.js?v=84';
import { items } from '../game/src/equipment.js?v=83';
import { createShopStock } from '../game/src/shop.js?v=83';
import { guildDoors, innDoors, shopDoors } from '../game/src/world.js?v=77';
import { gameDay, nextMorningMinute } from '../game/src/clock.js?v=34';
import { createNationSimulation, settlementBuildings } from '../game/src/nation-simulation.js?v=77';
import { acceptQuest, deliverySlot, expireQuests, questDuration, recordDefeat, refreshGuild, reportQuest } from '../game/src/quests.js?v=83';

function setup(enemies = []) {
  return { adventurers: createAdventurers(), mobWorld: createMobWorld(0, { individuals: enemies }),
    shopStock: createShopStock(), shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, 100])) };
}

test('ADV-01: six independent adventurers, shared combat progression and player loot priority', () => {
  const state = setup();
  const { individuals } = state.adventurers;
  assert.equal(individuals.length, 6);
  for (const innId of Object.keys(innDoors)) {
    const locals = individuals.filter(actor => actor.innId === innId);
    assert.equal(locals.length, 2);
    for (const actor of locals) {
      assert.equal(actor.level, 1);
      assert.equal(actor.hp, 100);
      assert.equal(actor.mp, 100);
      assert.equal(actor.skills.get(actor.weaponClass).value, 25);
      assert.equal(items.get(actor.weaponId).skill, actor.weaponClass);
      assert.equal(Object.hasOwn(actor, 'nationId'), false);
    }
  }
  const actor = individuals[0];
  const { x, y } = actor;
  const enemy = { id: 'field-1', kind: 'rabbit', x, y, hp: 4, cooldown: 0 };
  const player = structuredClone(actor);
  hitMob(player, enemy, true);
  state.mobWorld = createMobWorld(0, { individuals: [enemy] });
  const loot = [];
  advanceAdventurers(state, loot, 1, 0.5, () => 0.5);
  assert.equal(state.mobWorld.mobs.size, 0);
  assert.ok(actor.skills.get(actor.weaponClass).experience > 0);
  assert.equal(loot[0].playerClaim, true);
  advanceAdventurers(state, loot, 2, 0.5, () => 0.5);
  assert.equal(loot.length, 1);
  assert.equal(actor.inventory.has('rabbit-fur'), false);
});

test('ADV-02: real shop balance, weapon upgrades, overnight rest and complete death loot', () => {
  const state = setup();
  const actor = state.adventurers.individuals[0];
  Object.assign(actor, shopDoors['goods-shop']);
  actor.inventory.set('rabbit-fur', 2);
  advanceAdventurers(state, [], 1, 0.5);
  assert.equal(actor.inventory.has('rabbit-fur'), false);
  assert.equal(actor.gold, 14);
  assert.equal(state.shopGold['goods-shop'], 96);
  Object.assign(actor, shopDoors['weapon-shop'], { gold: 35 });
  advanceAdventurers(state, [], 2, 0.5);
  assert.equal(actor.weaponId, 'iron-sword');
  assert.equal(actor.inventory.has('iron-dagger'), false);
  Object.assign(actor, innDoors[actor.innId], { hp: 20 });
  const loot = [];
  advanceAdventurers(state, loot, 3, 0.5);
  assert.equal(actor.sleepUntil, nextMorningMinute(3));
  advanceAdventurers(state, loot, actor.sleepUntil - 0.4, 0.5);
  assert.equal(actor.hp, 30.25);
  assert.equal(actor.mp, 100 - 10 * (1 - 15 / 400) ** 0.65);
  advanceAdventurers(state, loot, actor.sleepUntil, 0.5);
  assert.equal(actor.hp, 100);
  assert.equal(actor.mp, 100);
  actor.hp = 1;
  state.adventurers.individuals[1].sleepUntil = 1500;
  actor.inventory.set('rabbit-fur', 4);
  state.mobWorld = createMobWorld(0, { individuals: [{ id: 'field-1',
    kind: 'wolf', x: actor.x, y: actor.y, hp: 42, cooldown: 0 }] });
  advanceAdventurers(state, loot, 1400, 0.5, () => 0.99);
  assert.equal(state.adventurers.individuals.length, 5);
  assert.equal(state.adventurers.nextId, 7);
  assert.ok(!state.adventurers.individuals.includes(actor));
  assert.deepEqual(new Map(loot[0].contents), actor.inventory);
  assert.equal(loot[0].gold, actor.gold);
});

test('ADV-03: frame movement follows an existing decision without acting or passing through buildings', () => {
  const state = setup();
  const actor = state.adventurers.individuals[0];
  Object.assign(actor, { x: 3000, y: 3000, destination: { x: 3200, y: 3000 } });
  const loot = [];
  advanceAdventurers(state, loot, 1, 0.5);
  assert.equal(actor.x, 3000);
  for (let i = 1; i <= 5; i++) {
    moveAdventurers(state, loot, 1 / 60, []);
    assert.equal(actor.x, 3000 + i * 3);
  }
  const wall = { x: 3030, y: 2970, w: 15, h: 60 };
  for (let i = 0; i < 10; i++) moveAdventurers(state, loot, 1 / 60, [wall]);
  assert.ok(actor.x <= 3020);
});

test('ADV-04: chase, pickup, shop and retreat use frame movement with actions on the next decision', () => {
  const state = setup();
  const [actor] = state.adventurers.individuals;
  state.adventurers.individuals[1].sleepUntil = 2000;
  const loot = [];
  const frames = () => {
    for (let i = 0; i < 36; i++) moveAdventurers(state, loot, 1 / 60, []);
  };
  const enemy = { id: 'field-1', kind: 'rabbit', x: actor.x - 100, y: actor.y, hp: 2, cooldown: 0 };
  state.mobWorld = createMobWorld(0, { individuals: [enemy] });
  advanceAdventurers(state, loot, 1, 0.5);
  enemy.x -= 8;
  frames();
  assert.equal(enemy.hp, 2);
  advanceAdventurers(state, loot, 2, 0.5);
  advanceAdventurers(state, loot, 3, 0.5);
  assert.equal(state.mobWorld.mobs.size, 0);
  advanceAdventurers(state, loot, 4, 0.5);
  assert.equal(actor.inventory.get('rabbit-fur'), 1);
  Object.assign(actor, shopDoors['goods-shop'], { y: shopDoors['goods-shop'].y + 80 });
  advanceAdventurers(state, loot, 5, 0.5);
  frames();
  assert.equal(actor.gold, 10);
  advanceAdventurers(state, loot, 6, 0.5);
  assert.equal(actor.gold, 12);
  const inn = innDoors[actor.innId];
  Object.assign(actor, inn, { y: inn.y + 80, hp: 30 });
  advanceAdventurers(state, loot, 7, 0.5);
  frames();
  assert.equal(actor.sleepUntil, null);
  advanceAdventurers(state, loot, 8, 0.5);
  assert.equal(actor.sleepUntil, nextMorningMinute(8));
  frames();
  assert.deepEqual({ x: actor.x, y: actor.y }, inn);
});

test('ADV-05: loot ties follow insertion order and a removed target stops movement', () => {
  const state = setup();
  const [actor] = state.adventurers.individuals;
  state.adventurers.individuals = [actor];
  Object.assign(actor, { x: 3000, y: 3000, destination: { x: 3200, y: 3000 } });
  const claimed = { x: 3000, y: 3000, playerClaim: true };
  const first = { x: 2900, y: 3000 };
  const second = { x: 3100, y: 3000 };
  const loot = [claimed, first, second];
  advanceAdventurers(state, loot, 1, 0.5);
  moveAdventurers(state, loot, 1 / 60, []);
  assert.equal(actor.x, 2997);

  loot.splice(1, 1);
  moveAdventurers(state, loot, 1 / 60, []);
  assert.equal(actor.x, 2997);
  advanceAdventurers(state, loot, 2, 0.5);
  moveAdventurers(state, loot, 1 / 60, []);
  assert.equal(actor.x, 3000);

  loot[1] = { x: 2480, y: 3000 };
  advanceAdventurers(state, loot, 3, 0.5);
  moveAdventurers(state, loot, 1 / 60, []);
  assert.equal(actor.x, 3003);
});

test('ADV-06: retreat reevaluates health after casting and cancels before the inn', () => {
  const state = setup();
  const [actor] = state.adventurers.individuals;
  state.adventurers.individuals = [actor];
  Object.assign(actor, { x: 3000, y: 3000, hp: 44.75, destination: { x: 3200, y: 3000 } });

  advanceAdventurers(state, [], 0.4, 0.5);
  assert.equal(actor.hp, 55);
  assert.equal(actor.mp, 100 - 10 * (1 - 15 / 400) ** 0.65);
  moveAdventurers(state, [], 0.05, []);
  assert.ok(actor.x < 3000);

  const before = { x: actor.x, y: actor.y };
  advanceAdventurers(state, [], 0.8, 0.5);
  assert.ok(actor.hp > 55);
  moveAdventurers(state, [], 0.05, []);
  assert.ok(actor.x > before.x);
  assert.equal(actor.sleepUntil, null);
  assert.equal(actor.gold, 10);
});

test('ADV-07: three hostiles sustain retreat after healing; a hostile at 80 is outside the threshold', () => {
  const state = setup();
  const [actor] = state.adventurers.individuals;
  state.adventurers.individuals = [actor];
  Object.assign(actor, { x: 3000, y: 3000, hp: 55 });
  const hostiles = [30, 45, 79].map((offset, index) => ({
    id: `field-${index + 1}`, kind: 'wolf', hp: 42, x: actor.x + offset, y: actor.y, cooldown: 1,
  }));
  state.mobWorld = createMobWorld(0, { individuals: hostiles });
  const loot = [{ x: actor.x, y: actor.y, gold: 4, materials: [] }];

  advanceAdventurers(state, loot, 0.4, 0);
  assert.equal(actor.hp, 65);
  assert.equal(loot.length, 1);
  hostiles[2].x = actor.x + 80;
  advanceAdventurers(state, loot, 0.8, 0.5);
  assert.equal(actor.gold, 14);
  assert.equal(loot.length, 0);
  assert.equal(actor.sleepUntil, null);
});

test('ADV-08: recovery above the threshold at the inn does not spend the lodging fee', () => {
  const state = setup();
  const [actor] = state.adventurers.individuals;
  state.adventurers.individuals = [actor];
  Object.assign(actor, innDoors[actor.innId], { hp: 50 });
  advanceAdventurers(state, [], 0.4, 0.5, () => 0.5);
  assert.equal(actor.hp, 60.25);
  assert.equal(actor.mp, 100 - 10 * (1 - 15 / 400) ** 0.65);
  assert.equal(actor.sleepUntil, null);
  assert.equal(actor.gold, 10);
});

test('ADV-09: the offscreen clock and lodging fast-forward reevaluate at the same cadence', () => {
  function simulate(fastForward) {
    const state = setup();
    const [actor] = state.adventurers.individuals;
    state.adventurers.individuals = [actor];
    state.mobWorld.tick = 1;
    Object.assign(actor, { x: 3000, y: 3000, hp: 44.75, destination: { x: 3200, y: 3000 } });
    const nations = createNationSimulation();
    const player = fastForward ? null : { x: 1100, y: 2200 };
    const loot = [];
    const healthByTick = [];
    const onTick = (minute, seconds) => {
      if (fastForward) moveAdventurers(state, loot, seconds, []);
      advanceAdventurers(state, loot, minute, seconds, () => 0.5);
      healthByTick.push(actor.hp);
    };
    const advance = minute => advanceMobWorld(
      state.mobWorld, nations, minute, player, () => 0.5, undefined, onTick, state.adventurers.individuals,
    );
    if (fastForward) {
      advance(0.8);
    } else {
      advance(0.4);
      moveAdventurers(state, loot, 0.5, []);
      advance(0.8);
    }
    const retreatX = actor.x;
    assert.ok(retreatX < 3000);
    moveAdventurers(state, loot, 0.05, []);
    assert.ok(actor.x > retreatX);
    assert.equal(actor.sleepUntil, null);
    return healthByTick;
  }

  const normal = simulate(false);
  assert.deepEqual(simulate(true), normal);
  assert.deepEqual(normal, [55, 55.25]);
});

test('ADV-10: retreat uses the new maximum HP when casting raises the actor level', () => {
  const state = setup();
  const [actor] = state.adventurers.individuals;
  state.adventurers.individuals = [actor];
  Object.assign(actor, innDoors[actor.innId], { hp: 38, experience: 99 });
  actor.skills.get('restoration').experience = 145;
  advanceAdventurers(state, [], 0.4, 0.5);
  assert.equal(actor.level, 2);
  assert.equal(actor.hp, 58.25);
  assert.equal(actor.sleepUntil, nextMorningMinute(0.4));
  assert.equal(actor.gold, 0);
});

test('ADV-11: low-MP retreat requires both inclusive thresholds after recovery', () => {
  for (const [hp, mp, sleeps] of [[80, 20, true], [80.01, 20, false], [80, 20.01, false]]) {
    const state = setup();
    const [actor] = state.adventurers.individuals;
    state.adventurers.individuals = [actor];
    Object.assign(actor, innDoors[actor.innId], { hp, mp });
    advanceAdventurers(state, [], 0.4, 0);
    assert.equal(actor.sleepUntil !== null, sleeps);
  }
});

test('ADV-12: nearest accessible inn is used instead of the familiar inn', () => {
  const state = setup();
  const [actor] = state.adventurers.individuals;
  const [familiar, nearest] = Object.keys(innDoors);
  assert.equal(actor.innId, familiar);
  Object.assign(actor, innDoors[nearest], { hp: 70, mp: 10 });
  state.adventurers.individuals = [actor];
  advanceAdventurers(state, [], 0.4, 0.5);
  assert.equal(actor.innId, nearest);
  assert.equal(actor.sleepUntil, nextMorningMinute(0.4));

  const origin = { x: 4000, y: 4000 };
  const inns = [{ door: { x: 4100, y: 4000 } }, { door: { x: 4000, y: 4180 } }];
  const wall = { x: 4040, y: 3870, w: 25, h: 260 };
  assert.equal(nearestInnRoute(origin, inns, [wall]).inn, inns[1]);
  assert.equal(nearestInnRoute(origin, inns, [{ x: 4090, y: 3990, w: 20, h: 20 }]).inn, inns[1]);
  const detour = nearestInnRoute(origin, inns.slice(0, 1), [wall]);
  assert.equal(detour.inn, inns[0]);
  assert.ok(detour.points.length > 1);
  const nations = createNationSimulation();
  const initial = settlementBuildings(nations);
  assert.strictEqual(settlementBuildings(nations), initial);
  assert.equal(nearestInnRoute(origin, inns, initial).inn, inns[0]);
  nations.nations[0].cities[0].buildings.push(wall);
  const constructed = settlementBuildings(nations);
  assert.notStrictEqual(constructed, initial);
  assert.equal(nearestInnRoute(origin, inns, constructed).inn, inns[1]);
  assert.equal(nearestInnRoute(origin, inns, initial).inn, inns[0]);
  assert.equal(nearestInnRoute(origin, inns.slice(0, 1), [{ x: 4090, y: 3990, w: 20, h: 20 }]), null);
});

function questSetup() {
  const state = setup();
  state.guilds = new Map();
  state.nations = createNationSimulation(0);
  state.player = { inventory: new Map() };
  state.gold = 10;
  const [guildId, otherGuild] = Object.keys(guildDoors);
  const [actor] = state.adventurers.individuals;
  state.adventurers.individuals = [actor];
  Object.assign(actor, guildDoors[guildId]);
  const board = refreshGuild(state, guildId, gameDay(0));
  return { state, actor, guildId, otherGuild, board, nation: state.nations.nations[0] };
}

test('ADV-13: exclusive assignments escrow origin funds and expire exactly after 15 days', () => {
  const { state, actor, guildId, board, nation, otherGuild } = questSetup();
  const [hunt, secondHunt] = board.quests;
  const delivery = board.quests[deliverySlot];
  const beginning = nation.treasury;
  const acceptedAt = 1.25;
  assert(acceptQuest(state, guildId, hunt, acceptedAt, actor));
  assert(!acceptQuest(state, guildId, hunt, acceptedAt));
  assert(!acceptQuest(state, guildId, secondHunt, acceptedAt, actor));
  const foreignBoard = refreshGuild(state, otherGuild, gameDay(0));
  assert(!acceptQuest(state, otherGuild, foreignBoard.quests[0], acceptedAt, actor));
  assert(acceptQuest(state, guildId, delivery, acceptedAt));
  recordDefeat(state, Object.keys(hunt.targets)[0]);
  assert.deepEqual(hunt.progress, {});
  assert(!reportQuest(state, delivery.deliveryTo, delivery, actor));
  assert.equal(nation.treasury, beginning - hunt.reward - delivery.reward);
  assert.equal(board.gold, hunt.reward + delivery.reward);
  refreshGuild(state, guildId, gameDay(1440));
  assert.equal(board.quests[deliverySlot], delivery);
  expireQuests(state, acceptedAt + questDuration - 0.001);
  assert.equal(hunt.status, 'active');
  assert.equal(delivery.status, 'active');
  expireQuests(state, acceptedAt + questDuration);
  expireQuests(state, acceptedAt + questDuration + 1);
  assert.equal(hunt.status, 'failed');
  assert.equal(delivery.status, 'failed');
  assert.equal(board.gold, 0);
  assert.equal(nation.treasury, beginning);
  assert(!reportQuest(state, delivery.deliveryTo, delivery));
  assert.equal(state.gold, 10);
  nation.treasury = 0;
  assert(!acceptQuest(state, guildId, secondHunt, acceptedAt + questDuration));
});

test('ADV-14: adventure AI selects deliverable work, walks to report and can accept at the destination', () => {
  const { state, actor, guildId, board, nation } = questSetup();
  const start = { x: actor.x, y: actor.y };
  const delivery = board.quests[deliverySlot];
  const initialGold = actor.gold;
  const initialTreasury = nation.treasury;
  const loot = [];
  const blockers = settlementBuildings(state.nations);
  advanceAdventurers(state, loot, 0, 0.5, () => 0);
  assert.equal(delivery.assignee, actor.id);
  assert.equal(board.quests.filter(quest => quest.status === 'active').length, 1);
  assert.equal(nation.treasury, initialTreasury - 50);
  for (let tick = 1; tick < 250 && delivery.status === 'active'; tick++) {
    advanceAdventurers(state, loot, tick * 0.4, 0.5, () => 0);
    moveAdventurers(state, loot, 0.5, blockers);
  }
  assert.equal(delivery.status, 'reported');
  assert.notDeepEqual(start, { x: actor.x, y: actor.y });
  assert.notEqual(guildId, delivery.deliveryTo);
  assert.equal(actor.gold, initialGold + 50);
  assert.equal(board.gold, 0);
  advanceAdventurers(state, loot, 100, 0.5, () => 0);
  assert.equal(state.guilds.get(delivery.deliveryTo).quests[deliverySlot].assignee, actor.id);
});

test('ADV-15: NPC hunts and delivers materials; death refunds and no lodging fee means natural recovery', () => {
  const { state, actor, guildId, board, nation } = questSetup();
  const [hunt] = board.quests;
  const kind = Object.keys(hunt.targets)[0];
  const loot = [];
  assert(acceptQuest(state, guildId, hunt, 0, actor));
  for (const [targetKind, count] of Object.entries(hunt.targets)) {
    for (let i = 0; i < count; i++) {
      actor.cooldown = 0;
      state.mobWorld = createMobWorld(0, { individuals: [{ id: 'field-1',
        kind: targetKind, x: actor.x, y: actor.y, hp: 1, cooldown: 1 }] });
      advanceAdventurers(state, loot, 1, 0.5);
    }
  }
  assert.equal(hunt.progress[kind], hunt.targets[kind]);
  advanceAdventurers(state, loot, 2, 0.5);
  assert.equal(hunt.status, 'reported');

  const collection = board.quests.find(quest => quest.material);
  assert(acceptQuest(state, guildId, collection, 3, actor));
  loot.length = 0;
  for (let i = 0; i < collection.quantity; i++) {
    loot.push({ x: actor.x, y: actor.y, materials: [collection.material], gold: 0 });
    advanceAdventurers(state, loot, 4 + i, 0.5);
  }
  advanceAdventurers(state, loot, 7, 0.5);
  assert.equal(collection.status, 'reported');
  assert.equal(actor.inventory.has(collection.material), false);

  const delivery = board.quests[deliverySlot];
  const before = nation.treasury;
  assert(acceptQuest(state, guildId, delivery, 8, actor));
  const inn = innDoors[actor.innId];
  Object.assign(actor, inn, { gold: 0, hp: 40, mp: 20 });
  advanceAdventurers(state, loot, 9, 0.5);
  assert.equal(actor.sleepUntil, null);
  assert.equal(actor.gold, 0);
  assert.equal(actor.hp, 40.25);
  assert.ok(actor.mp > 20);
  assert.equal(delivery.status, 'active');
  actor.hp = 1;
  state.mobWorld = createMobWorld(0, { individuals: [{ id: 'field-1', kind: 'wolf',
    x: actor.x, y: actor.y, hp: 42, cooldown: 0 }] });
  advanceAdventurers(state, loot, 10, 0.5);
  assert.equal(delivery.status, 'failed');
  assert.equal(board.gold, 0);
  assert.equal(nation.treasury, before);
  assert.ok(!state.adventurers.individuals.includes(actor));
});
