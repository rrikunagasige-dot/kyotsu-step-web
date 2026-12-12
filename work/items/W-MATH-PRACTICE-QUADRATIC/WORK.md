# W-MATH-PRACTICE-QUADRATIC — 二次関数の練習モード

Status: VERIFYING

原本121〜237相当と章末A・Bの修正版 R-002 の公開と操作検証を完了。本人による修正版の操作確認を待つ。
Updated: 2026-12-12

対象は4STEP改訂版第3章の通常番号121〜237と章末演習A・Bの13〜25。原本121〜123は現行練習118〜120に対応し、配置・問題ID・学習履歴を保持。

## 承認と範囲

- [P-001](PROPOSAL.md) SHA-256 `94454fa9651329bbe7d3296d52bf0306302cbd39fa83c271b98572c15d179c72`。
- 2026-12-10の本人「全部承認」。原本124〜128の5問、18小問、基礎演習の二次関数入口を対象とする。
- 本番GitHub Pagesへの専用配信設定は別途選択式で本人「承認する」。
- P-001はこのチャットの「全部承認」を実配信版の受入として記録。P-002の制作範囲は原本129〜143。

確認入口は [数学Ⅰ・Aの練習設定](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=07cb84ab#/learning/setup?mode=practice&subject=math-1a) の「基礎演習 → 二次関数 → 関数とグラフ」。[検証結果](VERIFICATION.md)

## P-002 二次関数のグラフ

- [P-002具体案](PROPOSAL-P002.md) SHA-256 `4c3ffc9337904f2655122d1b3cf62d58275cfb9bf0e84e5d6e7543fcb5fcace5`。15問・42小問。本人「全部承認」で実装、別途「公開を承認する」で合格後の本番公開を承認。
- 検証したGitHub成果物を同じ既存サイトに配信。接続済みのGitHub機能を使用し、新規サインインなし。P-001の124〜128と「場合の数」の12〜14を同じ配信に含む。
- [確認入口](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=1934996a#/learning/setup?mode=practice&subject=math-1a&exercise=basic) の「二次関数 → 2次関数のグラフ」。本人回答「確認して受け入れる」を2026-12-10に受領。

P-003 原本144〜164（21問・42小問）の実装と検証について本人回答「実装と検証を承認する」を2026-12-10に受領。

## 144〜237と章末演習

- [144〜164](PROPOSAL-P003.md)、[165〜173](PROPOSAL-P004.md)、[174〜183](PROPOSAL-P005.md)、[184〜196](PROPOSAL-P006.md)、[197〜216](PROPOSAL-P007.md)、[217〜231](PROPOSAL-P008.md)、[232〜237](PROPOSAL-P009.md)、[章末A・B 13〜25](PROPOSAL-P010.md)。
- 144〜164の実装・検証は本人が個別に承認。制作と公開の一時委任は2026-12-11 10:00 JSTに終了する。197〜237と章末の順次公開は、自動承認審査後に本人が直接承認した。
- 範囲別の候補、配信、保存再開および本人受入の記録は [検証](VERIFICATION.md) と [作業履歴](ACTION_LOG.md) を参照する。

## 章全体の公開版

原本124〜237と章末A13〜19・B20〜25の127問・309小問を追加。原本121〜123に対応する既存練習118〜120も同じ公開版で利用できる。配信ソースは `20ed5970617231a653a4bf06c6b7d2864a62eb8b`、公開設定は `3508de1c0bed6c3acf7d1a42c1e0e6b659cebb40`。新規サインインなし。

[公開版の練習設定](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=20ed5970#/learning/setup?mode=practice&subject=math-1a&exercise=basic) から「二次関数」を選ぶ。通常範囲と章末演習A・Bの入口がある。[公開ワークフロー](https://github.com/rrikunagasige-dot/kyotsu-step-web/actions/runs/48594094525) ・ [検証記録](VERIFICATION.md)

## 章全体の本人受入

2026-12-11、原本121〜237相当と章末演習A・Bについて、本人が公開版の確認依頼に「確認して受け入れる」と回答した。対象は公開ソース `20ed5970617231a653a4bf06c6b7d2864a62eb8b`。数学範囲の実装・公開・検証・本人受入を完了。物理練習の既存の問題数の差は検証記録に記載した。

## 2026-12-12 章全体の修正 R-002

本人の最新連絡では章全体の操作確認は未実施。四項目の指摘を [自主点検](AUDIT-20261212.md) で確認し、先行6小問に限った案を章全体の [R-002](PROPOSAL-R002.md) に改めた。本人「承認」によりR-002を確定。さらに本人「追加具体案を承認する」により [追加具体案と固定ハッシュ](R002-ADDITIONAL-PROPOSAL.md) の248小問と既存15小問の詳細を確定した。

修正版は原本121〜237相当と章末A・Bの130問・324小問。同じ意味の採点IDと保存の名前空間を維持。公開ソース `e41125253b9420e8735bacb7859d421fed503b5f`、公開後の本人操作確認は未実施。[公開アプリ](https://rrikunagasige-dot.github.io/kyotsu-step-web/?v=e4112525#/learning/setup?mode=practice&subject=math-1a&exercise=basic) ・ [検証](VERIFICATION.md)
