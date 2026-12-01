# Skyrimの魔法・発動処理の参考

## 威力と消費MP

威力・対象上限・時間・距離は別の量として追跡する。技能は主に所属系統の実消費MPを下げる。威力の増幅は Augmented Flames 等のPerkや薬、対象別Perkなどを個別に確認する。両手詠唱Perkは詠唱を一つにまとめ、UESPの一般例では消費2.8倍、有効量2.2倍。増幅される属性は系統・魔法によって威力、時間、対象上限などが異なる。破壊のImpactは条件を満たす両手詠唱にひるみを追加する。[Magic Overview](https://en.uesp.net/wiki/Skyrim:Magic_Overview#Dual-Casting)

掲載式は `実消費 = 基礎MP × 技能係数 × Perk係数 × 装備係数 × 両手係数`。技能係数は `1 − (技能/400)^0.65`。対応する段階のPerkは通常その段階の消費を半減する。系統別の装備軽減は先に合算し、100%なら実消費0。基礎MPは技能0・補正なしの掲載値。UIの整数表示、詠唱に必要な実消費、毎秒型と単発型を分ける。[Spell Cost](https://en.uesp.net/wiki/Skyrim:Magic_Overview#Spell_Cost) · [Spell Notes](https://en.uesp.net/wiki/Skyrim:Spells#Spell_Notes)

## 耐性・吸収・結界

魔法耐性と該当する属性耐性は残る割合を乗算する。各上限85%の例では、両方85%なら残り2.25%。弱点を持つ相手、毒・病気・物理・脚本効果等、耐性で扱う範囲は効果ごとに確認する。結界は保持中の魔法防御と防御値上昇を含み、魔法耐性とは別に扱う。[Resist Magic](https://en.uesp.net/wiki/Skyrim:Resist_Magic) · [Lesser Ward](https://en.uesp.net/wiki/Skyrim:Lesser_Ward)

魔法吸収は先に判定される無効化の確率。適用対象を無効化したとき、消費を持つ魔法ならMPを得る。武器等の「MP吸収」は対象から術者への資源移動。自己召喚が吸収される版依存の不具合や、吸収対象外の効果もある。[Spell Absorption](https://en.uesp.net/wiki/Skyrim:Spell_Absorption)

## 発動、継続と複数効果

| 観点 | Skyrimで確認する条件 |
|---|---|
| 発動 | 単発と継続、発射物・光線・術者周辺・地点指定・設置を別軸で追う。設置は配置射程、起爆条件、爆発範囲を分ける。 |
| 対象 | 自己、対象俳優、アンデッド、死体、地面・召喚位置を区別。幻惑・蘇生はレベル上限や対象種別を効果単位で追う。 |
| 効果時間 | 直撃、毎秒量、周期ごとの量、追加燃焼、設置物の存続時間を区別。残留効果込みの総量は単純な積で算出できない例がある。 |
| 複合効果 | FrostbiteはHPとスタミナに加え移動減速。Healingのスタミナ回復にはRespiteが必要。Fire Stormは距離帯で複数の構成効果が重なる。 |
| 状態解除 | 召喚武器の納刀、透明化中の攻撃等、終了条件は効果別。再詠唱で上書きか並存か、重複の範囲は実データと挙動を確認する。 |
| シャウト | 解放した言葉の段階を選択。シャウト共通の再使用待ちと個々の効果時間は別。発動しない段階にも待ちがある例を収録。 |

[Magic Overview — Duration](https://en.uesp.net/wiki/Skyrim:Magic_Overview#Duration) · [Spells](https://en.uesp.net/wiki/Skyrim:Spells) · [Dragon Shouts](https://en.uesp.net/wiki/Skyrim:Dragon_Shouts)

## 難易度・経験値・NPC

| Skyrimの難易度 | プレイヤー与ダメージ | プレイヤー被ダメージ |
|---|---:|---:|
| Novice | 2 | 0.5 |
| Apprentice | 1.5 | 0.75 |
| Adept | 1 | 1 |
| Expert | 0.75 | 1.5 |
| Master | 0.5 | 2 |
| Legendary | 0.25 | 3 |

難易度倍率はプレイヤーとの関係を基準に適用され、NPC同士は通常の倍率になる。従者や召喚体が敵を攻撃する場合はプレイヤーの直接攻撃と区別する。回復、罠、環境やスクリプトによるダメージ、所有者の指しかたなどの例外は個別検証する。[Difficulty](https://en.uesp.net/wiki/Skyrim:Difficulty)

技能XPは系統・魔法・成功条件に依存する。破壊の実ダメージ、回復の有効対象と不足HP、変性の戦闘中使用・条件成立、敵対対象に対する召喚等は個別に確認する。掲載XPの値は実獲得を保証しない。両手詠唱のXPは通常1回分。族・等級の別フォーム、専用Perk、NPCの装備・スクリプトを切り分ける。敵が同名魔法を持っていても、プレイヤー用FormID・消費・威力・経験値を継承させない。[Spells](https://en.uesp.net/wiki/Skyrim:Spells) · [Destruction](https://en.uesp.net/wiki/Skyrim:Destruction) · [Restoration](https://en.uesp.net/wiki/Skyrim:Restoration) · [Alteration](https://en.uesp.net/wiki/Skyrim:Alteration) · [Conjuration](https://en.uesp.net/wiki/Skyrim:Conjuration) · [Dragon](https://en.uesp.net/wiki/Skyrim:Dragon)

## 後工程で照合する項目

工程⑤では杖・付呪・装備による魔法付与を区別し、装備側の効果IDと発動条件を追う。工程⑥は発動・対象・各効果の入出力と同名派生、工程⑦は適用順・丸め・上限・難易度の適用主体を検討する。本作の決定事項は[共通戦闘設計](../../specifications/mob-catalog/combat.md)と[総合開発計画](../COMBAT_EXPANSION_PLAN.md)を参照。
