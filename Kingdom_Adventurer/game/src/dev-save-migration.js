import { createEncounters } from './combat.js?v=91';
import { createMerchants } from './merchants.js?v=91';
import { createDeliveryQuest, deliverySlot, fillGuildBoard, questDuration } from './quests.js?v=91';
import { areas, captureArea, saveFormat, saveVersion, UnsupportedSaveVersion } from './save-data.js?v=91';
import { field, guildDoors } from './world.js?v=91';

const placementChanges = new Map([
  [23, new Set(['dungeon-010-b1', 'dungeon-010-b2', 'dungeon-011-b1', 'dungeon-011-b2'])],
  [24, new Set([
    'dungeon-001-b1', 'dungeon-001-b2',
    'dungeon-002-b1', 'dungeon-002-b2',
    'dungeon-003-b1',
    'dungeon-005-b1', 'dungeon-005-b2',
    'dungeon-007-b1', 'dungeon-007-b2',
    'dungeon-008-b1', 'dungeon-008-b2',
    'dungeon-009-b1',
    'dungeon-016-b1', 'dungeon-016-b2',
    'dungeon-017-b1', 'dungeon-017-b2',
    'dungeon-018-b1',
  ])],
]);

function provisionalEncounters(area) {
  return [1, 2, 3, ...(area.chest ? ['boss'] : [])].map(slot => ({
    id: `${area.id}-${slot}`, generation: 0, defeatedDay: null, enemy: null,
  }));
}

const steps = new Map([
  [16, addDeliverySlots], [17, addQuestOwnership], [18, addMerchants],
  [19, expandGuildBoards], [20, addGuardSlots], [21, addFixedDungeons], [22, removeBlockSkill],
  [23, updateDungeonPlacements], [24, updateDungeonPlacements],
]);

function addDeliverySlots(data) {
  if (!Array.isArray(data.guilds)) throw new SyntaxError('Invalid guilds');
  for (const entry of data.guilds) {
    if (!Array.isArray(entry) || entry.length !== 2) throw new SyntaxError('Invalid guild entry');
    const [id, board] = entry;
    if (typeof id !== 'string' || !Object.hasOwn(guildDoors, id) || !Number.isSafeInteger(board?.day)
      || !Array.isArray(board.quests) || board.quests.length !== deliverySlot
      || !Number.isSafeInteger(board.gold) || board.gold < 0) {
      throw new SyntaxError('Invalid guild board');
    }

    // The old reserve contains only the unpaid rewards from the existing board.
    let unpaid = 0;
    for (const quest of board.quests) {
      if (!Number.isSafeInteger(quest?.reward) || quest.reward < 0) throw new SyntaxError('Invalid guild reward');
      if (quest.status !== 'reported') unpaid += quest.reward;
    }
    const delivery = createDeliveryQuest(id, board.day);
    if (board.gold !== unpaid || !Number.isSafeInteger(board.gold + delivery.reward)) {
      throw new SyntaxError('Invalid guild reserve');
    }
    board.quests.push(delivery);
    board.gold += delivery.reward;
  }
}

function addQuestOwnership(data) {
  for (const [, board] of data.guilds) {
    let reserved = 0;
    let legacyReserve = 0;
    for (const quest of board.quests) {
      if (!['active', 'offered', 'reported'].includes(quest.status)
        || !Number.isSafeInteger(quest.reward) || quest.reward < 0
        || Object.hasOwn(quest, 'assignee') || Object.hasOwn(quest, 'deadline')) {
        throw new SyntaxError('Invalid legacy quest');
      }
      if (quest.status !== 'reported') legacyReserve += quest.reward;
      if (quest.status !== 'offered') quest.assignee = null;
      if (quest.status === 'active') {
        reserved += quest.reward;
        // The old format did not record when the player accepted the quest.
        quest.deadline = data.clock + questDuration;
      }
    }
    if (!Number.isSafeInteger(board.gold) || board.gold !== legacyReserve) throw new SyntaxError('Invalid legacy reserve');
    board.gold = reserved;
  }
}

function addGuardSlots(data) {
  if (!Array.isArray(data.merchants?.individuals)) throw new SyntaxError('Invalid merchants');
  for (const actor of data.merchants.individuals) {
    if (!actor || Object.hasOwn(actor, 'guard') || Object.hasOwn(actor, 'refugeId') || Object.hasOwn(actor, 'cargoPrice')) {
      throw new SyntaxError('Invalid legacy merchant');
    }
    actor.guard = null;
    actor.refugeId = null;
    actor.cargoPrice = null;
  }
}

function addMerchants(data) {
  if (Object.hasOwn(data, 'merchants')) throw new SyntaxError('Invalid legacy merchants');
  const { nextId, individuals } = createMerchants();
  data.merchants = { nextId, individuals: individuals.map(actor => {
    const legacy = { ...actor, inventory: [] };
    delete legacy.guard;
    delete legacy.refugeId;
    delete legacy.cargoPrice;
    return legacy;
  }) };
}

function expandGuildBoards(data) {
  if (!Array.isArray(data.guilds)) throw new SyntaxError('Invalid guilds');
  for (const entry of data.guilds) {
    if (!Array.isArray(entry) || entry.length !== 2) throw new SyntaxError('Invalid guild entry');
    const [id, board] = entry;
    if (!Object.hasOwn(guildDoors, id) || !Number.isSafeInteger(board?.day)
      || !Array.isArray(board.quests) || board.quests.length !== deliverySlot + 1
      || [...board.quests].some(quest => !quest || typeof quest !== 'object')) {
      throw new SyntaxError('Invalid guild board');
    }
    board.quests = fillGuildBoard(id, board.day, board.quests);
  }
}

function addFixedDungeons(data) {
  const caveId = 'cave-spider';
  const caveSpawns = ['cave-west', 'cave-east', 'cave-north'];
  // The removed cave has no replacement for a saved position, loot, or encounter state.
  if (data.area === caveId) throw new UnsupportedSaveVersion();
  if (!Array.isArray(data.areas) || data.areas.length !== 2) throw new SyntaxError('Invalid legacy areas');
  const [savedField, cave] = data.areas;
  if (data.area !== field.id || savedField?.id !== field.id || cave?.id !== caveId
    || !Array.isArray(cave.lootDrops) || !Array.isArray(cave.encounters)
    || cave.encounters.length !== caveSpawns.length
    || caveSpawns.some((id, index) => cave.encounters[index]?.id !== id)) {
    throw new SyntaxError('Invalid legacy areas');
  }
  if (cave.lootDrops.length || cave.encounters.some(({ enemy, generation, remaining }) =>
    enemy !== null || generation !== 0 || remaining !== 0)) {
    throw new UnsupportedSaveVersion();
  }
  data.areas = [savedField, ...areas.slice(1).map(area => ({
    ...captureArea(area, { encounters: [], lootDrops: [] }),
    encounters: provisionalEncounters(area),
  }))];
}

function removeBlockSkill(data) {
  if (!Array.isArray(data.adventurers?.individuals)) throw new SyntaxError('Invalid legacy adventurers');
  for (const actor of [data.player, ...data.adventurers.individuals]) {
    if (!Array.isArray(actor?.skills)) throw new SyntaxError('Invalid legacy skills');
    actor.skills = actor.skills.filter(entry => entry?.[0] !== 'block');
  }
}

function updateDungeonPlacements(data) {
  if (!Array.isArray(data.areas) || data.areas.length !== areas.length) {
    throw new SyntaxError('Invalid legacy areas');
  }
  const revisedFloors = placementChanges.get(data.version);
  areas.forEach((area, index) => {
    if (!revisedFloors.has(area.id)) return;
    const room = data.areas[index];
    const oldEncounters = provisionalEncounters(area);
    if (room?.id !== area.id || !Array.isArray(room.encounters) || room.encounters.length !== oldEncounters.length
      || !oldEncounters.every(({ id }, slot) => room.encounters[slot]?.id === id)) {
      throw new SyntaxError('Invalid legacy dungeon encounters');
    }
    if (data.area === area.id || room.encounters.some(({ enemy, generation, defeatedDay }) =>
      enemy !== null || generation !== 0 || defeatedDay !== null)) {
      throw new UnsupportedSaveVersion();
    }
    room.encounters = captureArea(area, { encounters: createEncounters(area.spawns), lootDrops: [] }).encounters;
  });
}

export function completeDevSave(data) {
  // The regular decoder handles current data and malformed headers.
  if (data?.format !== saveFormat || !Number.isSafeInteger(data.version) || data.version < 1
    || data.version === saveVersion) return data;

  if (data.version > saveVersion) throw new UnsupportedSaveVersion();
  for (let version = data.version; version < saveVersion; version += 1) {
    if (!steps.has(version)) throw new UnsupportedSaveVersion();
  }

  const completed = structuredClone(data);
  while (completed.version < saveVersion) {
    steps.get(completed.version)(completed);
    completed.version += 1;
  }
  return completed;
}
