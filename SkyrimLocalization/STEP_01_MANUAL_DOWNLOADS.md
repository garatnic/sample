# 工程1 手動取得リスト

2026-12-04 JST。WORKが導入版と配布版を照合し、確認できた12件を選定した。取得先は自動アクセス時にHTTP 403または認証画面を返した。

ブラウザで表の配布項目をダウンロードし、元のファイル名のまま、展開せずに `D:\Wabbajack\Japanese\Sources` に保存する。配布IDがある項目の正確なファイル名はダウンロード時にサイトが返す。版が同じ配布が複数ある場合は表の投稿番号・サイズ・配布IDを使う。More to Sayは音声パックでなく文字データのDSDを取得する。

順位は本文量と対象版の適合性を基準とした削減効果の見込み。件数は調査時に検出した候補で、既存訳の実際の収録件数は受領後に確定する。総文字数はUTF-16コード単位。

| 優先順 | MOD | 導入版 | 取得する配布項目 | 候補件数 / 総文字数 | 取得先 |
|---:|---|---|---|---:|---|
| 1 | Interesting NPCs SE | 4.54 | 4.54 #183（配布ID 11822） | 51,081 / 4,215,125 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=29194) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=11822&id=29194) |
| 2 | USSEP | 4.3.8a | 4.3.8a #483（配布ID 13771） | 18,141 / 3,124,348 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=266) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=13771&id=266) |
| 3 | Xelzaz | 1.13.2 | 1.13.2 #32（配布ID 13623） | 11,622 / 792,662 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=62893) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=13623&id=62893) |
| 4 | Beyond Reach | 4.8 | 4.8_翻訳1.12（配布ID 13536） | 10,315 / 791,540 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=3008) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=13536&id=3008) |
| 5 | Remiel | 1.7.6 | 1.7.6 #42（配布ID 14258） | 10,103 / 722,664 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=51874) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=14258&id=51874) |
| 6 | Val Serano | 3.0 | 3.0 #40（659 KB）（配布ID 14873） | 10,607 / 606,973 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=103669) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=14873&id=103669) |
| 7 | Katana - Journey in the Shadows | 3.0.5 | 3.0.5 #35（配布ID 12395） | 9,995 / 393,813 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=69622) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=12395&id=69622) |
| 8 | Midwood Isle | 3.15 | 3.15 #52（配布ID 14414） | 6,007 / 361,109 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=28120) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=14414&id=28120) |
| 9 | More to Say | 9.0.2 | Japanese DSD 9.0.2-JP1（15プラグイン用） | 5,948 / 339,098 | [配布ページ](https://www.nexusmods.com/skyrimspecialedition/mods/199202?tab=files) |
| 10 | Lucien | 1.7.2 | 1.7.2 #18（77 KB）（配布ID 14787） | 6,255 / 324,208 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=20035) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=14787&id=20035) |
| 11 | Thaumaturgy | 1.5 | 1.5（131 KB）（配布ID 14638） | 10,464 / 316,939 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=57138) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=14638&id=57138) |
| 12 | Sa'chil | 1.0.3 | 1.0.3 #6（2 MB）（配布ID 12792） | 6,983 / 298,532 | [配布ページ](https://skyrimspecialedition.2game.info/detail.php?id=106892) / [取得リンク](https://skyrimspecialedition.2game.info/jp_download.php?file_id=12792&id=106892) |

## 調査時の判断

- Legacy of the Dragonborn 6.10.1は取得・取り込み済み。Interesting NPCsは4.54の更新側を採用し、4.5の本体側を加算しない。
- Bruma 1.6.4に対して確認できた旧系列の訳は1.6.3。Warden of the Coastは導入1.7.5に対して配布表記1.7、Goreは導入1.8.24に対して1.8.23。いずれも追加調査中。
- GLENMORILとVIGILANTは日本語原版と英語上書きを二重計上しない。原版の再利用可能範囲を確認する。Tuxborn生成パッチ類の件数は独立した配布翻訳の取得候補に使わない。
- Katanaの該当配布は一部AI訳を含む。受領後に原文・識別子・口調を確認する。全項目で取得後に利用条件、形式、原文対応を検証する。翻訳データはローカルで保管する。
