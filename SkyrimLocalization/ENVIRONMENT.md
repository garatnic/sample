# 環境・保存先
予定の保存先と、実機で確認した結果を記録する。
| パス | 用途 |
|---|---|
| C:\tool\_xTranslator | 既存ツール |
| C:\Modlists\Tuxborn | Tuxborn |
| D:\Wabbajack\Downloads | 共通原本（実在要確認） |
| D:\Wabbajack\Japanese | 共通翻訳資産（予定） |

Japanese配下：Sources（公式素材・公開XML）、Dictionary（glossary.csv、translation_memory.jsonl）、XML（MOD識別子/版/対象ファイル別）、Work（一時ファイル）、Management（progress.json、ログ、集計、競合記録）、Tools（必要な補助PG）。
工程1でSteam本体とTuxborn実行先を区別し、Skyrim/Tuxborn/xTranslator版、MO2プロファイル、MOD格納先、ゲーム言語、公式データ、空き容量、アクセス権を確認する。DドライブはUSB接続のため必要なら一時処理のみCを利用する。原本を移動・削除しない。確認日時と結果を追記する。公開資料には資格情報を記録しない。


## 工程1の実機調査（2026-12-03 JST）

| 項目 | 確認結果 |
|---|---|
| Steam版 | 標準 Steam ライブラリの Skyrim Special Edition。実行ファイル 1.7.104.0、Steam build 24914197、英語 |
| Tuxborn | `C:\Modlists\Tuxborn\Game Root\SkyrimSE.exe` 1.6.1170.0。インストールに 1.2.0 の区切り名あり。Wabbajack 配布版は未照合 |
| MO2 | 2.5.2。選択中のプロファイルは Tuxborn - Medium-Handheld、英語。実MOD格納先は `C:\Modlists\Tuxborn\mods` |
| 共通ダウンロード | MO2 の設定値は `D:\Wabbajack\Downloads`。実在・容量はアクセス拒否のため未確認 |
| 恒久的な翻訳資産保存先 | `D:\Wabbajack\Japanese`。D: はドライブとして認識されるが、ルートの読み取り・空き容量取得・ACL照会がアクセス拒否。このセッションの書き込み許可範囲にも含まれない。Windows 側の拒否原因とフォルダの実在は未確定 |
| 一時作業先 | Skyrim のローカル作業領域直下の `Japanese`。6フォルダを作成し、テストファイルの書き込みと読み戻しに成功。恒久保存先は上記のD: |
| xTranslator | 実行ファイル 1.6.0.13。付属説明で ESP/ESM、STRINGS系、MCM、PEX を確認。ローカル英日 SST 9件（本編、Update、DLC 3件、CC 4件）。辞書の出典ビルドと公式レコード対応は未照合 |
| 公式データ | TuxbornのGame Rootに本編・DLCを確認。SteamのDataにCCプラグイン74件。公式日本語文字列の確保・版照合は未完了 |
| 大型MOD候補 | Legacy of the Dragonborn。Tuxbornの導入元アーカイブ名は 6.10.1、プロファイルで有効。同版の日本語化配布を確認、ZIP/XML本体および利用条件は未確認 |

配布元は [Legacy of the Dragonborn SSE 日本語化 Version 6.10.1（#483）](https://skyrimspecialedition.2game.info/detail.php?id=11802#c11802_483)。
