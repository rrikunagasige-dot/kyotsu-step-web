# P-001 本番検証

- 配信ソース [07cb84ab](https://github.com/rrikunagasige-dot/kyotsu-step-web/commit/07cb84ab510846f243812293cfffcca5f00af414)。親は以前の配信ソース `f7b802024b3e1d74c485c7a69a3b7668716240e1`。
- [制作者側CI 48563523805](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48563523805) 成功。配信成果物 `16411944816`、SHA-256 `ecba2da43669ed25da38f2c6ad216a1f2d6ea2c03bfa25725e8321c764968d19`。
- [配信 48564517284](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48564517284) 成功。publisher `0fe12385515229cec8f5831cf7868b9dd1eae215`。
- [本番メタデータ](https://rrikunagasige-dot.github.io/kyotsu-step-web/release.json) と実HTTPを照合。本番エントリーSHA-256 `45610ce50eaf4fed9ec0b6d657dca83e4916b1ae3045fe326a58d453779edb35`、保存名前空間 `kyotsu-step-gate3-math-20261023`。
- 本番Chromium 10件合格。320・390・430・1440pxで全18小問の誤答・再回答、途中再開、正答後の図、開端・閉端、2通りの端点対応を検査。118〜120、従来の基礎演習入口、物理の教科書モード入口、日中採点IDも照合した。
