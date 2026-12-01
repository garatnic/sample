# Skyrim汎用魔法データベース（DEV-125）

総合開発計画の工程③。Skyrim本編・Dawnguard・Hearthfire・Dragonbornの参考定義311件、Creation Club 54件。魔法・能力と効果を分け、杖・付呪・敵の既存IDからたどれる。件数は調査レコード数で、同じ技の等級別・段階別フォームを含む。

| 区分 | 本編・DLC | CC |
|---|---:|---:|
| 破壊 | 32 | 12 |
| 回復 | 23 | 0 |
| 変性 | 17 | 13 |
| 召喚 | 33 | 26 |
| 幻惑 | 17 | 2 |
| プレイヤー用シャウト | 27 | 0 |
| パワー（大32・小9・再取得式6） | 47 | 0 |
| 常時・条件付き能力 | 48 | 1 |
| 変身専用の追加定義（呪文5・パワー2・常時1） | 8 | 0 |
| 敵・NPC専用（シャウト40・呪文3・その他16） | 59 | 0 |
| **計** | **311** | **54** |

五系統は所属系統のある定義を数える。CCのBound Quiverは召喚に含める。上表の常時・条件付き能力には変身条件のある既存掲載能力も含まれる。種族18件、吸血鬼19件、ウェアウルフ11件は横断分類。版別は本編212、DG34、HF2（母・父の愛）、DB63、CC54。五系統のUESP掲載表は全172行を取り込み、通常のVampiric Drainはフォーム別4件に展開した。シャウト一覧は27種全81段階。公式プラグインの全レコード件数は未照合。

## データの正本

| ファイル | 内容 |
|---|---|
| [spells.csv](spells.csv) | 本編・DLCの魔法・能力。英日名と出典、版、FormID、学派、種類、習熟、発動、使用者、入手。 |
| [creation-club.csv](creation-club.csv) | 同じ列構造のCC専用表。配信パックとFormIDのプレースホルダーを保持。 |
| [effects.csv](effects.csv) | 320効果。分類・能力値・属性・確認できた効果FormID。管理IDは効果概念の索引。 |
| [spell-effects.csv](spell-effects.csv) | 589対応。魔法ごとの基礎量・単位・時間・範囲・条件・対象・重複／解除・耐性を記録。 |
| [shout-words.csv](shout-words.csv) | 81段階。言葉ID、段階用SPEL ID、共通待ちに適用する秒数。 |
| [spell-relations.csv](spell-relations.csv) | 79対応。上位、属性・発動・範囲・対象の派生、装備制限、DLC追加とNPC版。向きは関連の種類による。 |
| [external-references.csv](external-references.csv) | 1,486対応。敵、召喚体、杖、装備付与、付呪の参照。 |
| [mechanics.md](mechanics.md) · [sources.md](sources.md) | 計算・発動の参考資料、出典と追加確認の入口。 |

## 抽出と結合

1. 本編・DLCまたはCCの表で `edition`、`school`、`tier`、`casting`、`delivery`、`player_use` を絞る。CSVはUTF-8。
2. `id = spell_id` で対応を引き、`effect_id = effects.id` で効果分類・属性・能力値を得る。例として `school=destruction`、`tier=apprentice`、`delivery=projectile`、`element=fire` の組でFireboltを引ける。
3. シャウトは `shout_id + stage` で言葉と効果を結ぶ。段階ごとの効果はその段階の集合として読む。前段階との合算は不要。
4. 敵は `dataset=enemies` の `external_id` を[敵DB](../skyrim-enemies/enemies.csv)へ結ぶ。`name_only` は同名記載の調査候補、`catalog_variant` は召喚等の既存分類との対応、`category_only` は共通効果の比較。Dragon Fire Breath等はプレイヤーとは別行。
5. 装備は `weapons`・`apparel`・`armor` または `equipment_effects` の既存IDで引く。Staff of Fireballsは装備・付呪の別参照、Ahzidal's Ring of ArcanaはFreezeとIgniteの使用条件。火炎付呪とFireboltは共通の効果分類を比較できる。

## 数値と分類の読み方

- `base` は出典確認済みの基礎量、`conditional` はPerk等の条件付き、`reported` は掲載された参考値、`adjusted` は補正後、`estimated` は推定の予約区分。空欄の代わりに `unknown`（未確認）と `na`（該当なし）を使う。0は数値。今回、推定値を基礎値欄には入れていない。
- `points` は一回量、`points/s` は毎秒、`points/hit` は周期・命中ごと、`reported_points` は出典表記で解釈保留。総量を登録する場合は `total_points` を使う。 `duration_s` は対応効果の継続時間で、継続詠唱時間とは別。 `source_ft` と `source_ft/s` は出典表記を保持する。
- `casting` は詠唱の継続・準備や発動種別、`delivery` は届き方、`target` は対象。シャウト、脚本、変身中、装備付与、常時を個別に扱う。 `perk_skill` は消費軽減Perkの段階基準。販売条件とは別。 `tome_value` は魔法書の基礎価値。
- `xx` と `FExxx` はロード順依存。版・パックと組み合わせて照合する。管理IDとSkyrimの内部IDは別。 `player_use=unused` は通常取得不可の未使用掲載記録を示す。 `npc_only` はNPC専用定義であるかを示し、普通の呪文をNPCも使用する例は関連表を参照。
- 対応表の `sequence` は表示・参照用。ゲームの適用順を表さない。 `effects.csv` の同一概念であっても、実際に参照する内部効果・発生条件・強度が同じかは個別に確認する。

## 検証と残件

CSVの行構造、全ID・対応キー・外部参照、FormIDの版内重複、出典、CC分離、数値・単位、0・未確認・該当なしを単発スクリプトで確認。五系統一覧、27シャウト各三段階、火炎系の複合抽出、Healingの毎秒量・条件付きスタミナ回復、通常吸血鬼とNPC版、装備による魔法付与、敵DBの召喚と耐性参照を照合した。

個別ページとFormIDを突き合わせられた範囲で準備時間・射程・発射物速度を記録。残件は日本語名、NPC専用FormID・派生の全件照合、射線・遮蔽物・内部距離単位・条件式、効果FormID・重複・解除、CC全公式プラグイン、祝福・病気・脚本等の全件突合。CCのSwitch固有amiibo機能と非公式MODは収録範囲外。後工程は[出典一覧](sources.md)から必要な型・等級・装備を再調査する。
