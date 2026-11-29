import { animalTypes, mobTypes, settings } from './settings.js?v=49';
import { field } from './world.js?v=55';
import { nationLayouts } from './nation-layout.js?v=53';
import { settlementBuildings } from './nation-simulation.js?v=69';
import { shopPrice, buyItem, sellItem } from './shop.js?v=69';
import { mobsIn } from './mob-world.js?v=70';
import { physicalDamage } from './combat.js?v=70';
import { advanceRecovery } from './recovery.js?v=69';
import { maxHealth } from './growth.js?v=49';
import { maxMp } from './consumables.js?v=69';
import { gameDay, nextMorningMinute } from './clock.js?v=34';
import { distance, visitRoute, walkRoute } from './free-npc-movement.js?v=69';

const perTown = 2;
export const cargoLimit = 50;
const startingGold = 500;
const arrival = 12;
const fleeRange = 80;
const routes = new WeakMap();
const towns = nationLayouts.map(({ id, facilities }) => ({
  id, post: facilities.find(building => building.kind === 'trade-post'),
  inn: facilities.find(building => building.kind === 'inn'),
}));
const inns = towns.map(town => town.inn);
export const merchantPosts = new Set(towns.map(town => town.post.id));
export const merchantCount = towns.length * perTown;

function spawn(id, town) {
  return {
    id, ...town.post.door, gold: startingGold, inventory: new Map(),
    hp: maxHealth(1), level: 1, mp: maxMp, recoveryCooldown: 0,
    postId: town.post.id, waitDay: null, innId: null, sleepUntil: null,
  };
}

export function createMerchants() {
  const individuals = towns.flatMap((town, index) =>
    Array.from({ length: perTown }, (_, slot) => spawn(index * perTown + slot + 1, town)));
  return { nextId: individuals.length + 1, individuals };
}

export function moveMerchants(group, dt, blockers) {
  for (const actor of group.individuals) {
    const route = routes.get(actor);
    if (route && actor.sleepUntil === null) walkRoute(actor, route, dt, blockers);
  }
}

function marketsFor(nations) {
  return towns.map(({ id, post }) => ({ post, nation: nations.find(nation => nation.id === id) }));
}

function buyPlan(actor, source, markets, blockers) {
  let best = null;
  for (const market of markets) {
    if (market === source) continue;
    for (const [id, count] of source.nation.trade.stock) {
      const price = shopPrice(source.post.id, id, true);
      const resale = shopPrice(market.post.id, id, false);
      if (resale <= price) continue;
      const quantity = Math.min(cargoLimit, count, Math.floor(actor.gold / price),
        Math.floor(market.nation.treasury / resale));
      const profit = quantity * (resale - price);
      if (profit <= (best?.profit ?? 0)) continue;
      if (!visitRoute(source.post.door, [market.post], blockers, null)) continue;
      best = { id, quantity, profit, post: market.post };
    }
  }
  return best;
}

function saleValue(actor, { nation, post }) {
  let balance = nation.treasury;
  // Prefer the best tariff first when the destination cannot fund all items.
  const cargo = [...actor.inventory].sort(([a], [b]) => shopPrice(post.id, b, false) - shopPrice(post.id, a, false));
  for (const [id, count] of cargo) {
    const price = shopPrice(post.id, id, false);
    balance -= price * Math.min(count, Math.floor(balance / price));
  }
  return nation.treasury - balance;
}

function transact(state, actor, post, plan) {
  const customer = { ...state, player: actor, gold: actor.gold };
  if (plan) {
    for (let i = 0; i < plan.quantity && buyItem(customer, post.id, plan.id); i++) {}
  } else {
    const cargo = [...actor.inventory.keys()].sort((a, b) => shopPrice(post.id, b, false) - shopPrice(post.id, a, false));
    for (const id of cargo) while (sellItem(customer, post.id, id)) {}
  }
  actor.gold = customer.gold;
}

function trade(state, actor, markets, day, blockers, previousRoute) {
  const market = markets.find(({ post }) => post.id === actor.postId);
  const atPost = distance(actor, market.post.door) <= arrival;
  if (!atPost) {
    const route = visitRoute(actor, [market.post], blockers, previousRoute);
    if (route) routes.set(actor, route);
    return;
  }
  if (actor.waitDay === day) return;
  if (actor.inventory.size) {
    transact(state, actor, market.post);
    if (actor.inventory.size) {
      const choices = markets.filter(candidate => candidate !== market)
        .map(candidate => ({ post: candidate.post, value: saleValue(actor, candidate) }))
        .filter(candidate => candidate.value > 0).sort((a, b) => b.value - a.value);
      for (const { post } of choices) {
        const route = visitRoute(actor, [post], blockers, null);
        if (!route) continue;
        actor.postId = post.id;
        routes.set(actor, route);
        return;
      }
    } else {
      return;
    }
  } else {
    const plan = buyPlan(actor, market, markets, blockers);
    if (plan) {
      transact(state, actor, market.post, plan);
      actor.postId = plan.post.id;
      return;
    }
  }
  actor.waitDay = day;
}

function flee(actor, enemy, blockers, random) {
  const angle = distance(actor, enemy) > 0 ? Math.atan2(actor.y - enemy.y, actor.x - enemy.x) : random() * 2 * Math.PI;
  for (const offset of [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2]) {
    const margin = settings.player.radius;
    const door = {
      x: Math.max(margin, Math.min(field.width - margin, actor.x + 200 * Math.cos(angle + offset))),
      y: Math.max(margin, Math.min(field.height - margin, actor.y + 200 * Math.sin(angle + offset))),
    };
    if (distance(door, enemy) <= distance(actor, enemy) + fleeRange) continue;
    const route = visitRoute(actor, [{ door }], blockers, null);
    if (route) {
      routes.set(actor, route);
      return;
    }
  }
}

export function advanceMerchants(state, loot, minute, dt, random = Math.random) {
  const group = state.merchants;
  const day = gameDay(minute);
  const blockers = settlementBuildings(state.nations);
  const markets = marketsFor(state.nations.nations);
  for (const [index, actor] of group.individuals.entries()) {
    const previousRoute = routes.get(actor);
    routes.delete(actor);
    if (actor.sleepUntil !== null) {
      if (minute < actor.sleepUntil) continue;
      actor.sleepUntil = null;
      actor.innId = null;
      actor.hp = maxHealth(actor.level);
      actor.mp = maxMp;
    }
    advanceRecovery(actor, dt);
    const { x, y } = actor;
    let threat;
    let closest = fleeRange;
    for (const mob of mobsIn(state.mobWorld, x - fleeRange, y - fleeRange, x + fleeRange, y + fleeRange)) {
      if (animalTypes[mob.kind]) continue;
      const gap = distance(actor, mob);
      if (gap < closest) {
        closest = gap;
        threat = mob;
      }
      if (gap <= settings.enemy.reach && mob.cooldown === 0) {
        const type = mobTypes[mob.kind];
        actor.hp = Math.max(0, actor.hp - physicalDamage(type.damage, 0, settings.difficulty.enemyDamageMultiplier));
        mob.cooldown = type.attackDelay;
        if (!actor.hp) break;
      }
    }
    if (!actor.hp) {
      loot.push({ x, y, gold: actor.gold, materials: [], contents: [...actor.inventory] });
      group.individuals[index] = spawn(group.nextId++, towns[Math.floor(random() * towns.length)]);
    } else if (threat) {
      flee(actor, threat, blockers, random);
    } else if (actor.hp <= maxHealth(actor.level) * 0.55) {
      const route = visitRoute(actor, inns, blockers, previousRoute);
      if (!route) continue;
      if (distance(actor, route.inn.door) > arrival) routes.set(actor, route);
      else if (actor.gold >= settings.inn.price) {
        actor.gold -= settings.inn.price;
        actor.innId = route.inn.id;
        actor.sleepUntil = nextMorningMinute(minute);
        Object.assign(actor, route.inn.door);
      }
    } else {
      trade(state, actor, markets, day, blockers, previousRoute);
    }
  }
}
