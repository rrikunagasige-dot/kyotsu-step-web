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
- P-001-R2の本人受入は下記のとおり。後続単位の検証は各節を参照。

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

## P-003の実装・本番確認

- 対象は任意研究20〜21番の4小問・16判断。固定版、原典との一致、日中の採点、3集合図の領域、正答後に解放する参照を独立査読した。候補は既存の二次関数更新を含む配信ソース `20ed5970617231a653a4bf06c6b7d2864a62eb8b` を起点とする。
- ソース `fdbf337054d8515c907ea8d11d1b515c3a269825`、tree `8c50ae93dff8370201f8b485d44a2fe5c614981d`。候補CIは型・本番ビルド、単体99件、Chromium 18件が合格。成果物 16429129022 のSHA-256は `d5f43cbaf253bee3d5c8142f21f9fb704bfd8b803f461b2584de1e15b9f184b2`。 [候補CI 48595851955](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48595851955)
- 公開成功。公開コミット `e7031916aaf5a69ae3f8c2387ab66bd7c23a067b`、配信されたindexのSHA-256 `3a775ae49feac51931fe9ffa0b0bac18e5462cdecac032b0677131e4834c552d`。配信記録で成果物、先行配信、P-001/P-002の記録と保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48597081411](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48597081411)
- 2026-12-11 01:50 JSTに公開版Chromium 18件が合格。320・390・430・1440pxで20〜21番を通し、未回答で21番を開始できること、誤答からの再回答、3集合図と参照の段階表示、途中再開を検査。通常8カードと研究2カードの導線、12〜19番の履歴、二次関数の章内確認も検査。 [通常練習](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=fdbf337#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-foundation) [研究](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=fdbf337#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-research)
- 15〜19番と20〜21番の本人の操作・受入は回答待ち。

## P-004の実装・本番確認

- 対象は「数え上げと和・積の法則」22〜27番の6問・12小問相当・25判断。固定版SHA-256 `8b21f639193c6b487f1246a267cc118ac8bad1dfc74c23ca004deae72ddd6bc8` と日中の問題ID、正答、誤答ヒントを照合し、各問を独立列挙で検算。原典が一つの問いの22・23番は一小問のまま採点を段階化した。
- 配信ソース `3466d18b7245d3e57e4d7f577085af38ef062947`、tree `29b1c6605e01ef4bb1ce0dc47aa9db20049b57a7`。型・ビルド、単体と既存教材の回帰99件、Chromium 22件が成功。成果物 16430932065 のSHA-256 `fcc509df4b2eb057e54bdbce2085dd444b73d51a764d838658085f231045aabb`。別の確認版で研究を非表示にし、390pxで22〜27番のすべての判断と通常の導線を検査した。 [候補CI 48600912863](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48600912863)
- 公開コミット `da3105ac3c82e2384cd45c761d97895d54468a2c`、配信indexのSHA-256 `18aac87a1e06e0e950cb84ffc0576ec2385055139918d01e04cefdacc2d95f92`。先行配信 `fdbf337054d8515c907ea8d11d1b515c3a269825`、既存12〜21番の配信記録、二次関数の記録と保存キー `kyotsu-step-gate3-math-20261023` を照合した。 [Pages配信 48602257098](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48602257098)
- 本番Chromium 22件が合格。320・390・430・1440pxで全25判断、22番の19列、23番の20終端、24〜25番の表の段階、27番の項の例と集計、誤答後の再回答、別問題からの復帰と再読込、完了済みセッションの保持を確認。既存12〜21番と二次関数章内確認も検査。 [22〜27番の実アプリ](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=3466d18#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-sum-product)
- 15〜27番の本人操作と受入は本人の回答待ち。

## P-005の実装・本番確認

- 対象は「数え上げと和・積の法則」の28〜35番（8問・16小問相当・36判断）。固定版SHA-256 `5e760d187ee6145025a6748ae8b85339c2359864862f9b4b2547ebf400870d3d` を原典・略解と照合。日中の正答と誤答ヒント、30(2)の120と31(2)の12経路の段階参照、31番の12経路・9終点、34番と35番の数える単位を独立審査した。
- 配信ソース `4777b00f51b7e6ed7744212f48a126ae367dee78`、tree `d03f47489094995f2159dffbd198a6a2a6b3b53d`。型・ビルド、単体と既存教材の回帰99件、Chromium 26件が成功。成果物 16432309370 のSHA-256 `99a59131bf685807354397596ded4e1779b8b414e71177f178d9b35080d26411`。P-005を非表示にした別の確認版で22〜27番の6カード・27番の一覧への戻りを再確認した。 [候補CI 48604748764](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48604748764)
- 公開コミット `db9bf762233ad5bd228505016a8b9f3471c89cfc`、配信indexのSHA-256 `248a79fb1d319bb95a0dbd3487d555a447d0574a26064980e1506007f592e50e`。先行配信 `3466d18b7245d3e57e4d7f577085af38ef062947`、既存の配信記録と保存キー `kyotsu-step-gate3-math-20261023` を照合した。 [Pages配信 48606291027](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48606291027)
- 本番Chromium 26件が合格。320・390・430・1440pxで28〜35番の全36判断、誤答ヒント本文、参照・図・集計の開示、別問題からの復帰と再読込、既存22番の途中セッション保持を確認。22〜35番の14カード、27番から28番へ進む導線、35番の一覧への戻り、研究と二次関数の回帰も確認。 [22〜35番の実アプリ](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=4777b00#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-sum-product)
- 15〜35番の本人操作・受入は本人の回答待ち。

## P-006の実装・本番確認

- 対象は「順列」36〜41番の6問・15小問・25判断。固定版SHA-256 `b0f8610d8db3ea8222791a819b9f76be67d91f58dfbf60070843e0face122ea6` と日中の問題・正答・誤答ヒントを照合。36(1)では正答前の読み上げ名を添字だけにし、41(2)では選択肢と確定した組の数字を1文字ずつ区切った。
- 配信ソース `090cc99afaecf7efcfc4e641c9b8d31b303f99ff`、tree `b7630f8207c64666264cdb3cd7bb05d3287c169f`。型・ビルド、単体と既存教材の回帰99件、Chromium 30件が成功。成果物 16433604696 のSHA-256 `3ec2ff2709e527c5c09dac654ba501d95fe63c3380660e5d52eda2b3c20391ff`。 [候補CI 48608283476](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48608283476)
- 公開コミット `2072db223ddeed629aec3b75a01420620731dcc5`、配信indexのSHA-256 `a12b4b95e473d6ee82f0219cac68f27f86471664eb91bde7661d04cb3ac4f5de`。先行配信 `4777b00f51b7e6ed7744212f48a126ae367dee78`、既存教材の配信記録と保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48609374239](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48609374239)
- 本番Chromium 30件が合格。320・390・430・1440pxで全25判断、誤答ヒント、先出し防止、39〜41番の段階表示、別問題からの復帰と再読込、旧22番の途中履歴と旧14番の完了履歴を検査。既存12〜35番の導線と二次関数の回帰も確認。 [順列36〜41番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=090cc99#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-permutations)
- 15〜41番の本人操作・受入は本人の回答待ち。

## P-007の実装・本番確認

- 対象は「順列」42〜46番の5問・11小問・24判断。固定版SHA-256 `0ff0e9cbd858437e75bc127b0c813b6ddb9a55a5a9afa88aeb9aaefae5d52748` と原典・日中の採点・ヒントを独立照合。42番の桁の分岐、43(4)の隙間、45(2)の囲み方、46番の接頭辞・残順位・文字別の読み方を検証。
- 配信ソース `5ef52a43f1dfef16fdb8aa395cc681ab3773119c`、tree `e0da32ac41e18379fc1487f5846e6fd034c44806`。型・ビルド、単体と既存教材の回帰99件、Chromium 34件が成功。成果物 16434419470 のSHA-256 `11a4a7b0d4552132986008420af2dfb4bcbea10c4e968c7e8a585fec0e6ea916`。P-007を非表示にした確認版では、順列6カードと41番の一覧への戻りも確認。 [候補CI 48611175225](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48611175225)
- 公開コミット `2169308d385908a3a79496f8833d9b4a6e1673d0`、配信indexのSHA-256 `8930c31865a4a158d10be0c1b2977fb6c573f0cbad5810dc6c90e9b78211c0bb`。先行配信 `090cc99afaecf7efcfc4e641c9b8d31b303f99ff`、既存の配信記録と保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48612553218](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48612553218)
- 本番Chromium 34件が合格。320・390・430・1440pxで全24判断、誤答後の再回答、46番で最終結果の先出しがないこと、途中復元、41番から42番、46番からテーマ一覧、旧履歴と他教材の回帰を確認。 [順列36〜46番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=5ef52a4#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-permutations)
- 15〜46番の本人操作・受入は本人の回答待ち。

## P-008の実装・本番確認

- 対象は円順列・重複順列47〜53番の7問・8小問相当・19判断。固定版SHA-256 `1207f415a5097e97a62a73e4b527f42924fd8579f01d2a268edec80140d5958e`。原典の回転と反転の区別、候補の再利用、長さ範囲ごとの加算、部屋の区別、空集合の開示を独立照合した。
- 配信ソース `ce31f946b082ee5fcd52a8cbcb22e113d9cb2190`、tree `067237f1acc306d65cd19a4cceab86b4508b6e21`。型・ビルド、単体／回帰99件、Chromium 38件が成功。成果物 16437562145 のSHA-256 `62c5719387768a4a5709580130204efcdf384eda997cd284ddccb97230344012`。 [候補CI 48614699059](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48614699059)
- 公開コミット `458db4dd92acca97d3804d5a9cdab44d3db34a77`、配信indexのSHA-256 `8592f8f860ef3ae1083e875671cfdab587fe18240d33026bf3b3cfbe62fee1bc`。先行配信 `5ef52a43f1dfef16fdb8aa395cc681ab3773119c`、既存の配信記録と保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48616063000](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48616063000)
- 本番Chromium 38件が合格。320・390・430・1440pxで全19判断、47番の比較図と基準色の分離、51番の誤答・再読込後の参照非表示、範囲正答後の64と最終126、53番の四択・図の読み上げ分離、途中復元、旧導線を検査。 [円順列・重複順列47〜53番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=ce31f94#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-circular-repeated)
- 15〜53番の本人操作・受入は本人の回答待ち。

## P-009の実装・本番確認

- 対象は54〜59番の6問・8小問相当・20判断。固定版SHA-256 `669a076029f7076d90918c0f1bd92ac23a8f5f0985e55171672da4adf9871bbd` と日中の問題・採点・ヒントを照合。立方体24正回転で30配色、正三角柱6正回転で20配色を独立列挙し、底面色の選択20と最終配色20を別の判断にした。
- 配信ソース `6a16048760880bb97402e767c55a290fe2f7a75a`、tree `f21eccc902b3cdde2f399ed109811dc37701e416`。型・ビルド、単体／回帰99件、Chromium 42件が成功。成果物 16438273860 のSHA-256 `931d4cf1b57e92f2dbba809200bf07d8ee8ff05002934b37ff79c5e209b7bc29`。非追加版では7カードと53番から一覧へ戻ることを390pxで検査。 [候補CI 48618198860](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48618198860)
- 公開コミット `9f904e36d1dcf3166e642a299351f1bfb80e3980`、配信indexのSHA-256 `42bec6ad1dbed3b1d6ce2e092c5957c4df541b241068b6db146613498b19e8fd`。先行配信 `ce31f946b082ee5fcd52a8cbcb22e113d9cb2190`、既存の配信記録と保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48619604525](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48619604525)
- 本番Chromium 42件が合格。320・390・430・1440pxで全20判断、58番で正答後だけ固定側面が出ること、59番の軸・面の対応・別の二つの20、途中復元、47番の旧セッション、53→54、59→一覧と既存教材の回帰を検査。 [円順列・重複順列47〜59番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=6a16048#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-circular-repeated)
- 15〜59番の本人操作・受入は本人の回答待ち。

## P-010の実装・本番確認

- 対象は60〜63番の4問・10小問・20判断。固定案SHA-256 `d263bbd4679203547983be0f228be49e98d187104f61957099a2fca63625a138` と日中の教材・採点・誤答ヒントを照合した。旧12セッションの永続形と日中の旧カタログを比較し、4参照の開示条件と62(3)の参照詳細が1022だけであることを検査した。
- 配信ソース `395b923a3b486dbcc017dd383725b0824d551224`、tree `dd2af56863211b8b9b444d224b560d40f7ebffd5`。型・ビルド・ESLint、単体／回帰99件、確認版Chromium 46件が成功。7・13・17カードの構成と各終端を確認した。成果物 16444761019 のSHA-256 `f77d3a2f22a510dc28cd64d37d08c216bd4bc110c7b2e682da637f1f9fec11bd`。 [候補CI 48622206531](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48622206531)
- 公開コミット `d2f203dcc2068c552bc19309f93e2b421b5db971`、配信index SHA-256 `d052dc54e8be90e41e520cde20d7e42c2199f6c09a39910d4ac14304231570b4`、配信マニフェストSHA-256 `195d12dfdcdda9ad7d7852f0ffd3c2dccdb1e158873d38741de3782633fb6d78`。先行配信 `6a16048760880bb97402e767c55a290fe2f7a75a` の記録、他の既存範囲の配信記録、保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48623457306](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48623457306)
- 本番Chromium 46件が合格。320・390・430・1440pxで全20判断、60(3)の桁ごとの開示、61の自由要素、62の二つの参照、63の発展表示と空室の場合分け、誤答後再読込、正答からの再開と旧教材の回帰を検査。 [円順列・重複順列47〜63番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=395b923#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-circular-repeated)
- 15〜63番の本人操作・受入は本人の回答待ち。

## P-011の実装・本番確認

- 対象は64〜69番の6問・19小問・28判断。固定案SHA-256 `30ead9c8fac2debd99283b48ea9007f1e90bdd38dfe2d2864c23a54ec6d2bc20` と日中の教材・採点・誤答ヒントを照合。旧15セッションと日中カタログの一致、69(3)の両方の正答が必要な参照と開閉を独立検査した。
- 配信ソース `ab7ae03b0faf69e69d67bb2f26bae5c2064d1a48`、tree `5f078aee0a5416d02dad35cdf82e4b2b145dd232`。型・ビルド・ESLint、単体／回帰99件、確認版Chromium 50件が合格。追加無効の中国語390pxで旧7・13・17カードと各終端を確認した。成果物 16445776103 SHA-256 `8b221a72476cf71f5de34621bda7d0161d4b7cbd453df4a775807e422f904d12`。 [候補CI 48625433126](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48625433126)
- 公開コミット `3a3abf0b1c83e583a91747068e41fb06d8e4c0dc`、配信index SHA-256 `6bd451c68340ec1044a8533192221a86a0a84adc31879e36ced3a2f7c2111761`、配信マニフェストSHA-256 `81301db2130165d4954909126a118ce0cc46e79fad4b364568c89b74781ac264`。先行配信 `395b923a3b486dbcc017dd383725b0824d551224` と既存の配信記録、保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48627387547](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48627387547)
- 本番Chromium 50件が合格。320・390・430・1440pxで全28判断、64(6)の中立な添字の読み上げ、65(2)の配置例、66の対角線、69(3)の参照開閉、誤答と正答の復元、旧教材を検査。 [組合せ64〜69番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=ab7ae03#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-combinations)
- 15〜69番の本人操作・受入は本人の回答待ち。

## P-012の実装・本番確認

- 対象は70〜73番の4問・15小問・27判断。固定案SHA-256 `957728cf19f7a6e29920ae5f66f18009b00565d5488c6d8f5500bff54266a1b4` と日中の教材・採点・誤答ヒントを照合。旧17セッションと日中カタログの一致、5件の参照、71(2)/(3)で同じ出典を使っても開閉状態を持ち越さないことを独立検査した。
- 配信ソース `fefa6312e27416a414cfbc016c2b6daed24aa240`、tree `d7a3bfaacf25818c4512cadbfa74d6d428aa4503`。型・ビルド・ESLint、単体／回帰99件、確認版Chromium 54件が合格。中国語390pxの0・6・10カード、69→70、69→一覧、既存63番を検査。成果物 16447476419 のSHA-256 `7d23aa7a08fdf8c37a0456f7be0aea6031e8482fa654335c8f53136afa000499`。 [候補CI 48629067132](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48629067132)
- 公開コミット `708dedf75779d5abfee61ac484d0b67d19399a25`、配信index SHA-256 `e4058e43000370fa2746237c9e9c58a9775861726fc892695df71dfbcdb5ddb5`、配信マニフェストSHA-256 `ce63cc78475e7ea86a0fbf9f142f801d0b79904869c6a421cfa91afdcfd3c0ef`。先行配信 `ab7ae03b0faf69e69d67bb2f26bae5c2064d1a48` と既存の配信記録、保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48630651799](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48630651799)
- 本番Chromium 54件が合格。4画面幅で全27判断、70の候補頂点と全8例、71の参照分離、72の構成員対応、73の座標と(4)だけで通行不可となる区間・読み上げ、誤答・正答の復元、旧教材を検査。 [組合せ64〜73番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=fefa631#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-combinations)
- 15〜73番の本人操作・受入は本人の回答待ち。

## P-013の実装・本番確認

- 対象は74〜77番の4問・10小問・24判断。改訂固定案SHA-256 `ecb6f130aba6eed14797bb8108835e69e46030450f8f4214ce494b6ccd63f541` と日中教材・採点・個別ヒントを照合。旧21セッションとカタログの一致、75(2)の210参照、76(4)で組合せと順列の参照・開いた本文が切り替わることを独立検査。
- 配信ソース `fba8403b2c5e4d4b508035147d6481272d891c8f`、tree `3a287185293aff8d286ea2ce62dc4a126b6389f9`。型・ビルド・ESLint、単体／回帰99件、確認版Chromium 58件が合格。中国語390pxの0・6・10・14カードと各終端を確認。成果物 16449248396 のSHA-256 `7d401fc6e8ec485b35044ca1369e8f8a8b8c0fe93ab40a72c5685057f0047e65`。 [候補CI 48632975825](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48632975825)
- 公開コミット `090a7c9c320934dc338cd21d73c7cfc4bf86b4aa`、配信index SHA-256 `5c3899f6c81dee2b4d18ca10f574e7e38e8e84ede30060e9aebad5e9d1541730`、配信マニフェストSHA-256 `123ac675c7aee34cb6c66122f301902960e76b069421ca78ce806f4fbd03fa8e`。先行配信 `fefa6312e27416a414cfbc016c2b6daed24aa240` と既存の配信記録及び保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48634682497](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48634682497)
- 本番Chromium 58件が合格。320・390・430・1440pxで全24判断、76の誤答Bに16が出ないこと、参照復元・旧詳細の切替、77の発展カードと反転固定10・3配置、中央の×と読み上げ、旧教材を検査。 [組合せ64〜77番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=fba8403#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-combinations)
- 15〜77番の本人操作・受入は本人の回答待ち。

## P-014の実装・本番確認

- 対象は研究78〜81番の4問・7小問相当・17判断。固定案SHA-256 `7bd59484ea2b83b1387a1009175964484fd01cc69a70455734767fffba41dc40` と日中教材・採点・個別ヒントを照合。旧23セッションと旧カタログ、独立した公開設定6構成を比較。
- 配信ソース `3098d9221df5f7d1b1f5d286237a26f7830a03dd`、tree `b6b65a1396d267608a9dd17d5350080fd7acc674`。型・ビルド・ESLint、単体／回帰99件、確認版Chromium 62件が合格。中国語390pxで新旧研究を別々に切り替え、既存の導線と直接リンクを確認。成果物 16452586014 のSHA-256 `6573545e43c58fb2889d951d1f160912d28dfd92fad3ca13069e9c5a4af0536e`。 [候補CI 48636660907](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48636660907)
- 公開コミット `308c1a65f7dcaf7f4f81bb143015bb17846e89d1`、配信index SHA-256 `37c7f7fa02e301357d18d3d00abe86676e4763d96e768bf0d55858609da18da3`、配信マニフェストSHA-256 `f0feff6967bcf9fc771134cc4a2a89ffbc17150c6c68c20b4f6e82bda1e0ec99`。先行配信 `fba8403b2c5e4d4b508035147d6481272d891c8f` と既存の配信記録及び保存キー `kyotsu-step-gate3-math-20261023` を照合。 [Pages配信 48638410674](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48638410674)
- 本番Chromium 62件が合格。320・390・430・1440pxで全17判断と78の空区画、80の各1と残り6、81の出た順と個数、誤答と再開、既存通常履歴を保ったまま研究4問を完了できることを検査。 [研究78〜81番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=3098d92#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-repeated-combinations)
- 15〜81番の本人操作・受入は本人の回答待ち。

## P-015の実装・本番確認

- 新作7問・21判断。改訂固定案SHA-256 `9fb1f372c887534ad7d139abfb4af95b40133f93aa61e7d7d03888abc0aa153d` と日中教材・採点・個別ヒントを照合。旧P-014の日中各236カタログと旧27セッションを比較し、通常1→2→3→4→5→7と任意6の分離、早期回答の拒否、予約ID、ヒントを見る操作と履歴を検査した。
- 配信ソース `77c39437d624f43ad47d7647014ec641033fee73`、tree `26ac21c13f844fc17d3e2dc7d55608bc79332aac`。型・ビルド・ESLint、単体／回帰104件、確認版Chromium 66件が合格。確認無効時の両直リンク、任意問題の独立、履歴から同じ完了回を開く操作も確認。成果物 16451654998 のSHA-256 `d3df99cbe36edf5fa21b393f272b2bf419c69b0d83bbddc122a9fd858f9e5025`。 [候補CI 48640866911](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48640866911)
- 公開コミット `1fb3b03c9a67956af44dd2e5c1c5a9ee5ef21d6d`、配信index SHA-256 `7036f83d2d81d4bcc537395d6de428439721f9583c3c4ee88d1818980d2e947d`、マニフェストSHA-256 `9f6c130d502667725f8ab734fc6a92db688b0e7317df0dcd116ab165df6e9fde`。先行配信 `3098d9221df5f7d1b1f5d286237a26f7830a03dd` と過去14件の配信記録、既存保存キー `kyotsu-step-gate3-math-20261023` を照合。確認用ビルドのHTMLと主要JS・CSS5件は本番と同じSHA-256。 [Pages配信 48642870395](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48642870395)
- 本番Chromium 66件が合格。320・390・430・1440pxで章内確認7問21判断、ヒントの押下・閉じた再開、採点前の読み上げ、順序外解放の防止、通常と任意の完了・履歴の独立、原典70問の既存導線と二次関数を確認。 [章内確認](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=77c3943#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-review) [任意6番](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=77c3943#/learning/setup?mode=practice&subject=math-1a&exercise=basic&topic=counting-review-optional)
- 15〜81番と章内確認7問の本人操作・受入は本人の回答待ち。

## V-FINAL — 本人受入と完了照合

- 2026-12-11（日本時間）、公開版の15〜81番と章内確認7問（任意第6問を含む）について、本人確認の問いに「全部承認」と回答。 対象は配信ソース `77c39437d624f43ad47d7647014ec641033fee73`、公開コミット `1fb3b03c9a67956af44dd2e5c1c5a9ee5ef21d6d`。修正指示の記載なし。12〜14番の先行受入はP-001-R2の記録を参照。
- 2026-12-12（日本時間）の再照合で、公開アプリがHTTP 200を返すことと、配信記録が同じソース、P-001〜P-015の15区分、章内確認1〜7番を示すことを確認。公開時の4画面幅のChromium 66件と単体・回帰104件は上記P-015を参照。
- 引き渡しZIPのSHA-256は `616c03bb11d6038108b717920d134c8bafbdece1eddd485185bd682ed793b868`。366ファイル、確認用HTML・主要アセット5件の一致、Work資料へのZIP内リンク切れ0件を再確認。 [引き渡し記録](HANDOFF.md)
