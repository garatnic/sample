import { dungeonData } from './dungeon-data.js?v=73';
import { settings } from './settings.js?v=87';

const { tile } = settings;
const portalDistance = 14;
export const chestGold = 25;

function center([x, y]) {
  return { x: (x + 0.5) * tile, y: (y + 0.5) * tile };
}

const near = (a, b, radius = portalDistance) => Math.hypot(a.x - b.x, a.y - b.y) <= radius;

export const dungeons = dungeonData.map(data => {
  const entrance = center(data.worldTile);
  const floors = data.floors.map(floor => ({
    id: `${data.id}-b${floor.floor}`,
    dungeonId: data.id,
    name: data.name,
    label: `${data.name} · 地下${floor.floor}階`,
    background: data.background,
    appearance: data.appearance,
    terrain: floor.terrain,
    entrance,
    tiles: floor.tiles,
    width: floor.tiles[0].length * tile,
    height: floor.tiles.length * tile,
    returnDoor: floor.returnDoor && center(floor.returnDoor),
    bossGate: floor.bossGate && center(floor.bossGate),
    chest: floor.chest && center(floor.chest),
    portals: [],
    spawns: floor.spawns.map(({ slot, kind, tile }) => ({
      id: `${data.id}-b${floor.floor}-${slot}`, kind, ...center(tile), boss: slot === 'boss',
    })),
  }));
  floors[0].portals.push({ ...center(data.floors[0].entrance), label: '地上へ', target: null, arrival: entrance });
  for (const [key, endpoints] of Object.entries(data.connections)) {
    const label = key === 'return' ? '帰還階段' : '攻略階段';
    for (const [index, endpoint] of endpoints.entries()) {
      const other = endpoints[1 - index];
      floors[endpoint.floor - 1].portals.push({
        ...center([endpoint.x, endpoint.y]), label, kind: key, target: floors[other.floor - 1], arrival: center([other.x, other.y]),
      });
    }
  }
  return {
    id: data.id, name: data.name, floors, entrance,
    portal: { ...entrance, label: data.name, target: floors[0], arrival: center(data.floors[0].entrance) },
  };
});

export const dungeonFloors = dungeons.flatMap(dungeon => dungeon.floors);
const entrances = dungeons.map(dungeon => dungeon.portal);

export function portalAt(area, point) {
  return (area.portals ?? entrances).find(portal => near(point, portal)) ?? null;
}

function sameTile(x, y, point) {
  return point && Math.floor(x / tile) === Math.floor(point.x / tile)
    && Math.floor(y / tile) === Math.floor(point.y / tile);
}

export function bossDefeated(room, day) {
  const boss = room.encounters.find(encounter => encounter.home.boss);
  return boss?.defeatedDay === day;
}

export function blockedDungeonTile(area, x, y, room, day) {
  const cell = area.tiles[Math.floor(y / tile)]?.[Math.floor(x / tile)];
  return !cell || cell === '#'
    || (cell === '+' && room?.unlockedDay !== day)
    || (sameTile(x, y, area.bossGate) && !bossDefeated(room, day));
}

export function isDungeonWall(area, x, y) {
  const cell = area.tiles[Math.floor(y / tile)]?.[Math.floor(x / tile)];
  return !cell || cell === '#';
}

export function dungeonWalkable(area, x, y, radius, blocks, previous) {
  // Allow someone standing in a gate when it closes to step out.
  const minX = Math.floor((x - radius) / tile);
  const minY = Math.floor((y - radius) / tile);
  const maxX = Math.floor((x + radius) / tile);
  const maxY = Math.floor((y + radius) / tile);
  for (let row = minY; row <= maxY; row++) {
    for (let column = minX; column <= maxX; column++) {
      const cx = (column + 0.5) * tile;
      const cy = (row + 0.5) * tile;
      if (!blocks(cx, cy)) continue;
      if (previous && !isDungeonWall(area, cx, cy)) {
        const extent = tile / 2 + radius;
        const depth = (px, py) => Math.min(extent - Math.abs(px - cx), extent - Math.abs(py - cy));
        if (depth(previous.x, previous.y) > 0 && (sameTile(previous.x, previous.y, { x: cx, y: cy })
          || depth(x, y) <= depth(previous.x, previous.y))) continue;
      }
      return false;
    }
  }
  return true;
}

export function clearDungeonLine(a, b, blocks) {
  const steps = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) / (tile / 4));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    if (blocks(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)) return false;
  }
  return true;
}

export function unlockReturnDoor(area, room, player, direction, day) {
  if (!area.returnDoor || room.unlockedDay === day) return false;
  const stair = area.portals.find(portal => portal.kind === 'return');
  if (!near(player, stair, tile / 2)) return false;
  const towardDoor = (area.returnDoor.x - player.x) * direction.x + (area.returnDoor.y - player.y) * direction.y;
  if (towardDoor <= 0) return false;
  room.unlockedDay = day;
  return true;
}
