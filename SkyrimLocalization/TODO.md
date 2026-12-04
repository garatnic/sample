# 進捗
工程1の実機調査を開始。結果は ENVIRONMENT.md に記録。
| 工程 | 状態 |
|---|---|
| 1 翻訳環境・初期辞書 | 進行中（保存先復旧、暫定辞書・翻訳メモリ生成済み。大型MOD XML取り込み・公式CC素材確保済み。予備調査実施・第1回手動取得と最終照合待ち） |
| 2 1 MOD実証 | 未着手 |
| 3 棚卸し・進捗 | 未着手 |
| 4 連続翻訳 | 未着手 |
| 5 適用自動化 | 未着手 |
| 6 本格稼働 | 未着手 |
| 7 最終確認 | 未着手 |

次回は D: の読み書きを確認し、恒久保存先 D:\Wabbajack\Japanese を整備する。公式英日素材の版・レコード対応を照合し、Legacy of the Dragonborn 6.10.1 の日本語XMLと利用条件を確認する。初期辞書・翻訳メモリは生成・検証とも未完了。procedures/STEP_01.md に従い完了条件を確認する。未決・要検証：公式英日データ取得経路、公開大型MOD XMLの版と利用条件、ローカルアクセス、WORK利用枠と連続処理、xTranslatorの対応形式・自動化能力。外部APIは未承認。実機で確認した事実のみENVIRONMENT.mdに追記する。

2026-12-03 JST 再確認。TuxbornとxTranslator、および既存英日SST 9件は読み取り可。D:は許可対象の直接パスでもアクセス拒否。Legacy of the Dragonborn 6.10.1の配布案内は再確認済み。辞書・翻訳メモリの今回生成は各0件。次回は恒久保存先の読み書き確認、公式英日素材の版・レコード照合、公開XMLの取得・利用条件確認を進めてから辞書とメモリを生成・検証する。

## 2026-12-04 JST

- `D:\Wabbajack\Japanese` の作成・読み取り・削除テストに成功。配下の6フォルダを整備。復旧時の手順と実測値は ENVIRONMENT.md を参照。
- Tuxborn 1.6.1170.0 の Game Root にある `Skyrim - Interface.bsa` から本編、Update、DLC 3本の公式英日文字列を30ファイル確保。15組すべてで文字列ID集合が一致。`Update.esm` の `01003232`（MESG/FULL、文字列ID 349）は公式英日と既存SSTのサンプル1件が一致した。全レコード照合、SSTの出典ビルド、公式CC素材の照合は保留。
- 既存の英日SST 9件を再利用し、`Dictionary/glossary.csv` 15,754行、`Dictionary/translation_memory.jsonl` 90,399行を暫定生成。辞書の別訳17グループを競合扱いにした。CSVの再読み込み、JSONの構文、用語の検索を確認。原本のハッシュと素材別件数は `Sources/source_register.json`、再開位置は `Management/step01.json` に保存。
- Legacy of the Dragonborn 6.10.1 は配布リンクがHTTP 403。XML本体と利用条件は未確認。手動取得先は [配布ページ Version 6.10.1（#483）](https://skyrimspecialedition.2game.info/detail.php?id=11802#c11802_483)、未展開アーカイブの保存先は `D:\Wabbajack\Japanese\Sources`。Brumaの代替配布も確認したが、検索で確認できた Nexus 配布の 1.6.3 はSST/DSD JSONで、現時点では大規模MODのXML確保条件を満たさない。
- 次回は受領したアーカイブの版・XML・利用条件を確認し、MOD用語と既訳文の追加・競合検証を行う。公式CC素材と残りのレコード対応も確認する。工程1は未完了。

## 2026-12-04 JST 追加確認

- `Sources/14206.7z` で Legacy of the Dragonborn 6.10.1 対応の翻訳を受領。XMLの対象は `LegacyoftheDragonborn.esm`、言語は英→日。配布案内とMO2の導入元アーカイブ名で対象版を確認。説明書にはxTranslatorでの導入手順があり、再配布許諾は確認できなかったため個人ローカルでのみ参照した。
- XML 17,561行のうち、導入済みESMとレコード識別子・フィールド・原文で一致し、日本語訳を持つ17,113行を翻訳メモリへ取り込み。名称候補1,926行を用語辞書へ追加し、別訳がある25行を競合扱い。原文と照合できない項目、同文、空欄など残り448行は取り込み対象外。辞書とメモリの総計は17,680行、107,512行。
- TuxbornのMO2配下にある公式Creation Club 74本から英日文字列444ファイルを確保。222組中204組でID集合が一致。共通IDは8,899件、英語のみ0件、日本語のみ56件。片言語のみのIDは `Sources/official_cc_index.json` に記録。
- 既存SST由来90,399行を公式ファイルのプラグイン名・文字列種別・文字列IDで照合し、90,398行で英日が一致、1行で日本語訳のみ不一致。照合件数は `Sources/source_register.json` に記録。全FormID・フィールド対応の検証と不一致1行の確認が残る。

工程1は継続。次回はSST訳の不一致1行と公式FormID・フィールド対応を検証する。工程2は未着手。

## 2026-12-04 JST 工程1の拡張と予備調査
- SPEC.md、ROADMAP.md、procedures/STEP_01.mdに追加方針と完了条件を反映。全7工程と順序を維持。工程3は実環境と工程2の結果から独立して再調査する。
- Medium-HandheldでLotD、SkyUI、Adventurer’s Backpackを試行。LotDの埋込候補17,240件を前回のXML照合結果17,113件と規模比較し、SkyUIのプラグイン候補7件を計測。Backpackで外部文字列を別扱いできることを確認。計測は主要フィールドのUTF-8表示候補を数え、UTF-16コード単位で総文字数を集計する。
- ローカルの `Management/step01-translation-load.csv` に1,864フォルダを記録（プロファイル上の有効1,683、うち1,000候補以上67フォルダ、読取解析エラー0、外部文字列プラグインを持つ78フォルダ）。外部文字列、MCM・PEX・UI、上書きの最終解決は別途。0は選択した埋込フィールドで検出なしを示す。
- 導入版に適合する第1回の手動取得12件をWORKが選定。[一覧](STEP_01_MANUAL_DOWNLOADS.md)のアーカイブを `D:\Wabbajack\Japanese\Sources` で受領待ち。今回の自動取得・新規辞書取込は0件。LotD等の既存辞書・翻訳メモリは保持。
- 工程1進行中。受領資産の検証・追記、優先対象の未調査分、版違いと未計測形式の予備確認、公式FormID・フィールド対応とSST訳差異1行の確認を残す。工程2未着手。
