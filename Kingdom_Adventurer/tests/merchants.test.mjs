import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceMerchants, createMerchants, moveMerchants } from '../game/src/merchants.js?v=69';
import { createMobWorld } from '../game/src/mob-world.js?v=69';
import { createNationSimulation, settlementBuildings } from '../game/src/nation-simulation.js?v=69';
import { firstMinuteOfDay, gameDay, nextMorningMinute } from '../game/src/clock.js?v=34';
import { innDoors, tradeDoors } from '../game/src/world.js?v=55';

const createState = () => ({
  nations: createNationSimulation(), merchants: createMerchants(), mobWorld: createMobWorld(0),
});

test('MER-01: a waiting merchant buys next day, walks to maximum profit, and reroutes unsold cargo', () => {
  const state = createState();
  const { individuals } = state.merchants;
  const [actor] = individuals;
  const [source, demand, standard] = state.nations.nations;
  const item = source.trade.specialty;
  assert.equal(individuals.length, 6);
  assert.ok(individuals.every(merchant => merchant.gold === 500 && merchant.inventory.size === 0));
  assert.equal(new Set(individuals.map(merchant => merchant.postId)).size, 3);
  advanceMerchants(state, [], 0, 0.5);
  source.trade.stock.set(item, 60);
  advanceMerchants(state, [], 1, 0.5);
  assert.equal(actor.inventory.size, 0);
  const morning = firstMinuteOfDay(gameDay(0) + 1);
  advanceMerchants(state, [], morning, 0.5);
  assert.equal(actor.inventory.get(item), 50);
  assert.equal(actor.gold, 0);
  assert.equal(source.trade.sales, 600);
  assert.equal(actor.postId, demand.cities[0].tradePost.id);

  demand.treasury = 21;
  const blockers = settlementBuildings(state.nations);
  for (let i = 1; i <= 170 && actor.postId === demand.cities[0].tradePost.id; i++) {
    moveMerchants(state.merchants, 0.5, blockers);
    advanceMerchants(state, [], morning + i * 0.4, 0.5);
    if (i === 1) assert.equal(actor.inventory.get(item), 50);
  }
  assert.equal(demand.treasury, 0);
  assert.equal(actor.gold, 21);
  assert.equal(actor.inventory.get(item), 49);
  assert.equal(actor.postId, standard.cities[0].tradePost.id);
  for (let i = 171; i <= 340 && actor.inventory.size; i++) {
    moveMerchants(state.merchants, 0.5, blockers);
    advanceMerchants(state, [], morning + i * 0.4, 0.5);
  }
  assert.equal(actor.inventory.size, 0);
  assert.equal(actor.gold, 21 + 49 * 14);
});

test('MER-02: fleeing preserves the enemy, death drops all assets and a new merchant takes the slot', () => {
  const state = createState();
  const [actor] = state.merchants.individuals;
  const enemy = { id: 'field-1', kind: 'wolf', x: actor.x + 14, y: actor.y, hp: 42, cooldown: 0 };
  state.mobWorld = createMobWorld(0, { individuals: [enemy] });
  const loot = [];
  advanceMerchants(state, loot, 1, 0.5);
  assert.ok(actor.hp < 100);
  assert.equal(enemy.hp, 42);
  const gap = Math.hypot(actor.x - enemy.x, actor.y - enemy.y);
  moveMerchants(state.merchants, 0.5, settlementBuildings(state.nations));
  assert.ok(Math.hypot(actor.x - enemy.x, actor.y - enemy.y) > gap);

  const id = state.nations.nations[0].trade.specialty;
  actor.inventory.set(id, 3);
  Object.assign(actor, { x: enemy.x, y: enemy.y, hp: 1 });
  state.mobWorld.mobs.get(enemy.id).cooldown = 0;
  advanceMerchants(state, loot, 2, 0.5, () => 0);
  assert.deepEqual(loot[0], { x: enemy.x, y: enemy.y, materials: [], gold: 500, contents: [[id, 3]] });
  const replacement = state.merchants.individuals[0];
  assert.equal(replacement.id, 7);
  assert.equal(replacement.gold, 500);
  assert.deepEqual({ x: replacement.x, y: replacement.y }, tradeDoors[replacement.postId]);
});

test('MER-03: a wounded merchant pays for an inn and resumes at next morning, or heals naturally', () => {
  const state = createState();
  const [actor, broke] = state.merchants.individuals;
  const [innId, door] = Object.entries(innDoors)[0];
  Object.assign(actor, door, { hp: 20, mp: 10 });
  Object.assign(broke, door, { hp: 20, gold: 0 });
  advanceMerchants(state, [], 1, 0.5);
  assert.equal(actor.innId, innId);
  assert.equal(actor.sleepUntil, nextMorningMinute(1));
  assert.ok(actor.gold < 500);
  assert.equal(broke.sleepUntil, null);
  assert.ok(broke.hp > 20);
  advanceMerchants(state, [], actor.sleepUntil, 0.5);
  assert.equal(actor.sleepUntil, null);
  assert.equal(actor.hp, 100);
  assert.equal(actor.mp, 100);
});
