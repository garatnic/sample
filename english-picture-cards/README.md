# えいご絵カード

アメリカ英語専用。GitHub Pages等のHTTPサーバーで動作。

## データ編集

- `data/categories.json`: ジャンルのID、表示名、順序。
- `data/<id>.json`: 各項目は `[絵文字・複合絵文字・数字・@svg:assets/ファイル.svg, 英単語, 日本語訳]`。
- 絵文字を優先し、適切なものがない場合は複合絵文字、次にSVG。SVGはassetsに保存。
- 目標は各ジャンル54語。未完了: fruit, vegetables, body, weather, actions。
- 色は実際の色見本SVG、数字は数字そのものを表示。
- 音声は端末のen-US音声のみ。UTF-8の厳密なJSONを使用。
