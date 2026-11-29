import { createDeliveryQuest, deliverySlot } from './quests.js?v=67';
import { saveFormat, saveVersion, UnsupportedSaveVersion } from './save-data.js?v=67';
import { guildDoors } from './world.js?v=55';

const steps = new Map([[16, addDeliverySlots]]);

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
