import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceAdventurers, createAdventurers, moveAdventurers } from '../game/src/adventurers.js?v=65';
import { nearestInnRoute } from '../game/src/inn-route.js?v=65';
import { hitMob } from '../game/src/combat.js?v=62';
import { advanceMobWorld, createMobWorld } from '../game/src/mob-world.js?v=62';
import { items } from '../game/src/equipment.js?v=53';
import { createShopStock } from '../game/src/shop.js?v=62';
import { innDoors, shopDoors } from '../game/src/world.js?v=55';
import { nextMorningMinute } from '../game/src/clock.js?v=34';
import { createNationSimulation } from '../game/src/nation-simulation.js?v=62';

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
  const enemy = { id: 'field-1', kind: 'rabbit', x, y, hp: 30, cooldown: 0 };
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
  assert.equal(actor.mp, 90);
  advanceAdventurers(state, loot, actor.sleepUntil, 0.5);
  assert.equal(actor.hp, 100);
  assert.equal(actor.mp, 100);
  actor.hp = 1;
  state.adventurers.individuals[1].sleepUntil = 1500;
  actor.inventory.set('rabbit-fur', 4);
  state.mobWorld = createMobWorld(0, { individuals: [{ id: 'field-1',
    kind: 'wolf', x: actor.x, y: actor.y, hp: 42, cooldown: 0 }] });
  advanceAdventurers(state, loot, 1400, 0.5, () => 0.99);
  const replacement = state.adventurers.individuals[0];
  assert.notEqual(replacement.id, actor.id);
  assert.equal(replacement.level, 1);
  assert.equal(replacement.innId, Object.keys(innDoors).at(-1));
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
  const enemy = { id: 'field-1', kind: 'rabbit', x: actor.x - 100, y: actor.y, hp: 20, cooldown: 0 };
  state.mobWorld = createMobWorld(0, { individuals: [enemy] });
  advanceAdventurers(state, loot, 1, 0.5);
  enemy.x -= 8;
  frames();
  assert.equal(enemy.hp, 20);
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
  assert.equal(actor.mp, 90);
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
  assert.equal(actor.mp, 90);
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
  assert.equal(nearestInnRoute(origin, inns.slice(0, 1), [{ x: 4090, y: 3990, w: 20, h: 20 }]), null);
});
