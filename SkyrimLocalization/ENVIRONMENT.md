# 環境・保存先
予定の保存先と、実機で確認した結果を記録する。
| パス | 用途 |
|---|---|
| D:\tool\_xTranslator | 使用するxTranslator |
| C:\Modlists\Tuxborn | Tuxborn |
| D:\Wabbajack\Downloads | 共通原本（実在要確認） |
| D:\Wabbajack\Japanese | 共通翻訳資産（実機確認済み） |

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

## 工程1の再確認（2026-12-03 JST）

- 今回の管理プロファイルでは `D:\Wabbajack` が書き込み許可範囲に入っている。PowerShellで直接指定した `D:\Wabbajack`、`Downloads`、`Japanese` の読み取り、`D:\Wabbajack` での一時ファイル作成とACL照会はいずれもアクセス拒否。D:のドライブ認識は確認できたが、空き容量と拒否元は未確認。恒久保存先は `D:\Wabbajack\Japanese`。
- Tuxbornの実行ファイル（1.6.1170.0）とxTranslatorの実行ファイル（1.6.0.13）は実際に読み取り可能。MO2選択プロファイルの `skyrim.ini` は `sLanguage=ENGLISH`。MO2自体の表示言語は日本語設定。
- xTranslatorの `UserDictionaries\SkyrimSE` にある英日SST 9件は全件読み取り可能。TuxbornおよびSteamの標準Dataで日本語名の展開済み文字列ファイルは見つからず、SSTの公式データとの対応・出典ビルドは未検証。
- 選択プロファイルの `plugins.txt` で `LegacyoftheDragonborn.esm` の有効状態を再確認。公開ページと投稿者コメントで6.10.1用の日本語化配布を確認したが、ダウンロードの取得に失敗したためアーカイブ内のXMLと利用条件は未確認。取得先は上記リンクの Version 6.10.1 の DOWNLOAD。保存予定先は `D:\Wabbajack\Japanese\Sources`。
- 前回の調査記録を引き継いだ。前回の一時フォルダは今回の検索範囲で特定できず、再利用できる生成済み辞書・メモリも確認できなかった。今回の生成は辞書0件、翻訳メモリ0件。構文・競合・出典の検証は未着手。

## アクセス復旧（2026-12-04 JST）

- 前日は PowerShell で直接パスを指定してもアクセス拒否。手動で `Japanese` を作成した後の再試行でも、テストファイル作成が `System.UnauthorizedAccessException`（`0x80070005`）で失敗した。
- 復旧を確認した手順は、ChatGPT デスクトップの Work セッションで `D:\Wabbajack` をローカル作業フォルダに指定し、そのセッションの作業ルート・書き込み許可範囲に同パスが含まれる状態で `D:\Wabbajack\Japanese` を直接テストすること。同フォルダで一時ファイルの作成、読み戻した内容の一致、削除を確認した。過去に許可範囲内でも拒否されたため、当時の直接原因や個々の設定変更の寄与は未特定。
- `Japanese` 配下の `Sources`、`Dictionary`、`XML`、`Work`、`Management`、`Tools` を整備した。`D:\Wabbajack\Downloads` の直下を読み取り、ファイル4,924件を確認した（メタデータを含む）。D: の空きは約720 GiB（772,904,189,952バイト、確認時）。

## 2026-12-04 JST 追加確認

- `Sources/14206.7z` で Legacy of the Dragonborn 6.10.1 対応の翻訳を受領。XMLの対象は `LegacyoftheDragonborn.esm`、言語は英→日。配布案内とMO2の導入元アーカイブ名で対象版を確認。説明書にはxTranslatorでの導入手順があり、再配布許諾は確認できなかったため個人ローカルでのみ参照した。
- XML 17,561行のうち、導入済みESMとレコード識別子・フィールド・原文で一致し、日本語訳を持つ17,113行を翻訳メモリへ取り込み。名称候補1,926行を用語辞書へ追加し、別訳がある25行を競合扱い。原文と照合できない項目、同文、空欄など残り448行は取り込み対象外。辞書とメモリの総計は17,680行、107,512行。
- TuxbornのMO2配下にある公式Creation Club 74本から英日文字列444ファイルを確保。222組中204組でID集合が一致。共通IDは8,899件、英語のみ0件、日本語のみ56件。片言語のみのIDは `Sources/official_cc_index.json` に記録。
- 既存SST由来90,399行を公式ファイルのプラグイン名・文字列種別・文字列IDで照合し、90,398行で英日が一致、1行で日本語訳のみ不一致。照合件数は `Sources/source_register.json` に記録。全FormID・フィールド対応の検証と不一致1行の確認が残る。

## 工程1 最終検証（2026-12-04 JST）

- `D:\Wabbajack\Japanese` の資産格納先、TuxbornのMedium-Handheldプロファイル、`C:\tool\_xTranslator\xTranslator.exe` の存在を確認した。
- 公式SST由来90,399行のうち、導入済みプラグインのFormID・フィールド・文字列IDが一致したものは90,397行。FishingとSurvival Modeの参照差異2行、Skyrimの公式日本語とSSTの差異1行を特定し、該当3行を hold とした。詳細はローカルの `Sources/official-record-verification.json`。
- 翻訳メモリ384,066行、用語辞書57,375行を検査し、UTF-8・構文・出典・完全重複の異常なし。検証結果は `Management/step01-final-verification.json`。

## xTranslatorの配置変更（2026-12-04 JST）

- 今後は `D:\tool\_xTranslator\xTranslator.exe` を使用する。過去のC:の記録は当時の作業記録。
- 新配置の実行ファイルと英日SST 9件を読み取り確認。新配置から起動し、SkyrimSEモードのウィンドウ（表示版 v1.7.4、Windowsファイル版 1.6.0.13）を取得した。UI操作経路は `Managed execution requires a usable CODEX_CLI_PATH` で接続できなかった。

## 日本語フォント共通基盤（2026-12-08 JST）

- Medium-Handheldの言語設定はENGLISH。現在の有効MODおよびOverwriteに競合するルーズフォント設定は見当たらず、調べた有効MODの直下のBSAにもフォント設定は見つからなかった。Game Rootの公式 Skyrim - Interface.bsa には英語用 fontconfig.txt と日本語用 fonts_ja.swf、fontconfig_ja.txt が収録されている。英語用設定は日本語SWFを読み込まない。
- ユーザーは装備名が四角で表示されたと報告。導入済みESPのハッシュは検証済み出力と同一で、UTF-8の翻訳25件を照合済み。
- 共通基盤は `D:\Wabbajack\Japanese\Shared\Tuxborn_Japanese_Font_Base.zip`。MO2に独立したMODとして導入し、ファイル競合がある場合は左ペインでこのMODを優先する。ZIPは英語用設定を元にした Interface/fontconfig.txt 1件のみ。公式の日本語SWFを参照し、Everywhereの3種とDialogueの割り当てを変更。ゲーム言語、既存のメニューSWF、書籍、記号、コントローラー割り当ては維持。無効化で元のフォント設定に戻る。
- 現状はZIPの構成と設定差分を検証済み。MO2画面操作は CODEX_CLI_PATH エラーのため、導入・ゲーム内の日本語表示・復元は確認待ち。工程3以降でも同じ共通基盤を利用する。
