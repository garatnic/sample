const tile = 32;

export const difficultyLevels = {
  novice: { playerDamageMultiplier: 2, enemyDamageMultiplier: 0.5 },
  apprentice: { playerDamageMultiplier: 1.5, enemyDamageMultiplier: 0.75 },
  adept: { playerDamageMultiplier: 1, enemyDamageMultiplier: 1 },
  expert: { playerDamageMultiplier: 0.75, enemyDamageMultiplier: 1.5 },
  master: { playerDamageMultiplier: 0.5, enemyDamageMultiplier: 2 },
  legendary: { playerDamageMultiplier: 0.25, enemyDamageMultiplier: 3 },
};

export const settings = {
  tile,
  mapTiles: 256,
  get mapWidth() { return this.mapTiles * this.tile; },
  get mapHeight() { return this.mapTiles * this.tile; },
  player: { maxHp: 100, speed: 180, range: 16, damage: 17, radius: 10 },
  difficulty: difficultyLevels.adept,
  currency: { startingGold: 10, pickupRadius: 18 },
  inn: { price: 10 },
  enemy: { reach: 15, aggro: 175, leash: 245 },
};

export const enemyTypes = {
  bandit: { name: '盗賊', humanoid: true, gold: 5, equipmentPriceLimit: 10,
    maxHp: 42, speed: 92, weaponId: 'iron-sword',
    skills: new Map([['one-handed', { value: 15 }], ['heavy-armor', { value: 15 }]]),
    armor: new Map([['shield', 'iron-shield']]) },
  'bandit-archer': { name: '盗賊弓兵', humanoid: true, gold: 5, equipmentPriceLimit: 10,
    maxHp: 35, speed: 92, weaponId: 'iron-dagger', defense: 0,
    rangedWeaponId: 'long-bow', rangedReach: 5 * tile, rangedShots: 12,
    skills: new Map([['archery', { value: 15 }], ['one-handed', { value: 15 }]]) },
  'novice-fire-mage': { name: '火術師見習い', humanoid: true, gold: 5, equipmentPriceLimit: 10,
    maxHp: 50, maxMp: 100, speed: 86, weaponId: 'iron-dagger', defense: 0,
    castsFlames: true, skills: new Map([['destruction', { value: 15 }], ['one-handed', { value: 15 }]]) },
  wolf: { materials: ['wolf-hide', 'wolf-fang'], name: 'オオカミ', defense: 15, maxHp: 42, speed: 108, damage: 9, attackDelay: 0.82 },
  rat: { materials: ['rat-meat', 'small-bone'], name: '大ネズミ', defense: 0, maxHp: 26, speed: 98, damage: 5, attackDelay: 0.72 },
  crab: { materials: ['crab-shell'], name: '泥ガニ', defense: 60, maxHp: 46, speed: 62, damage: 8, attackDelay: 1.05 },
  spider: { materials: ['spider-silk', 'venom-sac'], name: '小型クモ', defense: 25, maxHp: 34, speed: 86, damage: 7, attackDelay: 0.9 },
  'large-spider': { materials: ['spider-silk', 'venom-sac'], name: '大クモ',
    defense: 35, maxHp: 150, speed: 76, damage: 14, attackDelay: 1.1 },
  skeleton: { materials: ['small-bone'], name: 'スケルトン', humanoid: true, maxHp: 50, speed: 82,
    weaponId: 'iron-sword', skills: new Map([['one-handed', { value: 15 }]]),
    defense: 0, poisonResistance: 1, frostResistance: 0.5 },
};

export const animalTypes = {
  deer: { name: 'シカ', maxHp: 34, defense: 0, speed: 145, materials: ['deer-hide', 'antler'] },
  rabbit: { name: 'ウサギ', maxHp: 20, defense: 0, speed: 155, materials: ['rabbit-fur'] },
  fox: { name: 'キツネ', maxHp: 26, defense: 0, speed: 150, materials: ['fox-fur'] },
};

export const mobTypes = { ...enemyTypes, ...animalTypes };
