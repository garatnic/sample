import { buildings, field } from './world.js?v=89';
import { settings } from './settings.js?v=89';

function interior(point, box) {
  return point.x > box.left && point.x < box.right && point.y > box.top && point.y < box.bottom;
}

function intersects(from, to, box) {
  let enter = 0;
  let leave = 1;
  if (from.x === to.x) {
    if (from.x <= box.left || from.x >= box.right) return false;
  } else {
    const first = (box.left - from.x) / (to.x - from.x);
    const last = (box.right - from.x) / (to.x - from.x);
    enter = Math.max(enter, Math.min(first, last));
    leave = Math.min(leave, Math.max(first, last));
    if (enter >= leave) return false;
  }
  if (from.y === to.y) return from.y > box.top && from.y < box.bottom;
  const first = (box.top - from.y) / (to.y - from.y);
  const last = (box.bottom - from.y) / (to.y - from.y);
  return Math.max(enter, Math.min(first, last)) < Math.min(leave, Math.max(first, last));
}

function obstacleTree(boxes) {
  if (boxes.length <= 4) return { boxes };
  const bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const box of boxes) {
    bounds.left = Math.min(bounds.left, box.left);
    bounds.right = Math.max(bounds.right, box.right);
    bounds.top = Math.min(bounds.top, box.top);
    bounds.bottom = Math.max(bounds.bottom, box.bottom);
  }
  const center = bounds.right - bounds.left >= bounds.bottom - bounds.top
    ? box => box.left + box.right : box => box.top + box.bottom;
  const ordered = [...boxes].sort((a, b) => center(a) - center(b));
  const middle = Math.floor(ordered.length / 2);
  return { bounds, left: obstacleTree(ordered.slice(0, middle)), right: obstacleTree(ordered.slice(middle)) };
}

function anyObstacle(tree, matches) {
  if (tree.boxes) return tree.boxes.some(matches);
  return matches(tree.bounds) && (anyObstacle(tree.left, matches) || anyObstacle(tree.right, matches));
}

const routeGeometry = new WeakMap();
function prepareGeometry(blockers) {
  const cached = routeGeometry.get(blockers);
  if (cached) return cached;
  const margin = settings.player.radius;
  const boxes = [...buildings, ...blockers].map(({ x, y, w, h }) => ({
    left: x - margin, right: x + w + margin, top: y - margin, bottom: y + h + margin,
  }));
  const tree = obstacleTree(boxes);
  const contains = point => anyObstacle(tree, box => interior(point, box));
  const usable = point => point.x >= margin && point.x <= field.width - margin
    && point.y >= margin && point.y <= field.height - margin && !contains(point);
  const geometry = { boxes, contains, usable, visible: (from, to) => !anyObstacle(tree, box => intersects(from, to, box)) };
  // Settlement snapshots are replaced when construction completes.
  if (Object.isFrozen(blockers)) routeGeometry.set(blockers, geometry);
  return geometry;
}

export function nearestInnRoute(actor, inns, blockers) {
  return findRoute(actor, inns, prepareGeometry(blockers));
}

function findRoute(actor, inns, geometry) {
  const { boxes, contains, usable, visible } = geometry;
  // A building can finish while an adventurer is standing on its plot.
  // Use the same outward-only allowance as field movement to leave it.
  const containing = contains(actor) ? boxes.filter(box => interior(actor, box)) : [];
  if (containing.length) {
    const exits = containing.flatMap(({ left, right, top, bottom }) => [
      { x: left, y: actor.y }, { x: right, y: actor.y },
      { x: actor.x, y: top }, { x: actor.x, y: bottom },
    ]).filter(point => usable(point) && boxes.every(box => {
      if (!intersects(actor, point, box)) return true;
      if (!interior(actor, box)) return false;
      const depth = Math.min(actor.x - box.left, box.right - actor.x, actor.y - box.top, box.bottom - actor.y);
      return (point.x < actor.x && actor.x - box.left === depth)
        || (point.x > actor.x && box.right - actor.x === depth)
        || (point.y < actor.y && actor.y - box.top === depth)
        || (point.y > actor.y && box.bottom - actor.y === depth);
    }));
    let best = null;
    let shortest = Infinity;
    for (const exit of exits) {
      const route = findRoute(exit, inns, geometry);
      if (!route) continue;
      let from = actor;
      let total = 0;
      for (const point of [exit, ...route.points]) {
        total += Math.hypot(from.x - point.x, from.y - point.y);
        from = point;
      }
      if (total < shortest) {
        shortest = total;
        best = { ...route, points: [exit, ...route.points] };
      }
    }
    return best;
  }
  const destinations = inns.filter(inn => usable(inn.door));
  const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // If the closest door by straight-line distance is clear, no detour can beat it.
  destinations.sort((a, b) => length(actor, a.door) - length(actor, b.door));
  if (!destinations.length) return null;
  const first = destinations[0];
  if (visible(actor, first.door)) return { inn: first, points: [first.door], next: 0 };

  const corners = geometry.corners ??= boxes.flatMap(({ left, right, top, bottom }) => [
    { x: left, y: top }, { x: left, y: bottom }, { x: right, y: top }, { x: right, y: bottom },
  ]).filter(usable);
  const points = [actor, ...destinations.map(inn => inn.door), ...corners];
  const distances = points.map(() => Infinity);
  const previous = points.map(() => -1);
  const visited = new Set();
  distances[0] = 0;
  while (true) {
    let current = -1;
    for (let i = 0; i < points.length; i++) {
      if (!visited.has(i) && distances[i] < (current < 0 ? Infinity : distances[current])) current = i;
    }
    if (current < 0) return null;
    if (current > 0 && current <= destinations.length) {
      const path = [];
      for (let index = current; index !== 0; index = previous[index]) path.push(points[index]);
      return { inn: destinations[current - 1], points: path.reverse(), next: 0 };
    }
    visited.add(current);
    for (let i = 1; i < points.length; i++) {
      if (visited.has(i)) continue;
      const candidate = distances[current] + length(points[current], points[i]);
      if (candidate >= distances[i] || !visible(points[current], points[i])) continue;
      distances[i] = candidate;
      previous[i] = current;
    }
  }
}
