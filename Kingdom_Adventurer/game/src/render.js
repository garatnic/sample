import { dungeons } from './dungeons.js?v=91';
import { fieldTileTerrain, mobsIn } from './mob-world.js?v=91';
import { animalTypes, settings } from './settings.js?v=91';
import { buildings, field } from './world.js?v=91';

import { modeFor, residentPosition } from './nation-simulation.js?v=91';

import { harvestSeconds, sourceQuantity } from './trees.js?v=91';

const fruitOffsets = [[-11, -24], [6, -27], [-4, -34], [10, -17], [-9, -15], [1, -21], [11, -32], [-15, -21]];

const colors = { grass: '#658753', forest: '#41664a', road: '#b7a276', town: '#999365' };

const enemySprites = {
  'bandit-archer': [
    [-6, -5, 5, 6, '#352c2a'], [1, -5, 5, 6, '#352c2a'],
    [-8, -17, 16, 13, '#6e5636'], [-6, -25, 12, 9, '#4b462e'],
    [-4, -22, 8, 6, '#c18b67'], [9, -18, 3, 15, '#b58c54'],
    [7, -20, 3, 3, '#b58c54'], [7, -4, 3, 3, '#b58c54'],
  ],
  'novice-fire-mage': [
    [-6, -5, 5, 6, '#352c2a'], [1, -5, 5, 6, '#352c2a'],
    [-8, -18, 16, 15, '#a54434'], [-6, -25, 12, 9, '#642d38'],
    [-4, -22, 8, 6, '#c18b67'], [8, -15, 4, 5, '#ffd386'],
  ],
  bandit: [
    [-6, -5, 5, 6, '#352c2a'], [1, -5, 5, 6, '#352c2a'],
    [-8, -17, 16, 13, '#734438'], [-6, -25, 12, 9, '#4d3236'],
    [-4, -22, 8, 6, '#c18b67'], [-8, -10, 16, 2, '#a67843'],
    [8, -15, 3, 10, '#b9b5aa'],
  ],
  deer: [[-13,-12,20,11,'#99623d'],[-11,-3,3,8,'#593c2c'],[3,-3,3,8,'#593c2c'],
    [4,-20,5,13,'#99623d'],[7,-22,9,6,'#bb8756'],[8,-26,2,6,'#e5ca96'],[13,-28,2,7,'#e5ca96']],
  rabbit: [[-8,-9,13,10,'#c2b7a8'],[2,-12,8,8,'#ddd0bd'],[3,-19,3,8,'#ddd0bd'],
    [7,-18,2,7,'#e8ccbe'],[-11,-7,5,5,'#eee4d6'],[8,-10,2,2,'#3a302c']],
  fox: [[-12,-9,20,10,'#c66836'],[-22,-9,13,6,'#da7841'],[-24,-9,6,5,'#eee1c8'],
    [5,-14,9,9,'#db7840'],[5,-18,3,5,'#ad4d2d'],[11,-17,3,5,'#ad4d2d'],[11,-8,6,4,'#f1dec0']],

  wolf: [
    [-14, -7, 5, 4, '#495865'], [-8, -1, 4, 6, '#38424f'], [5, -1, 4, 6, '#38424f'],
    [-10, -10, 20, 11, '#8094a6'], [2, -15, 10, 10, '#a8b9c6'],
    [3, -19, 3, 5, '#a8b9c6'], [9, -18, 3, 5, '#a8b9c6'], [11, -10, 5, 4, '#495865'],
    [9, -13, 2, 2, '#ffe293'],
  ],
  rat: [
    [-15, -1, 10, 2, '#daa19b'], [-15, -4, 2, 4, '#daa19b'],
    [-8, -8, 15, 10, '#84654d'], [2, -10, 5, 5, '#d9968d'],
    [4, -6, 7, 6, '#b78a6c'], [8, -5, 2, 2, '#322a32'], [10, -2, 2, 2, '#efb0a2'],
  ],
  crab: [
    [-12, 0, 5, 3, '#874e39'], [7, 0, 5, 3, '#874e39'],
    [-10, -9, 20, 11, '#c97545'], [-6, -12, 12, 5, '#e29a56'],
    [-15, -8, 6, 5, '#e29a56'], [9, -8, 6, 5, '#e29a56'],
    [-14, -11, 3, 4, '#e29a56'], [11, -11, 3, 4, '#e29a56'],
    [-5, -9, 2, 2, '#382c32'], [3, -9, 2, 2, '#382c32'],
  ],
  'large-spider': [
    [-20, -12, 40, 3, '#b96a62'], [-22, -6, 44, 3, '#b96a62'],
    [-20, 1, 40, 3, '#b96a62'], [-17, 6, 34, 3, '#b96a62'],
    [-10, -18, 20, 16, '#713a43'], [-7, -8, 14, 12, '#993e44'],
    [-4, -5, 3, 2, '#ffcf78'], [1, -5, 3, 2, '#ffcf78'],
  ],
  skeleton: [
    [-5, -5, 3, 7, '#c0b396'], [2, -5, 3, 7, '#c0b396'],
    [-7, -17, 14, 11, '#c0b396'], [-4, -14, 8, 2, '#5d5148'],
    [-4, -10, 8, 2, '#5d5148'], [-5, -25, 10, 8, '#ded5b4'],
    [-3, -22, 2, 2, '#4b413c'], [1, -22, 2, 2, '#4b413c'],
    [7, -17, 3, 12, '#a2abb5'],
  ],
  spider: [
    [-15, -10, 30, 2, '#ae8eb5'], [-15, -5, 30, 2, '#ae8eb5'],
    [-14, 0, 28, 2, '#ae8eb5'], [-12, 4, 24, 2, '#ae8eb5'],
    [-7, -14, 14, 13, '#624469'], [-5, -6, 10, 9, '#8c6299'],
    [-3, -4, 2, 2, '#f3cf7d'], [1, -4, 2, 2, '#f3cf7d'],
  ],
};

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  function tile(x, y, size) {
    const variation = ((x * 37) ^ (y * 53)) & 15;
    const px = x * size;
    const py = y * size;
    const terrain = fieldTileTerrain(x, y);
    rect(px, py, size, size, colors[terrain]);
    if (terrain === 'forest') {
      rect(px + 7, py + 17, 21, 12, '#31533e');
      rect(px + 8 + variation % 4, py + 5, 12, 17, '#527c53');
      rect(px + 5 + variation % 4, py + 12, 18, 8, '#527c53');
      rect(px + 11 + variation % 4, py + 6, 5, 4, '#82a36e');
    } else {
      rect(px + 4 + variation, py + 8 + variation, 5, 2,
        { road: '#aa936c', town: '#aaa47a', grass: '#75945f' }[terrain]);
    }
  }

  function dungeonTile(area, x, y, size, blocked) {
    const cell = area.tiles[y][x];
    const { wall, floor, accent, motif } = area.appearance;
    const px = x * size;
    const py = y * size;
    const variation = ((x * 37) ^ (y * 53)) & 15;
    rect(px, py, size, size, cell === '#' ? wall : floor);
    if (cell === '#') {
      rect(px + variation, py + 7 + variation, 14, 3, accent + '38');
    } else {
      rect(px + variation, py + 7 + variation, 5, 2, accent + '70');
      if (area.terrain !== '自然地形型') {
        rect(px, py + size - 1, size, 1, wall);
        rect(px + (y % 2 ? 7 : 23), py, 1, size, wall + '80');
      }
      if (cell === '.' && ((x * 31 + y * 17) % 13 === 0)) {
        drawDungeonDetail(px + 8, py + 10, accent, motif);
      }
      if (cell === '+' || (area.bossGate && px + size / 2 === area.bossGate.x && py + size / 2 === area.bossGate.y)) {
        const closed = blocked(px + size / 2, py + size / 2);
        rect(px + 2, py + 2, size - 4, size - 4, '#282326');
        rect(px + 5, py + 5, size - 10, size - 10, closed ? '#805049' : '#626b58');
        for (let offset = 7; offset <= 23; offset += 4) rect(px + offset, py + 6, 2, 20, closed ? '#b77a5c' : floor);
      }
    }
  }

  function drawDungeonDetail(x, y, accent, motif) {
    const mark = (dx, dy, w, h) => rect(x + dx, y + dy, w, h, accent);
    switch (motif) {
      case 'rails': mark(1, 2, 2, 19); mark(13, 2, 2, 19); mark(0, 7, 16, 2); mark(0, 15, 16, 2); break;
      case 'driftwood': case 'roots': mark(0, 10, 17, 3); mark(4, 7, 9, 3); mark(12, 13, 7, 2); break;
      case 'mushrooms': mark(4, 7, 8, 4); mark(7, 10, 2, 6); mark(13, 13, 6, 3); break;
      case 'crystals': mark(3, 9, 4, 10); mark(7, 4, 5, 14); mark(13, 9, 3, 7); break;
      case 'water': mark(0, 7, 18, 2); mark(4, 11, 17, 2); mark(1, 15, 12, 2); break;
      case 'embers': mark(4, 9, 4, 7); mark(9, 4, 4, 10); mark(14, 11, 3, 5); break;
      case 'shelves': mark(0, 2, 18, 2); mark(0, 14, 18, 2); mark(2, 4, 4, 10); mark(8, 6, 3, 8); mark(13, 4, 3, 10); break;
      case 'crates': mark(1, 4, 13, 12); rect(x + 4, y + 6, 7, 8, '#504341'); break;
      case 'sacks': mark(2, 7, 9, 8); mark(4, 5, 5, 2); mark(12, 9, 7, 7); break;
      case 'barrels': mark(2, 4, 11, 14); rect(x + 2, y + 8, 11, 2, '#514238'); rect(x + 2, y + 13, 11, 2, '#514238'); break;
      case 'urns': mark(4, 4, 7, 2); mark(3, 7, 9, 9); mark(5, 16, 5, 2); break;
      case 'pillars': mark(1, 3, 14, 3); mark(4, 6, 8, 10); mark(1, 16, 14, 3); break;
    }
  }

  function drawPortal({ x, y, label, kind }, outdoors) {
    if (outdoors || !kind) {
      const scale = outdoors ? 1 : 0.65;
      rect(x - 23 * scale, y - 30 * scale, 46 * scale, 36 * scale, '#4c494e');
      rect(x - 14 * scale, y - 24 * scale, 28 * scale, 30 * scale, outdoors ? '#211d28' : '#d6b074');
    } else {
      rect(x - 10, y - 10, 20, 20, kind === 'return' ? '#567875' : '#72654e');
      for (let step = -6; step <= 6; step += 4) rect(x - 8, y + step, 16, 2, '#d7bd8e');
    }
    ctx.fillStyle = '#fff1cd';
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px system-ui';
    ctx.fillText(label, x, y - (outdoors ? 37 : 24));
  }

  function drawTree({ x, y }, quantity) {
    rect(x - 15, y + 1, 30, 6, '#263d3288');
    rect(x - 4, y - 17, 8, 21, '#765037');
    rect(x - 17, y - 29, 34, 15, '#274c36');
    rect(x - 12, y - 39, 24, 23, '#46794a');
    rect(x - 19, y - 30, 33, 12, '#568451');
    for (const [dx, dy] of fruitOffsets.slice(0, quantity)) {
      rect(x + dx, y + dy, 5, 5, '#ec6658');
      rect(x + dx + 1, y + dy, 2, 1, '#fff0c9');
    }
  }

  function building({ x, y, w, h, kind, door }) {
    const inn = kind === 'inn';
    const shop = kind.endsWith('-shop') || kind === 'trade-post';
    rect(x + 3, y + 6, w + 4, h, '#363e30');
    rect(x, y + 14, w, h - 14, '#d1b087');
    const roof = { inn: '#85533e', center: '#575381', warehouse: '#7b5638', house: '#5c7451' };
    rect(x - 3, y, w + 6, h - 17, roof[kind] ?? '#666c51');
    rect(x - 3, y + 5, w + 6, 4, inn ? '#a77353' : '#81886b');
    rect(x - 3, y + h - 22, w + 6, 5, '#4c4637');
    rect(x + w / 2 - 7, y + h - 17, 14, 17, '#443729');
    rect(x + 8, y + h - 13, 8, 7, '#e3ce93');
    rect(x + w - 16, y + h - 13, 8, 7, '#e3ce93');
    const guild = kind === 'guild';
    const civic = kind === 'center' || kind === 'warehouse';
    if (!inn && !shop && !guild && !civic) return;
    rect(x + w / 2 - 17, y + 10, 34, 24, '#f0dbad');
    ctx.fillStyle = '#493821';
    ctx.textAlign = 'center';
    ctx.font = guild || civic ? 'bold 10px system-ui' : 'bold 15px system-ui';
    const labels = { inn: '宿', guild: 'ギルド', 'goods-shop': '道具', 'weapon-shop': '装備', 'trade-post': '交易',
      center: '国の中心', warehouse: '倉庫' };
    ctx.fillText(labels[kind], x + w / 2, y + 27);
    rect(door.x - 10, door.y - 6, 20, 12, '#cfbb8b');
  }

  function actor({ x, y, hp, maxHp, flash, moving, kind }, player, time) {
    rect(x - 11, y + 4, 22, 5, '#24352c88');
    if (player) {
      const step = moving ? Math.floor(time / 105) % 2 * 3 : 0;
      rect(x - 6, y - 3, 4, 9 - step, '#252d2e');
      rect(x + 2, y - 3, 4, 6 + step, '#252d2e');
      rect(x - 9, y - 15, 18, 15, flash ? '#fff0dc' : '#275064');
      rect(x - 6, y - 22, 12, 10, '#f2c694');
      rect(x - 7, y - 24, 14, 5, '#573b2c');
      return;
    }
    const sprite = enemySprites[kind];
    for (const [left, top, width, height, color] of sprite) {
      rect(x + left, y + top, width, height, flash ? '#ffd38b' : color);
    }
    if (animalTypes[kind]) return;
    rect(x - 11, y - 23, 22, 3, '#30252a');
    rect(x - 11, y - 23, 22 * hp / maxHp, 3, '#f1a678');
  }

  function drawResident({ x, y }, carrying, tint) {
    rect(x - 7, y + 2, 14, 4, '#24352c88');
    rect(x - 5, y - 9, 10, 12, tint);
    rect(x - 4, y - 15, 8, 7, '#ecc18e');
    if (carrying) rect(x + 4, y - 7, 6, 7, carrying.kind === 'wood' ? '#8b5832' : '#dcb759');
  }

  function drawSource(source, minute) {
    const { x, y, kind } = source;
    if (kind === 'food') {
      drawTree(source, sourceQuantity(source, minute));
    } else if (source.readyAt > minute) {
      rect(x - 6, y - 6, 12, 8, '#766049');
    } else {
      rect(x - 3, y - 18, 6, 20, '#765037');
      rect(x - 11, y - 28, 22, 16, '#214e37');
      rect(x - 8, y - 31, 16, 11, '#52885b');
    }
  }

  return function render(state, time, minute) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    rect(0, 0, width, height, '#192623');
    const { player, encounters, strike } = state;
    const left = Math.round(player.x - width / 2);
    const top = Math.round(player.y - height / 2);
    ctx.translate(-left, -top);
    const { tile: size } = settings;
    const area = state.area ?? field;
    const outdoors = area === field;
    const drawTile = outdoors ? tile
      : (x, y, size) => dungeonTile(area, x, y, size, state.dungeonBlocks ?? (() => false));
    for (let y = Math.max(0, Math.floor(top / size)); y * size < Math.min(area.height, top + height); y++) {
      for (let x = Math.max(0, Math.floor(left / size)); x * size < Math.min(area.width, left + width); x++) {
        drawTile(x, y, size);
      }
    }
    const visible = ({ x, y }) =>
      x >= left - 100 && x <= left + width + 100 && y >= top - 80 && y <= top + height + 80;
    for (const entry of outdoors ? buildings : []) {
      if (visible(entry)) building(entry);
    }
    if (outdoors) {
      for (const [index, nation] of state.nations.nations.entries()) {
        for (const city of nation.cities) {
          if (modeFor(city, player) !== 'near') continue;
          for (const source of city.sources) if (visible(source)) drawSource(source, minute);
          for (const entry of city.buildings) if (visible(entry)) building(entry);
          const site = city.project?.site;
          if (site && visible(site)) {
            rect(site.x, site.y, site.w, site.h, '#bfa16d66');
            rect(site.x, site.y + site.h - 5, site.w, 5, '#dec087');
          }
          for (const resident of city.residents) {
            const position = residentPosition(city, resident, minute);
            if (visible(position)) drawResident(position, resident.carrying, index === 0 ? '#80663e' : '#76608c');
          }
        }
      }
    }
    if (outdoors) {
      for (const adventurer of state.adventurers?.individuals ?? []) {
        if (adventurer.sleepUntil !== null || !visible(adventurer)) continue;
        drawResident(adventurer, false, adventurer.weaponClass === 'two-handed' ? '#b37037' : '#337d9b');
        ctx.fillStyle = '#fff3d6';
        ctx.textAlign = 'center';
        ctx.font = '11px system-ui';
        ctx.fillText(`冒険者 Lv.${adventurer.level}`, adventurer.x, adventurer.y - 24);
      }
      for (const merchant of state.merchants?.individuals ?? []) {
        if (merchant.sleepUntil !== null || !visible(merchant)) continue;
        drawResident(merchant, false, '#86722f');
        ctx.fillStyle = '#fff3d6';
        ctx.textAlign = 'center';
        ctx.font = '11px system-ui';
        ctx.fillText('行商人', merchant.x, merchant.y - 24);
      }
    }
    if (outdoors) {
      for (const { portal } of dungeons) if (visible(portal)) drawPortal(portal, true);
    } else {
      for (const portal of area.portals) if (visible(portal)) drawPortal(portal, false);
      if (area.chest && visible(area.chest)) {
        const { x, y } = area.chest;
        rect(x - 9, y - 7, 18, 14, '#59402e');
        rect(x - 8, y - 6, 16, 5, state.dungeonRoom.chestOpened ? '#342b29' : '#bd8952');
        rect(x - 2, y - 2, 4, 4, '#e6c16b');
      }
    }
    for (const { x, y, materials, equipment, contents } of state.lootDrops) {
      rect(x - 5, y - 5, 10, 10, '#654319');
      rect(x - 4, y - 4, 8, 8, materials.length || equipment || contents?.length ? '#bc8a55' : '#f2bc35');
      rect(x - 2, y - 3, 3, 2, '#fff1a0');
    }
    if (outdoors && state.mobWorld) {
      for (const enemy of mobsIn(state.mobWorld, left - 100, top - 80, left + width + 100, top + height + 80)) {
        if (visible(enemy)) actor(enemy, false, time);
      }
    } else {
      for (const { home, enemy } of encounters) {
        if (!enemy || !visible(enemy)) continue;
        if (home.boss) rect(enemy.x - 12, enemy.y + 9, 24, 4, '#af6963');
        actor(enemy, false, time);
      }
    }
    actor(player, true, time);
    const harvest = outdoors && state.harvest;
    if (harvest) {
      const { x, y } = harvest.source;
      rect(x - 22, y - 51, 44, 8, '#202a21');
      rect(x - 20, y - 49, 40 * Math.min(1, harvest.elapsed / harvestSeconds[harvest.source.kind]), 4, '#f3cd75');
    }
    if (strike) {
      ctx.beginPath();
      ctx.moveTo(player.x, player.y - 8);
      ctx.lineTo(strike.x, strike.y - 8);
      ctx.strokeStyle = '#fae2a2';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  };
}
