# 二次関数の練習モード 検証記録

Status: PASS

判定対象は承認済みの二次関数の制作範囲と既存数学の回帰検証。物理練習の既存の問題数の差は、同一公開版の最終検証に記載した。

## P-001 本番検証

- 配信ソース [07cb84ab](https://github.com/rrikunagasige-dot/kyotsu-step-web/commit/07cb84ab510846f243812293cfffcca5f00af414)。親は以前の配信ソース `f7b802024b3e1d74c485c7a69a3b7668716240e1`。
- [制作者側CI 48563523805](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48563523805) 成功。配信成果物 `16411944816`、SHA-256 `ecba2da43669ed25da38f2c6ad216a1f2d6ea2c03bfa25725e8321c764968d19`。
- [配信 48564517284](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48564517284) 成功。publisher `0fe12385515229cec8f5831cf7868b9dd1eae215`。
- [本番メタデータ](https://rrikunagasige-dot.github.io/kyotsu-step-web/release.json) と実HTTPを照合。本番エントリーSHA-256 `45610ce50eaf4fed9ec0b6d657dca83e4916b1ae3045fe326a58d453779edb35`、保存名前空間 `kyotsu-step-gate3-math-20261023`。
- 本番Chromium 10件合格。320・390・430・1440pxで全18小問の誤答・再回答、途中再開、正答後の図、開端・閉端、2通りの端点対応を検査。118〜120、従来の基礎演習入口、物理の教科書モード入口、日中採点IDも照合した。

## P-002 原本129〜143

- 検証候補 `1934996a0e654c4e01d86af82e6c873b325ea8a9`。ローカル実装とGitHub候補のGit tree `77f8412ced8b38d83333b854a8bb76330f36bf2d` の一致を確認。公開中の「場合の数」12〜14を含む版を親にしている。
- ローカルのVitest 6ファイル80件に合格。公開用の設定でビルドし、Chromiumで全42小問を幅320・390・430・1440pxで通した。誤答後のヒント、134(6)の途中再開、143の境界表示、既存の二次関数と集合・命題の回帰を確認。
- 既存「場合の数」12〜14の全13小問は4画面幅すべてで操作に合格。
- 本人は2026-12-10に、検証合格後の本番公開を承認した。新規サインインなし。
- [GitHubの候補検証](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48571737189)


- [公開run 48572622646](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48572622646) の準備・配信に成功。配信設定 `bccfc97a7d8457c473b2261050870ae5a852c72e`。
- 検証済み配信成果物 `16418250857`、SHA-256 `699f155f3e838e452f7968c75e97b881ce63810c02742ed30a8c2589eb577ef9`。GitHub候補のブラウザー検証13件に合格。
- [公開メタデータ](https://rrikunagasige-dot.github.io/kyotsu-step-web/release.json) と実HTTPを照合。HTML SHA-256 `7b3023832680226e505e163ce06474f6b954eacf1eae9561dcc2cc521833ffd7`、読み込みスクリプト `assets/index-B8heb8bF.js`（200）、保存名前空間 `kyotsu-step-gate3-math-20261023`。
- 公開URLでChromium 17件すべてに合格。原本129〜143の全42小問を4画面幅で通し、誤答後の再回答、途中再開、正答後のグラフ、境界点を確認。既存の124〜128、118〜120、「場合の数」12〜14も再検証。


## 章を通した検証の範囲

原本の通常121〜123は現行の118〜120と照合した。原本124〜237の114問と、章末A13〜19・B20〜25の13問を追加した。計127問・309小問はすべて練習モードを入口として扱う。章末の番号・学習履歴は「場合の数」と別の出典IDで管理する。

日中の問題ID・選択肢ID・採点結果の一致を単体検証で確認した。新規範囲の明示的な数式2,208種類はKaTeXの厳密モードで確認した。公開版の保存名前空間は `kyotsu-step-gate3-math-20261023`。本人による実物受入は原本129〜143まで記録済み。


## 範囲ごとの公開

| 範囲 | 問題数 | 配信ソース | GitHub | 公開ブラウザー |
| --- | --- | --- | --- | --- |
| 144〜164 | 21問・42小問 | `abf7a5d3206a6b43575233114f3c270bd199d359` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48580753211) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48581953813) | 25件合格 |
| 165〜173 | 9問・18小問 | `863debc68619fe6b5e031543fa03c25409d7cf49` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48580839217) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48583667394) | 29件合格 |
| 174〜183 | 10問・38小問 | `eaf65dfcda9d772e9bd366720d7ade9239c351fe` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48582433527) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48585151301) | 33件合格 |
| 184〜196 | 13問・31小問 | `431a339301bc18f437c88708c925b82ee7b5d5a4` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48583972296) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48586844314) | 7件合格 |
| 197〜216 | 20問・60小問 | `1575d72e5253ceddd1423850dd9731da6363a450` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48585929568) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48590564780) | 6件合格 |
| 217〜231 | 15問・27小問 | `1a5244077bd77be9766e1588db9cda72e2df69d0` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48587519525) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48591410949) | 6件合格 |
| 232〜237 | 6問・12小問 | `715f2ca6f849d534af6c398619b05efffb40d588` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48591307834) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48593302025) | 6件合格 |
| 章末A13〜19・B20〜25 | 13問・21小問 | `20ed5970617231a653a4bf06c6b7d2864a62eb8b` | [候補](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48591967150) ・ [公開](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48594094525) | 数学の全55件に合格 |

P-006の保存済みセッションの検査は、公開ストレージの名前空間を指定して該当の1件を再実行し、合格した。他の6件も合格。

## 章末を含む候補版

候補CIのChromium 55件に合格。配信成果物 `16426584447`、SHA-256 `aa10cd21d42d16364d20d76bc69edf556e104745920c0a9e8834f6de0f72180f`。公開HTML SHA-256 `fd12c482d917656fc457f060f5b668b074e46465e6e34838a633c5e6194f3280`。承認済み範囲を同じ公開バージョンで確認する。

## 同一公開版の最終検証

2026-12-11、公開ソース `20ed5970617231a653a4bf06c6b7d2864a62eb8b`、公開設定 `3508de1c0bed6c3acf7d1a42c1e0e6b659cebb40`。公開HTMLのハッシュと配信成果物が一致し、エントリースクリプトはHTTP 200。検査終了後に同じソース・公開設定と章末全13問の出典IDを再確認した。

- Chromium 57件を実行し、数学の55件と物理教科書の入口1件が合格。320・390・430・1440pxで通常範囲と章末を通した。既存の118〜120、場合の数12〜19、保存済み履歴、途中再開、誤答後の再回答、図と解答表示も確認した。
- 物理練習の分類検査1件は「運動」を15問とする期待に対して1問だった。練習入口、23分類、5領域の表示までは合格。既存の通し読み版では物理教科書に例題セクションがなく、自動登録する例題の配列が空になる。二次関数の追加前後の差分で、この教科書データ、物理分類、例題登録処理とサンプルを変更していないことを確認した。物理の問題数は今回の制作範囲外として記録する。
- 章全体の実アプリでの本人受入を確認済み。[公開版](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=20ed5970#/learning/setup?mode=practice&subject=math-1a&exercise=basic)

## 章全体の本人受入

2026-12-11、原本121〜237相当と章末演習A・Bについて、本人が公開版の確認依頼に「確認して受け入れる」と回答した。対象は公開ソース `20ed5970617231a653a4bf06c6b7d2864a62eb8b`。数学範囲の実装・公開・検証・本人受入を完了。物理練習の既存の問題数の差は検証記録に記載した。

## R-002 章全体の修正版

公式候補 `e41125253b9420e8735bacb7859d421fed503b5f`、Git tree `a6800a345e4060823e65d0df8c3e2028bb82cf1a`。原本124〜237および章末の全309小問に個別の導出。原本121〜123に対応する既存118〜120の15小問にも導出を補足。日中の問題・小問・正答IDを照合。

- 型検査と単体検査94件、明示数式と式内候補の厳密組版1254種類。算術・代数の比較と数式の表示は、異なる検査として記録した。
- Chromiumで320・390・430・1440pxの通し操作、式中の穴、等号の列、誤答からの再回答、保存済みの途中結果を再開したときの図の表示順を確認。既存の118〜120と「場合の数」、数学と物理の教科書入口の回帰も確認。[候補CI](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48981373538)
- 配信成果物 `16619786896`、SHA-256 `sha256:6201f732a878d1b5a07ef96a432a139ac3a95159ddaed97f546df3ed0835a71c`。公開版の実操作は下記に記録した。

## R-002 公開版の実操作

- 配信ソース `e41125253b9420e8735bacb7859d421fed503b5f`、配信設定 `5a715c26ebf0375a50f6df15f7d2755aed0ca26e`。公開 HTML の SHA-256 `43317ef92e6e36183c4670007d3811b7f33b9fa39046faa765e2020092e4e028` と配信時の記録を照合し、アプリのスクリプトが取得できることを確認。保存キー `kyotsu-step-gate3-math-20261023` を維持した。[配信結果](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48984747453)
- 320pxで全テーマ、既存118〜120、場合の数の総合演習を操作した。平方完成の式中入力、誤答後の再回答、等号の整列、保存と再開は320・390・430・1440pxで確認。新しい境界の穴に答えるまで、前の版の保存データから再開しても図を先に表示しない。公開版 Chromium 19件合格。
- 初回の配信処理は成果物ハッシュの接頭辞の扱いで検証停止。表記を修正し、同じ候補と成果物を再検証して配信した。[初回の結果](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48984615483)
- 公開版の検証は完了。本人による修正版の確認は待機中。[公開アプリ](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=e4112525#/learning/setup?mode=practice&subject=math-1a&exercise=basic)
