import { blockedDungeonTile, bossDefeated, chestGold, portalAt, unlockReturnDoor } from './dungeons.js?v=90';
import { convertResidents } from './free-population.js?v=90';
import { advanceMerchants, createMerchants, moveMerchants } from './merchants.js?v=90';
import { maxMp, restoreAtInn, advanceRecovery, castOakflesh, castRecovery } from './recovery.js?v=90';
import { discoverLocation, setupWorldMap } from './world-map.js?v=90';
import { createSkills } from './skills.js?v=90';
import { setupSkillMenu } from './skill-menu.js?v=90';
import { settings } from './settings.js?v=90';
import { field, guildDoors, innDoors, shopDoors, tradeDoors, movePlayer, start } from './world.js?v=90';
import { castFireball, castFirebolt, castFlames, createEncounters, inCombat, markHuntedAnimal, updateCombat } from './combat.js?v=90';
import { experienceToNextLevel, maxHealth } from './growth.js?v=90';
import { createInput } from './input.js?v=42';
import { createRenderer } from './render.js?v=90';
import { setupGearMenus } from './gear-ui.js?v=90';
import { exactGameMinutes, gameDateTime, gameDay, nextMorningMinute } from './clock.js?v=34';

import { expireQuests, setupQuestMenus } from './quests.js?v=90';

import { collectLoot } from './loot.js?v=90';

import { updateTrees } from './trees.js?v=90';
import { items } from './equipment.js?v=90';
import { areas, makeSave, restoreSave } from './save-data.js?v=90';
import { setupSaveMenu } from './save-menu.js?v=90';

import { createNationSimulation, settlementBuildings } from './nation-simulation.js?v=90';
import { advanceMobWorld, createMobWorld } from './mob-world.js?v=90';
import { inSettlement } from './nation-layout.js?v=90';
import { setupNationMenu } from './nation-menu.js?v=90';

import { createShopStock, settleShops, startingShopGold } from './shop.js?v=90';

import { advanceAdventurers, createAdventurers, moveAdventurers } from './adventurers.js?v=90';

// Slot order is shared by keyboard and touch. Unassigned slots have no button.
const hotkeys = [
  { key: 'KeyR', label: '回復', action: state => {
    const restored = castRecovery(state.player);
    if (restored > 0) saveNotice(`微回復：HP +${Number(restored.toFixed(2))}`);
  } },
  { key: 'KeyT', label: '火炎弾', action: castFirebolt },
  { key: 'KeyY', label: '爆裂火球', action: castFireball },
  { key: 'KeyU', label: '樹皮の守り', action: state => {
    if (castOakflesh(state.player)) saveNotice('樹皮の守りが発動した');
  } },
  { key: 'KeyI', label: '火炎放射', action: castFlames },
];
const hotkeyBar = document.querySelector('#hotkeys');
function activateHotkey({ action }) {
  if (document.querySelector('dialog[open]') || state.player.hp <= 0) return;
  if (!resting) action(state);
}
for (const hotkey of hotkeys) {
  if (!hotkey) continue;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = hotkey.label;
  button.setAttribute('aria-keyshortcuts', hotkey.key.slice(3));
  button.addEventListener('click', () => activateHotkey(hotkey));
  hotkeyBar.append(button);
}

let huntRequested = false;
window.addEventListener('keydown', event => {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey || document.querySelector('dialog[open]')) return;
  if (event.code === 'KeyF') huntRequested = true;
  const hotkey = hotkeys.find(slot => slot?.key === event.code);
  if (hotkey) activateHotkey(hotkey);
});

const inn = document.querySelector('#inn');
const death = document.querySelector('#death');
const innOffer = document.querySelector('#inn-offer');
const innConfirm = document.querySelector('#inn-confirm');
const gold = document.querySelector('#gold');
const progress = document.querySelector('#progress');
const hudToggle = document.querySelector('#hud-toggle');
const hudDetails = document.querySelector('#hud-details');
hudToggle.addEventListener('click', () => {
  hudDetails.hidden = !hudDetails.hidden;
  hudToggle.setAttribute('aria-expanded', String(!hudDetails.hidden));
  hudToggle.setAttribute('aria-label', hudDetails.hidden ? '詳細を表示' : '詳細を閉じる');
});
const mp = document.querySelector('#hud-mp');
const hp = document.querySelector('#hp');
const health = document.querySelector('#health');
const locationLabel = document.querySelector('#location');
const clockDate = document.querySelector('#clock-date');
const clockTime = document.querySelector('#clock-time');
const notice = document.querySelector('#notice');
const canvas = document.querySelector('canvas');
const input = createInput(canvas, event => {
  if (state.area !== field || document.querySelector('dialog[open]')) return;
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left + Math.round(state.player.x - canvas.clientWidth / 2);
  const y = event.clientY - rect.top + Math.round(state.player.y - canvas.clientHeight / 2);
  markHuntedAnimal(state.mobWorld, x, y);
});
const render = createRenderer(canvas);

function createPlayer({ level = 1, experience = 0, inventory = new Map(), weaponId = null, armor = new Map(), skills = createSkills() } = {}) {
  return { id: 'player', ...start, level, experience, inventory, weaponId, armor, skills, hp: maxHealth(level), mp: maxMp, pendingPoison: 0, cooldown: 0, recoveryCooldown: 0, flash: 0, moving: false };
}

const areaStates = new Map(areas.map(area => [
  area, { encounters: createEncounters(area.spawns), lootDrops: [] },
]));
const startingWeaponId = 'iron-dagger';
const state = {
  player: createPlayer({ inventory: new Map([[startingWeaponId, 1]]), weaponId: startingWeaponId }),
  area: field,
  portalContact: null,
  get dungeonDay() { return gameDay(currentGameMinute()); },
  get dungeonRoom() { return areaStates.get(this.area); },
  dungeonBlocks: null,
  exploredChunks: new Set(),
  nations: createNationSimulation(),
  mobWorld: createMobWorld(0),
  adventurers: createAdventurers(),
  merchants: createMerchants(),
  centerContact: null,
  get encounters() { return areaStates.get(this.area).encounters; },
  get lootDrops() { return areaStates.get(this.area).lootDrops; },
  strike: null, harvest: null,
  notice: null, innContact: null, gold: settings.currency.startingGold, shopContact: null, shopStock: createShopStock(), shopGold: Object.fromEntries(Object.keys(shopDoors).map(id => [id, startingShopGold])) };
Object.assign(state, { guilds: new Map(), guildContact: null });
function applySave({ areaStates: savedAreas, clock, ...savedState }) {
  Object.assign(state, savedState, { strike: null, notice: null });
  for (const [area, value] of savedAreas) areaStates.set(area, value);
  state.portalContact = portalAt(state.area, state.player);
  state.dungeonBlocks = null;
  clockBaseMinute = clock;
  elapsedPlaySeconds = 0;
  state.centerContact = nearbyCenter()?.id ?? null;
  state.innContact = nearbyDoor(innDoors);
  state.shopContact = nearbyDoor(retailDoors);
  state.guildContact = nearbyDoor(guildDoors);
  huntRequested = false;
  discoverLocation(state);
  input.clear();
}

function saveNotice(text) {
  state.notice = { text, remaining: 4 };
}

const retailDoors = { ...shopDoors, ...tradeDoors };
const fieldLoot = () => areaStates.get(field).lootDrops;
function updateFreeNpcs(minute, dt) {
  expireQuests(state, minute);
  const loot = fieldLoot();
  advanceAdventurers(state, loot, minute, dt);
  advanceMerchants(state, loot, minute, dt);
}
function moveFreeNpcs(dt, blockers) {
  moveAdventurers(state, fieldLoot(), dt, blockers);
  moveMerchants(state.merchants, dt, blockers);
}
function skipFreeNpcs(minute, dt) {
  moveFreeNpcs(dt, settlementBuildings(state.nations));
  updateFreeNpcs(minute, dt);
}
const populationChange = (nations, minute, draw) => convertResidents(state, nations, minute, draw);
const settleNationShops = (nation, day, finance) => settleShops(state, nation, day, finance);

let resting = false;
inn.addEventListener('cancel', event => {
  if (resting) event.preventDefault();
});
inn.querySelector('form').addEventListener('submit', async event => {
  if (event.submitter?.value !== 'yes' || state.gold < settings.inn.price || resting) return;
  event.preventDefault();
  resting = true;
  state.gold -= settings.inn.price;
  const buttons = [...inn.querySelectorAll('button')];
  for (const button of buttons) button.disabled = true;
  setText(innOffer, '翌朝まで休んでいます…');
  const morning = nextMorningMinute(Math.floor(currentGameMinute()));
  // Break time skips into small steps so the dialog remains responsive on mobile.
  while (state.nations.minute < morning) {
    await new Promise(resolve => setTimeout(resolve, 0));
    const budgetEnd = performance.now() + 10;
    do {
      advanceMobWorld(state.mobWorld, state.nations, Math.min(morning, state.nations.minute + 4), null, Math.random, settleNationShops, skipFreeNpcs, state.adventurers.individuals, state.merchants.individuals, populationChange);
    } while (state.nations.minute < morning && performance.now() < budgetEnd);
    clockBaseMinute = state.nations.minute;
    elapsedPlaySeconds = 0;
  }
  expireQuests(state, state.nations.minute);
  restoreAtInn(state.player);
  delete state.player.flamePulses;
  state.player.flash = 0;
  state.notice = { text: `翌朝6時になり、HP・MPが全回復しました（−${settings.inn.price}G）`, remaining: 2 };
  resting = false;
  for (const button of buttons) button.disabled = false;
  inn.close('yes');
  void saves.autoSave();
});
death.addEventListener('cancel', event => event.preventDefault());
death.addEventListener('close', () => {
  state.player = createPlayer(state.player);
  state.area = field;
  state.portalContact = null;
  state.dungeonBlocks = null;
  state.harvest = null;
  state.strike = null;
  state.notice = null;
  state.innContact = null;
  state.centerContact = null;
  state.shopContact = null;
  state.guildContact = null;
});

function nearbyDoor(doors) {
  if (state.area !== field) return null;
  return Object.keys(doors).find(id => {
    const door = doors[id];
    return Math.hypot(state.player.x - door.x, state.player.y - door.y) <= 19;
  }) ?? null;
}

function nearbyCenter() {
  if (state.area !== field) return null;
  return state.nations.nations.find(nation => {
    const { door } = nation.cities[0].buildings.find(b => b.kind === 'center');
    return Math.hypot(state.player.x - door.x, state.player.y - door.y) <= 19;
  });
}

function update(dt, minute, blockers) {
  const hunt = huntRequested;
  huntRequested = false;
  const { player } = state;
  advanceRecovery(player, dt);
  const direction = input.read();
  const { x, y } = player;
  const outdoors = state.area === field;
  const area = state.area;
  const day = gameDay(minute);
  const room = state.dungeonRoom;
  if (!outdoors && unlockReturnDoor(area, room, player, direction, day)) {
    state.notice = { text: '帰還扉を内側から開錠した', remaining: 2 };
  }
  state.dungeonBlocks = outdoors ? null : (tx, ty) => blockedDungeonTile(area, tx, ty, room, day);
  movePlayer(player, direction.x, direction.y, dt, area, blockers, state.dungeonBlocks);
  discoverLocation(state);
  player.moving = x !== player.x || y !== player.y;
  player.flash = Math.max(0, player.flash - dt);
  if (state.notice && (state.notice.remaining -= dt) <= 0) state.notice = null;
  if (state.strike && (state.strike.remaining -= dt) <= 0) state.strike = null;

  const portal = portalAt(area, player);
  const enteringPortal = portal && portal !== state.portalContact;
  state.portalContact = portal;
  if (enteringPortal) {
    delete player.flamePulses;
    state.area = portal.target ?? field;
    Object.assign(player, portal.arrival);
    state.portalContact = portalAt(state.area, player);
    state.dungeonBlocks = state.area === field ? null
      : (tx, ty) => blockedDungeonTile(state.area, tx, ty, state.dungeonRoom, day);
    state.harvest = null;
    state.strike = null;
    state.notice = outdoors ? { text: state.area.background.currentState, remaining: 5 } : null;
    player.moving = false;
    discoverLocation(state);
    void saves.autoSave();
    return;
  }

  const center = nearbyCenter();
  const enteringCenter = center && center.id !== state.centerContact;
  state.centerContact = center?.id ?? null;
  if (enteringCenter) {
    openNation(center);
    return;
  }

  collectLoot(state);
  if (area.chest && !room.chestOpened && bossDefeated(room, day)
    && Math.hypot(player.x - area.chest.x, player.y - area.chest.y) <= 14) {
    room.chestOpened = true;
    state.gold += chestGold;
    state.notice = { text: `宝箱から${chestGold}Gを入手した`, remaining: 2.5 };
  }

  const touchingInn = nearbyDoor(innDoors);
  const enteringInn = touchingInn && touchingInn !== state.innContact;
  state.innContact = touchingInn;
  if (enteringInn) {
    input.clear();
    const price = settings.inn.price;
    innConfirm.disabled = state.gold < price;
    setText(innOffer, innConfirm.disabled
      ? `宿泊料は${price}Gです。所持金が足りません（所持金 ${state.gold}G）。`
      : `${price}Gを払って翌朝6時まで休み、HP・MPを全回復しますか？（所持金 ${state.gold}G）`);
    inn.returnValue = 'no';
    inn.showModal();
    return;
  }

  const touchingShop = nearbyDoor(retailDoors);
  const enteringShop = touchingShop && touchingShop !== state.shopContact;
  state.shopContact = touchingShop;
  if (enteringShop) {
    try {
      openShop(touchingShop);
      return;
    } catch (error) {
      console.error('Shop menu failed to open', error);
      state.notice = { text: '店のメニューを開けませんでした。入口に入り直してください。', remaining: 3 };
    }
  }

  const touchingGuild = nearbyDoor(guildDoors);
  const enteringGuild = touchingGuild && touchingGuild !== state.guildContact;
  state.guildContact = touchingGuild;
  if (enteringGuild) {
    openGuild(touchingGuild, gameDay(minute));
    return;
  }

  updateCombat(state, dt, hunt);
  if (outdoors && player.hp > 0) {
    const collected = updateTrees(state, dt);
    if (collected && !state.notice?.leveledUp) {
      state.notice = { text: `${items.get(collected.itemId).name}を${collected.quantity}個入手しました`, remaining: 1.2 };
    }
  }
  if (player.hp === 0) {
    state.harvest = null;
    input.clear();
    player.moving = false;
    death.showModal();
  }
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

let previous = performance.now();
let elapsedPlaySeconds = 0;
let clockBaseMinute = 0;

function currentGameMinute() {
  return clockBaseMinute + exactGameMinutes(elapsedPlaySeconds);
}

let previousClockMinute = -1;
function frame(time) {
  const dt = Math.min((time - previous) / 1000, 0.04);
  previous = time;
  const playing = !document.querySelector('dialog[open]') && state.player.hp > 0;
  if (playing) elapsedPlaySeconds += dt;
  const exactMinute = currentGameMinute();
  const minute = Math.floor(exactMinute);
  if (playing) {
    advanceMobWorld(state.mobWorld, state.nations, exactMinute,
      state.area === field ? state.player : null, Math.random, settleNationShops, updateFreeNpcs, state.adventurers.individuals, state.merchants.individuals, populationChange);
    expireQuests(state, exactMinute);
    const blockers = settlementBuildings(state.nations);
    moveFreeNpcs(dt, blockers);
    update(dt, minute, blockers);
  }
  if (minute !== previousClockMinute) {
    previousClockMinute = minute;
    const clock = gameDateTime(minute);
    setText(clockDate, clock.date);
    setText(clockTime, clock.time);
  }
  const { level, experience, hp: currentHp } = state.player;
  const maxHp = maxHealth(level);
  if (health.max !== maxHp) health.max = maxHp;
  if (health.value !== currentHp) health.value = currentHp;
  setText(progress, `Lv.${level} · XP ${experience} / ${experienceToNextLevel(level)}`);
  setText(gold, `${state.gold}G`);
  setText(mp, `MP ${Math.ceil(state.player.mp * 10) / 10} / ${maxMp}`);
  setText(hp, `${Math.ceil(currentHp * 10) / 10} / ${maxHp}`);
  if (state.area !== field) {
    setText(locationLabel, state.area.label);
  } else {
    const city = state.nations.nations.find(nation => inSettlement(nation.cities[0], state.player))?.cities[0];
    setText(locationLabel, city?.name ?? '街道とその周辺');
  }
  setText(notice, state.notice?.text ?? '');
  if (!resting) render(state, time, exactMinute);
  requestAnimationFrame(frame);
}

const saves = setupSaveMenu({
  input,
  canSave: () => state.player.hp > 0 && !inCombat(state),
  capture: () => makeSave(state, areaStates, state.nations.minute),
  decode: restoreSave,
  restore: applySave,
  notify: saveNotice,
});
await saves.loadOnStart();
const openNation = setupNationMenu(state, input, field);
const openGuild = setupQuestMenus(state, input, currentGameMinute);
const openShop = setupGearMenus(state, input);
setupSkillMenu(state, input);
setupWorldMap(state, input);
previous = performance.now();
requestAnimationFrame(frame);
