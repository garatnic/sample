import { buildings, field } from './world.js?v=55';
import { settings } from './settings.js?v=49';

function interior(point, box) {
  return point.x > box.left && point.x < box.right && point.y > box.top && point.y < box.bottom;
}

function intersects(from, to, box) {
  let enter = 0;
  let leave = 1;
  for (const [start, end, low, high] of [
    [from.x, to.x, box.left, box.right],
    [from.y, to.y, box.top, box.bottom],
  ]) {
    if (start === end) {
      if (start <= low || start >= high) return false;
      continue;
    }
    const first = (low - start) / (end - start);
    const last = (high - start) / (end - start);
    enter = Math.max(enter, Math.min(first, last));
    leave = Math.min(leave, Math.max(first, last));
    if (enter >= leave) return false;
  }
  return true;
}

export function nearestInnRoute(actor, inns, blockers) {
  const margin = settings.player.radius;
  const boxes = [...buildings, ...blockers].map(({ x, y, w, h }) => ({
    left: x - margin, right: x + w + margin, top: y - margin, bottom: y + h + margin,
  }));
  const usable = point => point.x >= margin && point.x <= field.width - margin
    && point.y >= margin && point.y <= field.height - margin && !boxes.some(box => interior(point, box));
  // A building can finish while an adventurer is standing on its plot.
  // Use the same outward-only allowance as field movement to leave it.
  const containing = boxes.filter(box => interior(actor, box));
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
      const route = nearestInnRoute(exit, inns, blockers);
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
  const visible = (from, to) => !boxes.some(box => intersects(from, to, box));
  const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // If the closest door by straight-line distance is clear, no detour can beat it.
  destinations.sort((a, b) => length(actor, a.door) - length(actor, b.door));
  if (!destinations.length) return null;
  const first = destinations[0];
  if (visible(actor, first.door)) return { inn: first, points: [first.door], next: 0 };

  const corners = boxes.flatMap(({ left, right, top, bottom }) => [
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
