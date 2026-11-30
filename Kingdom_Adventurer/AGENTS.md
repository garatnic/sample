# AI開発エージェントへの必須指示

適用範囲: Kingdom_Adventurer/ 以下の全ファイル。新規開発、修正、仕様変更、不具合修正、資料整備を含む。

## 作業開始前（省略禁止）
最新の対象ブランチとコミットを確認し、次の資料を実際に読む。過去の会話や記憶だけで代用しない。
1. [開発基本方針](docs/development/DEVELOPMENT_POLICY.md) — 全文必読。詳細な開発・資料更新手順の正本。
2. [現行仕様書](docs/specifications/current/CURRENT_SPECIFICATIONS.md)、[仕様・実装対応表](docs/architecture/IMPLEMENTATION_MAP.md)、[変更履歴](docs/development/CHANGELOG.md)。
3. [ロードマップ](docs/development/ROADMAP.md)、[TODO](docs/development/TODO.md)、[開発状況](docs/development/DEVELOPMENT_STATUS.md)、[未決事項](docs/development/OPEN_QUESTIONS.md)。
4. 対象に関係する[統合仕様](docs/specifications/README.md)とその出典の[原資料](docs/history/README.md)を全文確認する。対象コードと依存先も確認する。

必須資料を取得できない場合は推測で作業を進めず、取得できない資料と理由を報告する。小規模な変更でも省略しない。

## 作業中・完了時
- 開発基本方針の継続的なコード品質管理に従い、変更後の適切な構成を検討し、変更範囲を整理する。ゲーム変更時は全自動テスト・静的解析と影響範囲に応じた回帰検証を行う。
- [コード監査管理](docs/development/CODE_AUDIT_STATUS.md)を確認し、完了報告で監査推奨時期に達していれば通知する。監査は自動開始しない。
- 開発基本方針に従い、対象仕様IDと影響範囲を特定し、TODO登録、実装、検証、資料更新、コミットを行う。
- 完成宣言までは旧セーブとの互換性を保証せず、ゲーム本体に旧セーブ専用の移行・変換・補完・補正・救済を実装しない。例外は[開発専用セーブ補完仕様](docs/specifications/DEV_SAVE_COMPLETION_SPECIFICATION.md)に従う独立ファイルのみ（DEV-111実装後）。依存を確認し、現行仕様に不要なコードと旧データ構造を積極的に削除する。
- 仕様変更のたびにセーブ形式番号の更新要否を確認し、非互換の変更では表示版と独立してセーブ形式番号を1つ上げる。現行形式の保存・復元と必要な検証を維持する。
- 開発専用補完後も非対応・不正なセーブは復元せず、起動時は理由を通知して新規開始する。起動時に保存枠を削除せず、次の正常な手動・自動保存で上書きする。原則として手動削除は不要とし、例外時のみ理由と手順を案内する。完成後も開発途中の旧セーブを引き継ぐ前提を置かない。
- ゲームを修正するたびに、開発基本方針に従って画面の表示バージョンを1つ上げる。
- 現行仕様と目標仕様を区別し、仕様IDを維持する。未決事項を独断で確定しない。
- 現行仕様書・対応表・変更履歴・TODO・開発状況を確認し、必要な更新を行う。変更履歴には確定した実装コミットの完全SHAを記録する。
- コード変更だけで完了としない。未検証・未完了を明記し、中断時は再開地点を残す。
- 読み取り専用の調査依頼ではファイルを変更しない。

完了前に[開発基本方針の完了チェック](docs/development/DEVELOPMENT_POLICY.md#完了チェック)を実施する。現行仕様とコード、基準情報・件数、仕様IDと双方向索引、実装コミットの完全SHA、検証記録、TODOと開発状況が一致していることを確認する。必要な資料を一つずつ確認し、更新不要の理由も作業記録に残す。

詳細手順は開発基本方針を正本とし、本書はその必須入口とする。

## ダンジョン制作
固定ダンジョンの設計・追加時は [ダンジョン作成ルール](docs/specifications/DUNGEON_CREATION_RULES.md)、[動作仕様](docs/specifications/DUNGEON_SPECIFICATION.md)、[制作一覧](docs/specifications/DUNGEON_CATALOG.md) を必読とする。
