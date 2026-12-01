# DEV-119 固定ダンジョンのMOBとSkyrim参考モデル調査

2026-12-01。基準は [取得時のmain](https://github.com/garatnic/sample/commit/6111b99625da23a4b80ef8985e8219c186b375ba)（ver.76）と[DEV-115の配置](../specifications/dungeon-encounters/README.md)。Skyrimの出典値と本作の設計差を記録する。本作向けの能力値・実装仕様は未決定。

## 対象と検証

個別MarkdownとJSONを20組取得した。40階層の集団メンバーと独立配置を合算し、各階の個体数・登場種名・ボス名を個別Markdownと照合した。護衛は座標参照なので再加算しない。通常敵552体・27種、ボス20体・20枠で、依頼文との種名の差異はない。穀底の古鼠は既存の大ネズミをボス枠で使用する。47対象すべてに比較モデルを割り当てた。

## 通常敵の対応

| 敵 | 配置数 | ダンジョンID | 比較表ID | 選定根拠・差異 |
| --- | --- | --- | --- | --- |
| 泥ガニ | 29 | 001、009 | MC | 小型〜大型。既存の防御値は本作独自 |
| 大ネズミ | 33 | 001、011、016 | SK | 咬みつく小型獣 |
| オオカミ | 44 | 002、018 | WO | 通常Wolf。Ice Wolfは上位比較 |
| 小型クモ | 60 | 003、006、007、016 | SP | 小型の赤／白。Skyrimでは毒吐きも使用 |
| 盗賊 | 91 | 005、008、010、017、019 | BW | 片手戦士を基準。武器や防具が個体差を生む |
| ユキグマ | 1 | 004 | BE | Snow Bear |
| 噛み魚 | 9 | 009 | SF | 魚種は近い。陸上移動は独自 |
| 洞殻虫 | 6 | 003 | CH | 通常Chaurus。地上から毒液を吐く |
| 石洞民斥候 | 17 | 006 | FA | 片手戦士を参照。盾と失明・聴覚は同一仕様として扱わない |
| スケルトン | 11 | 015 | SB | 片手戦士 |
| 墓守の屍兵 | 12 | 015 | DR | 低〜中位の近接Draugr |
| 亡霊 | 32 | 012、020 | GH | Yngvildの敵対亡霊。近接役の参考 |
| 吸血鬼 | 5 | 014 | VA | 通常級を基準に吸命と片手を参照 |
| 死霊術師 | 12 | 012 | NE | Novice〜Adept。味方の死体蘇生と汎用蘇生の対象条件は別途検討 |
| 火術師見習い | 6 | 010 | FM | Novice Fire Mage |
| 氷の生霊 | 31 | 004、020 | IW | 冷気付き近接のIce Wraith |
| ウィスプ | 23 | 020 | WI | 姿と配置上の役割はWisp、冷気攻撃はShadeを補助参照 |
| 樹根霊 | 5 | 018 | SG | 樹精・毒・動物連携はSpriggan。根による足止めは独自 |
| 脚型作業機 | 32 | 013 | DS | Worker。電撃と自爆は上位系列の比較用 |
| 球殻警備機 | 7 | 013 | DH | 通常Sphere。射撃と接近後の刃が参考 |
| 機械修理工 | 4 | 013 | DS | Workerは機体・職名の近似。味方修理の直接対応モデル未確認 |
| 大クモ | 5 | 007 | SP | Large系列 |
| 盗賊弓兵 | 30 | 008、010、017、019 | BW | Archer |
| 盾持ち盗賊 | 11 | 019 | BW | Guardian |
| 吸血鬼の従者 | 20 | 014 | TH | Vampire's Thrallの近接役 |
| スケルトン弓兵 | 11 | 015 | SB | Archer |
| 石洞民弓兵 | 5 | 006 | FA | Archer |

## 固有ボスの対応

| 設計資料 | ボス | 比較表ID | Skyrim参考モデル | 設計との差異 |
| --- | --- | --- | --- | --- |
| [001](../specifications/dungeon-encounters/dungeon-001.md) | 潮笛の殻主（大泥ガニ） | MC | Giant Mudcrab | 同形態の上位種。正面薙ぎ・構えによる硬化は独自設計 |
| [002](../specifications/dungeon-encounters/dungeon-002.md) | 白根の群れ長（大狼） | WO | Ice Wolf | 上位狼の性能差を参照。雪属性や予告付き直線突進は別 |
| [003](../specifications/dungeon-encounters/dungeon-003.md) | 硝子茸の巣母（大型洞殻虫） | CH | Chaurus Reaper | 大型の毒吐き。柱を使う配置と攻撃後の隙は本作設計 |
| [004](../specifications/dungeon-encounters/dungeon-004.md) | 霜棚の主（霜裂きの再生獣） | TR | Frost Troll | 再生する寒冷地の近接獣。連打の予告と再生量は別 |
| [005](../specifications/dungeon-encounters/dungeon-005.md) | 赤鉄の坑長（両手槌の盗賊） | BC | Bandit Chief（戦槌装備） | 装備候補に戦槌。押し返し・回復隙は本作設計 |
| [006](../specifications/dungeon-encounters/dungeon-006.md) | 反響坑の聞き手（石洞民の斥候長） | FA | Falmer Shadowmaster（Warrior） | 上位近接と聴覚。静止からの伏兵攻撃は個別設計 |
| [007](../specifications/dungeon-encounters/dungeon-007.md) | 藍脈の糸后（大クモ） | SP | Giant Frostbite Spider | 毒弾と大型化。毒糸の足止めは独自 |
| [008](../specifications/dungeon-encounters/dungeon-008.md) | 灰梁の関守（盾持ち盗賊） | BW | Bandit Marauder（Guardian） | 盾と重装。連打を見て反撃する条件は個別設計 |
| [009](../specifications/dungeon-encounters/dungeon-009.md) | 井守の残水喰らい（大噛み魚） | SF | Slaughterfish | 形態のみ近い。巨大な陸上移動・後ずさり突進の完全対応なし |
| [010](../specifications/dungeon-encounters/dungeon-010.md) | 二灯の火番（火術師） | FM | Apprentice Fire Mage | Flamesを明示的に残す上位個体。予告・間欠周期は独自 |
| [011](../specifications/dungeon-encounters/dungeon-011.md) | 穀底の古鼠（大ネズミ） | SK | Skeever | ボス枠の既存ネズミ。追加の固有技なし |
| [012](../specifications/dungeon-encounters/dungeon-012.md) | 雨筆の最後の書記（文書庫の亡霊） | GH＋NE | Yngvild Ghost＋Necromancer AdeptのIce Spike | 亡霊の姿と冷気射撃を別々に参照。書記と本棚の射線条件は独自 |
| [013](../specifications/dungeon-encounters/dungeon-013.md) | ひび鐘の蒸気番（球殻警備機改修型） | DH＋DC | Dwarven Sphere Master＋Dwarven Centurion | 球体の形態とCenturionの蒸気を分離。蒸気付き球体の完全対応なし |
| [014](../specifications/dungeon-encounters/dungeon-014.md) | 蝋印の仮宿主（吸血鬼） | VA | Blooded Vampire | 吸命の上位参照。透明化・蘇生や短射程の固定周期は同一視しない |
| [015](../specifications/dungeon-encounters/dungeon-015.md) | 欠月の祭室番（墓守の屍兵の長） | DR | Draugr Overlord | 古い武器とUnrelenting Force。短いよろめきに限定する点は独自 |
| [016](../specifications/dungeon-encounters/dungeon-016.md) | 石麹の樽裏グモ（大クモ） | SP | Large Frostbite Spider | 大型と咬みつき。樽裏での待機・咬撃後離脱を確認できず |
| [017](../specifications/dungeon-encounters/dungeon-017.md) | 墨潮の荷改め（双短剣の密輸頭） | BC＋FW | Bandit Chief＋Forsworn Ravager（Berserker） | 盗賊首領の役と二刀流を分離。Skyrimの二刀役は斧／剣で、双短剣と固定二段は独自 |
| [018](../specifications/dungeon-encounters/dungeon-018.md) | 春眠の根守り（樹根霊） | SG | Spriggan Matron | 上位樹精と既存動物との連携。根拘束と固定護衛は独自 |
| [019](../specifications/dungeon-encounters/dungeon-019.md) | 銅皿の勘定頭（重装の傭兵隊長） | BC | Bandit Chief（重装・両手武器候補） | 重装首領。前衛・射手の配置と狭所での詰め直しは本作設計 |
| [020](../specifications/dungeon-encounters/dungeon-020.md) | 風踏みの送り手（導灯の母霊） | WI | Wispmother | 冷気の連射。Skyrimには分身召喚があり、DEV-115の追従光は固定敵 |

## Skyrimの基本能力値

数値は Lv / HP / Magicka / Stamina。矢印は同族の比較順。各等級の値と遭遇時の個体選出は別。遭遇リストのプレイヤーレベル条件は未確認。特記以外は本編系で、Special Edition版ガイドには公式DLCの追加個体も掲載される。

| ID | 個体・段階 | Lv / HP / MP / ST | 出典 |
| --- | --- | --- | --- |
| MC | Mudcrab 小型／Large／Giant | 1/5/0/25 → 2/35/0/30 → 3/55/0/35 | P |
| SK | Skeever | 1/15/0/15 | P |
| WO | Wolf／Ice Wolf | 2/22/0/205 → 6/137/0/255 | P |
| SP | Frostbite Spider 小型（赤／白）、Large（赤／白）、Giant（赤／白） | 1/15/0/25、3/35/0/35 → 6/150/0/200、8/220/0/235 → 14/380/0/315、17/510/0/430 | P |
| BW | Bandit 片手、Archer、Guardian、2H Warrior | 1/35/25/70、5/109/25/86、9/238/25/107、14/318/25/122（2H）、19/398/25/172、25/489/25/246 | P・B |
| BC | Bandit Chief 重装 | 6/155/25/95、10/224/25/126、16/315/25/160、21/395/25/195、28/497/25/258 | B |
| BE | Bear／Cave Bear／Snow Bear | 12/260/0/225 → 16/450/0/425 → 20/550/0/400 | P |
| SF | Slaughterfish | 1/35/0/25 | P |
| CH | Chaurus／Chaurus Reaper | 12/253/0/137 → 20/371/0/214 | P |
| FA | Falmer Warrior／Archer | 9/180/177/163、15/290/247/198、22/410/220/210、30/550/197/300、38/700/273/362、48/920/307/378（Warmonger） | P |
| SB | Skeleton 片手／弓 | 1/20/0/80（弱い固定系列）、1/50/0/80（別系列）、6/150/0/205（片手）・6/175/0/205（弓）、13/320/0/340（片手）・13/400/0/340（弓） | P |
| DR | Draugr 両手系列／Overlord系 | 1/50/0/80、6/150/0/204、13/320/0/340、21/700/0/480、30/1000/10/575。Overlord 7/210/0/260、Wight Overlord 15/490/0/450、Death Overlord 34/1290/10/645 | P |
| GH | Yngvild Ghost | 1–25/未確認/未確認/未確認 | G |
| VA | Vampire Fledgling／Vampire／Blooded／Mistwalker／Nightstalker／Ancient／Volkihar | 1/35/75/50、6/120/120/90、12/224/169/112、20/331/226/148、28/413/283/179、38/583/348/224、48/823/413/294 | P |
| TH | Vampire's Thrall | 1–40/可変/可変/可変 | V |
| NE | Novice／Apprentice／Adept Necromancer | 1/50/100/25、6/142/158/25、12/192/198/25 | P |
| FM | Novice／Apprentice／Adept／Fire Mage | 1/50/100/25、6/142/158/25、12/192/198/25、19/275/270/25 | P |
| IW | Ice Wraith | 9/193/50/227 | P |
| WI | Wisp／Shade／Wispmother | 1/50/50/50 → 5/36/224/50 → 28/600/300/50（別役割） | P |
| SG | Spriggan／Matron／Earth Mother | 8/195/150/85 → 18/445/250/135 → 30/765/250/195 | P |
| DS | Dwarven Spider Worker／Spider／Guardian | 12/125/3/120 → 16/175/3/160 → 22/225/3/200 | P |
| DH | Dwarven Sphere／Guardian／Master | 16/315/0/170 → 24/453/0/262 → 30/619/0/301 | D |
| DC | Dwarven Centurion／Guardian／Master | 24/653/15/292 → 30/819/15/416 → 36/1000/15/540 | P |
| TR | Troll／Frost Troll | 14/280/0/340 → 22/460/0/480 | P |
| FW | Forsworn Ravager（Berserker） | 34/447/182/116 | P |

## Skyrimの攻撃・防御・戦利品

「近接」の数値は出典の攻撃欄。内部の無補正値、技別の威力、Perk・難易度をどこまで含むかは個体・攻撃レコードとの照合まで保留する。防具装備、固有防御、盾で受けた場合の軽減、属性耐性は別。表にない耐性・防御値は未確認。候補品は確定ドロップを意味しない。

| ID | 攻撃・特殊能力 | 防御・耐性・行動条件 | 戦利品 | 出典 |
| --- | --- | --- | --- | --- |
| MC | 爪の近接 5／20／25 | 水中呼吸。水辺。甲殻の数値防御は未確認 | キチン1／1／2、少額戦利品候補 | P |
| SK | 咬みつき5 | 低級の近接獣。疾病の個体別発症率は未確認 | 尾、少額戦利品候補 | P |
| WO | 咬みつき5／20 | Ice Wolfは冷気50%耐性。山野・寒冷地 | 狼・氷狼の毛皮、少額戦利品候補 | P |
| SP | 近接と毒吐き。ガイド記載の物理相当6／45／135と毒3／5／10 HP/秒×3秒。攻撃別の対応は未確認 | 洞窟など。毒吐きの拘束効果は確認できず | Frostbite Venom：小型・大型1、Giant 2。少額戦利品候補 | P |
| BW | 片手武器、弓＋矢と短剣、片手武器＋盾、両手武器。射手は武器切替候補あり。武器抽選・技能込みの最終威力は未確認 | 弓と両手は主に軽装、Guardianは重装＋盾。盾装備と実際のブロック効果は別 | 武器・防具、金、ロックピックなど。数量・確率は未確認 | P・B |
| BC | 戦槌・戦斧・大剣、片手武器を含む候補装備。武器単位のアクターレコード未確認 | 重装。確定した盾の構え・反撃条件は未確認 | 金と装備。短剣素材も等級で変化 | B |
| BE | 近接35／30／45。爪と咬みつきの内訳は未確認 | Snow Bearは冷気50%耐性 | 毛皮、爪、少額戦利品候補 | P |
| SF | 近接5、水域で接近 | 水中呼吸。陸上を走る設計との相違あり | 鱗、少額戦利品候補 | P |
| CH | 近接20／55、毒液の遠隔攻撃。毒5 HP/秒×5秒／7 HP/秒×7秒。直撃と継続の攻撃レコード別対応は未確認 | 毒耐性50%。地下のファルメルと共存 | キチン、卵・少額戦利品候補 | P |
| FA | 戦士はファルメル片手武器、射手は弓・矢。ガイドの命中毒5／6／7／9／12／12、持続3秒（Warmongerは4秒）。毒の毎秒・総量の解釈は保留 | 戦士は盾、上位で兜。WarmongerはDawnguard追加の上位候補。失明と聴覚による索敵 | 耳・毒・金の抽選。戦士に回復薬候補、射手に矢 | P |
| SB | 古代ノルド片手武器／古代ノルド弓と矢。矢と弓、技能の個別値は未確認 | Lv1・HP50系列は冷気50%耐性・毒無効の記載。HP20系列に一般化しない | 骨粉、装備・骸骨戦利品候補 | P |
| DR | 下位は古代ノルド武器、上位は黒檀も候補。Scourge以降にUnrelenting Force等。別枠のOverlordも同シャウトを使用 | 毒無効・冷気50%の記載がある個体あり。防具表示・盾・属性耐性は別 | 装備とDraugr Loot。数量・抽選率未確認 | P |
| GH | 近接の洞窟亡霊として参照。武器・魔法の個体別値未確認 | Yngvild固有の敵対霊。亡霊一般の物理無効は確認できず | 数量・アイテム抽選未確認 | G |
| VA | 片手剣・斧、吸命・透明化。通常級以降は蘇生候補、MistwalkerはIce Spike、上位は雷・氷も候補 | ガイドの掲載系列では冷気耐性50%・火炎弱点50%・日光下の回復停止。別版・個体へ一般化しない | 吸血鬼の戦利品、金・装備候補。確率未確認 | P |
| TH | 武器または魔法は個体差。設計で採用するのは近接役の参考 | 吸血鬼側の敵対従者。本人の種族耐性・技能は未確認 | 装備・数量・抽選未確認 | V |
| NE | 短剣、Frostbite、Raise Zombie、Lesser Ward。上位はIce SpikeとReanimate Corpse、回復・防護術も使用 | 死体を参照する蘇生。上限レベル・持続・使用条件はNPC版未確認 | ローブ・靴、術師戦利品、上位に魂石候補 | P |
| FM | 短剣、Flamesと結界。Apprentice以上はFirebolt・回復等、Lv19はFireballと炎の外套も使用 | ローブと魔法防護は別。威力・マジカ消費はNPC版未確認 | ローブ・靴、杖・術師戦利品候補 | P |
| IW | 近接40、冷気追加7 HP/秒×3秒（ガイドの攻撃欄） | 冷気無効、火炎弱点25%、水上移動 | 歯、エッセンス | P |
| WI | WispにEnergy Sap、ShadeにFrostbite、母霊にIce Volley・Conjure Shades。発射数と消費未確認 | 水上移動、母霊に加速と再生。Wispは母霊配下、Shadeは分身で各々別の参照モデル | 母霊にGlowdust・Wisp Wrappings。WispとShadeはガイド戦利品欄空白 | P |
| SG | 近接25／30／30、毒2 HP/秒×10秒。Leaf Blast、Call Creatures、Heal | 火炎弱点33%／33%／25%。動物を味方に回す。既存動物への作用と新規召喚を区別。Earth MotherはDawnguard | Taproot | P |
| DS | 近接11／15／22。SpiderとGuardianは電撃と死亡時爆発。Workerに同効果は未確認 | 機械系耐性は別途記録。他個体の修理行動は参考にできる資料なし | ドワーフ機械戦利品 | P |
| DH | 近接刃と射撃。資料の攻撃欄27.5–41.25／55–82.5／61.6–92.4は補正・攻撃別内訳の裏付けがなく参考値としてのみ記録 | 毒・冷気無効、魔法25%耐性とする資料。DawnguardにWarped等 | ドワーフ金属部品、油、魂石、稀にコア。Dawnguard適用時のボルト候補 | D |
| DC | 近接75／100／112、Steam Breath。蒸気の射程・範囲・効果量・消費未確認 | ドワーフ機械。球体とは別の機種・サイズ | ドワーフ機械戦利品 | P |
| TR | 近接35／65。連打と部位別ダメージ未確認 | HP自己再生あり、毎秒量未確認。火炎弱点50%。Dawnguardの装甲版に防御200記載あり | 脂肪、少額戦利品候補 | P |
| FW | フォースウォーンの斧または剣を2本 | 連撃条件未確認 | 防具、金候補 | P |

### 武器・魔法と行動の内訳

- 武器単体の基礎威力の例は古代ノルド剣8、古代ノルド弓8、ファルメル剣10（W）。弓と矢、武器スキル、Perk、属性追加、難易度は別。装備ロールと個体別の技能値・Perk・ダメージ倍率は未確認。山賊Lv14のスタミナはPの両手系列122を採用。Bの弓兵は152と掲載しており、一覧値を全職種に共用しない。
- プレイヤー用魔法の参考値（S）は、Flamesが火炎8 HP/秒・14 MP/秒、Fireboltが火炎25 HP・41 MP/回、Frostbiteが冷気8 HP/秒とスタミナに作用・16 MP/秒、Ice Spikeが冷気25 HPとスタミナに作用・48 MP/回。プレイヤー用Vampiric Drainは段階別に2～5 HP/秒。NPC専用の吸命、毒吐き、シャウト、冷気連射、蒸気の効果量・消費とは区別する。
- Frost TrollとWispmotherの自己再生、吸血鬼の掲載系列の日光下での回復停止、Sprigganの自己回復術を確認。Sprigganの低HP時の治癒は補足資料（R）にも記述がある。回復量、閾値、回数、各モデルのHP・MP・ST自然回復率は未確認。味方の修理、根拘束、陸上の大魚、蒸気付き球体、毒糸の拘束は対応モデルの実データとして確認できなかった。
- 追跡解除距離、逃走閾値、回避条件、盾の反撃、武器切替距離、集団での反応、発動頻度、攻撃間隔・射程・移動速度は個体別の値が未確認。毒と冷気の持続秒数は実時間。投射体速度、範囲、攻撃ごとの直撃・継続の対応を確かめるまで、本作単位への換算は保留する。
- 通常と上位の差は種内の表を参照。Chaurus HunterとHunter Fledglingは飛翔するDawnguard派生で、装甲100・毒耐性50%の記載がある（P）。地上の巣母には通常Chaurus系のReaperを選んだ。Dawnguardの装甲トロールとWarmongerなども本編標準個体から区別する。Creation ClubとMODの値は扱わない。
- それぞれの戦利品リストの数量・確率と武器・防具の抽選条件は、表で明記した固定個数以外は未確認。未記載や空欄からゼロや免疫を推定しない。

## Kingdom Adventurer ver.76との比較

| 既存種 | 本作 HP / 攻撃 / 防御 / 速度 / 攻撃間隔 | Skyrimの参考HP | 比較 |
| --- | --- | --- | --- |
| 泥ガニ | 46 / 8 / 60 / 62 / 1.05 | 5／35／55 | HPは大型・巨大の間。甲殻防御の値は本作独自 |
| 大ネズミ | 26 / 5 / 0 / 98 / 0.72 | 15 | 出典攻撃欄は5。尾と本作の肉・骨は異なる |
| オオカミ | 42 / 9 / 15 / 108 / 0.82 | 通常22・氷137 | 上位狼の冷気耐性や比率の採用は未決定 |
| 小型クモ | 34 / 7 / 25 / 86 / 0.90 | 15／35 | 白色小型に近いHP。既存敵に毒吐き・継続毒の処理なし |
| 盗賊 | 42 / 9 / 15 / 92 / 0.90 | Lv1は35 | 既存攻撃は固定。ドロップ装備は戦闘力と独立 |

Lv1の主人公はHP100・MP100。素手攻撃17、鉄の短剣は武器ボーナス2と初期片手技能15により19.15。鉄の剣は武器ボーナス5、鉄の槌は14。革の鎧の防御43、鉄の鎧50、鉄の盾45には各部位の25を含む。物理軽減は防御1点につき0.12%、上限80%、現行難易度倍率は双方1。Skyrimの防具評価の参考式にも0.12%/点の記述がある（A）。補正済みのダメージや防具評価を本作の基礎値として再計算すると補正が重複する。Skyrimの難易度ごとのNPC間の適用条件と倍率は追加検証事項。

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

## 出典

- P — [Prima Games Special Edition Bestiary](https://primagames.com/eguides/elder-scrolls-v-skyrim-special-edition-eguide/Training/bestiary)。各種族・役割の表と解説。
- W — [Prima Games Weapons, Armor and Items](https://primagames.com/eguides/elder-scrolls-v-skyrim-special-edition-eguide/Training/inventory/weapons-armor-and-items)。
- B — [Elder Scrolls Wiki — Bandits](https://elderscrolls.fandom.com/wiki/Bandits_%28Skyrim%29)。Chiefの等級・武装候補。
- G — [Elder Scrolls Wiki — Yngvild Ghost](https://elderscrolls.fandom.com/wiki/Yngvild_Ghost)。レベル範囲・出現場所。
- V — [Elder Scrolls Wiki — Vampire's Thrall](https://elderscrolls.fandom.com/wiki/Vampire%27s_Thrall)。レベル範囲・能力値の可変性。
- D — [Elder Scrolls Wiki — Dwarven Sphere](https://elderscrolls.fandom.com/wiki/Dwarven_Sphere_%28Skyrim%29)。VariantsとLoot。
- S — [Steam Community — Skyrim SE Spells Database](https://steamcommunity.com/sharedfiles/filedetails/?id=3837343592)。プレイヤー用呪文の補助資料。
- A — [Skyrim LEの防具評価式](https://forums.nexusmods.com/topic/470596-damage-reduction-and-armor-rating-calculation/)。本作の式は上記コードを正本とする。
- R — [Tamriel Saga — Spriggan](https://tamrielsaga.com/creatures/spriggan/)。低HP時の自己回復の補助資料。
- UESP — [Mudcrab](https://en.uesp.net/wiki/Skyrim:Mudcrab)ほかを試したが403。モバイル・ミラーも取得できず、閲覧できたPrima等を使用した。UESPと公式ゲームレコードの照合は未完了。
