# Skyrim汎用装備品データベース（DEV-123）

Skyrimの参照資料。実装・流通・配置は本作の別工程。[本作への引き継ぎ](../../specifications/mob-catalog/combat.md)に装備・難易度・共通戦闘の合意を記録した。

## 正本と結合方法

| データ | 内容 |
| --- | --- |
| [武器・弾薬・杖](weapons.csv) | 片手剣、短剣、片手斧、メイス、両手剣・斧・槌、弓、弩、矢・ボルト等 |
| [防具・盾](armor.csv) | 軽装、重装、盾、セット、装備部位 |
| [衣服・装身具等](apparel.csv) | ローブ、指輪、首飾り、サークレット、服飾 |
| [付呪・特殊効果](effects.csv) | 効果ID、種類、効果量・時間の掲載表記、発動条件、対象・部位、充填量・消費、付呪可否・解呪可否。複合効果は同じ効果レコードの掲載表記を保持 |
| [付呪済み派生](enchanted-variants.csv) | 既存の同型装備と付呪の参照。素材・部位・基礎値は本体に結合 |
| [作成と強化のレシピ](recipes.json)・[強化段階](tempering.json) | 材料・数量・出力数・設備・Perkと、各強化段階の数値 |
| [出典索引](sources.md) | 各行の出典、ゲーム版・装備名・掲載位置の手がかり |

装備の `id` は独立した永続ID。付呪派生の `baseId` は装備ID、各行の `effectId` は効果ID、レシピの `itemId` は装備IDを参照。同じ名前の別掲載値・外見・入手区分の行は識別可能。FormIDを確認できた場合だけ記録した。DLCやCCでロード順が関わる場合は配信区分とパックを併用する。日本語名の空欄は日本語表示を未照合。

`baseAttack`・`baseArmor` は掲載された基礎ポイント。レベル帯が明示される武器の代表値や巨人の棍棒の掲載攻撃は `reportedAttack`。杖は効果行を参照。無付呪等の基礎価格は `baseValue`、付呪品や特殊品に掲載された価格は `listedValue`。強化、技能、Perk、一時効果、固有效果は別計算。防御点と盾のブロック軽減も別。武器の `speed`・`reach`・`stagger` は出典の相対値で実秒やメートルではない。

`material`・`category`・`slot`・`armorClass`・`unique`・`special`・`enchanted`・`tempered`・`edition`・`availability` は独立。 `no` は掲載された形態に該当する効果・強化が記載されていない場合を含み、FormIDの全件確認状況とは独立。特殊効果が付呪レコードか分からない場合は `unknown`。空欄は未確認または適用外で、数値0を表さない。重量はゲーム内重量単位、価格はゴールド。素材は名称・セットで確認できる主分類。製造材料と別なので、素材を指定するレシピ検索は材料列を使う。

## 登録数

装備本体 833 行（うち無付呪表記 546、固有 269、付呪あり 271）。本体とは別に、基礎装備への参照を持つ付呪済み派生 19 行。付呪ありは両者合計 290 行。効果表は 282 行で、通常付呪・付呪系統・固有効果・特殊効果を含む。レシピ 27 件、うち強化素材付き 25 件、強化段階6。配信区分の集計には派生も含む。

| 配信区分 | 装備・派生の行数 |
| --- | --- |
| BASE | 659 |
| CC | 7 |
| DB | 101 |
| DG | 83 |
| HF | 2 |

### 装備本体の分類別

| 分類 | 件数 |
| --- | --- |
| amulet | 41 |
| arrow | 16 |
| battleaxe | 19 |
| bolt | 8 |
| bow | 30 |
| circlet | 10 |
| clothing | 125 |
| crossbow | 5 |
| dagger | 24 |
| greatsword | 19 |
| heavy-armor | 115 |
| light-armor | 164 |
| mace | 15 |
| other-weapon | 7 |
| other-wearable | 6 |
| ring | 27 |
| shield | 38 |
| staff | 68 |
| sword | 49 |
| war-axe | 29 |
| warhammer | 18 |

### 装備本体の素材別

| 素材 | 件数 |
| --- | --- |
| ancient nord | 11 |
| banded iron | 2 |
| bonemold | 5 |
| chitin | 9 |
| daedric | 14 |
| dragonbone | 9 |
| dragonplate | 5 |
| dragonscale | 5 |
| dwarven | 17 |
| ebony | 14 |
| elven | 19 |
| falmer | 18 |
| fur | 8 |
| glass | 15 |
| gold | 10 |
| golden | 1 |
| hide | 5 |
| iron | 13 |
| leather | 5 |
| nordic | 13 |
| orcish | 14 |
| silver | 18 |
| skyforge steel | 5 |
| stalhrim | 18 |
| steel | 20 |
| steel plate | 4 |
| wooden | 2 |
| 未確認 | 554 |

## フィルタ例

- 通常の鉄製片手武器は `material=iron`、`skill=one-handed`、`enchanted=no`、`tempered=no`、`unique=no`、`special=no` を同時に指定。
- 軽装の胴は `armorClass=light`、`slot=body`。価格比較では `baseValue` に値がある行を使い、基礎攻撃の比較では `baseAttack` に値がある行を使う。
- 火炎付呪は `effects.csv` の `mechanism=enchantment` と `effectType=fire` から装備・派生を結合。特殊ボルトは特殊効果として確認する。
- 鉄インゴットを使う装備は `recipes.json` の `ingredients[].material` で検索し、 `itemId` から本体に結合。DLCは `edition` で絞る。CCは `pack` を併用。

## 情報の限界と再開地点

Primaの装備表を主要資料とし、標準重装、NPC専用の例、CCと一部の数値・レシピを個別資料で補った。資料間で相違のある鉄の片手斧は、PrimaとIron Weapons表が一致する基礎攻撃8を採用し、補助資料の異なる記述は混ぜない。公式ESMの全件照合は未実施。版区分には装備セットと掲載見出しから整理したものを含む。

未調査は、通常ランダム付呪の全レコード、全CCパック、NPC専用・非出現の全装備、同名の見た目バリエーション、全スロットの付呪可否と全レシピ。各行のFormID、内部の速度・射程・クリティカル・よろめき、付呪消費・充填、強化不可・解呪可否には未確認欄が残る。効果欄の数値は明示された掲載表記で、文脈の異なる複数の数値を無条件に効果量へ換算しない。再開時は WEAP／ARMO／AMMO、ENCH／MGEF、COBJ、KYWD とプラグイン出自を照合。UESPは403のため、別の取得可能な資料を使用した。

## 鍛冶強化の扱い

未強化の基礎装備に対し、武器は砥石、防具は作業台で個別の強化レシピを使用。付呪済み品にはArcane Blacksmithを要する場合があり、そのPerk自体は強化量を倍にしない。該当素材の鍛冶Perkは必要スキルの表に影響する。アイテム別に強化レシピが存在するかを確認してから適用する。Legendary表示以降も強化値は伸び得る。出典は[SM・AB](sources.md)。

## 静的検証結果

CSVの列数、管理IDと掲載FormIDの重複、効果・基礎装備・レシピの参照、各行の出典キーを検証。試験抽出は鉄製の無付呪・未強化・非固有・非特殊の片手武器4件、軽装の胴43件、火炎付呪30件、鉄インゴットを含むレシピ17件、CC装備7件。弾薬の重量0と杖の基礎攻撃空欄を区別できることも確認した。
