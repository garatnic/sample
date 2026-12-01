# 出典と照合範囲

| 出典 | 用途 |
|---|---|
| [UESP Spells](https://en.uesp.net/wiki/Skyrim:Spells) | 五系統の掲載表、SPEL・魔法書ID・価値・基礎消費・段階・個別効果。効果の簡略記載は個別ページを優先して確認する。 |
| [UESP Magic Overview](https://en.uesp.net/wiki/Skyrim:Magic_Overview) | コスト、両手詠唱、残留効果、耐性と吸収。 |
| [UESP Dragon Shouts](https://en.uesp.net/wiki/Skyrim:Dragon_Shouts) と個別シャウトページ | 使用可能な27件、三段階の言葉・クールダウン・段階別SPEL。NPC限定・スクリプトも掲載。 |
| [UESP Powers / Abilities](https://en.uesp.net/wiki/Skyrim:Powers) | 種族・立石・黒の書・装備・常時能力。Abilitiesは同ページへの導線。 |
| [UESP Dragon](https://en.uesp.net/wiki/Skyrim:Dragon) | NPC専用シャウトの難度別ではなく個体等級別の掲載値。 |
| [UESP Vampire Lord](https://en.uesp.net/wiki/Skyrim:Vampire_Lord) · [UESP Werewolf](https://en.uesp.net/wiki/Skyrim:Werewolf) · [UESP Spriggan](https://en.uesp.net/wiki/Skyrim:Spriggan) · [UESP Troll](https://en.uesp.net/wiki/Skyrim:Troll) | 変身中専用、NPC能力とパッシブ。 |
| [Bethesda Necromantic Grimoire](https://creations.bethesda.net/ja/skyrim/details/b135ea38-281d-425b-9423-f3f5ea4913a1/Necromantic_Grimoire) | CCの配信パックと召喚テーマの確認。詳細値はUESP。 |
| [Skyrim 攻略](https://andraste.info/g/skyrim/) | 英語名を突き合わせて日本語表記を確認。対応できたページを `japanese_source` に記録。 |
| [DEV-120敵DB](../skyrim-enemies/README.md) · [DEV-123装備品DB](../skyrim-equipment/README.md) | 既存ID、敵の技名と耐性、杖・付呪、装備品による付与。 |

全レコードの公式プラグイン直接照合は保留。次回は `SPEL`・`MGEF`・`SHOU`・`WOOP`・`ENCH`・`NPC_` を元プラグインとロード順から追い、同じ英語名の派生、NPCのレベル別効果、翻訳、条件、効果単位を検証する。NPCの記述だけで確認した技には既存DBの行IDが手掛かりになる。異版・修正パッチの挙動を補足するときは版を記録する。
