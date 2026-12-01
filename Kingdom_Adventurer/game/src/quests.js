import { guildDoors } from './world.js?v=77';
import { nationLayouts } from './nation-layout.js?v=77';
import { enemyTypes } from './settings.js?v=77';
import { items } from './equipment.js?v=79';

const templates = [
  { id: 'rats', title: '大ネズミの討伐', targets: { rat: 2 }, reward: 14 },
  { id: 'wolves', title: 'オオカミの討伐', targets: { wolf: 2 }, reward: 18 },
  { id: 'crabs', title: '泥ガニの討伐', targets: { crab: 2 }, reward: 18 },
  { id: 'spiders', title: '小型クモの討伐', targets: { spider: 2 }, reward: 16 },
  { id: 'patrol', title: '街道周辺の見回り', targets: { rat: 1, wolf: 1, crab: 1, spider: 1 }, reward: 34 },
];

// Only materials from the current starter enemies are eligible.
const collectionPool = ['rat', 'wolf', 'crab', 'spider']
  .flatMap(kind => enemyTypes[kind].materials);
const firstCollectionSlot = 3;
export const deliverySlot = 5;
const extraCollectionSlot = 15;
export const guildBoardSize = 20;
export const playerGuildLimit = 5;
export const deliveryReward = 50;
export const questDuration = 15 * 1440;
const guildNations = new Map(nationLayouts.map(layout => [
  layout.facilities.find(facility => facility.kind === 'guild').id, layout,
]));

function guildNation(state, guildId) {
  return state.nations.nations.find(nation => nation.id === guildNations.get(guildId)?.id);
}

export function canFundQuest(state, guildId, quest) {
  return (guildNation(state, guildId)?.treasury ?? 0) >= quest.reward;
}


function choose(pool, fallback) {
  if (pool.length === 0) return fallback[Math.floor(Math.random() * fallback.length)];
  return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
}

export function createDeliveryQuest(guildId, day) {
  const destinations = Object.keys(guildDoors).filter(id => id !== guildId);
  return {
    id: `${guildId}:${day}:${deliverySlot}`, status: 'offered', progress: {},
    deliveryTo: destinations[day % destinations.length], title: '書簡の配達', reward: deliveryReward,
  };
}

export function refreshGuild(state, guildId, day) {
  let board = state.guilds.get(guildId);
  if (!board) {
    board = { day: null, quests: [], gold: 0 };
    state.guilds.set(guildId, board);
  }
  if (board.day !== null && day <= board.day) return board;

  board.quests = fillGuildBoard(guildId, day, board.quests.map(quest => quest.status === 'active' ? quest : undefined));
  board.day = day;
  return board;
}

export function fillGuildBoard(guildId, day, retained) {
  const hunts = templates.filter(template => !retained.some(quest => quest?.templateId === template.id));
  const materials = collectionPool.filter(id => !retained.some(quest => quest?.material === id));
  return Array.from({ length: guildBoardSize }, (_, index) => {
    if (retained[index]) return retained[index];
    if (index === deliverySlot) return createDeliveryQuest(guildId, day);
    const base = { id: `${guildId}:${day}:${index}`, status: 'offered', progress: {} };
    if ((index >= firstCollectionSlot && index < deliverySlot) || index >= extraCollectionSlot) {
      const material = choose(materials, collectionPool);
      const quantity = 1 + Math.floor(Math.random() * 2);
      return { ...base, material, quantity, title: `${items.get(material).name}の収集`, reward: 8 + quantity * 5 };
    }
    const template = choose(hunts, templates);
    const targets = Object.fromEntries(Object.entries(template.targets).map(([kind, count]) =>
      [kind, count === 1 ? 1 : count + Math.floor(Math.random() * 2)]));
    return { ...template, ...base, templateId: template.id, targets };
  });
}

export const playerActiveQuests = quests => quests.filter(quest => quest.status === 'active' && quest.assignee === null);

// Derived from the current boards. Loading replaces the map and starts a new schedule.
const nextQuestDeadlines = new WeakMap();

export function acceptQuest(state, guildId, quest, minute, actor = null) {
  const board = state.guilds.get(guildId);
  const nation = guildNation(state, guildId);
  if (!Number.isFinite(minute) || minute < 0 || !board?.quests.includes(quest)
    || quest.status !== 'offered' || !nation || nation.treasury < quest.reward) return false;
  if (actor ? activeNpcQuests(state).has(actor.id) : playerActiveQuests(board.quests).length >= playerGuildLimit) return false;
  nation.treasury -= quest.reward;
  board.gold += quest.reward;
  quest.status = 'active';
  quest.assignee = actor?.id ?? null;
  quest.deadline = minute + questDuration;
  const nextDeadline = nextQuestDeadlines.get(state.guilds);
  if (nextDeadline !== undefined && quest.deadline < nextDeadline) nextQuestDeadlines.set(state.guilds, quest.deadline);
  return true;
}

export function activeNpcQuests(state) {
  const active = new Map();
  for (const [guildId, board] of state.guilds ?? []) {
    for (const quest of board.quests) {
      if (quest.status === 'active' && quest.assignee !== null) active.set(quest.assignee, { guildId, board, quest });
    }
  }
  return active;
}

export function recordQuestDefeat(quest, kind) {
  const target = quest.targets?.[kind];
  if (target) quest.progress[kind] = Math.min(target, (quest.progress[kind] ?? 0) + 1);
}

export function recordDefeat(state, kind) {
  for (const { quests } of state.guilds.values()) {
    for (const quest of quests) {
      if (quest.status === 'active' && quest.assignee === null) recordQuestDefeat(quest, kind);
    }
  }
}

export function questReady(quest, inventory) {
  if (quest.deliveryTo) return true;
  if (quest.material) return (inventory.get(quest.material) ?? 0) >= quest.quantity;
  return Object.entries(quest.targets).every(([kind, count]) => (quest.progress[kind] ?? 0) >= count);
}

function sourceBoard(state, guildId, quest) {
  return quest.deliveryTo
    ? [...state.guilds.values()].find(board => board.quests.includes(quest))
    : state.guilds.get(guildId);
}

function finishQuest(board, quest, status) {
  quest.status = status;
  delete quest.deadline;
  board.gold -= quest.reward;
}

export function failQuest(state, guildId, board, quest) {
  if (quest.status !== 'active') return;
  const nation = guildNation(state, guildId);
  finishQuest(board, quest, 'failed');
  nation.treasury += quest.reward;
}

export function expireQuests(state, minute) {
  const { guilds } = state;
  if (!guilds || minute < (nextQuestDeadlines.get(guilds) ?? -Infinity)) return;

  let nextDeadline = Infinity;
  for (const [guildId, board] of guilds) {
    for (const quest of board.quests) {
      if (quest.status !== 'active') continue;
      if (minute >= quest.deadline) failQuest(state, guildId, board, quest);
      else nextDeadline = Math.min(nextDeadline, quest.deadline);
    }
  }
  // A quest settled early can leave an earlier deadline here, which is safe to recheck once.
  nextQuestDeadlines.set(guilds, nextDeadline);
}

export function reportQuest(state, guildId, quest, actor = null) {
  if (!Object.hasOwn(guildDoors, guildId) || quest.status !== 'active'
    || quest.assignee !== (actor?.id ?? null) || (quest.deliveryTo && quest.deliveryTo !== guildId)) return false;
  const board = sourceBoard(state, guildId, quest);
  const inventory = (actor ?? state.player).inventory;
  if (!board?.quests.includes(quest) || !questReady(quest, inventory) || board.gold < quest.reward) return false;
  if (quest.material) {
    const remaining = inventory.get(quest.material) - quest.quantity;
    if (remaining > 0) inventory.set(quest.material, remaining);
    else inventory.delete(quest.material);
  }
  finishQuest(board, quest, 'reported');
  (actor ?? state).gold += quest.reward;
  return true;
}

export function setupQuestMenus(state, input, currentMinute) {
  const feedback = document.querySelector('#guild-feedback');
  const journal = document.querySelector('#quest-journal');

  function render(dialog, guildId) {
    const board = state.guilds.get(guildId);
    const list = dialog.querySelector('ul');
    list.replaceChildren();
    const visible = board
      ? [...board.quests, ...[...state.guilds.values()].flatMap(source =>
        source.quests.filter(quest => quest.status === 'active' && quest.assignee === null && quest.deliveryTo === guildId))]
      : [...state.guilds.values()].flatMap(source => source.quests.filter(quest => quest.assignee === null && quest.status !== 'offered'));
    const active = playerActiveQuests(board?.quests ?? visible).length;
    dialog.querySelector('.quest-count').textContent = board
      ? `掲示 ${board.quests.length}件 · このギルドの受注中 ${active}/${playerGuildLimit}件`
      : `受注中 ${active}/${guildNations.size * playerGuildLimit}件`;
    for (const quest of visible) {
      const done = quest.status === 'reported';
      const accepted = quest.status === 'active';
      const entry = document.createElement('li');
      const description = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = quest.title;
      const goals = document.createElement('div');
      const ownedByNpc = quest.assignee != null;
      const inventory = ownedByNpc
        ? state.adventurers.individuals.find(actor => actor.id === quest.assignee)?.inventory : state.player.inventory;
      goals.textContent = quest.deliveryTo
        ? `届け先：${guildNations.get(quest.deliveryTo).name}のギルド · 書簡1通`
        : quest.material
        ? `${items.get(quest.material).name} ${done ? quest.quantity : inventory?.get(quest.material) ?? 0}/${quest.quantity}個`
        : Object.entries(quest.targets).map(([kind, count]) =>
          `${enemyTypes[kind].name} ${done ? count : quest.progress[kind] ?? 0}/${count}`).join('、');
      const complete = accepted && !ownedByNpc && (!quest.deliveryTo || quest.deliveryTo === guildId)
        && questReady(quest, inventory);
      const details = document.createElement('div');
      details.textContent = `報酬 ${quest.reward}G · ${done ? '報告済み' : quest.status === 'failed' ? '失敗' : ownedByNpc ? '冒険者が受注中' : complete ? '報告可能' : accepted ? (quest.deliveryTo ? '配達中' : quest.material ? '収集中' : '討伐中') : '未受注'}`;
      description.append(title, goals, details);
      entry.append(description);
      if (board && (quest.status === 'offered' || complete)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = complete ? (quest.material ? '納品' : quest.deliveryTo ? '届ける' : '報告') : '受注';
        button.disabled = complete ? sourceBoard(state, guildId, quest).gold < quest.reward
          : active >= playerGuildLimit || !canFundQuest(state, guildId, quest);
        button.addEventListener('click', () => {
          const success = complete ? reportQuest(state, guildId, quest) : acceptQuest(state, guildId, quest, currentMinute());
          if (!success) return;
          feedback.textContent = complete ? `報酬 ${quest.reward}Gを受け取りました。` : `${quest.title}を受注しました。`;
          render(dialog, guildId);
          feedback.focus();
        });
        entry.append(button);
      }
      list.append(entry);
    }
    dialog.querySelector('.quest-empty').hidden = list.children.length > 0;
  }

  document.querySelector('#open-quests').addEventListener('click', () => {
    if (document.querySelector('dialog[open]') || state.player.hp <= 0) return;
    input.clear();
    render(journal);
    journal.showModal();
  });

  const guild = document.querySelector('#guild');
  return (guildId, day) => {
    input.clear();
    feedback.textContent = '';
    refreshGuild(state, guildId, day);
    render(guild, guildId);
    guild.showModal();
  };
}
