import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawMathCountingC01Unit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c01",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C01",
    "orderInChapter": 1,
    "sourcePages": [
      16,
      17,
      18
    ]
  },
  "title": "集合と要素の個数",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.16–18",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "二つの集まりをまとめたとき、同じ要素を何回数えたかを確かめる。",
    "二つの条件を集合図に表して、必要な領域の要素を数える。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "01",
      "title": "集合と要素の個数",
      "role": "concept",
      "figures": [
        {
          "id": "c01-figure-01",
          "src": "/assets/math/textbook/counting/c01/f1-rosters.svg",
          "caption": "読書会と工作会の名簿",
          "alt": "読書会はA、B、C、D、E、F、G。工作会はE、F、G、H、I、J。",
          "overlays": []
        },
        {
          "id": "c01-figure-02",
          "src": "/assets/math/textbook/counting/c01/f1-common.svg",
          "caption": "両方の名簿に載っている人",
          "alt": "二枚の名簿の両方でE、F、Gに下線がある。",
          "overlays": []
        },
        {
          "id": "c01-figure-03",
          "src": "/assets/math/textbook/counting/c01/f2-members.svg",
          "caption": "二つの輪に入る人",
          "alt": "全体は12人。読書会だけにA〜D、両方にE〜G、工作会だけにH〜J。外側は空欄。",
          "overlays": []
        },
        {
          "id": "c01-figure-04",
          "src": "/assets/math/textbook/counting/c01/f2-counts.svg",
          "caption": "領域ごとの人数",
          "alt": "読書会だけ4人、両方3人、工作会だけ3人。",
          "overlays": []
        },
        {
          "id": "c01-figure-05",
          "src": "/assets/math/textbook/counting/c01/f2-exactly-one.svg",
          "caption": "ちょうど一つの会に申し込んだ人",
          "alt": "読書会だけ4人と工作会だけ3人の領域が強調されている。",
          "overlays": []
        },
        {
          "id": "c01-figure-06",
          "src": "/assets/math/textbook/counting/c01/f2-neither.svg",
          "caption": "どちらにも申し込まなかった人",
          "alt": "二つの輪の外側にKとLがいる。",
          "overlays": []
        },
        {
          "id": "c01-figure-07",
          "src": "/assets/math/textbook/counting/c01/f3-clubs.svg",
          "caption": "部活動の人数",
          "alt": "学年全体20人。美術部12人、科学部9人。外側は3人で、重なりは空欄。",
          "overlays": []
        },
        {
          "id": "c01-figure-08",
          "src": "/assets/math/textbook/counting/c01/f3-clubs-both.svg",
          "caption": "両方の部に入っている人数",
          "alt": "学年全体20人、美術部12人、科学部9人、外側3人。重なりに4人。",
          "overlays": []
        },
        {
          "id": "c01-figure-09",
          "src": "/assets/math/textbook/counting/c01/f4-multiples.svg",
          "caption": "倍数を表す二つの輪",
          "alt": "全体は1から24まで。左の輪は2の倍数、右の輪は3の倍数。領域の個数は空欄。",
          "overlays": []
        },
        {
          "id": "c01-figure-10",
          "src": "/assets/math/textbook/counting/c01/f4-multiples-neither.svg",
          "caption": "どちらの倍数でもない領域",
          "alt": "二つの輪の外側を強調している。領域の個数は空欄。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c01-screen-1",
          "type": "heading",
          "text": "二枚の名簿を合わせる"
        },
        {
          "id": "c01-01-intro-1",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "12人のクラスで、放課後の読書会と工作会の参加者を募りました。両方に申し込んだ人もいます。どちらか一つ以上に申し込んだ人は、全部で何人でしょうか。",
              "semanticId": "c01-01-intro-1-p1"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-01",
          "id": "c01-figure-01-block"
        },
        {
          "id": "c01-01-intro-2",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "読書会に申し込んだ人の集合を ",
              "semanticId": "c01-01-intro-2-p1"
            },
            {
              "type": "math",
              "latex": "R",
              "semanticId": "c01-01-intro-2-p2"
            },
            {
              "type": "text",
              "text": "、工作会に申し込んだ人の集合を ",
              "semanticId": "c01-01-intro-2-p3"
            },
            {
              "type": "math",
              "latex": "W",
              "semanticId": "c01-01-intro-2-p4"
            },
            {
              "type": "text",
              "text": " とします。集合に入っている一人ずつが",
              "semanticId": "c01-01-intro-2-p5"
            },
            {
              "type": "term",
              "text": "要素",
              "semanticId": "c01-01-intro-2-p6",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "です。要素の個数を ",
              "semanticId": "c01-01-intro-2-p7"
            },
            {
              "type": "math",
              "latex": "n(R)",
              "semanticId": "c01-01-intro-2-p8"
            },
            {
              "type": "text",
              "text": " のように書くと、この名簿では ",
              "semanticId": "c01-01-intro-2-p9"
            },
            {
              "type": "math",
              "latex": "n(R)=7",
              "semanticId": "c01-01-intro-2-p10"
            },
            {
              "type": "text",
              "text": "、",
              "semanticId": "c01-01-intro-2-p11"
            },
            {
              "type": "math",
              "latex": "n(W)=6",
              "semanticId": "c01-01-intro-2-p12"
            },
            {
              "type": "text",
              "text": " です。",
              "semanticId": "c01-01-intro-2-p13"
            }
          ]
        },
        {
          "id": "c01-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "2枚の名簿に両方載っている人は",
              "semanticId": "c01-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c01-01",
              "semanticId": "c01-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c01-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c01-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "E、F、Gは両方に載っています。両方に属する人の集合を",
              "semanticId": "c01-01-after-p1"
            },
            {
              "type": "term",
              "text": "共通部分",
              "semanticId": "c01-01-after-p2",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "といい、",
              "semanticId": "c01-01-after-p3"
            },
            {
              "type": "math",
              "latex": "R\\cap W",
              "semanticId": "c01-01-after-p4"
            },
            {
              "type": "text",
              "text": " と書きます。",
              "semanticId": "c01-01-after-p5"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-02",
          "id": "c01-figure-02-block"
        },
        {
          "id": "c01-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "名簿の人数を ",
              "semanticId": "c01-02-prompt-p1"
            },
            {
              "type": "math",
              "latex": "7+6",
              "semanticId": "c01-02-prompt-p2"
            },
            {
              "type": "text",
              "text": " と足すと、Eさんは",
              "semanticId": "c01-02-prompt-p3"
            },
            {
              "type": "choice",
              "itemId": "c01-02",
              "semanticId": "c01-02-prompt-p4"
            },
            {
              "type": "text",
              "text": "回数えられます。",
              "semanticId": "c01-02-prompt-p5"
            }
          ]
        },
        {
          "id": "c01-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "Eさんは読書会で1回、工作会でも1回です。FさんとGさんも同じです。",
              "semanticId": "c01-02-after-p1"
            }
          ]
        },
        {
          "id": "c01-screen-2",
          "type": "heading",
          "text": "余分な分だけ引く"
        },
        {
          "id": "c01-03-intro-1",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どちらか一つ以上に申し込んだ人を集めた集合を",
              "semanticId": "c01-03-intro-1-p1"
            },
            {
              "type": "term",
              "text": "和集合",
              "semanticId": "c01-03-intro-1-p2",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "といい、",
              "semanticId": "c01-03-intro-1-p3"
            },
            {
              "type": "math",
              "latex": "R\\cup W",
              "semanticId": "c01-03-intro-1-p4"
            },
            {
              "type": "text",
              "text": " と書きます。数えたいのは名簿に載った回数ではなく、申し込んだ人の人数です。",
              "semanticId": "c01-03-intro-1-p5"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-03",
          "id": "c01-figure-03-block"
        },
        {
          "id": "c01-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "二つの名簿の人数を足すと13になります。E・F・Gを1人につき1回だけ数えるには、この13から",
              "semanticId": "c01-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c01-03",
              "semanticId": "c01-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "を引けばよいです。",
              "semanticId": "c01-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c01-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "3人からそれぞれ余分な1回を取り除きます。共通部分にいる人も、1回ずつは残ります。",
              "semanticId": "c01-03-after-p1"
            }
          ]
        },
        {
          "id": "c01-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どちらか一つ以上に申し込んだのは、",
              "semanticId": "c01-04-prompt-p1"
            },
            {
              "type": "math",
              "latex": "n(R\\cup W)=7+6-3=",
              "semanticId": "c01-04-prompt-p2"
            },
            {
              "type": "choice",
              "itemId": "c01-04",
              "semanticId": "c01-04-prompt-p3"
            },
            {
              "type": "text",
              "text": "人です。",
              "semanticId": "c01-04-prompt-p4"
            }
          ]
        },
        {
          "id": "c01-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "10人です。人数が変わっても、重なる人を1回分引く考え方は同じなので、",
              "semanticId": "c01-04-after-p1"
            },
            {
              "type": "math",
              "latex": "n(R\\cup W)=n(R)+n(W)-n(R\\cap W)",
              "semanticId": "c01-04-after-p2"
            },
            {
              "type": "text",
              "text": " と表せます。",
              "semanticId": "c01-04-after-p3"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-04",
          "id": "c01-figure-04-block"
        },
        {
          "id": "c01-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ちょうど一つだけに申し込んだのは",
              "semanticId": "c01-05-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c01-05",
              "semanticId": "c01-05-prompt-p2"
            },
            {
              "type": "text",
              "text": "人です。",
              "semanticId": "c01-05-prompt-p3"
            }
          ]
        },
        {
          "id": "c01-05-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "10人のうち、両方に申し込んだ3人を除くと7人です。",
              "semanticId": "c01-05-after-p1"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-05",
          "id": "c01-figure-05-block"
        },
        {
          "id": "c01-screen-3",
          "type": "heading",
          "text": "どちらにも申し込まなかった人"
        },
        {
          "id": "c01-06-intro-1",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "今度は、二つの輪のどちらにも入らない人を数えましょう。クラスの12人を全体集合 ",
              "semanticId": "c01-06-intro-1-p1"
            },
            {
              "type": "math",
              "latex": "U",
              "semanticId": "c01-06-intro-1-p2"
            },
            {
              "type": "text",
              "text": " とします。",
              "semanticId": "c01-06-intro-1-p3"
            }
          ]
        },
        {
          "id": "c01-06-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "輪の外にいる人数は ",
              "semanticId": "c01-06-prompt-p1"
            },
            {
              "type": "math",
              "latex": "12-",
              "semanticId": "c01-06-prompt-p2"
            },
            {
              "type": "choice",
              "itemId": "c01-06",
              "semanticId": "c01-06-prompt-p3"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c01-06-prompt-p4"
            }
          ]
        },
        {
          "id": "c01-06-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どちらかに申し込んだ10人を引くと2人です。図の外側にKさんとLさんが入ります。全体集合 ",
              "semanticId": "c01-06-after-p1"
            },
            {
              "type": "math",
              "latex": "U",
              "semanticId": "c01-06-after-p2"
            },
            {
              "type": "text",
              "text": " の中で、ある集合 ",
              "semanticId": "c01-06-after-p3"
            },
            {
              "type": "math",
              "latex": "A",
              "semanticId": "c01-06-after-p4"
            },
            {
              "type": "text",
              "text": " に入っていない要素を集めた集合を、",
              "semanticId": "c01-06-after-p5"
            },
            {
              "type": "math",
              "latex": "A",
              "semanticId": "c01-06-after-p6"
            },
            {
              "type": "text",
              "text": " の",
              "semanticId": "c01-06-after-p7"
            },
            {
              "type": "term",
              "text": "補集合",
              "semanticId": "c01-06-after-p8",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "といい、",
              "semanticId": "c01-06-after-p9"
            },
            {
              "type": "math",
              "latex": "\\overline A",
              "semanticId": "c01-06-after-p10"
            },
            {
              "type": "text",
              "text": " と書きます。",
              "semanticId": "c01-06-after-p11"
            },
            {
              "type": "math",
              "latex": "U",
              "semanticId": "c01-06-after-p12"
            },
            {
              "type": "text",
              "text": " が有限集合なら、",
              "semanticId": "c01-06-after-p13"
            },
            {
              "type": "math",
              "latex": "n(\\overline A)=n(U)-n(A)",
              "semanticId": "c01-06-after-p14"
            },
            {
              "type": "text",
              "text": " です。この図では、",
              "semanticId": "c01-06-after-p15"
            },
            {
              "type": "math",
              "latex": "A",
              "semanticId": "c01-06-after-p16"
            },
            {
              "type": "text",
              "text": " に当たるのが ",
              "semanticId": "c01-06-after-p17"
            },
            {
              "type": "math",
              "latex": "R\\cup W",
              "semanticId": "c01-06-after-p18"
            },
            {
              "type": "text",
              "text": " です。",
              "semanticId": "c01-06-after-p19"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-06",
          "id": "c01-figure-06-block"
        },
        {
          "id": "c01-07-intro-1",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "今の二枚の名簿では、申し込まなかった人も、両方に申し込んだ人もいました。どちらかの領域が空になることもあります。",
              "semanticId": "c01-07-intro-1-p1"
            }
          ]
        },
        {
          "id": "c01-07-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "別の日は、読書会と工作会のどちらか一つにだけ申し込めます。この日の ",
              "semanticId": "c01-07-prompt-p1"
            },
            {
              "type": "math",
              "latex": "n(R\\cap W)",
              "semanticId": "c01-07-prompt-p2"
            },
            {
              "type": "text",
              "text": " は",
              "semanticId": "c01-07-prompt-p3"
            },
            {
              "type": "choice",
              "itemId": "c01-07",
              "semanticId": "c01-07-prompt-p4"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c01-07-prompt-p5"
            }
          ]
        },
        {
          "id": "c01-07-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "0です。要素が一つもない集合を",
              "semanticId": "c01-07-after-p1"
            },
            {
              "type": "term",
              "text": "空集合",
              "semanticId": "c01-07-after-p2",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "といい、",
              "semanticId": "c01-07-after-p3"
            },
            {
              "type": "math",
              "latex": "\\varnothing",
              "semanticId": "c01-07-after-p4"
            },
            {
              "type": "text",
              "text": " と書きます。",
              "semanticId": "c01-07-after-p5"
            },
            {
              "type": "math",
              "latex": "n(\\varnothing)=0",
              "semanticId": "c01-07-after-p6"
            },
            {
              "type": "text",
              "text": " です。重ならない場合は、和集合を求めるときに引く人数が0になります。",
              "semanticId": "c01-07-after-p7"
            }
          ]
        },
        {
          "id": "c01-08-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "クラス12人のように要素を数え終えられる集合を",
              "semanticId": "c01-08-prompt-p1"
            },
            {
              "type": "term",
              "text": "有限集合",
              "semanticId": "c01-08-prompt-p2",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "といいます。正の整数全体 ",
              "semanticId": "c01-08-prompt-p3"
            },
            {
              "type": "math",
              "latex": "1,2,3,\\ldots",
              "semanticId": "c01-08-prompt-p4"
            },
            {
              "type": "text",
              "text": " を数えると",
              "semanticId": "c01-08-prompt-p5"
            },
            {
              "type": "choice",
              "itemId": "c01-08",
              "semanticId": "c01-08-prompt-p6"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c01-08-prompt-p7"
            }
          ]
        },
        {
          "id": "c01-08-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "このように要素が無限にある集合を",
              "semanticId": "c01-08-after-p1"
            },
            {
              "type": "term",
              "text": "無限集合",
              "semanticId": "c01-08-after-p2",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "といいます。この単元で人数や個数を求める計算には有限集合を使います。",
              "semanticId": "c01-08-after-p3"
            }
          ]
        },
        {
          "id": "c01-screen-4",
          "type": "heading",
          "text": "どちらにも入らない人数から考える"
        },
        {
          "id": "c01-09-intro-1",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "20人の学年で、美術部に入っている人は12人、科学部に入っている人は9人です。どちらの部にも入っていない人は3人です。両方の部に入っている人は何人でしょうか。",
              "semanticId": "c01-09-intro-1-p1"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-07",
          "id": "c01-figure-07-block"
        },
        {
          "id": "c01-09-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どちらか一方以上の部に入っている人は",
              "semanticId": "c01-09-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c01-09",
              "semanticId": "c01-09-prompt-p2"
            },
            {
              "type": "text",
              "text": "人です。",
              "semanticId": "c01-09-prompt-p3"
            }
          ]
        },
        {
          "id": "c01-09-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "20-3=17",
              "semanticId": "c01-09-after-p1"
            },
            {
              "type": "text",
              "text": " 人です。二つの輪の内側すべてを合わせた人数です。",
              "semanticId": "c01-09-after-p2"
            }
          ]
        },
        {
          "id": "c01-10-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "両方の部に入っている人は",
              "semanticId": "c01-10-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c01-10",
              "semanticId": "c01-10-prompt-p2"
            },
            {
              "type": "text",
              "text": "人です。",
              "semanticId": "c01-10-prompt-p3"
            }
          ]
        },
        {
          "id": "c01-10-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "部員数を足すと、両方に入っている人を1人につき1回余分に数えます。その余分が ",
              "semanticId": "c01-10-after-p1"
            },
            {
              "type": "math",
              "latex": "12+9-17=4",
              "semanticId": "c01-10-after-p2"
            },
            {
              "type": "text",
              "text": " 人分です。両方に入っている人は4人です。",
              "semanticId": "c01-10-after-p3"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-08",
          "id": "c01-figure-08-block"
        },
        {
          "id": "c01-screen-5",
          "type": "heading",
          "text": "「または」と「かつ」で条件を読む"
        },
        {
          "id": "c01-11-intro-1",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1から24までの整数を全体集合とします。2の倍数の集合を ",
              "semanticId": "c01-11-intro-1-p1"
            },
            {
              "type": "math",
              "latex": "A",
              "semanticId": "c01-11-intro-1-p2"
            },
            {
              "type": "text",
              "text": "、3の倍数の集合を ",
              "semanticId": "c01-11-intro-1-p3"
            },
            {
              "type": "math",
              "latex": "B",
              "semanticId": "c01-11-intro-1-p4"
            },
            {
              "type": "text",
              "text": " とします。2の倍数でも3の倍数でもない数は、集合の図のどこに入るでしょうか。",
              "semanticId": "c01-11-intro-1-p5"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-09",
          "id": "c01-figure-09-block"
        },
        {
          "id": "c01-11-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "2の倍数でも3の倍数でもない数は",
              "semanticId": "c01-11-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c01-11",
              "semanticId": "c01-11-prompt-p2"
            },
            {
              "type": "text",
              "text": "に入ります。",
              "semanticId": "c01-11-prompt-p3"
            }
          ]
        },
        {
          "id": "c01-11-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "二つの輪の外側です。その数は「2の倍数ではない」にも「3の倍数ではない」にも当てはまります。この二条件は「かつ」で結びます。集合の記号では ",
              "semanticId": "c01-11-after-p1"
            },
            {
              "type": "math",
              "latex": "\\overline{A\\cup B}=\\overline A\\cap\\overline B",
              "semanticId": "c01-11-after-p2"
            },
            {
              "type": "text",
              "text": " と書けます。これが",
              "semanticId": "c01-11-after-p3"
            },
            {
              "type": "term",
              "text": "ド・モルガンの法則",
              "semanticId": "c01-11-after-p4",
              "usage": "first_definition"
            },
            {
              "type": "text",
              "text": "の一つです。",
              "semanticId": "c01-11-after-p5"
            }
          ]
        },
        {
          "type": "figure",
          "figureId": "c01-figure-10",
          "id": "c01-figure-10-block"
        },
        {
          "id": "c01-12-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "2と3の両方の倍数は6の倍数です。",
              "semanticId": "c01-12-prompt-p1"
            },
            {
              "type": "math",
              "latex": "n(A)=12",
              "semanticId": "c01-12-prompt-p2"
            },
            {
              "type": "text",
              "text": "、",
              "semanticId": "c01-12-prompt-p3"
            },
            {
              "type": "math",
              "latex": "n(B)=8",
              "semanticId": "c01-12-prompt-p4"
            },
            {
              "type": "text",
              "text": "、",
              "semanticId": "c01-12-prompt-p5"
            },
            {
              "type": "math",
              "latex": "n(A\\cap B)=4",
              "semanticId": "c01-12-prompt-p6"
            },
            {
              "type": "text",
              "text": " のとき、どちらの倍数でもない数は",
              "semanticId": "c01-12-prompt-p7"
            },
            {
              "type": "choice",
              "itemId": "c01-12",
              "semanticId": "c01-12-prompt-p8"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c01-12-prompt-p9"
            }
          ]
        },
        {
          "id": "c01-12-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1から24までには、2の倍数が ",
              "semanticId": "c01-12-after-p1"
            },
            {
              "type": "math",
              "latex": "24\\div2=12",
              "semanticId": "c01-12-after-p2"
            },
            {
              "type": "text",
              "text": " 個、3の倍数が ",
              "semanticId": "c01-12-after-p3"
            },
            {
              "type": "math",
              "latex": "24\\div3=8",
              "semanticId": "c01-12-after-p4"
            },
            {
              "type": "text",
              "text": " 個あります。2と3の最小公倍数は6なので、「2の倍数",
              "semanticId": "c01-12-after-p5"
            },
            {
              "type": "term",
              "text": "かつ",
              "semanticId": "c01-12-after-p6",
              "usage": "ordinary"
            },
            {
              "type": "text",
              "text": "3の倍数」は ",
              "semanticId": "c01-12-after-p7"
            },
            {
              "type": "math",
              "latex": "24\\div6=4",
              "semanticId": "c01-12-after-p8"
            },
            {
              "type": "text",
              "text": " 個です。「2の倍数",
              "semanticId": "c01-12-after-p9"
            },
            {
              "type": "term",
              "text": "または",
              "semanticId": "c01-12-after-p10",
              "usage": "ordinary"
            },
            {
              "type": "text",
              "text": "3の倍数」は、共通の4個を1回分引いて ",
              "semanticId": "c01-12-after-p11"
            },
            {
              "type": "math",
              "latex": "12+8-4=16",
              "semanticId": "c01-12-after-p12"
            },
            {
              "type": "text",
              "text": " 個です。どちらの倍数でもないのは、全体から16個を除いた ",
              "semanticId": "c01-12-after-p13"
            },
            {
              "type": "math",
              "latex": "24-16=8",
              "semanticId": "c01-12-after-p14"
            },
            {
              "type": "text",
              "text": " 個です。",
              "semanticId": "c01-12-after-p15"
            }
          ]
        },
        {
          "id": "c01-12-closing",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "「何を1回だけ数えるか」が決まると、重なりのある場合も、分けて足してよい場合も判断できます。この考え方を、三つの集合の重なりや、試合の結果の並びを数えるときにも使います。",
              "semanticId": "c01-12-closing-p1"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "c01-01",
          "label": "C01-01",
          "prompt": "2枚の名簿に両方載っている人は【　】です。",
          "answer": "E・F・G",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "A・B・C",
            "E・F・G",
            "H・I・J"
          ],
          "scaffoldLevel": "strong",
          "hints": [
            "片方の名簿の記号を一つずつ、もう片方で探しましょう。"
          ],
          "choiceCount": 3
        },
        {
          "id": "c01-02",
          "label": "C01-02",
          "prompt": "名簿の人数を 7+6 と足すと、Eさんは【　】回数えられます。",
          "answer": "2",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "1",
            "2",
            "3"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "読書会の7人にEさんが含まれるか、工作会の6人にも含まれるかを別々に確かめます。"
          ],
          "unit": "回"
        },
        {
          "id": "c01-03",
          "label": "C01-03",
          "prompt": "二つの名簿の人数を足すと13になります。E・F・Gを1人につき1回だけ数えるには、この13から【　】を引けばよいです。",
          "answer": "3",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "1",
            "3",
            "6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "例えばEさんについて「余分な回数」は何回ですか。その余分がある人は全部で何人ですか。"
          ],
          "unit": "回分"
        },
        {
          "id": "c01-04",
          "label": "C01-04",
          "prompt": "どちらか一つ以上に申し込んだのは、n(R∪W)=7+6-3=【　】人です。",
          "answer": "10",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "7",
            "13",
            "10"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "二つの名簿の合計から、前の問いで求めた余分な3を引きます。"
          ],
          "unit": "人"
        },
        {
          "id": "c01-05",
          "label": "C01-05",
          "prompt": "ちょうど一つだけに申し込んだのは【　】人です。",
          "answer": "7",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "7",
            "10",
            "13"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "10人の中に、両方に申し込んだ人がいるか考えます。"
          ],
          "unit": "人"
        },
        {
          "id": "c01-06",
          "label": "C01-06",
          "prompt": "輪の外にいる人数は 12-【　】です。",
          "answer": "10",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "7",
            "10"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "二つの輪の内側には、ちょうど一つだけの人も両方の人も入ります。"
          ],
          "unit": "人"
        },
        {
          "id": "c01-07",
          "label": "C01-07",
          "prompt": "別の日は、読書会と工作会のどちらか一つにだけ申し込めます。この日の n(R∩W) は【　】です。",
          "answer": "0",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "0",
            "1",
            "2"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "この日の決まりで、同じ人が二つの輪の中央に入れるか考えます。"
          ],
          "unit": "人"
        },
        {
          "id": "c01-08",
          "label": "C01-08",
          "prompt": "クラス12人のように要素を数え終えられる集合を有限集合といいます。正の整数全体 1、2、3、… を数えると【　】。",
          "answer": "終わりがない",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "100で終わる",
            "最後の1個がある",
            "終わりがない"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "どんな正の整数にも、それより1大きい正の整数があります。"
          ]
        },
        {
          "id": "c01-09",
          "label": "C01-09",
          "prompt": "どちらか一方以上の部に入っている人は【　】人です。",
          "answer": "17",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "17",
            "21"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "全体20人のうち、二つの輪の外側には3人います。外側を除くと、どの領域が残りますか。"
          ],
          "unit": "人"
        },
        {
          "id": "c01-10",
          "label": "C01-10",
          "prompt": "両方の部に入っている人は【　】人です。",
          "answer": "4",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "4",
            "7"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "部員数の合計は 12＋9 人です。どちらか一方以上に入っている実際の人数17人より多くなるのは、どの人を2回数えているからですか。"
          ],
          "unit": "人"
        },
        {
          "id": "c01-11",
          "label": "C01-11",
          "prompt": "2の倍数でも3の倍数でもない数は【　】に入ります。",
          "answer": "二つの輪の外側",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "二つの輪の重なり",
            "二つの輪の外側",
            "左右の、重なっていない部分"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "どちらの倍数にも入らないので、左の輪に入れるか、右の輪に入れるかを別々に考えます。"
          ]
        },
        {
          "id": "c01-12",
          "label": "C01-12",
          "prompt": "2と3の両方の倍数は6の倍数です。n(A)=12、n(B)=8、n(A∩B)=4 のとき、どちらの倍数でもない数は【　】個です。",
          "answer": "8",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "4",
            "16",
            "8"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "先に二つの輪の内側を数えます。24から何を引くか決めましょう。"
          ],
          "unit": "個"
        }
      ]
    }
  ]
}

export const [mathCountingC01Unit] = validateTextbookUnits([rawMathCountingC01Unit])
