import { addAdventurer } from './adventurers.js?v=72';
import { addMerchant } from './merchants.js?v=72';
import { mobsIn, mobGroup } from './mob-world.js?v=73';
import { removeResident, residentPosition } from './nation-simulation.js?v=72';
import { mobSettings } from './mob-settings.js?v=51';

export function conversionChance(population, shortage) {
  if (population < 10) return 0;
  if (population < 15) return shortage ? 0.01 : 0.002;
  if (population < 20) return shortage ? 0.03 : 0.005;
  return shortage ? 0.05 : 0.01;
}

function inCombat(world, { x, y }) {
  const { reach } = mobSettings.resident;
  for (const mob of mobsIn(world, x - reach, y - reach, x + reach, y + reach)) {
    if (mobGroup(mob.kind) === 'enemy' && (mob.x - x) ** 2 + (mob.y - y) ** 2 <= reach ** 2) {
      return true;
    }
  }
  return false;
}

export function convertResidents(state, nations, minute, draw) {
  const minimum = nations.length * 2;
  for (const nation of nations) {
    const adventurers = state.adventurers.individuals.length;
    const merchants = state.merchants.individuals.length;
    const shortage = Math.min(adventurers, merchants) < minimum;
    const population = nation.cities.reduce((sum, city) => sum + city.residents.length, 0);
    if (draw(nation, minute, 'conversion') >= conversionChance(population, shortage)) continue;

    const candidates = [];
    for (const city of nation.cities) {
      for (const resident of city.residents) {
        if (resident.role !== 'general' || (resident.action !== 'idle' && resident.action !== 'wander')
          || resident.carrying || resident.cooldown > 0 || city.project?.workerId === resident.id) continue;
        const position = residentPosition(city, resident, minute);
        if (!inCombat(state.mobWorld, position)) candidates.push({ city, resident, position });
      }
    }
    const selected = candidates[Math.floor(draw(nation, minute, 'convert-resident') * candidates.length)];
    if (!selected) continue;

    const adventurerChance = adventurers < merchants ? 0.7 : adventurers > merchants ? 0.3 : 0.5;
    if (draw(nation, minute, 'convert-profession') < adventurerChance) {
      addAdventurer(state.adventurers, selected.position, nation.id, draw(nation, minute, 'convert-weapon'));
    } else {
      addMerchant(state.merchants, selected.position, nation.id);
    }
    removeResident(nation, selected.city, selected.resident, minute);
  }
}
