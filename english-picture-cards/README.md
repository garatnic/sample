# えいご絵カード

アメリカ英語専用。全50小分類、全978カード。通常は900カードを表示。

- data/categories.json: id, label, section。
- data/<id>.json: [絵文字・複合絵文字・数字・@svg:assets/ファイル.svg, 英単語, 日本語訳] の配列。
- data/hidden.json: ジャンルIDごとの非表示英単語。削除せず「珍しい単語も表示」で復元可能。
- 身近な単語を優先。絵文字、複合絵文字、SVGの順に採用。実機確認は別途。
