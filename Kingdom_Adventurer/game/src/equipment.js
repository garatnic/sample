import { oakfleshDefense } from './recovery.js?v=91';
import { initialSkill } from './skills.js?v=91';
import { tradeGoods, tradeSettings } from './trade-settings.js?v=69';

export const slots = new Map([
  ['weapon', '武器'], ['head', '頭'], ['body', '胴'], ['arm-r', '右腕'],
  ['arm-l', '左腕'], ['waist', '腰'], ['legs', '脚'], ['feet', '足'],
  ['shield', '盾'], ['cloak', 'マント'], ['neck', '首飾り'], ['ring', '指輪'],
]);

export const ringSlots = new Map([['ring', '指輪1'], ['ring-2', '指輪2']]);

const attackIntervals = {
  unarmed: 0.58,
  dagger: 0.50,
  sword: 0.64,
  axe: 0.70,
  mace: 0.76,
  greatsword: 0.84,
  hammer: 0.90,
  bow: 2,
  crossbow: 3,
};

export function attackInterval(weapon) {
  return weapon?.attackInterval ?? attackIntervals[weapon?.category] ?? attackIntervals.unarmed;
}

const armorSlotBonus = { head: 25, body: 25, 'arm-r': 12.5, 'arm-l': 12.5, legs: 25, shield: 25 };

export function armorDefense(item, wearer) {
  if (!item?.armorSkill) return 0;
  const skill = wearer?.skills?.get(item.armorSkill)?.value ?? initialSkill;
  return item.defense * (1 + skill * 0.004) + (armorSlotBonus[item.slot] ?? 0);
}

export const items = new Map([
  ...[...tradeGoods].map(([id, good]) => [id, { category: 'trade', name: good.name, price: tradeSettings.basePrice }]),
  ['iron-dagger', { slot: 'weapon', category: 'dagger', skill: 'one-handed', name: '鉄の短剣', price: 10, range: 22, bonus: 4 }],
  ['iron-sword', { slot: 'weapon', category: 'sword', skill: 'one-handed', name: '鉄の剣', price: 20, range: 30, bonus: 7 }],
  ['iron-mace', { slot: 'weapon', category: 'mace', skill: 'one-handed', name: '鉄のメイス', price: 30, range: 30, bonus: 9 }],
  ['iron-hammer', { slot: 'weapon', category: 'hammer', skill: 'two-handed', name: '鉄の槌', price: 40, range: 34, bonus: 18 }],
  ['iron-war-axe', { slot: 'weapon', category: 'axe', skill: 'one-handed', name: '鉄の片手斧', price: 30, range: 30, bonus: 8 }],
  ['iron-greatsword', { slot: 'weapon', category: 'greatsword', skill: 'two-handed', name: '鉄の両手剣', price: 50, range: 34, bonus: 15 }],
  ['steel-sword', { slot: 'weapon', category: 'sword', skill: 'one-handed', name: '鋼鉄の剣', price: 45, range: 30, bonus: 8 }],
  ['steel-dagger', { slot: 'weapon', category: 'dagger', skill: 'one-handed', name: '鋼鉄の短剣', price: 18, range: 22, bonus: 5 }],
  ['steel-war-axe', { slot: 'weapon', category: 'axe', skill: 'one-handed', name: '鋼鉄の片手斧', price: 55, range: 30, bonus: 9 }],
  ['steel-mace', { slot: 'weapon', category: 'mace', skill: 'one-handed', name: '鋼鉄のメイス', price: 65, range: 30, bonus: 10 }],
  ['steel-greatsword', { slot: 'weapon', category: 'greatsword', skill: 'two-handed', name: '鋼鉄の両手剣', price: 90, range: 34, bonus: 17 }],
  ['steel-warhammer', { slot: 'weapon', category: 'hammer', skill: 'two-handed', name: '鋼鉄の槌', price: 110, range: 34, bonus: 20 }],
  ['long-bow', { slot: 'weapon', category: 'bow', skill: 'archery', name: '長弓', price: 30, range: 256, bonus: 6, ammoId: 'iron-arrow' }],
  ['hunting-bow', { slot: 'weapon', category: 'bow', skill: 'archery', name: '狩猟弓', price: 50, range: 256, bonus: 7, ammoId: 'iron-arrow' }],
  ['crossbow', { slot: 'weapon', category: 'crossbow', skill: 'archery', name: 'クロスボウ', price: 120, range: 320, bonus: 19, ammoId: 'steel-bolt' }],
  ['iron-arrow', { category: 'ammo', name: '鉄の矢', price: 1, bonus: 8 }],
  ['steel-bolt', { category: 'ammo', name: '鋼鉄のボルト', price: 1, bonus: 10 }],
  ['iron-helmet', { slot: 'head', name: '鉄の兜', price: 20, armorSkill: 'heavy-armor', defense: 15 }],
  ['steel-helmet', { slot: 'head', name: '鋼鉄の兜', price: 125, armorSkill: 'heavy-armor', defense: 17 }],
  ['leather-armor', { slot: 'body', name: '革の鎧', price: 20, armorSkill: 'light-armor', defense: 26 }],
  ['iron-armor', { slot: 'body', name: '鉄の鎧', price: 40, armorSkill: 'heavy-armor', defense: 25 }],
  ['leather-right', { slot: 'arm-r', name: '革の右腕当て', price: 5, armorSkill: 'light-armor', defense: 4 }],
  ['leather-left', { slot: 'arm-l', name: '革の左腕当て', price: 5, armorSkill: 'light-armor', defense: 4 }],
  ['leather-belt', { slot: 'waist', name: '革のベルト', price: 5, defense: 0 }],
  ['leather-leggings', { slot: 'legs', name: '革の脚絆', price: 10, armorSkill: 'light-armor', defense: 7 }],
  ['leather-boots', { slot: 'feet', name: '革のブーツ', price: 10, armorSkill: 'light-armor', defense: 7 }],
  ['iron-shield', { slot: 'shield', name: '鉄の盾', price: 25, armorSkill: 'heavy-armor', defense: 20 }],
  ['leather-helmet', { slot: 'head', name: '革の兜', price: 60, armorSkill: 'light-armor', defense: 12 }],
  ['iron-boots', { slot: 'feet', name: '鉄のブーツ', price: 25, armorSkill: 'heavy-armor', defense: 10 }],
  ['steel-armor', { slot: 'body', name: '鋼鉄の鎧', price: 275, armorSkill: 'heavy-armor', defense: 31 }],
  ['steel-shield', { slot: 'shield', name: '鋼鉄の盾', price: 150, armorSkill: 'heavy-armor', defense: 24 }],
  ['travel-cloak', { slot: 'cloak', name: '旅人のマント', price: 10, defense: 0 }],
  ['bronze-necklace', { slot: 'neck', name: '青銅の首飾り', price: 10, defense: 0 }],
  ['bronze-ring', { slot: 'ring', name: '青銅の指輪', price: 10, defense: 0 }],
  ['healing-potion', { category: 'medicine', name: '回復薬', price: 8, effect: { hp: 25 } }],
  ['weak-poison', { category: 'medicine', name: '弱い毒', price: 6, effect: { poison: 8 } }],
  ['wood', { category: 'materials', name: '木材', price: 2, sellOnly: true }],
  ['apple', { category: 'food', name: 'リンゴ', price: 2, effect: { hp: 1 }, sellOnly: true }],
  ['tree-nut', { category: 'food', name: '木の実', price: 2, effect: { hp: 1 }, sellOnly: true }],
  ['bread', { category: 'food', name: 'パン', price: 4, effect: { hp: 2, mp: 1 } }],
  ['water', { category: 'food', name: '水', price: 2, effect: { hp: 1, mp: 1 } }],
  ['wooden-trinket', { category: 'misc', name: '木彫りの置物', price: 4 }],
  ['deer-hide', { category: 'materials', name: 'シカの皮', price: 8, sellOnly: true }],
  ['antler', { category: 'materials', name: 'シカの角', price: 6, sellOnly: true }],
  ['rabbit-fur', { category: 'materials', name: 'ウサギの毛皮', price: 4, sellOnly: true }],
  ['fox-fur', { category: 'materials', name: 'キツネの毛皮', price: 8, sellOnly: true }],
  ['wolf-hide', { category: 'materials', name: 'オオカミの革', price: 6, sellOnly: true }],
  ['wolf-fang', { category: 'materials', name: 'オオカミの牙', price: 4, sellOnly: true }],
  ['rat-meat', { category: 'materials', name: '大ネズミの肉', price: 6, sellOnly: true }],
  ['small-bone', { category: 'materials', name: '小さな骨', price: 4, sellOnly: true }],
  ['crab-shell', { category: 'materials', name: '泥ガニの甲羅', price: 10, sellOnly: true }],
  ['spider-silk', { category: 'materials', name: 'クモの糸', price: 6, sellOnly: true }],
  ['venom-sac', { category: 'materials', name: 'クモの毒液', price: 4, sellOnly: true }],
]);

export function availableAmmo(actor, weapon) {
  const id = weapon?.ammoId;
  return id && actor.inventory?.get(id) > 0 ? items.get(id) : undefined;
}

export function equippedId(player, slot) {
  return slot === 'weapon' ? player.weaponId : player.armor.get(slot);
}

export function canEquipItem(player, id, slot = items.get(id)?.slot) {
  const item = items.get(id);
  const quantity = player.inventory.get(id) ?? 0;
  if (!item?.slot || quantity < 1) return false;
  if (item.slot !== 'ring') return slot === item.slot;
  if (!ringSlots.has(slot)) return false;
  for (const otherSlot of ringSlots.keys()) {
    if (otherSlot !== slot && equippedId(player, otherSlot) === id && quantity < 2) return false;
  }
  return true;
}

export function equipItem(player, id, slot = items.get(id)?.slot) {
  if (!canEquipItem(player, id, slot)) return;
  if (slot === 'weapon') player.weaponId = id;
  else player.armor.set(slot, id);
}

export function unequipSlot(player, slot) {
  if (slot === 'weapon') player.weaponId = null;
  else player.armor.delete(slot);
}

export function defenseRating(player) {
  let rating = player.oakfleshRemaining > 0 ? oakfleshDefense : 0;
  for (const id of player.armor.values()) rating += armorDefense(items.get(id), player);
  return rating;
}
