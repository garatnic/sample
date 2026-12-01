import test from 'node:test';
import assert from 'node:assert/strict';
import { updateTrees } from '../game/src/trees.js?v=77';
import { areas, makeSave, restoreSave } from '../game/src/save-data.js?v=84';
import { buyItem, createShopStock, sellItem, settleShops, startingShopGold } from '../game/src/shop.js?v=83';
import { createEncounters } from '../game/src/combat.js?v=84';
import { createSkills } from '../game/src/skills.js?v=77';
import { createAdventurers } from '../game/src/adventurers.js?v=84';
import { createMerchants } from '../game/src/merchants.js?v=84';
import { conversionChance, convertResidents } from '../game/src/free-population.js?v=84';
import { createMobWorld } from '../game/src/mob-world.js?v=84';
import { acceptQuest, deliverySlot, questDuration, refreshGuild, reportQuest } from '../game/src/quests.js?v=83';
import { settings } from '../game/src/settings.js?v=77';
import { nationSettings as config } from '../game/src/nation-settings.js?v=53';
import { nationLayouts } from '../game/src/nation-layout.js?v=77';
import { buildings, field, guildDoors, inTown, innDoors, movePlayer, shopDoors, start, terrainAt } from '../game/src/world.js?v=77';
import { firstMinuteOfDay, gameDay, nextMorningMinute } from '../game/src/clock.js?v=34';
import { advanceNations, capacity, createNationSimulation, modeFor, residentPosition, settlementBuildings } from '../game/src/nation-simulation.js?v=77';
import { captureNations, restoreNations } from '../game/src/nation-save.js?v=77';

const count = (city, kind) => city.buildings.filter(b => b.kind === kind).length;
const copy = state => JSON.parse(JSON.stringify(captureNations(state)));

test('NATION-01: expansion, accessible national centers, initial placements and housing', () => {
  assert.deepEqual([field.width / settings.tile, field.height / settings.tile], [256, 256]);
  const simulation = createNationSimulation();
  assert.equal(simulation.nations.length, 3);
  const [west, east, south] = nationLayouts;
  assert.ok(Math.hypot(west.x - east.x, west.y - east.y) > config.nearRadius * 2);
  assert.ok(west.x + config.sourceRadius < east.x - config.sourceRadius);
  for (const nation of simulation.nations) {
    const [city] = nation.cities;
    assert.deepEqual(['center', 'warehouse', 'house'].map(kind => count(city, kind)), [1, 1, 5]);
    assert.equal(city.residents.length, 5);
    for (const person of city.residents) {
      assert.ok(city.buildings.some(b => b.id === person.homeId && b.kind === 'house'));
    }
  }
  const player = { ...start };
  function follow(x, y) {
    while (Math.hypot(x - player.x, y - player.y) > 1) {
      const dx = x - player.x, dy = y - player.y;
      const length = Math.hypot(dx, dy);
      const before = { ...player };
      movePlayer(player, dx / length, dy / length, Math.min(5, length) / settings.player.speed,
        field, settlementBuildings(simulation));
      assert.notDeepEqual(player, before, 'route must remain open');
    }
  }
  follow(west.x, west.y);
  follow(west.center.door.x, west.center.door.y);
  follow(west.x, west.y);
  follow(west.x, 2400);
  follow(east.x, 2400);
  follow(east.x, east.y);
  follow(east.center.door.x, east.center.door.y);
  assert.equal(modeFor(east, player), 'near');
  assert.equal(modeFor(east, start), 'far');
  const before = { ...player };
  movePlayer(player, 0, -1, 0.2, field, settlementBuildings(simulation));
  assert.deepEqual(player, before, 'government building blocks entrance into the footprint');
  follow(east.x, east.y);
  follow(east.x, 2400);
  follow(south.x, 2400);
  follow(south.x, south.arrival.y + 36);
  for (const facility of south.facilities) {
    follow(facility.door.x, south.arrival.y + 36);
    follow(facility.door.x, facility.door.y);
    follow(facility.door.x, south.arrival.y + 36);
  }
  follow(south.x, south.arrival.y + 36);
  follow(south.x, south.y);
  follow(south.center.door.x, south.center.door.y);
  assert.equal(modeFor(south, player), 'near');
  // The junction has three connected branches on the actual rendered tile grid.
  const tile = settings.tile;
  const tileCenter = coordinate => Math.floor(coordinate / tile) * tile + tile / 2;
  const junctionY = 3440;
  const westRoadX = tileCenter(west.x);
  const eastRoadX = tileCenter(east.x);
  for (let y = tileCenter(west.y); y <= tileCenter(south.y); y += tile) {
    assert.equal(terrainAt(westRoadX, y), 'road', `western road at ${y}`);
  }
  for (let x = westRoadX; x <= eastRoadX; x += tile) {
    assert.equal(terrainAt(x, junctionY), 'road', `eastbound road at ${x}`);
  }
  for (let y = junctionY; y <= tileCenter(east.y); y += tile) {
    assert.equal(terrainAt(eastRoadX, y), 'road', `eastern approach at ${y}`);
  }
  follow(westRoadX, south.y);
  follow(westRoadX, junctionY);
  follow(eastRoadX, junctionY);
  follow(eastRoadX, east.y);
  follow(eastRoadX, junctionY);
  follow(westRoadX, junctionY);
  follow(westRoadX, west.y);
});

test('NATION-02: long-run quotas, capacity, parcels and exact event batching', () => {
  const jumped = createNationSimulation();
  const stepped = createNationSimulation();
  const horizon = 144_000;
  advanceNations(jumped, horizon);
  for (let minute = 1; minute <= horizon; minute += 559) advanceNations(stepped, minute);
  advanceNations(stepped, horizon);
  assert.deepEqual(copy(jumped), copy(stepped));
  for (const nation of jumped.nations) {
    const [city] = nation.cities;
    assert.equal(count(city, 'house'), 20);
    assert.equal(city.residents.length, 20);
    assert.equal(count(city, 'warehouse'), config.warehouse.max);
    assert.equal(new Set(city.residents.map(p => p.id)).size, 20);
    assert.ok(nation.stock.food > 0);
    assert.ok(nation.stock.wood + nation.stock.food <= capacity(nation));
    for (const [index, a] of city.buildings.entries()) {
      assert.notEqual(terrainAt(a.x + a.w / 2, a.y + a.h / 2), 'road');
      for (const b of city.buildings.slice(index + 1)) {
        assert.ok(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
      }
    }
  }
});

test('NATION-03: midnight and lodging advance once per elapsed day, including food shortages', () => {
  const midnight = firstMinuteOfDay(gameDay(0) + 1);
  const simulation = createNationSimulation(midnight - 1);
  const [nation, hungry] = simulation.nations;
  nation.stock.food = 15;
  hungry.stock.food = 1;
  advanceNations(simulation, midnight);
  assert.equal(nation.stock.food, 5);
  assert.equal(hungry.stock.food, 0);
  assert.equal(hungry.cities[0].residents.length, 5);
  advanceNations(simulation, midnight);
  assert.equal(nation.stock.food, 5);
  const morning = nextMorningMinute(midnight);
  advanceNations(simulation, morning);
  assert.equal(nation.lastDay, gameDay(morning));
  assert.ok(hungry.stock.food > 0);
});

test('NATION-04: reserved cargo, capacity recovery and distant city arrival survive save/load', () => {
  const original = createNationSimulation();
  let snapshot;
  for (let time = 1; time < 200; time++) {
    advanceNations(original, time);
    const city = original.nations[1].cities[0];
    if (city.project && city.residents.some(p => p.carrying)) {
      snapshot = copy(original);
      break;
    }
  }
  assert.ok(snapshot);
  const restored = restoreNations(snapshot, snapshot.minute);
  assert.deepEqual(copy(restored), snapshot);
  const [city] = restored.nations[1].cities;
  assert.equal(modeFor(city, start), 'far');
  assert.equal(modeFor(city, city), 'near');
  for (const person of city.residents) {
    const point = residentPosition(city, person, restored.minute + 0.5);
    assert.ok(Number.isFinite(point.x) && Number.isFinite(point.y));
  }
  advanceNations(original, 2000);
  advanceNations(restored, 2000);
  assert.deepEqual(copy(restored), copy(original));

  const full = createNationSimulation();
  full.nations[0].stock = { wood: 0, food: 120 };
  advanceNations(full, 10_000);
  const [nation] = full.nations;
  assert.ok(count(nation.cities[0], 'warehouse') > 1);
  assert.equal(count(nation.cities[0], 'house'), 20);
  assert.ok(nation.cities[0].residents.length < 20);
  assert.ok(nation.stock.wood + nation.stock.food <= capacity(nation));
  snapshot.nations[1].stock.wood = 1000;
  assert.throws(() => restoreNations(snapshot, snapshot.minute), /Invalid nation simulation/);
});

test('NATION-05: all city facilities work independently and persisted city state restores', () => {
  assert.equal(buildings.length, 15);
  assert.equal(inTown({ x: 1112, y: 800 }), false);
  assert.deepEqual(start, nationLayouts[0].arrival);
  for (const city of nationLayouts) {
    assert.deepEqual(city.facilities.map(b => b.kind), ['inn', 'goods-shop', 'weapon-shop', 'guild', 'trade-post']);
    for (const facility of city.facilities) {
      assert.ok(inTown(facility.door));
      const player = { ...facility.door };
      movePlayer(player, 0, -1, 0.2, field);
      assert.deepEqual(player, facility.door);
    }
  }
  assert.equal(Object.keys(innDoors).length, 3);
  const state = {
    area: field, nations: createNationSimulation(), gold: 50, guilds: new Map(),
    player: { ...start, level: 1, experience: 0, hp: 100, mp: 100, weaponId: null, cooldown: 0,
      pendingPoison: 0, recoveryCooldown: 0, inventory: new Map(), armor: new Map(), skills: createSkills() },
    harvest: null,
    shopStock: createShopStock(),
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, startingShopGold])),
  };
  const easternShop = nationLayouts[1].facilities.find(b => b.kind === 'weapon-shop').id;
  assert.ok(buyItem(state, easternShop, 'iron-dagger'));
  assert.equal(state.shopGold[easternShop], 110);
  assert.equal(state.shopGold['weapon-shop'], 100);
  for (const id of Object.keys(guildDoors)) refreshGuild(state, id, gameDay(0));
  assert.equal(state.guilds.size, 3);
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const current = makeSave(state, areaStates, 0);
  current.exploredChunks = [7, 29];
  const restored = restoreSave(current);
  assert.deepEqual(restored.shopGold, state.shopGold);
  assert.deepEqual(restored.guilds, state.guilds);
  assert.deepEqual(restored.exploredChunks, new Set([7, 29]));
  assert.deepEqual([restored.player.x, restored.player.y], [start.x, start.y]);
  for (const [i, nation] of restored.nations.nations.entries()) {
    assert.deepEqual(nation.stock, state.nations.nations[i].stock);
    assert.equal(nation.cities[0].residents.length, state.nations.nations[i].cities[0].residents.length);
    assert.equal(nation.treasury, config.initialTreasury);
  }
});

test('NATION-06: player and residents compete for the same fruit and timber', () => {
  const nations = createNationSimulation();
  const nation = nations.nations[0];
  nation.stock.food = 0;
  advanceNations(nations, 1);
  const city = nation.cities[0];
  const worker = city.residents.find(person => person.action === 'gatherFood');
  const fruit = city.sources.find(source => source.id === worker.targetId);
  const state = { nations, player: { ...fruit, inventory: new Map() }, harvest: null };
  assert.equal(updateTrees(state, 0.6), null);
  assert.deepEqual(updateTrees(state, 0.4), { itemId: 'apple', quantity: 1 });
  assert.equal(fruit.remaining, 7);
  const partial = restoreNations(copy(nations), 1);
  assert.equal(partial.nations[0].cities[0].sources.find(s => s.id === fruit.id).remaining, 7);
  for (let i = 2; i <= 8; i++) {
    assert.deepEqual(updateTrees(state, 1), { itemId: 'apple', quantity: 1 });
    assert.equal(state.player.inventory.get('apple'), i);
    assert.equal(fruit.remaining, 8 - i);
  }
  assert.equal(fruit.readyAt, 26);
  assert.equal(updateTrees(state, 1), null);
  const restored = restoreNations(copy(nations), 1);
  assert.equal(restored.nations[0].cities[0].sources.find(s => s.id === fruit.id).readyAt, 26);
  advanceNations(nations, worker.task.end);
  assert.equal(worker.carrying, null, 'a resident cannot deliver fruit already picked by the player');
  assert.equal(fruit.readyAt, 26);

  const timber = city.sources.find(s => s.kind === 'wood' && s.readyAt <= nations.minute);
  Object.assign(state.player, timber);
  assert.equal(updateTrees(state, 1), null);
  assert.deepEqual(updateTrees(state, 1), { itemId: 'wood', quantity: 1 });
  assert.equal(state.player.inventory.get('wood'), 1);
  assert.equal(timber.remaining, 7);
  for (let i = 2; i <= 8; i++) assert.deepEqual(updateTrees(state, 2), { itemId: 'wood', quantity: 1 });
  assert.equal(timber.readyAt, nations.minute + 30);
  assert.equal(updateTrees(state, 2), null);

  const separate = createNationSimulation();
  const other = separate.nations[0];
  other.stock.food = 0;
  advanceNations(separate, 1);
  const otherCity = other.cities[0];
  const picker = otherCity.residents.find(p => p.action === 'gatherFood');
  const hungryTree = otherCity.sources.find(source => source.id === picker.targetId);
  const secondPlayer = { nations: separate, player: { ...hungryTree, inventory: new Map() }, harvest: null };
  assert.deepEqual(updateTrees(secondPlayer, 1), { itemId: 'apple', quantity: 1 });
  const arrival = picker.task.startWork;
  const timberWorker = otherCity.residents.find(person => person.action === 'gatherWood');
  if (timberWorker) assert.ok(Math.abs(timberWorker.task.end - timberWorker.task.startWork - 1.6) < 1e-8);
  advanceNations(separate, arrival + 0.79);
  assert.equal(picker.carrying, null);
  assert.equal(hungryTree.remaining, 7);
  for (let n = 1; n <= 7; n++) {
    advanceNations(separate, picker.task.end);
    assert.deepEqual(picker.carrying, { kind: 'food', quantity: n });
    assert.equal(hungryTree.remaining, 7 - n);
    assert.equal(picker.action, n < 7 ? 'gatherFood' : 'haul');
    assert.deepEqual(copy(restoreNations(copy(separate), separate.minute)), copy(separate));
  }
  assert.deepEqual(copy(restoreNations(copy(separate), separate.minute)), copy(separate));
  assert.equal(updateTrees(secondPlayer, 1), null, 'the resident already picked the fruit');
  const regrowth = hungryTree.readyAt;
  advanceNations(separate, regrowth);
  assert.deepEqual(updateTrees(secondPlayer, 1), { itemId: 'apple', quantity: 1 });
});

test('NATION-07: shop stock, overnight settlements, and saved inventories', () => {
  const player = { ...start, level: 1, experience: 0, hp: 100, mp: 100, weaponId: null, cooldown: 0,
    pendingPoison: 0, recoveryCooldown: 0, inventory: new Map([['apple', 3]]), armor: new Map(), skills: createSkills() };
  const state = { player, area: field, gold: 100, guilds: new Map(), harvest: null, shopStock: createShopStock(),
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, startingShopGold])) };
  assert.equal(buyItem(state, 'weapon-shop', 'iron-dagger'), true);
  assert.equal(buyItem(state, 'weapon-shop', 'iron-dagger'), false);
  assert.equal(state.shopStock['weapon-shop'].has('iron-dagger'), false);
  for (let i = 0; i < 3; i++) assert.equal(sellItem(state, 'goods-shop', 'apple'), true);
  assert.equal(state.shopStock['goods-shop'].get('apple'), 3);
  assert.equal(buyItem(state, 'goods-shop', 'apple'), true);
  assert.equal(state.shopStock['goods-shop'].get('apple'), 2);

  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const save = makeSave(state, areaStates, 0);
  const reloaded = restoreSave(JSON.parse(JSON.stringify(save)));
  assert.deepEqual(reloaded.shopStock, state.shopStock);
  const damaged = structuredClone(save);
  damaged.shopStock['goods-shop'].push(['apple', 0]);
  assert.throws(() => restoreSave(damaged));

  const nation = reloaded.nations.nations[0];
  const settle = (owner, day, finance) => settleShops(reloaded, owner, day, finance);
  advanceNations(reloaded.nations, firstMinuteOfDay(gameDay(0) + 1), false, settle);
  assert.equal(reloaded.shopGold['weapon-shop'], 105);
  assert.equal(reloaded.shopGold['goods-shop'], 103);
  assert.deepEqual(reloaded.shopStock, createShopStock());
  assert.deepEqual([nation.finance.bought, nation.finance.supplied], [4, 5]);
  const savedBalance = nation.treasury;
  advanceNations(reloaded.nations, reloaded.nations.minute, true, settle);
  assert.equal(nation.treasury, savedBalance);

  // Insufficient cash leaves shortages and preserves the store balance.
  buyItem(reloaded, 'weapon-shop', 'iron-dagger');
  reloaded.shopGold['weapon-shop'] = 1;
  advanceNations(reloaded.nations, firstMinuteOfDay(gameDay(0) + 2), false, settle);
  assert.equal(reloaded.shopGold['weapon-shop'], 1);
  assert.equal(reloaded.shopStock['weapon-shop'].has('iron-dagger'), false);
  const overnightSave = makeSave({ ...reloaded, mobWorld: null }, areaStates, reloaded.nations.minute);
  const reload = restoreSave(overnightSave);
  assert.equal(reload.shopGold['weapon-shop'], 1);
  assert.equal(reload.shopStock['weapon-shop'].has('iron-dagger'), false);
});

test('NATION-08: current active building restores and invalid resident saves are rejected', () => {
  const simulation = createNationSimulation();
  advanceNations(simulation, 1);
  const snapshot = copy(simulation);
  const nation = snapshot.nations[0];
  assert.ok(nation.project);
  assert.deepEqual(copy(restoreNations(snapshot, snapshot.minute)), snapshot);
  for (const key of ['role', 'wanderUntil', 'gatherLimit', 'gatherGeneration']) {
    const damaged = structuredClone(snapshot);
    delete damaged.nations[0].residents[0][key];
    assert.throws(() => restoreNations(damaged, damaged.minute), /Invalid nation simulation/);
  }
  const damaged = structuredClone(snapshot);
  const worker = damaged.nations[0].residents.find(person => person.id === nation.project.workerId);
  worker.id = worker.id.replace(/-1$/, '-2');
  damaged.nations[0].project.workerId = worker.id;
  assert.throws(() => restoreNations(damaged, damaged.minute), /Invalid nation simulation/);
});

test('NATION-09: cross-border delivery persists, pays from its source and reports only once', () => {
  const day = gameDay(0);
  const [origin, ...others] = Object.keys(guildDoors);
  const state = {
    adventurers: createAdventurers(), area: field, nations: createNationSimulation(), gold: 10, guilds: new Map(),
    player: { ...start, level: 1, experience: 0, hp: 100, mp: 100, weaponId: null, cooldown: 0,
      pendingPoison: 0, recoveryCooldown: 0, inventory: new Map(), armor: new Map(), skills: createSkills() },
    harvest: null, shopStock: createShopStock(),
    shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, startingShopGold])),
  };
  const source = refreshGuild(state, origin, day);
  assert.equal(source.quests.length, 20);
  assert.equal(source.quests.filter(quest => quest.targets).length, 12);
  assert.equal(source.quests.filter(quest => quest.material).length, 7);
  const delivery = source.quests[deliverySlot];
  assert.equal(delivery.reward, 50);
  assert.ok(others.includes(delivery.deliveryTo));
  assert.equal(reportQuest(state, delivery.deliveryTo, delivery), false);
  assert.ok(acceptQuest(state, origin, delivery, 0));
  assert.equal(reportQuest(state, origin, delivery), false);
  assert.equal(reportQuest(state, others.find(id => id !== delivery.deliveryTo), delivery), false);

  const clock = 1440;
  advanceNations(state.nations, clock, true);
  refreshGuild(state, origin, gameDay(clock));
  assert.equal(source.quests[deliverySlot], delivery);
  const destination = refreshGuild(state, delivery.deliveryTo, gameDay(clock));
  const [npc] = state.adventurers.individuals;
  const npcDelivery = destination.quests[deliverySlot];
  assert.ok(acceptQuest(state, delivery.deliveryTo, npcDelivery, clock, npc));
  const areaStates = new Map(areas.map(area => [area, { encounters: createEncounters(area.spawns), lootDrops: [] }]));
  const saved = makeSave(state, areaStates, clock);
  const bad = structuredClone(saved);
  bad.guilds.find(([id]) => id === origin)[1].quests[deliverySlot].deliveryTo = origin;
  assert.throws(() => restoreSave(bad), /Invalid save data/);

  const incorrectFunding = structuredClone(saved);
  incorrectFunding.guilds[0][1].gold--;
  assert.throws(() => restoreSave(incorrectFunding), /Invalid save data/);
  const expired = structuredClone(saved);
  expired.guilds[0][1].quests[deliverySlot].deadline = clock;
  assert.throws(() => restoreSave(expired), /Invalid save data/);
  const missingActor = structuredClone(saved);
  missingActor.guilds[1][1].quests[deliverySlot].assignee = state.adventurers.nextId;
  assert.throws(() => restoreSave(missingActor), /Invalid save data/);
  const duplicateAssignment = structuredClone(saved);
  duplicateAssignment.guilds[0][1].quests[deliverySlot].assignee = npc.id;
  assert.throws(() => restoreSave(duplicateAssignment), /Invalid save data/);

  const restored = restoreSave(saved);
  assert.equal(restored.guilds.get(delivery.deliveryTo).quests[deliverySlot].assignee, npc.id);
  assert.equal(restored.guilds.get(delivery.deliveryTo).quests[deliverySlot].deadline, clock + questDuration);
  const restoredSource = restored.guilds.get(origin);
  const active = restoredSource.quests[deliverySlot];
  assert.equal(active.status, 'active');
  assert.ok(reportQuest(restored, active.deliveryTo, active));
  assert.equal(restored.gold, 60);
  assert.equal(restored.player.inventory.size, 0);
  assert.equal(restoredSource.gold, source.gold - 50);
  assert.equal(restored.guilds.get(active.deliveryTo).gold, destination.gold);
  assert.equal(reportQuest(restored, active.deliveryTo, active), false);

  const reported = restoreSave(makeSave(restored, areaStates, clock));
  const reportedDelivery = reported.guilds.get(origin).quests[deliverySlot];
  assert.equal(reportedDelivery.status, 'reported');
  assert.equal(reportQuest(reported, reportedDelivery.deliveryTo, reportedDelivery), false);
  assert.notEqual(refreshGuild(reported, origin, gameDay(clock + 1440)).quests[deliverySlot].id, delivery.id);
});

test('NATION-10: each guild permits five simultaneous player jobs, including outbound delivery', () => {
  const state = { nations: createNationSimulation(), guilds: new Map(), gold: 10, player: { inventory: new Map() } };
  const day = gameDay(0);
  const ids = Object.keys(guildDoors);
  for (const id of ids) {
    const board = refreshGuild(state, id, day);
    assert.equal(board.quests.length, 20);
    assert.equal(new Set(board.quests.map(quest => quest.id)).size, 20);
    const accepted = [board.quests[deliverySlot], ...board.quests.slice(0, 4)];
    for (const quest of accepted) assert.ok(acceptQuest(state, id, quest, 0));
    const reserve = board.gold;
    assert.equal(acceptQuest(state, id, board.quests[19], 0), false);
    assert.equal(board.gold, reserve);
    refreshGuild(state, id, day + 1);
    assert.ok(accepted.every(quest => board.quests.includes(quest)));
    assert.equal(acceptQuest(state, id, board.quests[19], 1440), false);
  }
  const [source] = ids;
  const sourceBoard = state.guilds.get(source);
  const delivery = sourceBoard.quests[deliverySlot];
  assert.ok(reportQuest(state, delivery.deliveryTo, delivery));
  assert.equal(acceptQuest(state, delivery.deliveryTo, state.guilds.get(delivery.deliveryTo).quests[19], 1440), false);
  assert.ok(acceptQuest(state, source, sourceBoard.quests[19], 1440));
});

test('NATION-11: a home completed before midnight stays empty; births follow all settlements once', () => {
  const simulation = createNationSimulation();
  const midnight = firstMinuteOfDay(gameDay(0) + 1);
  advanceNations(simulation, midnight - 1);
  const before = simulation.nations.map(nation => nation.cities[0].residents.length);
  for (const nation of simulation.nations) {
    assert.equal(nation.cities[0].residents.length, 5);
    assert.ok(count(nation.cities[0], 'house') > 5);
  }
  let calls = 0;
  advanceNations(simulation, midnight, false, undefined, (nations, time) => {
    calls++;
    assert.equal(time, midnight);
    nations.forEach((nation, i) => assert.equal(nation.finance.base, before[i] * 2));
    assert.deepEqual(nations.map(nation => nation.cities[0].residents.length), before);
  });
  advanceNations(simulation, midnight, true, undefined, () => calls++);
  assert.equal(calls, 1);
  advanceNations(simulation, midnight + 6 * 1440);
  assert.ok(simulation.nations.some(nation => nation.cities[0].residents.length > 5));
});

test('NATION-12: conversion uses population tiers and releases the selected home at the current position', () => {
  for (const [size, normal, shortage] of [[9, 0, 0], [10, 0.002, 0.01], [14, 0.002, 0.01],
    [15, 0.005, 0.03], [19, 0.005, 0.03], [20, 0.01, 0.05]]) {
    assert.equal(conversionChance(size, false), normal);
    assert.equal(conversionChance(size, true), shortage);
  }
  for (const [available, roll, profession] of [[0, 0.69, 'adventurers'], [0, 0.7, 'merchants'],
    [6, 0.49, 'adventurers'], [6, 0.5, 'merchants'], [7, 0.29, 'adventurers'], [7, 0.3, 'merchants']]) {
    const state = { nations: createNationSimulation(), mobWorld: createMobWorld(0),
      adventurers: createAdventurers(), merchants: createMerchants() };
    const [nation] = state.nations.nations;
    const city = nation.cities[0];
    advanceNations(state.nations, 30 * 1440);
    assert.ok(city.residents.length >= 10);
    const general = city.residents.filter(actor => actor.role === 'general');
    general.forEach(actor => Object.assign(actor, { action: 'gatherWood' }));
    const eligible = general.at(-1);
    Object.assign(eligible, { action: 'idle', task: null, carrying: null });
    const before = city.residents.length;
    const treasury = nation.treasury;
    const group = state[profession];
    const nextId = group.nextId;
    if (available === 7) state.adventurers.individuals.push({ ...state.adventurers.individuals[0] });
    else state.adventurers.individuals.length = available;
    const draw = (_, minute, purpose) => purpose === 'convert-profession' ? roll : 0;
    convertResidents(state, [nation], 30 * 1440, draw);
    const converted = group.individuals.at(-1);
    assert.equal(converted.id, nextId);
    assert.deepEqual([converted.x, converted.y], [eligible.x, eligible.y]);
    assert.equal(converted.level, 1);
    assert.equal(converted.gold, profession === 'adventurers' ? settings.currency.startingGold : 500);
    assert.equal(city.residents.length, before - 1);
    assert.ok(city.residents.every(actor => actor.homeId !== eligible.homeId));
    assert.equal(nation.treasury, treasury);
  }
});
