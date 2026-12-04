import presentation from './qf01Presentation.json'
import readingPresentation from './qf01ReadingPresentation.json'
import revision2Archive from './qf01Revision2Archive.json'
import { validateTextbookUnits } from '../../../../domain/textbookSchema'
import type { TransformationReading } from '../../../../domain/transformationReading'

// The previous public revision still owns qf01Unit.json and its fixtures.
// Revision 3 is the compiled source of the revision 4 and 5 readers.
const qf01Revision3Source = {
  "schemaVersion": "1.1",
  "unitId": "math-quadratic-qf01",
  "revision": 3,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-ch02-functions",
    "chapterNumber": "2",
    "chapterTitle": "2次関数",
    "unitCode": "2QF01",
    "orderInChapter": 2,
    "sourcePages": [
      53,
      54
    ]
  },
  "title": "関数の見方",
  "subtitle": "規則に数や式を入れ、入力と出力の範囲を調べる。",
  "source": {
    "type": "reference",
    "label": "ユーザー指定 教科書ガイド 第2章・問1/問2",
    "rightsNote": "印刷p53–54前半（PDF55–56）。原記述と作者補足を区別。値域の逆対応による十分性は作者補足。"
  },
  "objectives": [
    "入力に対応する関数の値を、式全体の代入で求める",
    "長方形の条件を関数式と定義域へ結ぶ",
    "出力の範囲とその全ての値が実現する根拠を確認する"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "01",
      "title": "本文",
      "role": "concept",
      "description": "数や式を代入し、入力と出力の関係を調べる。",
      "figures": [
        {
          "id": "qf01-r3-rectangle-given",
          "src": "assets/math/textbook/functions/rectangle-perimeter-40-reading.svg",
          "alt": "周の長さが40cmで、縦をx cm、横をy cmとした長方形。",
          "caption": "縦をx cm、横をy cmとする。図は形を示す模式図で、縦と横の大小を条件にしていない。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "qf01-r3-c0-s01-m01",
          "type": "marker",
          "kind": "summary",
          "text": "関数の見方"
        },
        {
          "id": "qf01-r3-c0-s01-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "一つの数を決めたとき、別の数がどのように決まるかを調べます。まず規則に数や式を入れ、次に長方形の条件から規則を作ります。最後に、使える入力と出てくる値の範囲を確かめます。",
              "semanticId": "qf01-r3-c0-s01-p01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-m01",
          "type": "marker",
          "kind": "example",
          "text": "問１｜最初の規則"
        },
        {
          "id": "qf01-r3-c1-s01-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "数を4倍して6を引く規則を考えます。この規則へ2、−1、a−1を入れたときに出てくる数や式を、順に求めましょう。aは数を表す文字です。",
              "semanticId": "qf01-r3-c1-s01-p01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "まず、2を入れたときに出てくる数を求めます。規則は「4倍する」「6を引く」の順なので、はじめに掛け算の部分を作ります。",
              "semanticId": "qf01-r3-c1-s01-p02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "\\text{出てくる数}=",
              "semanticId": "qf01-r3-c1-s01-f01-part-0"
            },
            {
              "type": "math",
              "latex": "4\\times2",
              "semanticId": "qf01-r3-c1-s01-f01-part-1"
            },
            {
              "type": "math",
              "latex": "-6",
              "semanticId": "qf01-r3-c1-s01-f01-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "積を計算すると8です。規則には、ここから6を引く操作が残っています。",
              "semanticId": "qf01-r3-c1-s01-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "8-6=",
              "semanticId": "qf01-r3-c1-s01-f02-part-0"
            },
            {
              "type": "math",
              "latex": "2",
              "semanticId": "qf01-r3-c1-s01-f02-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "入力2に対して、出てくる数は2と決まりました。入力と出力が同じ数になることもありますが、いつも等しくなる必要はありません。大切なのは、一つの入力を決めると、それに対応する出力がただ一つ決まることです。",
              "semanticId": "qf01-r3-c1-s01-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-p05",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "このような対応を関数といいます。規則をfという名前で表すと、入力xに対応する出力yを、",
              "semanticId": "qf01-r3-c1-s01-p05-part-0"
            },
            {
              "type": "math",
              "latex": "y=f(x)",
              "semanticId": "qf01-r3-c1-s01-p05-part-1"
            },
            {
              "type": "text",
              "text": "と書きます。f(x)はfとxの積ではなく、入力xに対応する値を表す記号です。",
              "semanticId": "qf01-r3-c1-s01-p05-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(x)=4x-6",
              "semanticId": "qf01-r3-c1-s01-f03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-p06",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "今回の規則では、",
              "semanticId": "qf01-r3-c1-s01-p06-part-0"
            },
            {
              "type": "math",
              "latex": "f(2)=2",
              "semanticId": "qf01-r3-c1-s01-p06-part-1"
            },
            {
              "type": "text",
              "text": "です。括弧の中の2は入力、等号の右の2はその入力に対応する出力です。次は入力だけを替え、同じ規則を使います。",
              "semanticId": "qf01-r3-c1-s01-p06-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s01-m02",
          "type": "marker",
          "kind": "summary",
          "text": "入力2の出力を求め、関数と関数値の表し方を学んだ。"
        },
        {
          "id": "qf01-r3-c1-s02-m01",
          "type": "marker",
          "kind": "example",
          "text": "同じ規則に負の数を入れる"
        },
        {
          "id": "qf01-r3-c1-s02-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "規則は引き続き",
              "semanticId": "qf01-r3-c1-s02-p01-part-0"
            },
            {
              "type": "math",
              "latex": "f(x)=4x-6",
              "semanticId": "qf01-r3-c1-s02-p01-part-1"
            },
            {
              "type": "text",
              "text": "です。今度は入力を−1に替え、",
              "semanticId": "qf01-r3-c1-s02-p01-part-2"
            },
            {
              "type": "math",
              "latex": "f(-1)",
              "semanticId": "qf01-r3-c1-s02-p01-part-3"
            },
            {
              "type": "text",
              "text": "を求めます。xのあった位置へ、負号を含む入力を一まとまりとして入れます。",
              "semanticId": "qf01-r3-c1-s02-p01-part-4"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s02-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(-1)=",
              "semanticId": "qf01-r3-c1-s02-f01-part-0"
            },
            {
              "type": "math",
              "latex": "4\\times(-1)-6",
              "semanticId": "qf01-r3-c1-s02-f01-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s02-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "4に掛ける相手は−1です。最後に引く6は、元の規則にある別の操作なので、入力の括弧の外に残します。先に積を計算すると、次のようになります。",
              "semanticId": "qf01-r3-c1-s02-p02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s02-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(-1)=-4-6",
              "semanticId": "qf01-r3-c1-s02-f02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s02-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(-1)=",
              "semanticId": "qf01-r3-c1-s02-f03-part-0"
            },
            {
              "type": "math",
              "latex": "-10",
              "semanticId": "qf01-r3-c1-s02-f03-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s02-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "f(-1)=-10",
              "semanticId": "qf01-r3-c1-s02-p03-part-0"
            },
            {
              "type": "text",
              "text": "という等式の−10は、",
              "semanticId": "qf01-r3-c1-s02-p03-part-1"
            },
            {
              "type": "text",
              "text": "入力−1に対応する出力",
              "semanticId": "qf01-r3-c1-s02-p03-part-2"
            },
            {
              "type": "text",
              "text": "です。規則の名前を掛けた値でも、どの入力でも必ず出る同じ数でもありません。ここでは入力−1と出力−10は異なっていますが、一つの入力に値が一つ決まるという見方は同じです。",
              "semanticId": "qf01-r3-c1-s02-p03-part-3"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s02-m02",
          "type": "marker",
          "kind": "summary",
          "text": "入力−1に対応する関数値は−10。"
        },
        {
          "id": "qf01-r3-c1-s03-m01",
          "type": "marker",
          "kind": "example",
          "text": "同じ規則に式全体を入れる"
        },
        {
          "id": "qf01-r3-c1-s03-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "数を表す式も、一つの入力として扱えます。規則",
              "semanticId": "qf01-r3-c1-s03-p01-part-0"
            },
            {
              "type": "math",
              "latex": "f(x)=4x-6",
              "semanticId": "qf01-r3-c1-s03-p01-part-1"
            },
            {
              "type": "text",
              "text": "に、今度はa−1を入れて、",
              "semanticId": "qf01-r3-c1-s03-p01-part-2"
            },
            {
              "type": "math",
              "latex": "f(a-1)",
              "semanticId": "qf01-r3-c1-s03-p01-part-3"
            },
            {
              "type": "text",
              "text": "を求めます。",
              "semanticId": "qf01-r3-c1-s03-p01-part-4"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(a-1)=",
              "semanticId": "qf01-r3-c1-s03-f01-part-0"
            },
            {
              "type": "math",
              "latex": "4(a-1)-6",
              "semanticId": "qf01-r3-c1-s03-f01-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ここでa−1を括弧で囲むのは、",
              "semanticId": "qf01-r3-c1-s03-p02-part-0"
            },
            {
              "type": "text",
              "text": "入力全体に4を掛けることを表すため",
              "semanticId": "qf01-r3-c1-s03-p02-part-1"
            },
            {
              "type": "text",
              "text": "です。aだけを4倍するのではありません。元の規則の最後の−6は、このまとまりの外に残します。",
              "semanticId": "qf01-r3-c1-s03-p02-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "入力のまとまりが分かったので、分配法則で括弧を外します。まず4(a−1)を整え、外側の−6はそのまま残します。",
              "semanticId": "qf01-r3-c1-s03-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(a-1)=",
              "semanticId": "qf01-r3-c1-s03-f02-part-0"
            },
            {
              "type": "math",
              "latex": "4a-4",
              "semanticId": "qf01-r3-c1-s03-f02-part-1"
            },
            {
              "type": "math",
              "latex": "-6",
              "semanticId": "qf01-r3-c1-s03-f02-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "4を括弧内のaと−1の両方へ掛けました。次に、文字の項4aを保ったまま、定数−4と−6をまとめます。",
              "semanticId": "qf01-r3-c1-s03-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(a-1)=",
              "semanticId": "qf01-r3-c1-s03-f03-part-0"
            },
            {
              "type": "math",
              "latex": "4a-10",
              "semanticId": "qf01-r3-c1-s03-f03-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-p05",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "最初の規則では、入力を一まとまりとしてxの位置へ入れれば、数でも式でも同じ手順で対応する値を求められました。括弧は入力に掛ける範囲を保ち、その後で分配や同類項の整理を行います。",
              "semanticId": "qf01-r3-c1-s03-p05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c1-s03-m02",
          "type": "marker",
          "kind": "summary",
          "text": "最初の規則の問を終える。"
        },
        {
          "id": "qf01-r3-c2-s04-m01",
          "type": "marker",
          "kind": "example",
          "text": "問１｜二つ目の規則"
        },
        {
          "id": "qf01-r3-c2-s04-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ここからは、入力を二乗してから1を引く別の規則です。記号fを使いますが、前の4倍して6を引く規則とは区別します。新しい規則を",
              "semanticId": "qf01-r3-c2-s04-p01-part-0"
            },
            {
              "type": "math",
              "latex": "f(x)=x^2-1",
              "semanticId": "qf01-r3-c2-s04-p01-part-1"
            },
            {
              "type": "text",
              "text": "とします。",
              "semanticId": "qf01-r3-c2-s04-p01-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "まず入力−1に対応する",
              "semanticId": "qf01-r3-c2-s04-p02-part-0"
            },
            {
              "type": "math",
              "latex": "f(-1)",
              "semanticId": "qf01-r3-c2-s04-p02-part-1"
            },
            {
              "type": "text",
              "text": "を求めます。",
              "semanticId": "qf01-r3-c2-s04-p02-part-2"
            },
            {
              "type": "math",
              "latex": "x^2",
              "semanticId": "qf01-r3-c2-s04-p02-part-3"
            },
            {
              "type": "text",
              "text": "はxを二つ掛けることなので、二つのxの両方へ同じ入力を入れます。",
              "semanticId": "qf01-r3-c2-s04-p02-part-4"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(-1)=",
              "semanticId": "qf01-r3-c2-s04-f01-part-0"
            },
            {
              "type": "math",
              "latex": "(-1)^2-1",
              "semanticId": "qf01-r3-c2-s04-f01-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "負号も入力の一部なので、−1全体を括弧で囲んで二乗します。二乗の外にある−1は、平方を求めてから行う引き算です。",
              "semanticId": "qf01-r3-c2-s04-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "(-1)^2=(-1)\\times(-1)=1",
              "semanticId": "qf01-r3-c2-s04-f02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(-1)=1-1",
              "semanticId": "qf01-r3-c2-s04-f03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-f04",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(-1)=",
              "semanticId": "qf01-r3-c2-s04-f04-part-0"
            },
            {
              "type": "math",
              "latex": "0",
              "semanticId": "qf01-r3-c2-s04-f04-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "出力は0です。同じ−1を入れても、最初の規則では−10、今の規則では0となりました。関数値を求めるときは、入力だけでなく、どの規則を使うかも確かめる必要があります。",
              "semanticId": "qf01-r3-c2-s04-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s04-m02",
          "type": "marker",
          "kind": "summary",
          "text": "二乗してから1を引く規則では、入力−1の出力は0。"
        },
        {
          "id": "qf01-r3-c2-s05-m01",
          "type": "marker",
          "kind": "example",
          "text": "入力2で同じ規則を使う"
        },
        {
          "id": "qf01-r3-c2-s05-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "今の規則は",
              "semanticId": "qf01-r3-c2-s05-p01-part-0"
            },
            {
              "type": "math",
              "latex": "f(x)=x^2-1",
              "semanticId": "qf01-r3-c2-s05-p01-part-1"
            },
            {
              "type": "text",
              "text": "です。入力を2に替え、",
              "semanticId": "qf01-r3-c2-s05-p01-part-2"
            },
            {
              "type": "math",
              "latex": "f(2)",
              "semanticId": "qf01-r3-c2-s05-p01-part-3"
            },
            {
              "type": "text",
              "text": "を求めます。",
              "semanticId": "qf01-r3-c2-s05-p01-part-4"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この規則で最初に行うのは、",
              "semanticId": "qf01-r3-c2-s05-p02-part-0"
            },
            {
              "type": "text",
              "text": "2を二乗する",
              "semanticId": "qf01-r3-c2-s05-p02-part-1"
            },
            {
              "type": "text",
              "text": "ことです。二乗の対象を変えずに、元の規則へ入れると次の式になります。",
              "semanticId": "qf01-r3-c2-s05-p02-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(2)=2^2-1",
              "semanticId": "qf01-r3-c2-s05-f01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "まず平方部分だけを計算します。二乗は同じ数二つの積です。",
              "semanticId": "qf01-r3-c2-s05-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "2^2=",
              "semanticId": "qf01-r3-c2-s05-f02-part-0"
            },
            {
              "type": "math",
              "latex": "4",
              "semanticId": "qf01-r3-c2-s05-f02-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "求めた平方の値を元の関数へ戻すと、残る計算は4−1です。",
              "semanticId": "qf01-r3-c2-s05-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(2)=4-1",
              "semanticId": "qf01-r3-c2-s05-f03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-f04",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(2)=",
              "semanticId": "qf01-r3-c2-s05-f04-part-0"
            },
            {
              "type": "math",
              "latex": "3",
              "semanticId": "qf01-r3-c2-s05-f04-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-p05",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "入力2に対応する値は3です。平方の値を求めることと、元の関数に残った引き算を行うことを分けて追いました。次は同じ規則に、式全体を入れます。",
              "semanticId": "qf01-r3-c2-s05-p05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s05-m02",
          "type": "marker",
          "kind": "summary",
          "text": "入力2の平方4を使い、関数値3を得た。"
        },
        {
          "id": "qf01-r3-c2-s06-m01",
          "type": "marker",
          "kind": "example",
          "text": "式全体の二乗を整えて元の関数へ戻す"
        },
        {
          "id": "qf01-r3-c2-s06-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "入力をa−1に替え、",
              "semanticId": "qf01-r3-c2-s06-p01-part-0"
            },
            {
              "type": "math",
              "latex": "f(a-1)",
              "semanticId": "qf01-r3-c2-s06-p01-part-1"
            },
            {
              "type": "text",
              "text": "を求めます。二乗するのはa−1全体で、二乗の外の引き算も残します。",
              "semanticId": "qf01-r3-c2-s06-p01-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(a-1)=",
              "semanticId": "qf01-r3-c2-s06-f01-part-0"
            },
            {
              "type": "math",
              "latex": "(a-1)^2-1",
              "semanticId": "qf01-r3-c2-s06-f01-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この式を見失わないように残し、ここでは平方部分",
              "semanticId": "qf01-r3-c2-s06-p02-part-0"
            },
            {
              "type": "math",
              "latex": "(a-1)^2",
              "semanticId": "qf01-r3-c2-s06-p02-part-1"
            },
            {
              "type": "text",
              "text": "だけを計算します。平方を同じ式二つの積に戻すと、分配の対象が分かります。",
              "semanticId": "qf01-r3-c2-s06-p02-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-m02",
          "type": "marker",
          "kind": "example",
          "text": "平方部分の計算"
        },
        {
          "id": "qf01-r3-c2-s06-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "(a-1)^2=(a-1)(a-1)",
              "semanticId": "qf01-r3-c2-s06-f02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "最初の括弧のaと−1を、それぞれ後ろの括弧全体へ掛けます。符号を含む項として分配します。",
              "semanticId": "qf01-r3-c2-s06-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "(a-1)^2=a(a-1)",
              "semanticId": "qf01-r3-c2-s06-f03-part-0"
            },
            {
              "type": "math",
              "latex": "-1(a-1)",
              "semanticId": "qf01-r3-c2-s06-f03-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "まずa(a−1)を展開し、残った−1(a−1)はまだそのまま残します。",
              "semanticId": "qf01-r3-c2-s06-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f04",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "(a-1)^2=",
              "semanticId": "qf01-r3-c2-s06-f04-part-0"
            },
            {
              "type": "math",
              "latex": "a^2-a",
              "semanticId": "qf01-r3-c2-s06-f04-part-1"
            },
            {
              "type": "math",
              "latex": "-1(a-1)",
              "semanticId": "qf01-r3-c2-s06-f04-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p05",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "次に、残った積−1(a−1)を展開します。既に求めたa²−aは変えません。",
              "semanticId": "qf01-r3-c2-s06-p05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f05",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "(a-1)^2=a^2-a+(",
              "semanticId": "qf01-r3-c2-s06-f05-part-0"
            },
            {
              "type": "math",
              "latex": "-a+1",
              "semanticId": "qf01-r3-c2-s06-f05-part-1"
            },
            {
              "type": "math",
              "latex": ")",
              "semanticId": "qf01-r3-c2-s06-f05-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p06",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "定数項+1が生まれたのは、",
              "semanticId": "qf01-r3-c2-s06-p06-part-0"
            },
            {
              "type": "text",
              "text": "括弧の外の−1と、括弧の中の−1との積",
              "semanticId": "qf01-r3-c2-s06-p06-part-1"
            },
            {
              "type": "text",
              "text": "を計算したからです。文字を含む積と定数どうしの積を区別すると、分配後の項の出どころを確かめられます。",
              "semanticId": "qf01-r3-c2-s06-p06-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f06",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "-1\\times a=-a,\\qquad -1\\times(-1)=1",
              "semanticId": "qf01-r3-c2-s06-f06-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p07",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "分配を終えた平方部分はa²−a−a+1です。同じ文字aの項を、係数どうしの和としてまとめます。",
              "semanticId": "qf01-r3-c2-s06-p07-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f07",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "(a-1)^2=a^2",
              "semanticId": "qf01-r3-c2-s06-f07-part-0"
            },
            {
              "type": "math",
              "latex": "-2",
              "semanticId": "qf01-r3-c2-s06-f07-part-1"
            },
            {
              "type": "math",
              "latex": "a+1",
              "semanticId": "qf01-r3-c2-s06-f07-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p08",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "-a-a=(-1-1)a=-2a",
              "semanticId": "qf01-r3-c2-s06-p08-part-0"
            },
            {
              "type": "text",
              "text": "なので、平方部分は",
              "semanticId": "qf01-r3-c2-s06-p08-part-1"
            },
            {
              "type": "math",
              "latex": "a^2-2a+1",
              "semanticId": "qf01-r3-c2-s06-p08-part-2"
            },
            {
              "type": "text",
              "text": "となりました。",
              "semanticId": "qf01-r3-c2-s06-p08-part-3"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-m03",
          "type": "marker",
          "kind": "summary",
          "text": "平方部分の結果を親の式へ返す。"
        },
        {
          "id": "qf01-r3-c2-s06-p09",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "求めたいのは平方部分そのものではなく、",
              "semanticId": "qf01-r3-c2-s06-p09-part-0"
            },
            {
              "type": "math",
              "latex": "f(a-1)",
              "semanticId": "qf01-r3-c2-s06-p09-part-1"
            },
            {
              "type": "text",
              "text": "でした。親の式に平方部分の結果を戻し、外側の−1まで計算します。",
              "semanticId": "qf01-r3-c2-s06-p09-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f08",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(a-1)=(a^2-2a+1)-1",
              "semanticId": "qf01-r3-c2-s06-f08-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-f09",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "f(a-1)=",
              "semanticId": "qf01-r3-c2-s06-f09-part-0"
            },
            {
              "type": "math",
              "latex": "a^2-2a",
              "semanticId": "qf01-r3-c2-s06-f09-part-1"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-p10",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "平方部分の定数+1と、元の関数の外側の−1が打ち消し合いました。式を入力にしても、入力全体を置き換えること、必要な部分を計算すること、元の規則へ戻って最後まで計算することは同じです。",
              "semanticId": "qf01-r3-c2-s06-p10-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c2-s06-m04",
          "type": "marker",
          "kind": "summary",
          "text": "二つ目の規則の問を終える。"
        },
        {
          "id": "qf01-r3-c3-s07-m01",
          "type": "marker",
          "kind": "example",
          "text": "問２｜長方形から関数を作る"
        },
        {
          "id": "qf01-r3-c3-s07-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ここまでは与えられた規則へ入力を入れてきました。次は、長方形の条件から二つの長さの関係を作り、縦を決めたときに横がどう決まるかを調べます。",
              "semanticId": "qf01-r3-c3-s07-p01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "周の長さが40cmの長方形で、縦をx cm、横をy cmとします。横の長さyを、縦の長さxを使った式で表すことが最初の目標です。",
              "semanticId": "qf01-r3-c3-s07-p02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-v01",
          "type": "figure",
          "figureId": "qf01-r3-rectangle-given"
        },
        {
          "id": "qf01-r3-c3-s07-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "周の長さとは、図形のまわりを一周した長さです。長方形では、向かい合う辺の長さは等しくなります。",
              "semanticId": "qf01-r3-c3-s07-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この図を一周するとき、足すのは、",
              "semanticId": "qf01-r3-c3-s07-p04-part-0"
            },
            {
              "type": "text",
              "text": "四辺すべての長さ",
              "semanticId": "qf01-r3-c3-s07-p04-part-1"
            },
            {
              "type": "text",
              "text": "です。左の辺から、下・右・上とたどって出発点に戻ります。",
              "semanticId": "qf01-r3-c3-s07-p04-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "\\text{一周分の和}=x+y+x+y",
              "semanticId": "qf01-r3-c3-s07-f01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p05",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "同じ文字の項をまとめると、周の長さは",
              "semanticId": "qf01-r3-c3-s07-p05-part-0"
            },
            {
              "type": "math",
              "latex": "2x+2y",
              "semanticId": "qf01-r3-c3-s07-p05-part-1"
            },
            {
              "type": "text",
              "text": "と表せます。xとyを同じ長さとみなすのでなく、xの辺どうし、yの辺どうしをまとめています。",
              "semanticId": "qf01-r3-c3-s07-p05-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "x+y+x+y=(x+x)+(y+y)=2x+2y",
              "semanticId": "qf01-r3-c3-s07-f02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p06",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "問題では、この一周分の長さが40cmと与えられていました。図から作った周長の式と与件の周長を等しいと置きます。",
              "semanticId": "qf01-r3-c3-s07-p06-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "2x+2y=40",
              "semanticId": "qf01-r3-c3-s07-f03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p07",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "等しい両辺へ同じ操作をすれば、関係を保てます。共通係数2をなくして簡単にするため、",
              "semanticId": "qf01-r3-c3-s07-p07-part-0"
            },
            {
              "type": "text",
              "text": "両辺を2で割る",
              "semanticId": "qf01-r3-c3-s07-p07-part-1"
            },
            {
              "type": "text",
              "text": "ことにします。",
              "semanticId": "qf01-r3-c3-s07-p07-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-f04",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "\\frac{2x+2y}{2}=\\frac{40}{2}",
              "semanticId": "qf01-r3-c3-s07-f04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-f05",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "x+y=20",
              "semanticId": "qf01-r3-c3-s07-f05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p08",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "求めたいのは横の長さです。縦を使った式で表すため、左辺に単独で残す記号は",
              "semanticId": "qf01-r3-c3-s07-p08-part-0"
            },
            {
              "type": "math",
              "latex": "y",
              "semanticId": "qf01-r3-c3-s07-p08-part-1"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "qf01-r3-c3-s07-p08-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p09",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "両辺からxを引くと、左辺のxを打ち消せます。",
              "semanticId": "qf01-r3-c3-s07-p09-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-f06",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "x+y-x=20-x",
              "semanticId": "qf01-r3-c3-s07-f06-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-f07",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "y=20-x",
              "semanticId": "qf01-r3-c3-s07-f07-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-p10",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "縦の長さxを決めると、20からその長さを引いて横の長さyがただ一つ決まります。ただし、どんな数をxに入れても長方形が作れるわけではありません。次に、使える入力の範囲を調べます。",
              "semanticId": "qf01-r3-c3-s07-p10-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s07-m02",
          "type": "marker",
          "kind": "summary",
          "text": "周40の条件から、横を縦で表す関係y=20−xを得た。"
        },
        {
          "id": "qf01-r3-c3-s08-m01",
          "type": "marker",
          "kind": "example",
          "text": "長方形を作れる入力を調べる"
        },
        {
          "id": "qf01-r3-c3-s08-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "同じ長方形について、関係",
              "semanticId": "qf01-r3-c3-s08-p01-part-0"
            },
            {
              "type": "math",
              "latex": "y=20-x",
              "semanticId": "qf01-r3-c3-s08-p01-part-1"
            },
            {
              "type": "text",
              "text": "を使います。今度の目標は、長方形を作れる縦の長さxの範囲を求めることです。",
              "semanticId": "qf01-r3-c3-s08-p01-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "縦も横も実際の辺の長さです。一辺が0なら形がつぶれ、負の長さも辺には使えません。二つの辺がともに正であることが必要です。",
              "semanticId": "qf01-r3-c3-s08-p02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "x>0\\text{ かつ }y>0",
              "semanticId": "qf01-r3-c3-s08-f01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "横が正という条件を、縦の長さxについての条件へ直します。既に得たyの式を使います。",
              "semanticId": "qf01-r3-c3-s08-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "20-x>0",
              "semanticId": "qf01-r3-c3-s08-f02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "両辺にxを足し、最後にxを左側から読む形に直します。",
              "semanticId": "qf01-r3-c3-s08-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-f06",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "20>x",
              "semanticId": "qf01-r3-c3-s08-f06-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "x<20",
              "semanticId": "qf01-r3-c3-s08-f03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p05",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "横が正であるにはx<20、縦が正であるにはx>0が必要です。両方を同時に満たす範囲へまとめます。",
              "semanticId": "qf01-r3-c3-s08-p05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-f04",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "0<x<20",
              "semanticId": "qf01-r3-c3-s08-f04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p06",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "このように、関数で使える入力の範囲を定義域といいます。今回の不等式を、境界の値の扱いに注目して言葉で読みます。",
              "semanticId": "qf01-r3-c3-s08-p06-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p07",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この不等式は、0と20をどちらも",
              "semanticId": "qf01-r3-c3-s08-p07-part-0"
            },
            {
              "type": "text",
              "text": "含めない",
              "semanticId": "qf01-r3-c3-s08-p07-part-1"
            },
            {
              "type": "text",
              "text": "という意味です。x=0では縦の辺が0、x=20ではy=20−x=0となって横の辺が0になります。周の和が40でも、つぶれていない長方形ではなくなるためです。",
              "semanticId": "qf01-r3-c3-s08-p07-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p08",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "逆に、0<x<20のどのxでも、縦は正で、横y=20−xも正になります。周の式へ戻して確かめると、次のようになります。",
              "semanticId": "qf01-r3-c3-s08-p08-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-f05",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "2x+2(20-x)=40",
              "semanticId": "qf01-r3-c3-s08-f05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-p09",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "したがって、この範囲のどの入力でも、元の条件を満たす長方形を作れます。必要な条件を集めただけでなく、範囲内の値で実際に条件を満たすことも確かめました。",
              "semanticId": "qf01-r3-c3-s08-p09-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s08-m02",
          "type": "marker",
          "kind": "summary",
          "text": "入力xの定義域は0<x<20。両端は含めない。"
        },
        {
          "id": "qf01-r3-c3-s09-m01",
          "type": "marker",
          "kind": "example",
          "text": "出てくる横の長さの範囲を調べる"
        },
        {
          "id": "qf01-r3-c3-s09-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "同じ関係",
              "semanticId": "qf01-r3-c3-s09-p01-part-0"
            },
            {
              "type": "math",
              "latex": "y=20-x",
              "semanticId": "qf01-r3-c3-s09-p01-part-1"
            },
            {
              "type": "text",
              "text": "で、入力は",
              "semanticId": "qf01-r3-c3-s09-p01-part-2"
            },
            {
              "type": "math",
              "latex": "0<x<20",
              "semanticId": "qf01-r3-c3-s09-p01-part-3"
            },
            {
              "type": "text",
              "text": "です。最後に、出力である横の長さyがどの範囲に入るかを調べます。",
              "semanticId": "qf01-r3-c3-s09-p01-part-4"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "横が正という条件は、既に長方形の成立条件として得ています。同じ条件をもう一度求め直さず、出力の下側の条件として使います。",
              "semanticId": "qf01-r3-c3-s09-p02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-f01",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "y>0",
              "semanticId": "qf01-r3-c3-s09-f01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "一方、入力xは正です。20から正の長さを引くので、出力yは",
              "semanticId": "qf01-r3-c3-s09-p03-part-0"
            },
            {
              "type": "text",
              "text": "20より小さい",
              "semanticId": "qf01-r3-c3-s09-p03-part-1"
            },
            {
              "type": "text",
              "text": "と分かります。",
              "semanticId": "qf01-r3-c3-s09-p03-part-2"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-f02",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "y<20",
              "semanticId": "qf01-r3-c3-s09-f02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "下側と上側の条件を合わせ、出力の範囲を一つにまとめます。",
              "semanticId": "qf01-r3-c3-s09-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-f03",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "0<y<20",
              "semanticId": "qf01-r3-c3-s09-f03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p05",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "出力の範囲を値域といいます。定義域では入力x、値域では出力yを見ています。同じ0と20が出てきても、調べている量の役割は区別します。",
              "semanticId": "qf01-r3-c3-s09-p05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p06",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ここまでで、得られる出力がこの範囲に入ることが分かりました。さらに、この範囲の途中の値もすべて実現することを確かめます。ここからの逆対応による確認は作者補足です。",
              "semanticId": "qf01-r3-c3-s09-p06-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p07",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "任意の0<y<20を選び、その出力を作る入力を探します。y=20−xを、今度は入力xについて解きます。",
              "semanticId": "qf01-r3-c3-s09-p07-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-f04",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "x=20-y",
              "semanticId": "qf01-r3-c3-s09-f04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p08",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "y<20なので20−y>0、またy>0なので20−y<20です。作った入力x=20−yは、定義域0<x<20を満たします。",
              "semanticId": "qf01-r3-c3-s09-p08-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-f05",
          "type": "formula",
          "parts": [
            {
              "type": "math",
              "latex": "20-x=20-(20-y)=y",
              "semanticId": "qf01-r3-c3-s09-f05-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-p09",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この入力を使えば、選んだ出力yが実際に得られます。したがって0<y<20のどの値も実現し、値域はこの範囲全体です。",
              "semanticId": "qf01-r3-c3-s09-p09-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c3-s09-m02",
          "type": "marker",
          "kind": "summary",
          "text": "長方形の問を終える。"
        },
        {
          "id": "qf01-r3-c0-s09-m01",
          "type": "marker",
          "kind": "summary",
          "text": "関数の見方を振り返る"
        },
        {
          "id": "qf01-r3-c0-s09-p01",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "関数では、一つの入力を決めると対応する出力がただ一つ決まります。f(x)は入力xに対応する値を表す記号で、入力と出力が等しいという意味ではありません。",
              "semanticId": "qf01-r3-c0-s09-p01-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c0-s09-p02",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "与えられた規則へ数や式を入れるときは、入力全体を元の文字の位置へ入れます。括弧はそのまとまりを保つために使い、途中で必要な部分だけを計算したときも、最後に元の規則へ戻って残った操作まで確かめます。",
              "semanticId": "qf01-r3-c0-s09-p02-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c0-s09-p03",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "状況から関数を作るときは、まず条件が表す関係を読み取ります。長方形では、一周する四辺の和と周40cmを結び、横の長さが縦からどう決まるかを表しました。式の変形は、何を求めたいかという目的に合わせて進めます。",
              "semanticId": "qf01-r3-c0-s09-p03-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c0-s09-p04",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "さらに、使える入力の範囲が定義域、そこから得られる出力の範囲が値域です。長さの条件と境界の値を調べ、必要なら逆に入力を作ることで、示した範囲のすべての値が実現することまで確かめられます。規則・入力・出力・範囲の役割を区別して読むことが、今回の関数の見方です。",
              "semanticId": "qf01-r3-c0-s09-p04-part-0"
            }
          ]
        },
        {
          "id": "qf01-r3-c0-s09-m02",
          "type": "marker",
          "kind": "summary",
          "text": "この単元の本文を終える。"
        },
        {
          "id": "qf01-n01-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n01-answer",
              "semanticId": "qf01-n01-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n02-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n02-answer",
              "semanticId": "qf01-n02-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n03-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n03-answer",
              "semanticId": "qf01-n03-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n04-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n04-answer",
              "semanticId": "qf01-n04-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n04-value-meaning-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n04-value-meaning-answer",
              "semanticId": "qf01-r3-n04-value-meaning-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n05-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n05-answer",
              "semanticId": "qf01-n05-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n05-parenthesis-reason-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n05-parenthesis-reason-answer",
              "semanticId": "qf01-r3-n05-parenthesis-reason-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n06-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n06-answer",
              "semanticId": "qf01-n06-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n07-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n07-answer",
              "semanticId": "qf01-n07-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n08-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n08-answer",
              "semanticId": "qf01-n08-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n09-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n09-answer",
              "semanticId": "qf01-n09-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n10-operation-order-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n10-operation-order-answer",
              "semanticId": "qf01-r3-n10-operation-order-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n10-square-value-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n10-square-value-answer",
              "semanticId": "qf01-r3-n10-square-value-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n10-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n10-answer",
              "semanticId": "qf01-n10-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n11-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n11-answer",
              "semanticId": "qf01-n11-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n12a-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n12a-answer",
              "semanticId": "qf01-n12a-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n12b-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n12b-answer",
              "semanticId": "qf01-n12b-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n12c-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n12c-answer",
              "semanticId": "qf01-n12c-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n12c-constant-product-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n12c-constant-product-answer",
              "semanticId": "qf01-r3-n12c-constant-product-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n12-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n12-answer",
              "semanticId": "qf01-n12-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n13-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n13-answer",
              "semanticId": "qf01-n13-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n14-boundary-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n14-boundary-answer",
              "semanticId": "qf01-r3-n14-boundary-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n14-perimeter-expression-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n14-perimeter-expression-answer",
              "semanticId": "qf01-r3-n14-perimeter-expression-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n14-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n14-answer",
              "semanticId": "qf01-n14-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n15-same-operation-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n15-same-operation-answer",
              "semanticId": "qf01-r3-n15-same-operation-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n15-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n15-answer",
              "semanticId": "qf01-n15-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n16-target-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n16-target-answer",
              "semanticId": "qf01-r3-n16-target-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n16-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n16-answer",
              "semanticId": "qf01-n16-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n17-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n17-answer",
              "semanticId": "qf01-n17-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n18-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n18-answer",
              "semanticId": "qf01-n18-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n19-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n19-answer",
              "semanticId": "qf01-n19-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n19-endpoints-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n19-endpoints-answer",
              "semanticId": "qf01-r3-n19-endpoints-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n21-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n21-answer",
              "semanticId": "qf01-n21-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-n22-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-n22-answer",
              "semanticId": "qf01-n22-answer-slot"
            }
          ]
        },
        {
          "id": "qf01-r3-n22-inverse-answer-registry",
          "type": "paragraph",
          "parts": [
            {
              "type": "choice",
              "itemId": "qf01-r3-n22-inverse-answer",
              "semanticId": "qf01-r3-n22-inverse-answer-slot"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "qf01-n01-answer",
          "label": "1",
          "prompt": "入力2を4倍する積そのもの",
          "answer": "4×2",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "4×2",
            "4+2",
            "2−4"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "strong",
          "hints": [
            "「4倍」は、入力と4との積を作る操作です。",
            "4倍する相手がどの数か、問題文の入力へ戻って確かめます。"
          ]
        },
        {
          "id": "qf01-n02-answer",
          "label": "2",
          "prompt": "規則の最終出力2",
          "answer": "2",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "2",
            "14",
            "−2"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "strong",
          "hints": [
            "8を起点に、6だけ小さい数を考えます。",
            "数直線で8から小さい方へ6進んだ位置を確かめます。"
          ]
        },
        {
          "id": "qf01-n03-answer",
          "label": "3",
          "prompt": "4x−6へ−1全体を代入した右辺全体",
          "answer": "4×(−1)−6",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "4×(−1)−6",
            "4−1−6",
            "4×(−1−6)"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "strong",
          "hints": [
            "元のxの前後にある掛け算と引き算を残します。",
            "負の入力に括弧を付け、規則の最後の−6まで入力へ入れないようにします。"
          ]
        },
        {
          "id": "qf01-n04-answer",
          "label": "4",
          "prompt": "関数値−10",
          "answer": "−10",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "−10",
            "2",
            "10"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "−4から、さらに6小さい数へ進みます。",
            "数直線の−4を起点に、小さい方へ6進んで確かめます。"
          ]
        },
        {
          "id": "qf01-r3-n04-value-meaning-answer",
          "label": "5",
          "answer": "入力−1に対応する出力",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "入力−1に対応する出力",
            "関数の名前fと−1を掛けた値",
            "どの入力でも必ず出てくる同じ数"
          ],
          "prompt": "入力と等しくない値を用いて関数値の意味を読み取る",
          "purpose": "causal-reasoning",
          "scaffoldLevel": "medium",
          "hints": [
            "等式の括弧の内側と、右辺の数の役割を分けます。",
            "前に学んだf(入力)=対応する値という読み方へ戻ります。"
          ]
        },
        {
          "id": "qf01-n05-answer",
          "label": "5",
          "prompt": "4x−6へa−1全体を代入した右辺全体",
          "answer": "4(a−1)−6",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "4(a−1)−6",
            "4a−1−6",
            "4(a−1−6)"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "light",
          "hints": [
            "元の4x−6のxの位置だけを置き換えます。",
            "入力はaだけではなくa−1という一つの式です。規則の最後の−6はその外に残します。"
          ]
        },
        {
          "id": "qf01-r3-n05-parenthesis-reason-answer",
          "label": "7",
          "answer": "入力全体に4を掛けることを表すため",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "入力全体に4を掛けることを表すため",
            "最後の−6にも4を掛けるため",
            "式の意味を変えずにaだけを4倍するため"
          ],
          "prompt": "自分で構成した代入式の括弧を入力のまとまりと結び付けて説明する",
          "purpose": "causal-reasoning",
          "scaffoldLevel": "medium",
          "hints": [
            "元の規則4x−6で、4が掛かっていた対象を確認します。",
            "今回xの位置へ入れた一まとまりがどこからどこまでか、問題の入力へ戻ります。"
          ]
        },
        {
          "id": "qf01-n06-answer",
          "label": "6",
          "prompt": "部分式4(a−1)の展開全体",
          "answer": "4a−4",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "4a−4",
            "4a−1",
            "4a+4"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "括弧の中の各項に4を掛けます。",
            "4×aと4×(−1)を別々に考えてから並べます。"
          ]
        },
        {
          "id": "qf01-n07-answer",
          "label": "7",
          "prompt": "最終関数値4a−10",
          "answer": "4a−10",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "4a−10",
            "4a+2",
            "4a−2"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "4aを変えず、残った二つの定数の和を計算します。",
            "−4からさらに6小さくする操作です。"
          ]
        },
        {
          "id": "qf01-n08-answer",
          "label": "8",
          "prompt": "x²−1へ−1全体を代入した右辺全体",
          "answer": "(−1)²−1",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "(−1)²−1",
            "−1²−1",
            "(−1−1)²"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "strong",
          "hints": [
            "x²のxが二つあると考え、それぞれに入力を入れます。",
            "二乗する入力の負号と、二乗の外にある引き算を分けます。"
          ]
        },
        {
          "id": "qf01-n09-answer",
          "label": "9",
          "prompt": "新しい規則の最終出力0",
          "answer": "0",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "0",
            "−2",
            "1"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "平方の計算が終わった後にも、規則の−1が残っています。",
            "得た1から1を引きます。"
          ]
        },
        {
          "id": "qf01-r3-n10-operation-order-answer",
          "label": "12",
          "answer": "2を二乗する",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "2を二乗する",
            "2から1を引く",
            "2−1全体を二乗する"
          ],
          "prompt": "既習の規則を別の入力で使う計算順を選ぶ",
          "purpose": "causal-reasoning",
          "scaffoldLevel": "light",
          "hints": [
            "元の式の二乗がどの部分に付いているか見ます。",
            "先ほど負の数を代入したとき、入力を二つ掛けた後に外側の引き算を行った順序へ戻ります。"
          ]
        },
        {
          "id": "qf01-r3-n10-square-value-answer",
          "label": "13",
          "answer": "4",
          "acceptedAnswers": [],
          "answerType": "formula",
          "choices": [
            "4",
            "−4",
            "1"
          ],
          "prompt": "選んだ計算順に従って平方の値を自分で計算する",
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "同じ入力を二つ掛けます。",
            "2×2を、2を二つ合わせる積として計算します。"
          ]
        },
        {
          "id": "qf01-n10-answer",
          "label": "10",
          "prompt": "x²−1でのf(2)の最終値3",
          "answer": "3",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "3",
            "1",
            "−3"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "直前に自分で求めた平方の値を使います。",
            "4を起点として、1だけ小さくします。"
          ]
        },
        {
          "id": "qf01-n11-answer",
          "label": "11",
          "prompt": "x²−1へa−1全体を代入した右辺全体",
          "answer": "(a−1)²−1",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "(a−1)²−1",
            "a²−1−1",
            "(a−1)²"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "x²の対象と、外側の−1を分けます。",
            "二つのxの位置に同じ入力を入れると考えます。"
          ]
        },
        {
          "id": "qf01-n12a-answer",
          "label": "12",
          "prompt": "分配後の負の項全体−1(a−1)",
          "answer": "−1(a−1)",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "−1(a−1)",
            "+(a−1)",
            "−1(a+1)"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "strong",
          "hints": [
            "最初の括弧の二つ目の項も、符号ごと取り出します。",
            "(A+B)C=AC+BCに対応させ、二つ目の項に当たるものを見ます。"
          ]
        },
        {
          "id": "qf01-n12b-answer",
          "label": "13",
          "prompt": "a(a−1)の展開全体a²−a",
          "answer": "a²−a",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "a²−a",
            "a²−1",
            "a²+a"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "a×aとa×(−1)を別々に計算します。",
            "同じ文字二つの積と、aに負の数を掛けた積の符号を分けます。"
          ]
        },
        {
          "id": "qf01-n12c-answer",
          "label": "14",
          "prompt": "−1(a−1)の展開全体−a+1",
          "answer": "−a+1",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "−a+1",
            "−a−1",
            "a−1"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "括弧の二つの項に、それぞれ−1を掛けます。",
            "文字を含む積と、定数どうしの積を分け、負号の組合せを確かめます。"
          ]
        },
        {
          "id": "qf01-r3-n12c-constant-product-answer",
          "label": "19",
          "answer": "括弧の外の−1と、括弧の中の−1との積",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "括弧の外の−1と、括弧の中の−1との積",
            "括弧の外の−1と、括弧の中のaとの積",
            "aとaとの積"
          ],
          "prompt": "分配の結果の定数項を、それを生んだ部分積へ対応付ける",
          "purpose": "causal-reasoning",
          "scaffoldLevel": "medium",
          "hints": [
            "分配の各部分積が、文字の項と定数項のどちらを作るか見ます。",
            "定数項の出どころを探すので、aを含まない項どうしの組を調べます。"
          ]
        },
        {
          "id": "qf01-n12-answer",
          "label": "15",
          "prompt": "中央のaの係数−2そのもの",
          "answer": "−2",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "−2",
            "−1",
            "2"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "−aは係数−1とaの積です。",
            "係数だけを足し、文字aは一つ残します。"
          ]
        },
        {
          "id": "qf01-n13-answer",
          "label": "16",
          "prompt": "元の関数に戻った最終式a²−2a",
          "answer": "a²−2a",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "a²−2a",
            "a²−2a+2",
            "a²−1"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "light",
          "hints": [
            "親の式の、平方の外側に残した操作を確認します。",
            "定数+1と外側の−1を合わせ、文字の項は変えません。"
          ]
        },
        {
          "id": "qf01-r3-n14-boundary-answer",
          "label": "22",
          "answer": "四辺すべての長さ",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "四辺すべての長さ",
            "縦と横の二辺だけの長さ",
            "縦と横の長さの積"
          ],
          "prompt": "教わった周の意味を図の経路へ適用する",
          "purpose": "causal-reasoning",
          "scaffoldLevel": "strong",
          "hints": [
            "図の出発点へ戻るまで、指で周りをたどります。",
            "左の辺から下、右、上へと進み、まだ通っていない辺があるか確かめます。"
          ]
        },
        {
          "id": "qf01-r3-n14-perimeter-expression-answer",
          "label": "23",
          "answer": "2x+2y",
          "acceptedAnswers": [],
          "answerType": "formula",
          "choices": [
            "2x+2y",
            "x+y",
            "xy"
          ],
          "prompt": "図に基づく四辺の和を同類項で整理して周長式を作る",
          "purpose": "representation-link",
          "scaffoldLevel": "strong",
          "hints": [
            "足し算の式に同じ文字がそれぞれ何回出てくるか見ます。",
            "順序を入れ替えてxの項どうし、yの項どうしを隣り合わせにできます。"
          ]
        },
        {
          "id": "qf01-n14-answer",
          "label": "17",
          "prompt": "長方形の周の関係式全体2x+2y=40",
          "answer": "2x+2y=40",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "2x+2y=40",
            "xy=40",
            "x+y=40"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "周長を表す式と、問題で与えられた値を等しいと置きます。",
            "面積を作り直さず、直前に自分で得た一周分の式を使います。"
          ]
        },
        {
          "id": "qf01-r3-n15-same-operation-answer",
          "label": "25",
          "answer": "両辺を2で割る",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "両辺を2で割る",
            "左辺だけを2で割る",
            "両辺から2を引く"
          ],
          "prompt": "同値な等式操作を、共通係数をなくす目的で選ぶ",
          "purpose": "causal-reasoning",
          "scaffoldLevel": "strong",
          "hints": [
            "両辺に共通している因数を、逆の計算で取り除くことを考えます。",
            "掛け算を打ち消す操作を選び、それを等号の両側へ行います。"
          ]
        },
        {
          "id": "qf01-n15-answer",
          "label": "18",
          "prompt": "2で割った関係式全体x+y=20",
          "answer": "x+y=20",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "x+y=20",
            "x+y=40",
            "x+y=80"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "左辺だけでなく、等号の反対側にも同じ割り算をします。",
            "各項の係数と右辺の数を、同じ数で割って考えます。"
          ]
        },
        {
          "id": "qf01-r3-n16-target-answer",
          "label": "27",
          "answer": "y",
          "acceptedAnswers": [],
          "answerType": "formula",
          "choices": [
            "y",
            "x",
            "x+y"
          ],
          "prompt": "問題の目的に合わせ、左辺へ残す量の記号を選ぶ",
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "問題の「求めるもの」と、図の文字の対応へ戻ります。",
            "横を縦の式で表すので、横に割り当てた記号を左辺へ残します。"
          ]
        },
        {
          "id": "qf01-n16-answer",
          "label": "19",
          "prompt": "yについて解いた関係式全体y=20−x",
          "answer": "y=20−x",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "y=20−x",
            "y=x−20",
            "y=20+x"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "medium",
          "hints": [
            "左辺で同じxを打ち消す操作を、右辺にも行います。",
            "右辺は元の20からxを引いた順番を保ちます。"
          ]
        },
        {
          "id": "qf01-n17-answer",
          "label": "20",
          "prompt": "両方の辺が正という条件全体x>0かつy>0",
          "answer": "x>0かつy>0",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "x>0かつy>0",
            "x≥0かつy≥0",
            "x>0だけでよい"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "strong",
          "hints": [
            "二つの辺のそれぞれが長方形を作れる長さかを考えます。",
            "0や負の値を辺の長さにできるか、図の意味へ戻って確認します。"
          ]
        },
        {
          "id": "qf01-n18-answer",
          "label": "21",
          "prompt": "横が正となるxの範囲全体x<20",
          "answer": "x<20",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "x<20",
            "x>20",
            "x≤20"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "light",
          "hints": [
            "20−xが正である条件を、xの大きさについて読み替えます。",
            "両辺にxを足すとき、不等式の向きは変わりません。"
          ]
        },
        {
          "id": "qf01-n19-answer",
          "label": "22",
          "prompt": "入力xの共通範囲0<x<20",
          "answer": "0<x<20",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "0<x<20",
            "0≤x≤20",
            "x<20だけ"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "light",
          "hints": [
            "下側と上側の二つの条件が、同時に残る形を探します。",
            "候補に入っている値が、元のx>0とx<20の両方を満たすか調べます。"
          ]
        },
        {
          "id": "qf01-r3-n19-endpoints-answer",
          "label": "32",
          "answer": "含めない",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "含めない",
            "含める",
            "0だけ含める"
          ],
          "prompt": "初めて完成した入力範囲を日本語で解釈し、図形の成立へ結ぶ",
          "purpose": "causal-reasoning",
          "scaffoldLevel": "medium",
          "hints": [
            "等号の付かない不等号と、等号の付く不等号の違いを確かめます。",
            "0をx>0へ、20をx<20へそれぞれ入れて、元の条件を満たすか調べます。"
          ]
        },
        {
          "id": "qf01-n21-answer",
          "label": "24",
          "prompt": "20と比較した出力の大きさを表す語句全体20より小さい",
          "answer": "20より小さい",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "20より小さい",
            "20に等しい",
            "20より大きい"
          ],
          "purpose": "causal-reasoning",
          "scaffoldLevel": "medium",
          "hints": [
            "20に正の数を足す場合と、引く場合を比べます。",
            "xは0ではなく正です。20からその分だけ小さくなることを考えます。"
          ]
        },
        {
          "id": "qf01-n22-answer",
          "label": "25",
          "prompt": "出力yの範囲全体0<y<20",
          "answer": "0<y<20",
          "answerType": "text",
          "acceptedAnswers": [],
          "choices": [
            "0<y<20",
            "0<x<20",
            "0≤y≤20"
          ],
          "purpose": "representation-link",
          "scaffoldLevel": "light",
          "hints": [
            "今まとめるのは入力ではなく、出力についての二つの条件です。",
            "候補に入る値がy>0とy<20の両方を満たすか確かめます。"
          ]
        },
        {
          "id": "qf01-r3-n22-inverse-answer",
          "label": "35",
          "answer": "x=20−y",
          "acceptedAnswers": [],
          "answerType": "formula",
          "choices": [
            "x=20−y",
            "x=20+y",
            "x=y−20"
          ],
          "prompt": "任意の許された出力から入力を作り、値域の十分性を確かめる",
          "purpose": "representation-link",
          "scaffoldLevel": "light",
          "hints": [
            "両辺にxを足してから、両辺からyを引くと、xを単独にできます。",
            "等しい関係を保ったまま、求めたい量を変える操作です。横の長さを単独にしたときの考え方を使います。"
          ]
        }
      ]
    }
  ],
  "requiredInteractionRefs": [
    "qf01-n01-answer",
    "qf01-n02-answer",
    "qf01-n03-answer",
    "qf01-n04-answer",
    "qf01-r3-n04-value-meaning-answer",
    "qf01-n05-answer",
    "qf01-r3-n05-parenthesis-reason-answer",
    "qf01-n06-answer",
    "qf01-n07-answer",
    "qf01-n08-answer",
    "qf01-n09-answer",
    "qf01-r3-n10-operation-order-answer",
    "qf01-r3-n10-square-value-answer",
    "qf01-n10-answer",
    "qf01-n11-answer",
    "qf01-n12a-answer",
    "qf01-n12b-answer",
    "qf01-n12c-answer",
    "qf01-r3-n12c-constant-product-answer",
    "qf01-n12-answer",
    "qf01-n13-answer",
    "qf01-r3-n14-boundary-answer",
    "qf01-r3-n14-perimeter-expression-answer",
    "qf01-n14-answer",
    "qf01-r3-n15-same-operation-answer",
    "qf01-n15-answer",
    "qf01-r3-n16-target-answer",
    "qf01-n16-answer",
    "qf01-n17-answer",
    "qf01-n18-answer",
    "qf01-n19-answer",
    "qf01-r3-n19-endpoints-answer",
    "qf01-n21-answer",
    "qf01-n22-answer",
    "qf01-r3-n22-inverse-answer"
  ]
}

export const mathQuadraticQF01Revision3Unit = validateTextbookUnits([qf01Revision3Source])[0]
export const qf01Revision3GuidedPresentation = presentation
export const qf01ReadingPresentation = readingPresentation
export const qf01Revision2Archive = revision2Archive
// 旧版はarchiveの原bytesから復元。r3の保存回答・完了判定には用いない。
export const qf01Revision2Unit = validateTextbookUnits([revision2Archive.unit])[0]
export const qf01Revision2GuidedPresentation = revision2Archive.presentation
export const mathQuadraticQF01Unit = qf01Revision2Unit
export const qf01GuidedPresentation = qf01Revision2GuidedPresentation
function historicalTransformation(which: keyof typeof revision2Archive.transformationExports): TransformationReading {
  const ref = revision2Archive.transformationExports[which]
  const original = revision2Archive.sources['qf01Lesson.ts'].utf8
  return JSON.parse(original.slice(ref.startUTF16, ref.endUTF16)) as TransformationReading
}
export const qf01Revision2TransformationPresentation = historicalTransformation('qf01TransformationPresentation')
export const qf01Revision2PilotTransformationPresentation = historicalTransformation('qf01PilotTransformationPresentation')
// 既存exportは旧r2の歴史alias。新r3 rendererはqf01ReadingPresentationを使う。
export const qf01TransformationPresentation = qf01Revision2TransformationPresentation
export const qf01PilotTransformationPresentation = qf01Revision2PilotTransformationPresentation
