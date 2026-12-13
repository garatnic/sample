# えいご絵カード

アメリカ英語専用。GitHub PagesなどのHTTPサーバーで動作。

- 全36小分類、9大分類、778カード。
- data/categories.json に id, label, section を登録。各 data/<id>.json は [絵文字・複合絵文字・数字・@svg:assets/ファイル.svg, 英単語, 日本語訳] の配列。
- 絵文字優先、次に複合絵文字、次にSVG。語数上限なし。既存カードは保持し、日常語優先で追加。
- 音声は端末のen-USのみ。実機確認は別途。
