# Kingdom Adventurer 汎用MOBカタログ（DEV-122）

全定義の正本は [mobs.csv](mobs.csv)。[共通プロファイル](profiles.json)に装備・技能・攻撃と特殊能力・耐性・戦利品候補をまとめる。同一内容のプロファイルは複数のMOBから参照できる。[戦闘設計](combat.md)と[既存配置・現行IDの対応](dungeon-links.md)も参照。

## 対象と構成

[本編・DLC参考DB](../../development/skyrim-enemies/enemies.csv)の604行、[Creation Club参考DB](../../development/skyrim-enemies/creation-club.csv)の7行を全件処理。**92系統・611定義**。参照DB内にある階級別・武器役割別・形態別・可変個体の能力値サンプルも個別に登録した。資料行の件数であり、ゲームへの登場数や固有人物の数ではない。

| 分類 | 定義数 |
| --- | --- |
| 動物 | 45 |
| 節足動物 | 20 |
| 魔法生物・大型・変身 | 71 |
| 竜 | 21 |
| 人型・勢力 | 322 |
| 機械 | 18 |
| アンデッド | 114 |

- 参照区分は本編 415、Dawnguard 83、Dragonborn 97、導入区分未照合 9、CC 7。HF独立行は参照DBにない。
- 主分類は基本 93、等級 106、職種 276、首領 51、その他派生 57、特殊参考 28。同じ等級に武装や術が異なる行を置ける。 `series` と `rank` は参考系列と序列で、個体の進化や出現条件を指定しない。
- 名称は本作の系統名＋等級区分＋役割＋Lvの作業用表示。表示名が同じ場合も `roleDetail`、攻防・能力値、プロファイル、参照行で比較する。名称を変更してもIDを維持する。首領機能と固有表示名の割当は配置の責務。

## 列と参照

| 項目 | 意味 |
| --- | --- |
| id / reference | 本作IDとDEV-120行ID。初版では接頭辞を変えて一対一に対応。旧64案のID体系から独立 |
| family / category | 系統と大分類。このページの系統名一覧を参照 |
| variant / series / rank / role / roleDetail | 主分類、出典内系列、系列別等級、主な戦闘役割、出典の役割・形態。主役割に収まらない技もプロファイルに保持 |
| lv / hp / mp / statStatus | 固定Lvと最大HP・MPの案。出典の掲載例はその値で固定する暫定案。変動式は移植しない。未確認は空欄 |
| staminaReference | 比較用の出典値。消費・回復やシステム採用は未決 |
| combat / intrinsicAttack / intrinsicDefense | 装備・技能型か固有型か。単値の参照攻撃は固有型でのみ暫定候補に使う。複合攻撃や倍率の疑いがある値、装備込みの防御はプロファイルに保持し固有欄は未確認 |
| gear / skills / action / resistance / loot | 共通プロファイルID。技能値、Perk、装備抽選、技威力の分解、耐性の適用順等は後工程 |
| habitat / hostility | 出典の生息・敵対傾向。地域の割り当て・抽選率・グループ・座標を指定しない |

[合意済みのMOB設計方針](../../development/MOB_DESIGN_DIRECTION.md)によりHP・MPは確認できた実数値を原則使用。HP未確認は15件。偵察兵の近接と射手の武装差、同じ首領の形態別能力値、火炎型と冷気型などは、複数の行で名前が重なる場合も維持する。意味のある0と未確認の空欄を区別。攻撃欄の暫定値は未補正の実測を意味しない。 `resistance` は明示値のみ数値化し、元記事の条件・非数値特性は技プロファイルの注記と参照行で保持する。

## 系統索引

| キー | 本作用系統名 | 定義数 |
| --- | --- | --- |
| ash-hopper | 灰跳虫 | 1 |
| bear | 熊 | 3 |
| bristleback | 剛毛猪 | 1 |
| chicken | 鶏 | 1 |
| cow | 牛 | 1 |
| deer | 鹿 | 2 |
| dog | 犬 | 4 |
| elk | 大角鹿 | 1 |
| fox | 狐 | 2 |
| goat | 山羊 | 2 |
| hare | 野兎 | 1 |
| horker | 牙海獣 | 2 |
| horse | 馬 | 8 |
| mammoth | 長牙象 | 1 |
| mudcrab | 泥ガニ | 3 |
| netch | 浮遊海獣 | 3 |
| sabre-cat | 剣牙猫 | 3 |
| skeever | 大ネズミ | 2 |
| slaughterfish | 噛み魚 | 1 |
| wolf | オオカミ | 2 |
| chaurus | 洞殻虫 | 4 |
| frostbite-spider | 洞窟グモ | 6 |
| solstheim-spider | 灰島グモ | 10 |
| ash-spawn | 灰の生霊 | 11 |
| dremora | 異界兵 | 8 |
| familiar | 使い魔 | 1 |
| fire-wyrm | 火蛇 | 1 |
| flame-atronach | 火の精霊 | 2 |
| frost-atronach | 氷の精霊 | 4 |
| gargoyles | 石翼魔 | 4 |
| giants | 巨人 | 3 |
| hagravens | 鳥爪の魔女 | 1 |
| ice-wraith | 氷の生霊 | 1 |
| lurker | 深淵の番人 | 4 |
| magic-anomaly | 魔力異変体 | 1 |
| seeker | 深淵の探索者 | 7 |
| spriggan | 樹根霊 | 4 |
| storm-atronach | 雷の精霊 | 2 |
| trolls | 再生獣 | 4 |
| werebears | 熊人 | 3 |
| werewolves | 狼人 | 7 |
| wisps | 導灯霊 | 3 |
| dragons | 竜 | 21 |
| afflicted | 疫霧の徒 | 23 |
| alikr | 砂漠の剣士 | 24 |
| bandits | 盗賊 | 41 |
| conjurer | 召喚術師 | 7 |
| cultists | 密教徒 | 5 |
| dawnguard | 夜狩り衆 | 10 |
| ebony-warrior | 黒鉄の求道者 | 1 |
| falmer | 石洞民 | 37 |
| fire-mage | 火術師 | 7 |
| forsworn | 山岳反徒 | 28 |
| hired-thug | 雇われ悪漢 | 1 |
| hunters | 狩人 | 2 |
| ice-mage | 氷術師 | 7 |
| mercenary | 傭兵 | 1 |
| morag-tong | 影刃の刺客 | 2 |
| necromancer | 死霊術師 | 7 |
| penitus-oculatus | 宮廷密偵 | 18 |
| reavers | 沿岸の略奪者 | 23 |
| rieklings | 雪原の小鬼 | 12 |
| sailor | 水夫 | 1 |
| silver-hand | 獣狩り衆 | 1 |
| soldiers-guards | 兵士・衛兵 | 12 |
| storm-mage | 雷術師 | 7 |
| thalmor | 高塔の衛兵 | 31 |
| vampire-thrall | 吸血鬼の従者 | 1 |
| vigilants-of-stendarr | 巡礼の監察官 | 5 |
| witches | 魔女 | 6 |
| dwarven-ballista | 弩型警備機 | 3 |
| dwarven-centurion | 蒸気巨兵 | 5 |
| dwarven-sphere | 球殻警備機 | 6 |
| dwarven-spider | 脚型機 | 4 |
| boneman | 骨原の骨兵 | 12 |
| death-hounds | 屍犬 | 1 |
| dragon-priest | 竜祭司 | 8 |
| draugr | 墓守の屍兵 | 27 |
| ghost | 亡霊 | 3 |
| keeper | 骨原の番兵 | 3 |
| mistman | 霧の亡者 | 4 |
| reaper | 骨原の死神 | 1 |
| skeletons | スケルトン | 24 |
| vampires | 吸血鬼 | 21 |
| wrathman | 憤怒の骨兵 | 6 |
| bone-hawk | 骨鷹 | 1 |
| goblin | ゴブリン | 1 |
| saints-seducers | 金影の盗賊団 | 1 |
| ayleid-lich | 古塔のリッチ | 1 |
| bone-wolf | 骨狼 | 1 |
| wight | 徘徊する亡者 | 1 |
| zombie | ゾンビ | 1 |

## 工程と検証

カタログ登録、共通戦闘および個別機能の実装、世界への配置は独立。野外・固定ダンジョン・将来地域の選出条件は別の設定でMOB IDを参照する。611件は将来候補として同じ扱い。DEV-121の64件版は[当時の設計コミット](https://github.com/garatnic/sample/commit/32ab2a359c68997d9916d0a818e6622cd876fb75)から追跡できる。

全参照IDの一対一対応、全系統・主分類・版区分、数値と0・空欄、プロファイル参照、既存20件の配置JSONとの27種・552体・20首領枠、現行種8件を静的に検証。個体別の実戦バランスと未確認のゲームデータは後続の調査・実装で扱う。

- [本作向け汎用魔法・共通効果DB（DEV-127）](../magic-catalog/README.md)。装備・MOBから共通効果への参照と工程⑦への引き継ぎ。

## DEV-140 既存盗賊

`mob.bandits.bandit.1h-warrior.1` の装備・技能型を既存 `bandit` に適用。鉄の剣・鉄の盾、技能15は最初の暫定設定。HP・移動速度・配置・戦利品は現行ゲームの設定を参照。

## DEV-141 新規近接MOB

`mob.frostbite-spider.large-red.6` → `large-spider`、`mob.skeletons.skeleton.1h-warrior.1` → `skeleton`。DBのHP150/50とスケルトンの毒無効を採用。大クモの未確認攻防と両種の移動速度は暫定。スケルトンは実装済み鉄の剣を暫定使用し、冷気耐性50%は参照値として保持する（冷気攻撃未実装）。正式配置は⑫。

## DEV-142 盗賊弓兵

`mob.bandits.bandit.archer.1` → `bandit-archer`。DBのHP35を採用し、長弓、鉄の矢12本、鉄の短剣、技能15、射程5マスを暫定設定。固定ダンジョンで遠隔戦闘を使う。正式配置は⑫。

## DEV-143 火術師見習い

`mob.fire-mage.novice-fire-mage.1` → `novice-fire-mage`。DBのHP50・MP100と火炎放射・短剣を採用。射程、間隔、技能、近接代替は暫定。防護魔法は後続。正式配置は⑫。
