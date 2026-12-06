import assert from 'node:assert/strict';
import test from 'node:test';
import { dungeonData } from '../game/src/dungeon-data.js?v=90';
import { blockedDungeonTile, dungeonFloors, dungeons, portalAt, unlockReturnDoor } from '../game/src/dungeons.js?v=90';
import { createEncounters, updateCombat } from '../game/src/combat.js?v=90';
import { createSkills } from '../game/src/skills.js?v=90';
import { enemyTypes, settings } from '../game/src/settings.js?v=90';
import { field, inTown, movePlayer } from '../game/src/world.js?v=90';

const { tile } = settings;
const roomFor = area => ({ encounters: createEncounters(area.spawns) });
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function reachable(area, origin, room, day) {
  const pending = [origin];
  const seen = new Set(pending.map(({ x, y }) => `${x},${y}`));
  const blocked = (x, y) => blockedDungeonTile(area, x, y, room, day);
  for (const point of pending) {
    for (const [dx, dy] of directions) {
      const next = { x: point.x, y: point.y };
      for (let step = 0; step < 4; step++) {
        movePlayer(next, dx, dy, tile / (4 * settings.player.speed), area, [], blocked);
      }
      const key = `${next.x},${next.y}`;
      if (next.x !== point.x + dx * tile || next.y !== point.y + dy * tile || seen.has(key)) continue;
      seen.add(key);
      pending.push(next);
    }
  }
  return ({ x, y }) => seen.has(`${x},${y}`);
}

test('DUNGEON-01: all authored floors are reachable through the correct stairways and gates', () => {
  assert.equal(dungeons.length, 20);
  assert.equal(new Set(dungeonFloors.map(area => area.id)).size, 40);
  assert.equal(new Set(dungeons.map(({ entrance }) => `${entrance.x},${entrance.y}`)).size, 20);
  assert.equal(new Set(dungeonData.map(data => JSON.stringify(data.appearance))).size, 20);
  const expectedRegular = { 'dungeon-010': [12, 13], 'dungeon-011': [9, 10] };
  for (const dungeon of dungeons) {
    const [upper, lower] = dungeon.floors;
    const u = roomFor(upper);
    const l = roomFor(lower);
    const day = 1;
    assert.equal(inTown(dungeon.entrance), false, dungeon.id);
    const approach = { x: dungeon.entrance.x - tile, y: dungeon.entrance.y };
    for (let step = 0; step < 4; step++) movePlayer(approach, 1, 0, tile / (4 * settings.player.speed));
    assert.deepEqual(approach, dungeon.entrance);
    assert.equal(portalAt(field, dungeon.entrance).target, upper);
    for (const floor of dungeon.floors) {
      assert.equal(floor.tiles.length, 32);
      assert.ok(floor.tiles.every(row => /^[#.SDU+]{32}$/.test(row)));
      const regular = expectedRegular[dungeon.id]?.[floor === upper ? 0 : 1] ?? 3;
      assert.equal(floor.spawns.length, regular + Number(floor === lower));
      assert.equal(new Set(floor.spawns.map(({ x, y }) => `${x},${y}`)).size, floor.spawns.length);
      for (const spawn of floor.spawns) assert.ok(enemyTypes[spawn.kind]);
      for (const portal of floor.portals.filter(portal => portal.kind)) {
        const reverse = portalAt(portal.target, portal.arrival);
        assert.equal(reverse.target, floor);
        assert.equal(reverse.kind, portal.kind);
        assert.deepEqual(reverse.arrival, { x: portal.x, y: portal.y });
      }
    }

    const entry = dungeon.portal.arrival;
    const normal = upper.portals.find(portal => portal.kind === 'normal');
    const returnStair = upper.portals.find(portal => portal.kind === 'return');
    const lowerReturn = lower.portals.find(portal => portal.kind === 'return');
    const boss = l.encounters.find(encounter => encounter.home.boss);
    const upperReach = reachable(upper, entry, u, day);
    const lowerReach = reachable(lower, normal.arrival, l, day);
    assert.ok(upperReach(normal), dungeon.id);
    assert.ok(!upperReach(returnStair), dungeon.id);
    assert.ok(upper.spawns.every(upperReach), dungeon.id);
    assert.ok(lower.spawns.every(lowerReach), dungeon.id);
    assert.ok(!lowerReach(lower.chest) && !lowerReach(lowerReturn), dungeon.id);
    boss.defeatedDay = day;
    const opened = reachable(lower, boss.home, l, day);
    assert.ok(opened(lower.chest) && opened(lowerReturn), dungeon.id);
    assert.equal(unlockReturnDoor(upper, u, entry, { x: -1, y: 0 }, day), false);
    assert.equal(unlockReturnDoor(upper, u, returnStair,
      { x: upper.returnDoor.x - returnStair.x, y: upper.returnDoor.y - returnStair.y }, day), true);
    assert.ok(reachable(upper, returnStair, u, day)(entry), dungeon.id);
    assert.ok(reachable(upper, entry, u, day)(returnStair), dungeon.id);
    assert.ok(!reachable(upper, entry, u, day + 1)(returnStair), dungeon.id);
    assert.ok(!reachable(lower, normal.arrival, l, day + 1)(lowerReturn), dungeon.id);
  }
});

test('DUNGEON-02: defeated regular enemies and bosses return the next day without resetting survivors', () => {
  const area = dungeons[0].floors[1];
  const room = roomFor(area);
  const state = {
    area, encounters: room.encounters, dungeonDay: 1, lootDrops: [], guilds: new Map(),
    player: { x: 0, y: 0, level: 1, experience: 0, hp: 100, mp: 100, weaponId: null, cooldown: 0, skills: createSkills(), armor: new Map() },
  };
  updateCombat(state, 0);
  const [ordinary, survivor] = state.encounters;
  const boss = state.encounters.find(({ home }) => home.boss);
  const survivorHp = --survivor.enemy.hp;
  for (const encounter of [boss, ordinary]) {
    encounter.enemy.hp = 1;
    Object.assign(state.player, { x: encounter.home.x, y: encounter.home.y, cooldown: 0 });
    updateCombat(state, 0);
    assert.equal(encounter.defeatedDay, 1);
    assert.equal(encounter.enemy, null);
  }
  Object.assign(state.player, { x: 0, y: 0 });
  updateCombat(state, 30);
  assert.equal(ordinary.enemy, null);
  assert.equal(boss.enemy, null);
  state.dungeonDay++;
  updateCombat(state, 0);
  assert.equal(survivor.enemy.hp, survivorHp);
  for (const encounter of [boss, ordinary]) {
    assert.equal(encounter.generation, 2);
    assert.deepEqual([encounter.enemy.x, encounter.enemy.y], [encounter.home.x, encounter.home.y]);
  }
});
