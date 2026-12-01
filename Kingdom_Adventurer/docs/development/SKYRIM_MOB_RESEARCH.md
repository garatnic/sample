# DEV-119 固定ダンジョンの敵とSkyrim参考モデルの対応

2026-12-01。基準は [取得時のmain](https://github.com/garatnic/sample/commit/6111b99625da23a4b80ef8985e8219c186b375ba)（ver.76）と[DEV-115の配置](../specifications/dungeon-encounters/README.md)。Skyrimの出典値と本作の設計差を記録する。本作向けの能力値・実装仕様は未決定。

## 対象と検証

個別MarkdownとJSONを20組取得した。40階層の集団メンバーと独立配置を合算し、各階の個体数・登場種名・ボス名を個別Markdownと照合した。護衛は座標参照なので再加算しない。通常敵552体・27種、ボス20体・20枠で、依頼文との種名の差異はない。穀底の古鼠は既存の大ネズミをボス枠で使用する。47対象すべてに比較モデルを割り当てた。

## 通常敵の対応

| 敵 | 配置数 | ダンジョンID | 比較表ID | 選定根拠・差異 |
| --- | --- | --- | --- | --- |
| 泥ガニ | 29 | 001、009 | [MC](skyrim-enemies/animal.md#mudcrab) | 小型〜大型。既存の防御値は本作独自 |
| 大ネズミ | 33 | 001、011、016 | [SK](skyrim-enemies/animal.md#skeever) | 咬みつく小型獣 |
| オオカミ | 44 | 002、018 | [WO](skyrim-enemies/animal.md#wolf) | 通常Wolf。Ice Wolfは上位比較 |
| 小型クモ | 60 | 003、006、007、016 | [SP](skyrim-enemies/arthropod.md#frostbite-spider) | 小型の赤／白。Skyrimでは毒吐きも使用 |
| 盗賊 | 91 | 005、008、010、017、019 | [BW](skyrim-enemies/humanoid.md#bandits) | 片手戦士を基準。武器や防具が個体差を生む |
| ユキグマ | 1 | 004 | [BE](skyrim-enemies/animal.md#bear) | Snow Bear |
| 噛み魚 | 9 | 009 | [SF](skyrim-enemies/animal.md#slaughterfish) | 魚種は近い。陸上移動は独自 |
| 洞殻虫 | 6 | 003 | [CH](skyrim-enemies/arthropod.md#chaurus) | 通常Chaurus。地上から毒液を吐く |
| 石洞民斥候 | 17 | 006 | [FA](skyrim-enemies/humanoid.md#falmer) | 片手戦士を参照。盾と失明・聴覚は同一仕様として扱わない |
| スケルトン | 11 | 015 | [SB](skyrim-enemies/undead.md#skeletons) | 片手戦士 |
| 墓守の屍兵 | 12 | 015 | [DR](skyrim-enemies/undead.md#draugr) | 低〜中位の近接Draugr |
| 亡霊 | 32 | 012、020 | [GH](skyrim-enemies/undead.md#ghost) | Yngvildの敵対亡霊。近接役の参考 |
| 吸血鬼 | 5 | 014 | [VA](skyrim-enemies/undead.md#vampires) | 通常級を基準に吸命と片手を参照 |
| 死霊術師 | 12 | 012 | [NE](skyrim-enemies/humanoid.md#necromancer) | Novice〜Adept。味方の死体蘇生と汎用蘇生の対象条件は別途検討 |
| 火術師見習い | 6 | 010 | [FM](skyrim-enemies/humanoid.md#fire-mage) | Novice Fire Mage |
| 氷の生霊 | 31 | 004、020 | [IW](skyrim-enemies/creature.md#ice-wraith) | 冷気付き近接のIce Wraith |
| ウィスプ | 23 | 020 | [WI](skyrim-enemies/creature.md#wisps) | 姿と配置上の役割はWisp、冷気攻撃はShadeを補助参照 |
| 樹根霊 | 5 | 018 | [SG](skyrim-enemies/creature.md#spriggan) | 樹精・毒・動物連携はSpriggan。根による足止めは独自 |
| 脚型作業機 | 32 | 013 | [DS](skyrim-enemies/machine.md#dwarven-spider) | Worker。電撃と自爆は上位系列の比較用 |
| 球殻警備機 | 7 | 013 | [DH](skyrim-enemies/machine.md#dwarven-sphere) | 通常Sphere。射撃と接近後の刃が参考 |
| 機械修理工 | 4 | 013 | [DS](skyrim-enemies/machine.md#dwarven-spider) | Workerは機体・職名の近似。味方修理の直接対応モデル未確認 |
| 大クモ | 5 | 007 | [SP](skyrim-enemies/arthropod.md#frostbite-spider) | Large系列 |
| 盗賊弓兵 | 30 | 008、010、017、019 | [BW](skyrim-enemies/humanoid.md#bandits) | Archer |
| 盾持ち盗賊 | 11 | 019 | [BW](skyrim-enemies/humanoid.md#bandits) | Guardian |
| 吸血鬼の従者 | 20 | 014 | [TH](skyrim-enemies/humanoid.md#vampire-thrall) | Vampire's Thrallの近接役 |
| スケルトン弓兵 | 11 | 015 | [SB](skyrim-enemies/undead.md#skeletons) | Archer |
| 石洞民弓兵 | 5 | 006 | [FA](skyrim-enemies/humanoid.md#falmer) | Archer |

## 固有ボスの対応

| 設計資料 | ボス | 比較表ID | Skyrim参考モデル | 設計との差異 |
| --- | --- | --- | --- | --- |
| [001](../specifications/dungeon-encounters/dungeon-001.md) | 潮笛の殻主（大泥ガニ） | [MC](skyrim-enemies/animal.md#mudcrab) | Giant Mudcrab | 同形態の上位種。正面薙ぎ・構えによる硬化は独自設計 |
| [002](../specifications/dungeon-encounters/dungeon-002.md) | 白根の群れ長（大狼） | [WO](skyrim-enemies/animal.md#wolf) | Ice Wolf | 上位狼の性能差を参照。雪属性や予告付き直線突進は別 |
| [003](../specifications/dungeon-encounters/dungeon-003.md) | 硝子茸の巣母（大型洞殻虫） | [CH](skyrim-enemies/arthropod.md#chaurus) | Chaurus Reaper | 大型の毒吐き。柱を使う配置と攻撃後の隙は本作設計 |
| [004](../specifications/dungeon-encounters/dungeon-004.md) | 霜棚の主（霜裂きの再生獣） | [TR](skyrim-enemies/creature.md#trolls) | Frost Troll | 再生する寒冷地の近接獣。連打の予告と再生量は別 |
| [005](../specifications/dungeon-encounters/dungeon-005.md) | 赤鉄の坑長（両手槌の盗賊） | [BC](skyrim-enemies/humanoid.md#bandits) | Bandit Chief（戦槌装備） | 装備候補に戦槌。押し返し・回復隙は本作設計 |
| [006](../specifications/dungeon-encounters/dungeon-006.md) | 反響坑の聞き手（石洞民の斥候長） | [FA](skyrim-enemies/humanoid.md#falmer) | Falmer Shadowmaster（Warrior） | 上位近接と聴覚。静止からの伏兵攻撃は個別設計 |
| [007](../specifications/dungeon-encounters/dungeon-007.md) | 藍脈の糸后（大クモ） | [SP](skyrim-enemies/arthropod.md#frostbite-spider) | Giant Frostbite Spider | 毒弾と大型化。毒糸の足止めは独自 |
| [008](../specifications/dungeon-encounters/dungeon-008.md) | 灰梁の関守（盾持ち盗賊） | [BW](skyrim-enemies/humanoid.md#bandits) | Bandit Marauder（Guardian） | 盾と重装。連打を見て反撃する条件は個別設計 |
| [009](../specifications/dungeon-encounters/dungeon-009.md) | 井守の残水喰らい（大噛み魚） | [SF](skyrim-enemies/animal.md#slaughterfish) | Slaughterfish | 形態のみ近い。巨大な陸上移動・後ずさり突進の完全対応なし |
| [010](../specifications/dungeon-encounters/dungeon-010.md) | 二灯の火番（火術師） | [FM](skyrim-enemies/humanoid.md#fire-mage) | Apprentice Fire Mage | Flamesを明示的に残す上位個体。予告・間欠周期は独自 |
| [011](../specifications/dungeon-encounters/dungeon-011.md) | 穀底の古鼠（大ネズミ） | [SK](skyrim-enemies/animal.md#skeever) | Skeever | ボス枠の既存ネズミ。追加の固有技なし |
| [012](../specifications/dungeon-encounters/dungeon-012.md) | 雨筆の最後の書記（文書庫の亡霊） | [GH](skyrim-enemies/undead.md#ghost)＋[NE](skyrim-enemies/humanoid.md#necromancer) | Yngvild Ghost＋Necromancer AdeptのIce Spike | 亡霊の姿と冷気射撃を別々に参照。書記と本棚の射線条件は独自 |
| [013](../specifications/dungeon-encounters/dungeon-013.md) | ひび鐘の蒸気番（球殻警備機改修型） | [DH](skyrim-enemies/machine.md#dwarven-sphere)＋[DC](skyrim-enemies/machine.md#dwarven-centurion) | Dwarven Sphere Master＋Dwarven Centurion | 球体の形態とCenturionの蒸気を分離。蒸気付き球体の完全対応なし |
| [014](../specifications/dungeon-encounters/dungeon-014.md) | 蝋印の仮宿主（吸血鬼） | [VA](skyrim-enemies/undead.md#vampires) | Blooded Vampire | 吸命の上位参照。透明化・蘇生や短射程の固定周期は同一視しない |
| [015](../specifications/dungeon-encounters/dungeon-015.md) | 欠月の祭室番（墓守の屍兵の長） | [DR](skyrim-enemies/undead.md#draugr) | Draugr Overlord | 古い武器とUnrelenting Force。短いよろめきに限定する点は独自 |
| [016](../specifications/dungeon-encounters/dungeon-016.md) | 石麹の樽裏グモ（大クモ） | [SP](skyrim-enemies/arthropod.md#frostbite-spider) | Large Frostbite Spider | 大型と咬みつき。樽裏での待機・咬撃後離脱を確認できず |
| [017](../specifications/dungeon-encounters/dungeon-017.md) | 墨潮の荷改め（双短剣の密輸頭） | [BC](skyrim-enemies/humanoid.md#bandits)＋[FW](skyrim-enemies/humanoid.md#forsworn) | Bandit Chief＋Forsworn Ravager（Berserker） | 盗賊首領の役と二刀流を分離。Skyrimの二刀役は斧／剣で、双短剣と固定二段は独自 |
| [018](../specifications/dungeon-encounters/dungeon-018.md) | 春眠の根守り（樹根霊） | [SG](skyrim-enemies/creature.md#spriggan) | Spriggan Matron | 上位樹精と既存動物との連携。根拘束と固定護衛は独自 |
| [019](../specifications/dungeon-encounters/dungeon-019.md) | 銅皿の勘定頭（重装の傭兵隊長） | [BC](skyrim-enemies/humanoid.md#bandits) | Bandit Chief（重装・両手武器候補） | 重装首領。前衛・射手の配置と狭所での詰め直しは本作設計 |
| [020](../specifications/dungeon-encounters/dungeon-020.md) | 風踏みの送り手（導灯の母霊） | [WI](skyrim-enemies/creature.md#wisps) | Wispmother | 冷気の連射。Skyrimには分身召喚があり、DEV-115の追従光は固定敵 |

## Skyrimの出典値

能力値・装備・攻撃・戦利品の正本は[汎用敵DB](skyrim-enemies/README.md)。上の比較IDは該当する系統を開く。選定済み参考個体の名前・役割・設計差はこの資料に記録する。DEV-119当時の出典値、差異、未確認事項は[旧版](https://github.com/garatnic/sample/blob/0d8b38fe3fe67b4a6671d4d95ccdd20ab8922b4c/Kingdom_Adventurer/docs/development/SKYRIM_MOB_RESEARCH.md)から追跡できる。[合意済みの開発方針](MOB_DESIGN_DIRECTION.md)は別資料。

## Kingdom Adventurer ver.76との比較

| 既存種 | 本作 HP / 攻撃 / 防御 / 速度 / 攻撃間隔 | Skyrimの参考HP | 比較 |
| --- | --- | --- | --- |
| 泥ガニ | 46 / 8 / 60 / 62 / 1.05 | 5／35／55 | HPは大型・巨大の間。甲殻防御の値は本作独自 |
| 大ネズミ | 26 / 5 / 0 / 98 / 0.72 | 15 | 出典攻撃欄は5。尾と本作の肉・骨は異なる |
| オオカミ | 42 / 9 / 15 / 108 / 0.82 | 通常22・氷137 | 上位狼の冷気耐性や比率の採用は未決定 |
| 小型クモ | 34 / 7 / 25 / 86 / 0.90 | 15／35 | 白色小型に近いHP。既存敵に毒吐き・継続毒の処理なし |
| 盗賊 | 42 / 9 / 15 / 92 / 0.90 | Lv1は35 | 既存攻撃は固定。ドロップ装備は戦闘力と独立 |

Lv1の主人公はHP100・MP100。素手攻撃17、鉄の短剣は武器ボーナス2と初期片手技能15により19.15。鉄の剣は武器ボーナス5、鉄の槌は14。革の鎧の防御43、鉄の鎧50、鉄の盾45には各部位の25を含む。物理軽減は防御1点につき0.12%、上限80%、現行難易度倍率は双方1。Skyrimの防具評価の参考式にも0.12%/点の記述がある（[防具評価の補助資料](https://forums.nexusmods.com/topic/470596-damage-reduction-and-armor-rating-calculation/)）。補正済みのダメージや防具評価を本作の基礎値として再計算すると補正が重複する。Skyrimの難易度ごとのNPC間の適用条件と倍率は追加検証事項。

本作の移動速度はワールド座標px/実秒、間隔は実秒、1マス32px。主人公速度180、素手射程16、短剣射程22・間隔0.50秒。敵の共通射程15、索敵175、発生地点からの追跡制限245。Skyrimの3D距離とアニメーション時間は換算条件が必要。回復は主人公・冒険者にHP上限の0.5%/秒、MP上限の1%/秒。既存の微回復はHP10・MP10消費・間隔2秒で、敵の自然再生や敵MPとは別。プレイヤーの毒薬は次の攻撃への単発加算。盗賊は5Gと価格10G以下の装備候補を個体IDから選択する。非人型の素材は各1個で金は落とさない。

現行の近接追跡、ダンジョンの壁・射線、クールダウン、帰巣範囲、戦利品、固定配置・日次復活は共用候補。野外の発生エリアとダンジョンの配置・集団・護衛・復活は種の戦闘データから独立させて検討できる。数値として比較に使いやすいのは種内のHP・攻撃序列と属性相性・戦利品の種類。絶対HP・火力、速度・射程、戦利品額は集団密度と経済に合わせて検討する。

比較元は [現行仕様](../specifications/current/CURRENT_SPECIFICATIONS.md)、[設定](../../game/src/settings.js)、[戦闘](../../game/src/combat.js)、[装備](../../game/src/equipment.js)、[片手補正](../../game/src/weapon-skill.js)、[回復](../../game/src/recovery.js)、[戦利品](../../game/src/loot.js)、[ダンジョン](../../game/src/dungeons.js)、[野外発生](../../game/src/mob-settings.js)。

## 後続設計に必要な機能と未決事項

| 項目 | DEV-115で検討する機能・決定点 |
| --- | --- |
| 集団交戦 | 集団ID・護衛・参戦範囲、階層移動、追跡解除と日次復活、通路の渋滞 |
| 遠隔・術 | 弓・毒液・蒸気・冷気弾、投射と遮蔽、発射位置、射撃と近接の切替、魔法のMP消費 |
| 近接派生 | 方向付き盾、薙ぎ払い・直線突進・連撃・短いよろめき、予備動作と攻撃後の隙 |
| 効果・支援 | 属性・毒の直撃と継続、吸命、足止め、敵の再生、蘇生や修理の対象条件 |
| バランス | 既存5種と各階集団の撃破時間・受ける総ダメージ・退路を比較。装備抽選・スタミナ・レベル選出の採否は未決定 |

再開地点はUESPと公式ESMのNPC_／RACE／CSTY／WEAP／SPEL／MGEF／PERK／LVLIを、版・DLC・テンプレート継承ごとに照合すること。攻撃速度・移動速度・射程はモーションと測定条件を記録し、内部値と実機計測を区別する。

出典と照合状況は[汎用敵DBの索引](skyrim-enemies/README.md#出典)と[共通戦闘資料](skyrim-enemies/combat-reference.md)を参照。

本作用の定義案への対応は[DEV-121の配置対応表](../specifications/mob-catalog/dungeon-links.md)を参照。
