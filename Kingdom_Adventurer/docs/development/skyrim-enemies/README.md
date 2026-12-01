# Skyrim 汎用敵キャラクターデータベース

本編・Dawnguard・Hearthfire・Dragonbornの戦闘・狩猟対象を、系統・等級・役割で比較する。Creation Clubは別表。Kingdom Adventurerの採用敵や能力値の決定には[開発方針](../MOB_DESIGN_DIRECTION.md)と[DEV-119対応資料](../SKYRIM_MOB_RESEARCH.md)を参照する。

## 総合索引

- [全敵能力値の正本 enemies.csv](enemies.csv)。管理ID・系統・レベル・HP・MP・スタミナ・出典を表形式で検索できる。
- [Creation Club参考表 creation-club.csv](creation-club.csv)。配信パック固有の敵例。能力値の未確認行も含む。
- [共通戦闘資料](combat-reference.md)。基礎値・補正・出現条件の読み方と既知の資料差。

| 系統別詳細・CSV参照 | 本編・DLC側の比較行 | 分類内系統 |
| --- | ---: | ---: |
| [動物・狩猟](animal.md) | 45 | 21 |
| [節足動物](arthropod.md) | 20 | 3 |
| [精霊・魔法生物・大型・変身](creature.md) | 71 | 19 |
| [ドラゴン](dragon.md) | 21 | 1 |
| [人型・勢力・術師](humanoid.md) | 320 | 27 |
| [ドワーフ機械](machine.md) | 18 | 4 |
| [アンデッド・吸血鬼](undead.md) | 109 | 11 |

## 件数と範囲

初版は全611行・92系統。うち本編・公式DLC側604行・86系統、Creation Club7行。系統名は戦闘上比較しやすいグループで、ゲーム内のRACEレコード数とは異なる。系統数には日本語表記の有無は影響しない。

| 配信区分 | 行数 | 確認範囲 |
| --- | ---: | --- |
| 本編 / BASE | 415 | ガイド上の本編分類と補助資料。公式ESMによる全件確定は未実施 |
| Dawnguard / DG | 83 | ソウル・ケルン、吸血鬼派生、装甲トロール、フォーゴトン・ヴェイル等 |
| Hearthfire / HF | 0 | Hで地下のスキーヴァーや襲撃山賊を確認。既存型と別能力値のレコードがあるかは未確認 |
| Dragonborn / DB | 97 | ソルスセイム、アポクリファ、派閥、バリスタ等 |
| 導入区分未照合 / ? | 9 | 敵用ウェアウルフ等の個別レコードを要確認 |
| Creation Club / CC | 7 | 個別追加の参考。収録パックの全敵照合なし |

単位は比較行。基本型93行、等級を主分類とする派生106行、役割276行、首領系列51行、その他派生57行、固有参考28行（19個体）。同じ役割の複数レベル、属性違い、可変個体のレベル別サンプルも各1行。役割行の等級は `rank` に保持するため、主分類の合計と役割を横断した等級数は別。HP確認596行、HP未確認15行。可変個体の掲載サンプル51行は個体総数に換算しない。

## 読み方と更新

- `id` は資料内で永続。初版の名称や役割に由来するが、名称訂正でIDを変更しない。FormIDは別欄でプラグイン名とローカルIDを記録する。
- `family` は系統、`sub` は出典上の系列見出し、`role` は同レベルの役割・亜種、`rank` は同じ系列内で確認できたレベル順。レベル順は個体の進化を表さない。 `cls` は base（基本）、tier（等級）、role（役割）、boss（首領系列）、variant（その他派生）、unique（固有参考）。
- `lv` は出典掲載のレベル。 `scaling=sample` は可変個体の掲載例、`listed` は表の個体段階。出現し始めるプレイヤーレベルや抽選条件は個別に出典を確認する。
- `attackBase` は無補正と確認できた固有威力用。初版の `attackReported` はガイド等が示す攻撃値で、攻撃種・難易度・各種補正が分離できない場合がある。 `arm` は出典で明示された防御点で、固有か装備込みかは `gear` と `traits` を参照する。
- `weap`・`gear` は携行または装備候補、`loot` は別欄に掲載された戦利品候補。括弧は資料の候補表記で、確率は未確認。 `magic` と `traits` は使用術・特殊能力・耐性。表の数値は状態が特記されていなければポイント単位。
- 空欄は未確認。明示された数値0は0。適用外と確認できた項目を追記する場合は `n/a`。 `ja` と `jaFamily` は日本語の参照表記で、全個体の正式ローカライズの照合は未実施。
- 数値を直すときはCSVの該当行と `src` を更新する。分類ページには能力値を複製しない。分類ページのCSV行番号は初版の目安。追加・移動時は関連リンクを更新する。

## 網羅性の検証と残件

Prima Special Edition BestiaryのAfflictedからWitchesまでの全節を確認し、能力値行を照合。表のDwarven Spheres節に繰り返されるSpider値は資料Dに差し替えた。同内容の重複行5件と同能力の地域・性別・固有別名3件を統合した。山賊長、亡霊、従者、魔法異常、傭兵・雇われ悪漢・Silver Hand、骨の鷹などの不足分類は補助資料で追加した。補助索引E・Hと照合した範囲では、戦闘型を持たない採取用の通常魚・小昆虫や未使用のAlpha Wolf（AW）は収録対象外。名前付きNPCは特殊戦闘の参考例を選択した。Creation ClubとMODは本編・DLC表から除外し、CCのみ別表に参考例を収録した。

公式ESMのNPC_・LVLN・RACE・CSTY・LVLIとの全件突合ができていないため、完全網羅・未調査総数は確定できない。未完は固定クエストの特殊テンプレート、一部の同等級別装備、DLCの同名追加レコード、Creation Clubの残りのパック。詳細では多くの行の速度・射程・攻撃間隔、自然回復、NPC魔法消費、スキル・Perk、出現しきい値、ドロップ確率、戦闘AI条件が未確認。取得できなかったUESPを出典欄に採用していない。

## 出典

`P:行番号` は取得時の本文の位置。ページの表示が変わった場合は `sub` と英語名・レベル・役割で該当表を検索する。補助資料のコロン以降は見出しまたは対象名。

- P [Prima Special Edition Bestiary](https://primagames.com/eguides/elder-scrolls-v-skyrim-special-edition-eguide/Training/bestiary)
- B [Bandits](https://elderscrolls.fandom.com/wiki/Bandits_%28Skyrim%29) ・ D [Dwarven Sphere](https://elderscrolls.fandom.com/wiki/Dwarven_Sphere_%28Skyrim%29)
- G [Yngvild Ghost](https://elderscrolls.fandom.com/wiki/Yngvild_Ghost) ・ V [Vampire’s Thrall](https://elderscrolls.fandom.com/wiki/Vampire%27s_Thrall) ・ NS [Nightingale Sentinel](https://elderscrolls.fandom.com/wiki/Nightingale_Sentinel)
- E [Skyrim: Enemies索引](https://elderscrolls.fandom.com/wiki/Category:Skyrim:_Enemies) ・ H [Prima Hearthfire Radiant Quests](https://primagames.com/eguides/elder-scrolls-v-skyrim-special-edition-eguide/Training/training-part-4-hearthfire/part-11-radiant-quests)
- MA [Magic Anomalyの補足資料](https://steamcommunity.com/sharedfiles/filedetails/?id=1127820543) ・ SH [Silver Hand](https://skyrim.fandom.com/wiki/Silver_Hand) ・ BM [Black-Briar Mercenary](https://elderscrolls.fandom.com/wiki/Black-Briar_Mercenary) ・ HT [Hired Thug](https://elderscrolls.fandom.com/wiki/Hired_Thug)
- BH [Bone Hawk](https://elderscrolls.fandom.com/wiki/Bone_Hawk) ・ SK [Skeever](https://skyrim.fandom.com/wiki/Skeever) ・ AW [Alpha Wolf](https://elderscrolls.fandom.com/wiki/Alpha_Wolf_%28Skyrim%29)
- CCG [Goblins](https://elderscrolls.fandom.com/wiki/Goblins_%28Skyrim_Creation_Club%29) ・ CCB [Bone Wolf](https://elderscrolls.fandom.com/wiki/Bone_Wolf_%28Skyrim_Creation_Club_Creature%29) ・ CCZ [Bethesda Plague of the Dead](https://creations.bethesda.net/en/skyrim/details/5662/Plague_of_the_Dead)
- CCS [Bethesda Saints & Seducers](https://help.bethesda.net/app/answers/detail/a_id/54516) ・ CCA [The Cause](https://elderscrolls.fandom.com/wiki/The_Cause_%28Skyrim_Creation_Club_Mod%29) ・ CCT [Ghosts of the Tribunalの亡霊](https://elderscrolls.fandom.com/wiki/Ghost_%28Skyrim_Creation_Club_Tribunal%29)
