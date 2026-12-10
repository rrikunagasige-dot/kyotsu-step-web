# VERIFICATION

## 提案段階で確認済み

- 原本の目次、本文p.102–104、隣接項目の開始ページ、第1節終端p.118、答と略解p.208を目視。
- 12番は 50, 11, 5, 56 個。13番は 12, 8, 88, 8, 84, 96 個。14番は 36, 14, 23 人。集合の直接列挙で再計算し、原本の略解と一致。
- 現行の練習カタログ・アダプタ・分類・入口の関係を確認。既存教科書Workの承認と今回の範囲を照合。

## P-001-R2の実装検証

- TypeScriptビルド、Viteの確認版ビルド、変更箇所のESLintを確認。確認版は `VITE_COUNTING_PRACTICE=true` で教材を表示する。既存環境の通常ビルドはこの確認用フラグを有効にしない。
- アダプタ、分類、日中カタログ、スキーマ、学習状態に関する対象6ファイル、59テストが通過。
- 確認版のChromiumで320・390・430・1440pxの全13小問・18判断を操作。誤答からの再回答、未来の小問の非表示、正答後のベン図、前の中間値だけを参照する展開、リロード後の再開、章の入口に戻る動作を確認。
- 数学Iの既存普通練習のブラウザー回帰36ケースを確認。共通テスト型と物理の出題分類も対象テストで確認した。
- Windows作業コピーの物理教材Markdownの行末はローカルだけで正規化し、Gitの変更には含めていない。
- P-001-R2の本人受入は下記のとおり。後続単位の検証は未実施。

## 本番確認

- [候補CI 48569082183](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48569082183) 成功。配信ソース `10a68f20d180a0ecd904496e29e03a186649e1cf`、tree `af4d63865149629306d5fd11f59fb9ea0ceabed5`。成果物 16416975675、SHA-256 `02e90e2cbc29a127b799b3984181ff0b45b2971876b78e222aeeeda5d17d5010`。
- [配信 48569608066](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48569608066) 成功。publisher `b59e0c228eb9d136e2a5e7b2e4a1c3f269926511`。実配信のindex SHA-256は `e5bfe950894ec901f4c3a04c104c36fc5b4808f8a3285a7524211facb056c63a`。既存の保存キー `kyotsu-step-gate3-math-20261023` と二次関数の配信記録を保持。
- [実アプリ](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=10a68f2#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-foundation) への直接リンクで12番が開く。本番Chromium 9ケース合格。320・390・430・1440pxで場合の数の全13小問・18判断と二次関数の全18小問を操作。前者は誤答・途中再開・図・参照結果、後者は既存操作と日中のID・採点一致を検査。
- 物理の出題数について既存の3問／17問の期待値差を保留。今回物理の教材データは更新していない。
- 本人受入: 2026-12-10 JST「全部承認」。対象は本番12〜14番（13小問・18判断）、配信ソース `10a68f20d180a0ecd904496e29e03a186649e1cf`。

## P-002の実装・本番確認

- 承認済みの15〜19番（11小問・20判断）を、直前の配信ソース `1934996a0e654c4e01d86af82e6c873b325ea8a9` に追加。数理・本文・日中の採点・ベン図・中間値の表示について、制作担当と担当外レビューの報告を突き合わせた。
- [候補CI 48575073226](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48575073226) 成功。単体・回帰99件、TypeScriptと本番ビルド、Chromium 13件を確認。候補ソース `75de18a4df185ea591da2a2595cb7672f13bc921`、tree `c208de464f2e9fd3fc4e42ae3fbd3d1baafcb717`。成果物 16419206663、SHA-256 `eb0aa7392aa22d3da1e4143cc5db48a1ffa7019e4c3622fb44f201d9ab2fbfbc`。
- [Pages配信 48576027215](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48576027215) 成功。publisher `6ab97812b6caae1122053f33de368c87493fa5d1`、実配信indexのSHA-256 `69aa571c316cf80cbd5f77b1eba2b2c0470cf7e3fe7f87835cc0b121d257da2c`。保存キー `kyotsu-step-gate3-math-20261023`、既存12〜14番と二次関数の配信情報を照合した。
- 公開版でChromium 13件合格。320・390・430・1440pxの15〜19番を通し、誤答後の再回答、正答後の図、18・19番の参照結果の出し分け、途中再開、12〜14番の既存の学習履歴、二次関数129〜143番を検査した。日中データの採点は同一IDで検証し、公開版でも日本語と中国語で操作した。
- [実アプリ](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=75de18a#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-foundation) の直接リンクと「問題」4から15番への移動を390pxで確認。公開は期限付きの承認代行を記録。本人の操作と受入を記録する欄は確定待ち。
