# DEV-115配置とMOB定義案の対応

野外の出現重み、ダンジョンの座標・階層・グループ・護衛・復活は配置側で管理する。ここでは既存配置から [MOB ID](mobs.csv) を引く。参照元は [DEV-115個別資料とJSON](../dungeon-encounters/README.md)。各階の集団メンバーと独立配置を合算し、護衛参照は二重計上していない。

## 通常敵

| DEV-115名 | MOB ID | 配置総数 |
| --- | --- | --- |
| 泥ガニ | crab | 29 |
| 大ネズミ | rat | 33 |
| オオカミ | wolf | 44 |
| 小型クモ | spider | 60 |
| 盗賊 | bandit | 91 |
| ユキグマ | snow-bear | 1 |
| 噛み魚 | fish | 9 |
| 洞殻虫 | chaurus | 6 |
| 石洞民斥候 | cave-scout | 17 |
| スケルトン | skeleton | 11 |
| 墓守の屍兵 | tomb-guard | 12 |
| 亡霊 | ghost | 32 |
| 吸血鬼 | vampire | 5 |
| 死霊術師 | necromancer | 12 |
| 火術師見習い | fire-mage | 6 |
| 氷の生霊 | ice-wraith | 31 |
| ウィスプ | wisp | 23 |
| 樹根霊 | root-spirit | 5 |
| 脚型作業機 | walker | 32 |
| 球殻警備機 | sphere | 7 |
| 機械修理工 | repairer | 4 |
| 大クモ | large-spider | 5 |
| 盗賊弓兵 | bandit-archer | 30 |
| 盾持ち盗賊 | bandit-guard | 11 |
| 吸血鬼の従者 | thrall | 20 |
| スケルトン弓兵 | skeleton-archer | 11 |
| 石洞民弓兵 | cave-archer | 5 |

## ダンジョンとボス

各階の欄は通常敵の種類と個体数。穀底の古鼠は通常の大ネズミを流用し、ボス表示名・撃破判定は配置側に置く。

| ダンジョン | 地下1階 | 地下2階 | 首領スロット名 | MOB ID |
| --- | --- | --- | --- | --- |
| [dungeon-001](../dungeon-encounters/dungeon-001.md) | crab ×7、rat ×1 | crab ×9 | 潮笛の殻主（大泥ガニ） | crab-chief |
| [dungeon-002](../dungeon-encounters/dungeon-002.md) | wolf ×10 | wolf ×12 | 白根の群れ長（大狼） | wolf-chief |
| [dungeon-003](../dungeon-encounters/dungeon-003.md) | spider ×12 | chaurus ×6、spider ×9 | 硝子茸の巣母（大型洞殻虫） | chaurus-chief |
| [dungeon-004](../dungeon-encounters/dungeon-004.md) | ice-wraith ×12 | ice-wraith ×12、snow-bear ×1 | 霜棚の主（霜裂きの再生獣） | frost-regenerator |
| [dungeon-005](../dungeon-encounters/dungeon-005.md) | bandit ×11 | bandit ×13 | 赤鉄の坑長（両手槌の盗賊） | bandit-chief-hammer |
| [dungeon-006](../dungeon-encounters/dungeon-006.md) | cave-scout ×8、spider ×4 | cave-scout ×9、cave-archer ×5 | 反響坑の聞き手（石洞民の斥候長） | cave-chief |
| [dungeon-007](../dungeon-encounters/dungeon-007.md) | spider ×15 | large-spider ×5、spider ×12 | 藍脈の糸后（大クモ） | spider-queen |
| [dungeon-008](../dungeon-encounters/dungeon-008.md) | bandit ×8、bandit-archer ×5 | bandit ×6、bandit-archer ×9 | 灰梁の関守（盾持ち盗賊） | bandit-chief-shield |
| [dungeon-009](../dungeon-encounters/dungeon-009.md) | crab ×10 | fish ×9、crab ×3 | 井守の残水喰らい（大噛み魚） | fish-chief |
| [dungeon-010](../dungeon-encounters/dungeon-010.md) | bandit ×7、bandit-archer ×5 | bandit ×7、fire-mage ×6 | 二灯の火番（火術師） | fire-chief |
| [dungeon-011](../dungeon-encounters/dungeon-011.md) | rat ×9 | rat ×10 | 穀底の古鼠（大ネズミ） | rat |
| [dungeon-012](../dungeon-encounters/dungeon-012.md) | ghost ×9、necromancer ×6 | ghost ×11、necromancer ×6 | 雨筆の最後の書記（文書庫の亡霊） | ghost-chief |
| [dungeon-013](../dungeon-encounters/dungeon-013.md) | walker ×18、repairer ×2 | sphere ×7、walker ×14、repairer ×2 | ひび鐘の蒸気番（球殻警備機改修型） | sphere-steam |
| [dungeon-014](../dungeon-encounters/dungeon-014.md) | thrall ×12 | thrall ×8、vampire ×5 | 蝋印の仮宿主（吸血鬼） | vampire-chief |
| [dungeon-015](../dungeon-encounters/dungeon-015.md) | tomb-guard ×5、skeleton ×11 | tomb-guard ×7、skeleton-archer ×11 | 欠月の祭室番（墓守の屍兵の長） | tomb-chief |
| [dungeon-016](../dungeon-encounters/dungeon-016.md) | rat ×10 | spider ×8、rat ×3 | 石麹の樽裏グモ（大クモ） | spider-ambush |
| [dungeon-017](../dungeon-encounters/dungeon-017.md) | bandit-archer ×1、bandit ×12 | bandit ×14 | 墨潮の荷改め（双短剣の密輸頭） | bandit-chief-dual |
| [dungeon-018](../dungeon-encounters/dungeon-018.md) | wolf ×12 | root-spirit ×5、wolf ×10 | 春眠の根守り（樹根霊） | root-chief |
| [dungeon-019](../dungeon-encounters/dungeon-019.md) | bandit ×7、bandit-archer ×5、bandit-guard ×4 | bandit-guard ×7、bandit-archer ×5、bandit ×6 | 銅皿の勘定頭（重装の傭兵隊長） | mercenary-chief |
| [dungeon-020](../dungeon-encounters/dungeon-020.md) | ghost ×12、wisp ×8 | wisp ×15、ice-wraith ×7 | 風踏みの送り手（導灯の母霊） | wisp-mother |
