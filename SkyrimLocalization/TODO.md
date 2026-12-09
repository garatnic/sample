# 進捗
工程1の実機調査を開始。結果は ENVIRONMENT.md に記録。
| 工程 | 状態 |
|---|---|
| 1 翻訳環境・初期辞書 | 完了（第4回取り込み・最終検証済み） |
| 2 1 MOD実証 | 完了（ゲーム内の日本語表示と無効化後の英語復元を確認） |
| 3 棚卸し・進捗 | 完了（形式別の集計・対象外・保留理由を確定） |
| 4 連続翻訳 | 完了（2 MOD、再開と実バッチ出力を検証） |
| 5 適用自動化 | 進行中（対応表・検証用ZIP作成、ゲーム内確認待ち） |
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

## 工程1 第1回受領・第2回選定
- 第1回対象12件を受領し、追加版を含む19アーカイブを確認。導入済み有効プラグインの識別子、フィールド、英語原文に一致した既訳文146,731行と用語候補18,253行を追加した。総計は翻訳メモリ254,243行、用語辞書35,933行。旧版などとの別訳5,644件はローカル台帳に保存し、優先版を上書きしていない。
- USSEP 4.3.8aを採用。4.3.7は比較に使用、4.2.9aは音声パック。Beyond Reachは翻訳1.12を優先し別形式の旧配布と比較。Thaumaturgyは1.5を使用。Remiel 1.7.6を優先し1.7.4配布の有効な周辺プラグイン候補を照合・補完。More to Sayの9.0.2-DSD4は原文一致の6,153行を取り込んだ。
- Lucienの受領分はAE追加パッチ用699行。本体用の配布を第2回に指定。Sa’chilは受領版の原文欄に日本語が多く、4行のみ取り込み。別配布を第2回に指定。PEX・音声とゲーム内適用は範囲外。
- 1,000件以上を積極取得とし、500〜999件からも効果の見込めるものを選んだ。[第2回手動取得28件](STEP_01_MANUAL_DOWNLOADS.md#第2回28件)を確定。自動取得は全件HTTP 403。
- 受領後は第2回分の版・原文照合と取込を実施する。残りの優先候補、未計測形式、公式FormID・フィールド対応とSST差異1行は保留。工程2未着手。

## 工程1 第2回受領・第3回選定
- 第1回資産・同一ハッシュを除いた30アーカイブを検証。導入中のプラグインでレコード・フィールド・原文が合った既訳文67,113行と用語候補12,011行を追記。累計は321,356行と47,944行。別版・別訳1,603件をローカルに記録し、既存の採用訳を優先した。
- Warden of the Coastは13,091行、Goreは6,041行を取り込んだ。FalskaarとWyrmstoothは優先版の照合結果を採用し、別版で上書きしなかった。The Wheel of Timeは受領した別配布から1,692行、SIRENROOTは別配布から1,026行を採用。Immersive ArmorsはXMLの旧プラグイン名を現行名と突合し、厳密一致706行を追加した。
- LotD公式パッチはXMLと、対象自身のFormID・フィールド・原文を確認できたDSD行を使用。マスターを参照するDSD行や原文が一致しない行は保留した。Lucien本体1.6.2は翻訳済みESPだけで導入版1.7.2の原文を照合できないため保留。Sa’chil追加分は第1回と同一内容で、指定の #2 を第3回へ繰り越した。音声・PEXの適用は未実施。
- [第3回手動取得13件](STEP_01_MANUAL_DOWNLOADS.md#第3回13件)を選定。全件HTTP 403のためブラウザ取得待ち。ローカルの検証結果は `Sources/batch02-verification.json`、別版・別訳は `Management/batch02-competing-translations.json`、取得待ちは `Management/step01-manual-downloads-round3.json`。
- 工程1継続。次回は第3回の受領・検証・取り込み、導入済み日本語原版の適合確認、未計測形式と公式FormID・フィールド対応の残件を進める。工程2未着手。

## 工程1 第3回受領・第4回選定
- 既出と同一ハッシュのアーカイブを除いた12アーカイブを照合。導入済みプラグインの識別子、フィールド、原文が一致した26,414行と用語候補4,088行を追加。累計は翻訳メモリ347,770行、用語辞書52,032行。別訳176件をローカルで保留した。
- There Is No Umbraは7,258行、Heart of Iceは4,010行、Redcapは2,843行を取り込んだ。Adamantは受領した6.0.4版から導入済みプラグインと一致した行のみ使用した。
- Brumaの受領アーカイブ「Japanese translation AE update 1.3.7」に Bruma / Assets の対象データなし。Sa’chilは第1回と同一ハッシュで、#2 の受領を確認できなかった。両件は第4回に配布項目を明示した。
- INIGOの2.4C対応XMLなど [第4回手動取得7件](STEP_01_MANUAL_DOWNLOADS.md#第4回7件) を選定。ローカルでの検証結果は `Sources/batch03-verification.json`、別訳は `Management/batch03-competing-translations.json`、次回の取得待ちは `Management/step01-manual-downloads-round4.json`。
- 工程1継続。第4回受領後の照合、導入済み日本語原版と未計測形式の確認、公式FormID・フィールド対応の残件を進める。

## 工程1完了（2026-12-04 JST）

- 第4回の指定7件とArtificer別版1件を照合。既訳文36,296行と用語候補5,343行を追加し、累計384,066行・57,375行。Bruma本体・Assets・DLCパッチ15,112行、INIGO 8,702行、Sa’chil 6,839行、Carved BrinkはマーカーなしのSSTから1,907行を取り込んだ。Artificerは通常版を採用し別版の79件は上書きしなかった。
- 正規公式英日文字列を確保し、SST由来90,399行のFormID・フィールド・文字列IDを導入済み本編・DLC・CCで照合。90,397行が一致。FishingとSurvival Modeの参照差異2行、Skyrimの日本語差異1行を特定した。3行は hold とし、工程2以降で再利用・適用対象から除く。
- UTF-8、CSV／JSONL構文、必須項目、出典、完全重複を総点検。エラーなし。用語の競合1,818行は従来どおり候補扱いとし、無条件で適用しない。英文サンプルから関連する公式用語2種のみ抽出することを確認。保存先・MO2プロファイル・xTranslatorの実在を確認済み。
- 大型MODの高効果候補は取得済みとして収集を終了。Lucien本体の旧版翻訳済みESPは原文未照合のまま候補から除外。日本語原版、MCM・PEX・UI、外部文字列の未計測分と上書き解決は、適用実証または工程3の別調査で扱う。
- ローカルの集計は `Management/step01-final-verification.json`、公式差異は `Sources/official-record-verification.json`、第4回は `Sources/batch04-verification.json`。工程2は未着手。次の指示で小規模な有効MOD1件によるxTranslator適用・ゲーム内確認に進む。

## 工程2 1 MOD実証の準備（2026-12-04 JST）

- Medium-Handheldで有効なRoyal Elven Armor Set 1.3を選定。ESLフラグ付き `Royal Elven Armor.esp` の装備名25行（防具21、武器4）を翻訳。用語辞書の公式装備名を参照し、xTranslator形式のXMLで原文・EditorID・フィールド・件数を検証した。
- 元MODを読み取り、別の作業コピーを作成した。原本と作業コピーのハッシュ一致を確認し、適用時は作業コピーにXMLを取り込み、元MODより高優先度の一時上書きMODで検証する。復元は一時上書きMODを無効にする。
- XMLはローカルの `XML/Step02/Royal_Elven_Armor_en-ja.xml`、作業コピーは `Work/Step02/MO2-override/Royal Elven Armor.esp`、状態は `Management/step02.json`。xTranslatorの画面操作に接続できず、XML適用とゲーム内表示は確認待ち。
- 検証アイテムは Royal Elven Light Cuirass、ファイル内FormID 03000801、ローカルID 801。起動時のESL Mod Indexから実行時IDを組み、テスト用の新規ゲームで所持品表示を確認する。期待文字列は「王家のエルフの軽装鎧」。工程2は適用、表示、復元確認後に完了とする。

## 工程2 xTranslatorのD:移行とバッチ準備

- 今後は `D:\tool\_xTranslator\xTranslator.exe` を使用する。新配置からSkyrimSEモードのウィンドウ起動を確認した。画面操作の接続は `CODEX_CLI_PATH` の実行環境エラーで停止。
- `Work/Step02/Apply_Royal_Elven_Armor.txt` を用意した。BatchProcessorで元MODのコピーをロードし、FormIDと原文の厳密一致でXMLを取り込み、コピーの子フォルダ `BatchExport` に保存する。入力と元MODのハッシュを再確認。
- BatchProcessorの実行待ち。完了後は `Work/Step02/Check_and_Package.ps1` で訳文25件と対象外フィールドを検証し、MO2導入用ZIPを生成する。実行済み出力による検証、MO2の反映、ゲーム内確認と復元確認は未実施。

## 工程2 バッチ出力の検証

- xTranslatorのバッチ出力で装備名25件がXMLと一致。対象外フィールド、レコード構造、元MODと作業元コピーのSHA-256を確認した。MO2用ZIP内のESPもバッチ出力と同一のSHA-256を確認。
- `Work/Step02/Royal_Elven_Armor_JP_Test.zip` を作成。画面操作は `CODEX_CLI_PATH` エラーで停止。MO2の一時上書き、ゲーム内の装備名表示、無効化後の復元は確認待ち。ローカル再開位置は `Management/step02.json`。

## 日本語フォント共通基盤（2026-12-08 JST）

- Medium-Handheldの言語設定はENGLISH。現在の有効MODおよびOverwriteに競合するルーズフォント設定は見当たらず、調べた有効MODの直下のBSAにもフォント設定は見つからなかった。Game Rootの公式 Skyrim - Interface.bsa には英語用 fontconfig.txt と日本語用 fonts_ja.swf、fontconfig_ja.txt が収録されている。英語用設定は日本語SWFを読み込まない。
- ユーザーは装備名が四角で表示されたと報告。導入済みESPのハッシュは検証済み出力と同一で、UTF-8の翻訳25件を照合済み。
- 共通基盤は `D:\Wabbajack\Japanese\Shared\Tuxborn_Japanese_Font_Base.zip`。MO2に独立したMODとして導入し、ファイル競合がある場合は左ペインでこのMODを優先する。ZIPは英語用設定を元にした Interface/fontconfig.txt 1件のみ。公式の日本語SWFを参照し、Everywhereの3種とDialogueの割り当てを変更。ゲーム言語、既存のメニューSWF、書籍、記号、コントローラー割り当ては維持。無効化で元のフォント設定に戻る。
- 現状はZIPの構成と設定差分を検証済み。MO2画面操作は CODEX_CLI_PATH エラーのため、導入・ゲーム内の日本語表示・復元は確認待ち。工程3以降でも同じ共通基盤を利用する。

## 工程2 表示確認と適用方針（2026-12-08 JST）

- ユーザーが共通フォント導入後に対象装備の日本語表示を確認した。無効化後の復元確認は未実施。
- 標準方式は翻訳XMLを個別管理し、xTranslatorで作業コピーにバッチ適用した検証済み出力を総合日本語化MODにまとめる。フォントは独立した共通MOD。詳細は SPEC.md の「適用とMO2への導入」を参照。

## 工程2完了・工程3着手（2026-12-08 JST）

- ユーザーがテストMODを無効にして再起動し、対象の鎧が英語表記へ戻ることを確認した。元のESPのSHA-256は適用前と一致。共通フォントは有効、テストMODは無効。
- Medium-Handheldの現行プロファイルで、有効MOD1,684件、`plugins.txt` の有効マーク付きプラグイン1,660件を棚卸しした。全1,660件の実ファイルが見つかり、同名の実ファイルが複数の有効フォルダにあるものは53件。XMLのAddon名と一致する候補は267プラグイン。
- ローカルの `Management/step03-plugin-inventory.csv` と `Management/step03.json` に保存。次は暗黙有効のベースプラグイン、非プラグイン形式、導入元との対応、翻訳要否、候補XMLの版・原文適合を確認し、分母と除外理由を確定する。

## 工程3完了（2026-12-08 JST）

- Tuxborn - Medium-Handheld の有効MOD 1,684件とプラグイン1,740件を棚卸し。MO2の一覧4本のハッシュおよび台帳の全プラグインのサイズ・更新時刻を再確認し、差分なし。導入元は1,631件中1,420件でSHA-256一致。
- プラグイン表示候補424,942項目のうち既存XML候補283,397項目（66.69%）。適用率ではない。外部文字列100,342参照のうち英日対応100,341。UIの英語キー3,310とMCMの直接表示候補30は別集計。
- SKSEの対象を確認。Community Shadersは英語2,282キー中、日本語側に同一キー43、欠落2,239。More Informative Consoleは文字を含む表示候補665、Custom Skills関連の名称・説明・メニュー名5。字幕INIは設定のみ。固定描画やスクリプト実行時の表示、旧文字コード、同一レコードか確定できない項目は、検証理由を付けて保留し、この工程では適用しない。
- 詳細はローカルの `Management/step03-final-summary.md`、`step03.json`、`progress.json` に保存し、読み戻しを確認。工程④は未着手。次回は複数MODの連続翻訳・中断再開の実証から開始する。

## 工程4の再開試験（2026-12-08 JST）

- 2 MODを選び、既存訳4項目と新規訳4項目をローカルXMLに保存。1件目を確定後、2件目は2項目の時点で実プロセスを終了し、別プロセスで保存地点から残り2項目を処理。最初のXMLのSHA-256と更新時刻は不変。暫定用語4件の重複なし、元ファイル2件のSHA-256不変を確認した。
- `Work/Step04/Apply_Step04_Pilot.txt` に作業コピー2件のバッチを保存。xTranslatorで読み込む操作を自動完了できなかったため、実バッチ出力の確認前で中断。再開位置は `Work/Step04/resume.md` と `checkpoint.json`。MO2・ゲーム本体は変更せず、工程5は未着手。

## 工程4完了・工程5の検証準備（2026-12-09 JST）

- 実バッチ出力2本でXMLと訳文8件を照合。対象外サブレコード428件、レコード順序とグループ、元プラグインと作業入力のSHA-256を確認。新規訳4件を翻訳メモリに追記した。
- ローカルの `Work/Step05/checkpoint.json` に対象・入力・XML・出力ハッシュを保存。対応表から成功済みバッチと同じ2ルールを再生成し、検証済み出力のスキップと、模擬中断状態から未検証の1ルールだけ再生成することを確認した。
- 2ファイルを `Work/Step05/Tuxborn_Step05_JP_Pilot.zip` に梱包し、内容のSHA-256を照合済み。MO2での上書き、ゲーム内表示、無効化による復元、xTranslator実中断からの再開は確認待ち。
