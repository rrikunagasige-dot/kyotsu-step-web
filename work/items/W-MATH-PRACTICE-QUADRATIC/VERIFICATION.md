# P-001 本番検証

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
