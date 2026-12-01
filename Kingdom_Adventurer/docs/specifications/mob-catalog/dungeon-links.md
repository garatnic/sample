# DEV-115配置と現行MOBの参照対応

参照元は[20ダンジョンの個別設計とJSON](../dungeon-encounters/README.md)。既存の背景・階層・配置、集団、護衛、復活、座標はそちらが正本。以下は新カタログを参照するための対応表。カタログの能力値候補と、現行データの実装ID・実能力値はそれぞれ独立する。追加の戦闘意図は配置側で将来扱う候補。

## 通常敵27種

| 配置名 | 新カタログの参照ID | 個体数 | 配置側の行動意図 |
| --- | --- | --- | --- |
| 泥ガニ | mob.mudcrab.1 | 29 | — |
| 大ネズミ | mob.skeever.1 | 33 | — |
| オオカミ | mob.wolf.2 | 44 | — |
| 小型クモ | mob.frostbite-spider.small-white.3 | 60 | — |
| 洞殻虫 | mob.chaurus.12 | 6 | — |
| 氷の生霊 | mob.ice-wraith.ice-wraiths.9 | 31 | 狭い通路では冷気付き近接を主に想定 |
| ユキグマ | mob.bear.bear-snow.20 | 1 | — |
| 盗賊 | mob.bandits.bandit.1h-warrior.1 | 91 | — |
| 石洞民斥候 | mob.falmer.warrior.9 | 17 | — |
| 石洞民弓兵 | mob.falmer.archer.9 | 5 | — |
| 大クモ | mob.frostbite-spider.large-red.6 | 5 | — |
| 盗賊弓兵 | mob.bandits.bandit.archer.1 | 30 | — |
| 噛み魚 | mob.slaughterfish.1 | 9 | — |
| 火術師見習い | mob.fire-mage.novice-fire-mage.1 | 6 | — |
| 死霊術師 | mob.necromancer.novice-necromancer.1 | 12 | — |
| 亡霊 | mob.ghost.yngvild-ghost.melee.x | 32 | — |
| 脚型作業機 | mob.dwarven-spider.dwarven-spider-worker.12 | 32 | — |
| 機械修理工 | mob.dwarven-spider.dwarven-spider-worker.12 | 4 | 機械系の味方を対象とする修理。回復量・対象判定は未決 |
| 球殻警備機 | mob.dwarven-sphere.blade-launcher.16 | 7 | — |
| 吸血鬼の従者 | mob.vampire-thrall.vampires-thrall.weapon-spell.x | 20 | — |
| 吸血鬼 | mob.vampires.vampire.6 | 5 | — |
| スケルトン | mob.skeletons.skeleton.1h-warrior.1 | 11 | — |
| 墓守の屍兵 | mob.draugr.1h-warrior.1 | 12 | — |
| スケルトン弓兵 | mob.skeletons.skeleton.archer.1 | 11 | — |
| 樹根霊 | mob.spriggan.8 | 5 | 根の足止め。既存動物の連携条件は配置側 |
| 盾持ち盗賊 | mob.bandits.bandit.guardian.1 | 11 | — |
| ウィスプ | mob.wisps.wisp.1 | 23 | 導灯の冷気遠隔。出典のEnergy Sapには置換を強制しない |

## 首領20枠

| ダンジョン | 地下1階通常数 | 地下2階通常数 | 首領名 | 新カタログの参照ID | 維持する配置上の戦闘意図 |
| --- | --- | --- | --- | --- | --- |
| [dungeon-001](../dungeon-encounters/dungeon-001.md) | 8 | 9 | 潮笛の殻主（大泥ガニ） | mob.mudcrab.giant.3 | 正面薙ぎ・構えによる硬化 |
| [dungeon-002](../dungeon-encounters/dungeon-002.md) | 10 | 12 | 白根の群れ長（大狼） | mob.wolf.ice-wolf.6 | 予告付き直線突進 |
| [dungeon-003](../dungeon-encounters/dungeon-003.md) | 12 | 15 | 硝子茸の巣母（大型洞殻虫） | mob.chaurus.chaurus-reaper.20 | 毒液と攻撃後の隙 |
| [dungeon-004](../dungeon-encounters/dungeon-004.md) | 12 | 13 | 霜棚の主（霜裂きの再生獣） | mob.trolls.frost-troll.22 | 予告付き連打と自己再生 |
| [dungeon-005](../dungeon-encounters/dungeon-005.md) | 11 | 13 | 赤鉄の坑長（両手槌の盗賊） | mob.bandits.bandit-chief.chief-1.6 | 両手槌の押し返し |
| [dungeon-006](../dungeon-encounters/dungeon-006.md) | 12 | 14 | 反響坑の聞き手（石洞民の斥候長） | mob.falmer.falmer-skulker.warrior.18 | 静止からの伏兵攻撃 |
| [dungeon-007](../dungeon-encounters/dungeon-007.md) | 15 | 17 | 藍脈の糸后（大クモ） | mob.frostbite-spider.giant-frostbite-spider.giant-red.14 | 前方の毒糸による足止め |
| [dungeon-008](../dungeon-encounters/dungeon-008.md) | 13 | 15 | 灰梁の関守（盾持ち盗賊） | mob.bandits.bandit-thug.guardian.9 | 盾受けと連打への反撃 |
| [dungeon-009](../dungeon-encounters/dungeon-009.md) | 10 | 12 | 井守の残水喰らい（大噛み魚） | mob.slaughterfish.1 | 陸上歩行を伴う突進。大型化・Lv/HPの差は未決 |
| [dungeon-010](../dungeon-encounters/dungeon-010.md) | 12 | 13 | 二灯の火番（火術師） | mob.fire-mage.apprentice-fire-mage.6 | 火炎攻撃と間欠周期 |
| [dungeon-011](../dungeon-encounters/dungeon-011.md) | 9 | 10 | 穀底の古鼠（大ネズミ） | mob.skeever.1 | 通常の大ネズミを使用。固有技なし |
| [dungeon-012](../dungeon-encounters/dungeon-012.md) | 15 | 17 | 雨筆の最後の書記（文書庫の亡霊） | mob.ghost.yngvild-ghost.melee.x | 冷気射撃と書架を使う射線 |
| [dungeon-013](../dungeon-encounters/dungeon-013.md) | 20 | 23 | ひび鐘の蒸気番（球殻警備機改修型） | mob.dwarven-sphere.dwarven-sphere-guardian.blade-launcher.24 | 球殻機の蒸気技。蒸気巨兵の技を補助参照 |
| [dungeon-014](../dungeon-encounters/dungeon-014.md) | 12 | 13 | 蝋印の仮宿主（吸血鬼） | mob.vampires.blooded-vampire.12 | 短射程の吸命 |
| [dungeon-015](../dungeon-encounters/dungeon-015.md) | 16 | 18 | 欠月の祭室番（墓守の屍兵の長） | mob.draugr.draugr-overlord.7 | 短いよろめきに限定した叫び |
| [dungeon-016](../dungeon-encounters/dungeon-016.md) | 10 | 11 | 石麹の樽裏グモ（大クモ） | mob.frostbite-spider.large-red.6 | 狭所から出て攻撃後に引く |
| [dungeon-017](../dungeon-encounters/dungeon-017.md) | 13 | 14 | 墨潮の荷改め（双短剣の密輸頭） | mob.bandits.bandit-chief.chief-1.6 | 双短剣の固定二段 |
| [dungeon-018](../dungeon-encounters/dungeon-018.md) | 12 | 15 | 春眠の根守り（樹根霊） | mob.spriggan.spriggan-matron.18 | 根による拘束と固定護衛 |
| [dungeon-019](../dungeon-encounters/dungeon-019.md) | 16 | 18 | 銅皿の勘定頭（重装の傭兵隊長） | mob.bandits.bandit-chief.chief-3.16 | 重装・両手武器・前衛と射手の組み合わせ |
| [dungeon-020](../dungeon-encounters/dungeon-020.md) | 20 | 22 | 風踏みの送り手（導灯の母霊） | mob.wisps.wispmother.28 | 固定配置の追従光と冷気射撃 |

硝子茸の巣母の毒液、藍脈の糸后の拘束、蒸気番の蒸気、修理工の修理など、参照モデルと配置上の狙いに差がある場合はこの表で追跡する。穀底の古鼠・大噛み魚・冷気亡霊など、元の定義を共用する場合も首領枠・意図はそれぞれ識別する。出現条件や固有の数値は後工程で設計する。

## 現行実装ID8件

| 実装 ID | 名前 | 新カタログの参照ID |
| --- | --- | --- |
| bandit | 盗賊 | mob.bandits.bandit.1h-warrior.1 |
| wolf | オオカミ | mob.wolf.2 |
| rat | 大ネズミ | mob.skeever.1 |
| crab | 泥ガニ | mob.mudcrab.1 |
| spider | 小型クモ | mob.frostbite-spider.small-white.3 |
| deer | シカ | mob.deer.1 |
| rabbit | ウサギ | mob.hare.1 |
| fox | キツネ | mob.fox.2 |
