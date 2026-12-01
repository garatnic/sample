import { nearestInnRoute } from './inn-route.js?v=77';
import { settings } from './settings.js?v=77';
import { field, movePlayer } from './world.js?v=77';

export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const movementSteps = dt => Math.ceil(dt * settings.player.speed / settings.player.radius);

export function walkStep(actor, goal, dt, blockers) {
  const length = distance(actor, goal);
  if (length === 0) return;
  const angle = Math.atan2(goal.y - actor.y, goal.x - actor.x);
  const step = Math.min(dt, length / settings.player.speed);
  const { x, y } = actor;
  for (const offset of [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2]) {
    movePlayer(actor, Math.cos(angle + offset), Math.sin(angle + offset), step, field, blockers);
    if (actor.x !== x || actor.y !== y) return;
  }
}

export function walkRoute(actor, route, dt, blockers) {
  const steps = movementSteps(dt);
  for (let step = 0; step < steps && route.next < route.points.length; step++) {
    const point = route.points[route.next];
    walkStep(actor, point, dt / steps, blockers);
    if (distance(actor, point) < 1e-7) route.next++;
  }
}

export function visitRoute(actor, destinations, blockers, previousRoute) {
  if (previousRoute && destinations.includes(previousRoute.inn)
    && (blockers === previousRoute.blockers || (blockers.length === previousRoute.blockers.length
      && blockers.every((building, i) => building === previousRoute.blockers[i])))) return previousRoute;
  const route = nearestInnRoute(actor, destinations, blockers);
  if (route) route.blockers = blockers;
  return route;
}
