import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceMerchants, createMerchants, moveMerchants } from '../game/src/merchants.js?v=71';
import { advanceAdventurers, createAdventurers, moveAdventurers } from '../game/src/adventurers.js?v=71';
import { createShopStock } from '../game/src/shop.js?v=69';
import { acceptQuest, refreshGuild, deliverySlot } from '../game/src/quests.js?v=70';
import { createMobWorld } from '../game/src/mob-world.js?v=70';
import { createNationSimulation, settlementBuildings } from '../game/src/nation-simulation.js?v=69';
import { firstMinuteOfDay, gameDay, nextMorningMinute } from '../game/src/clock.js?v=34';
import { guildDoors, innDoors, shopDoors, tradeDoors } from '../game/src/world.js?v=55';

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

function escortState() {
  const state = { ...createState(), adventurers: createAdventurers(), guilds: new Map(),
    shopStock: createShopStock(), shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, 100])) };
  const [merchant] = state.merchants.individuals;
  const [guard] = state.adventurers.individuals;
  const [nation] = state.nations.nations;
  nation.trade.stock.set(nation.trade.specialty, 50);
  Object.assign(guard, { x: merchant.x, y: merchant.y + 60 });
  for (const actor of state.adventurers.individuals.slice(1)) actor.sleepUntil = 2000;
  return { state, merchant, guard };
}

test('MER-04: escrow and rendezvous coexist with a guild job, then actual travel pays once', () => {
  const { state, merchant, guard } = escortState();
  const guildId = Object.keys(guildDoors)[0];
  const quest = refreshGuild(state, guildId, gameDay(0)).quests[deliverySlot];
  assert.ok(acceptQuest(state, guildId, quest, 0, guard));
  const { x, y } = merchant;
  advanceMerchants(state, [], 0, 0.5);
  assert.deepEqual(merchant.guard, { id: guard.id, hiredAt: 0, joined: false });
  assert.equal(merchant.gold, 0);
  assert.equal([...merchant.inventory.values()][0], 45);
  const blockers = settlementBuildings(state.nations);
  moveMerchants(state.merchants, 0.5, blockers);
  assert.deepEqual([merchant.x, merchant.y], [x, y]);
  const initialGold = guard.gold;
  const destination = tradeDoors[merchant.postId];
  for (let i = 1; i <= 600 && merchant.guard; i++) {
    advanceAdventurers(state, [], i * 0.4, 0.5, () => 0.5);
    advanceMerchants(state, [], i * 0.4, 0.5);
    moveAdventurers(state, [], 0.5, blockers);
    moveMerchants(state.merchants, 0.5, blockers);
  }
  assert.ok(Math.hypot(merchant.x - destination.x, merchant.y - destination.y) <= 12);
  assert.equal(merchant.guard, null);
  assert.equal(guard.gold, initialGold + 50);
  assert.equal(quest.status, 'active');
  assert.equal(quest.deadline, 15 * 1440);
});

test('MER-05: waiting timeout, expiry and the two deaths settle the same escrow exactly once', () => {
  for (const reason of ['timeout', 'expiry', 'guard death', 'merchant death']) {
    const { state, merchant, guard } = escortState();
    const loot = [];
    advanceMerchants(state, loot, 0, 0.5);
    assert.ok(merchant.guard);
    const minute = reason === 'timeout' ? 60 : reason === 'expiry' ? 15 * 1440 : 1;
    if (reason !== 'timeout') merchant.guard.joined = true;
    if (reason === 'guard death') state.adventurers.individuals.shift();
    if (reason === 'merchant death') {
      merchant.hp = 1;
      state.mobWorld = createMobWorld(0, { individuals: [{ id: 'field-1', kind: 'wolf',
        x: merchant.x, y: merchant.y, hp: 42, cooldown: 0 }] });
    }
    advanceMerchants(state, loot, minute, 0.5, () => 0);
    assert.equal(merchant.guard, null, reason);
    assert.equal(merchant.gold, 50, reason);
    if (reason === 'guard death') assert.ok(merchant.refugeId);
    if (reason === 'merchant death') assert.equal(loot[0].gold, 50);
    advanceMerchants(state, loot, minute + 0.4, 0.5, () => 0);
    assert.equal(merchant.gold, 50, reason);
  }
});

test('MER-06: guard defeats a merchant threat and lodging pauses the same contract', () => {
  const { state, merchant, guard } = escortState();
  const loot = [];
  advanceMerchants(state, loot, 0, 0.5);
  merchant.guard.joined = true;
  Object.assign(guard, { x: merchant.x, y: merchant.y });
  state.mobWorld = createMobWorld(0, { individuals: [{ id: 'field-1', kind: 'wolf',
    x: merchant.x + 15, y: merchant.y, hp: 1, cooldown: 0 }] });
  advanceMerchants(state, loot, 0.4, 0.5);
  const blockers = settlementBuildings(state.nations);
  const before = merchant.x;
  moveMerchants(state.merchants, 0.1, blockers);
  assert.ok(merchant.x < before);
  advanceAdventurers(state, loot, 0.8, 0.5, () => 0.5);
  assert.equal(state.mobWorld.mobs.size, 0);
  assert.ok(guard.inventory.size > 1);
  assert.equal(loot.length, 0);
  const contract = merchant.guard;
  const door = innDoors[guard.innId];
  Object.assign(merchant, door);
  Object.assign(guard, door, { hp: 20, mp: 0, gold: 500 });
  advanceAdventurers(state, loot, 1.2, 0.5, () => 0.5);
  advanceMerchants(state, loot, 1.2, 0.5);
  assert.equal(guard.sleepUntil, nextMorningMinute(1.2));
  moveMerchants(state.merchants, 0.5, blockers);
  assert.deepEqual({ x: merchant.x, y: merchant.y }, door);
  assert.equal(merchant.guard, contract);
  // After evading enemies at the inn, wait safely instead of luring them back.
  merchant.x += 90;
  const safePosition = { x: merchant.x, y: merchant.y };
  advanceMerchants(state, loot, 1.6, 0.5);
  moveMerchants(state.merchants, 0.5, blockers);
  assert.deepEqual({ x: merchant.x, y: merchant.y }, safePosition);
  Object.assign(merchant, door);
  advanceAdventurers(state, loot, guard.sleepUntil, 0.5, () => 0.5);
  advanceMerchants(state, loot, nextMorningMinute(1.2), 0.5);
  moveMerchants(state.merchants, 0.5, blockers);
  assert.notDeepEqual({ x: merchant.x, y: merchant.y }, door);
  assert.equal(merchant.guard, contract);
});
