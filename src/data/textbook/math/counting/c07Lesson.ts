import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c07",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C07",
    "orderInChapter": 7,
    "sourcePages": [
      25,
      26,
      27,
      28
    ]
  },
  "title": "順列と階乗",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.25–28",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "使ったものを戻さない並べ方を、残る候補と枠の対応から数える。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "07",
      "title": "順列と階乗",
      "role": "concept",
      "figures": [
        {
          "id": "c07-cards-two-slots",
          "src": "/assets/math/textbook/counting/c07/cards-two-slots.svg",
          "caption": "カードの列と二つの枠",
          "alt": "0、1、2、3、4のカードが一枚ずつ。左と右の枠は空欄。",
          "overlays": []
        },
        {
          "id": "c07-cards-second-choices",
          "src": "/assets/math/textbook/counting/c07/cards-second-choices.svg",
          "caption": "左に置いたカードは再使用しない",
          "alt": "例として左に0を置くと、右の候補は残りの1、2、3、4。",
          "overlays": []
        },
        {
          "id": "c07-cards-five-slots",
          "src": "/assets/math/textbook/counting/c07/cards-five-slots.svg",
          "caption": "5枚すべてを並べる枠",
          "alt": "左から例として0、1、2、3を置いており、最後の枠は空欄。",
          "overlays": []
        },
        {
          "id": "c07-cards-decreasing-choices",
          "src": "/assets/math/textbook/counting/c07/cards-decreasing-choices.svg",
          "caption": "枠ごとの候補数",
          "alt": "五つの枠の候補は左から5、4、3、2、1。一般に候補はnから始まり、n引くr足す1まで一つずつ減ります。",
          "overlays": []
        },
        {
          "id": "c07-even-number-zero-end",
          "src": "/assets/math/textbook/counting/c07/even-number-zero-end.svg",
          "caption": "3桁で一の位が0",
          "alt": "百の位と十の位は空欄。一の位だけに0を置きます。",
          "overlays": []
        },
        {
          "id": "c07-even-number-zero-choices",
          "src": "/assets/math/textbook/counting/c07/even-number-zero-choices.svg",
          "caption": "末尾が0の候補数",
          "alt": "一の位は0。百の位は1〜4の4通り、十の位は選ばなかった3通り。",
          "overlays": []
        },
        {
          "id": "c07-even-number-nonzero-ends",
          "src": "/assets/math/textbook/counting/c07/even-number-nonzero-ends.svg",
          "caption": "3桁で一の位が2または4",
          "alt": "一の位が2の行と、一の位が4の行。どちらも百の位と十の位は空欄。",
          "overlays": []
        },
        {
          "id": "c07-even-number-nonzero-choices",
          "src": "/assets/math/textbook/counting/c07/even-number-nonzero-choices.svg",
          "caption": "末尾が2または4",
          "alt": "一の位が2、4のどちらの場合も百の位と十の位の候補は3通りずつ。0は百の位には置けず、十の位には置けます。",
          "overlays": []
        },
        {
          "id": "c07-line-endpoints",
          "src": "/assets/math/textbook/counting/c07/line-endpoints.svg",
          "caption": "両端が大人になる枠",
          "alt": "5枠の両端に大人、間の3枠に子どもを置く配置。個人をどの枠に置くかは未定。",
          "overlays": []
        },
        {
          "id": "c07-line-child-block",
          "src": "/assets/math/textbook/counting/c07/line-child-block.svg",
          "caption": "子ども3人が続くときのまとまり",
          "alt": "例として大人、子ども3人のまとまり、大人と置きます。子どもの順序は未定で、まとまりの位置もこの例に限りません。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c07-01-heading",
          "type": "heading",
          "text": "使ったカードを戻さないと候補数はどう変わるか？"
        },
        {
          "id": "c07-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-01-intro-p1",
              "type": "text",
              "text": "0〜4のカードが一枚ずつあります。一度置いたカードはその列にはもう使えません。はじめに、先頭に0も置けるカードの列を考えます。"
            }
          ]
        },
        {
          "id": "c07-cards-two-slots-block",
          "type": "figure",
          "figureId": "c07-cards-two-slots"
        },
        {
          "id": "c07-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-01-prompt-p1",
              "type": "text",
              "text": "1枚目を置いたあと、2枚目は"
            },
            {
              "type": "choice",
              "itemId": "c07-01",
              "semanticId": "c07-01-prompt-p2"
            },
            {
              "semanticId": "c07-01-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c07-01-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-01-after-p1",
              "type": "text",
              "text": "1枚使ったので4枚残ります。例えば0を左の枠に移すと、残りは1、2、3、4です。"
            }
          ]
        },
        {
          "id": "c07-cards-second-choices-block",
          "type": "figure",
          "figureId": "c07-cards-second-choices"
        },
        {
          "id": "c07-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-02-prompt-p1",
              "type": "text",
              "text": "2枚を選んで左から並べる順は"
            },
            {
              "type": "choice",
              "itemId": "c07-02",
              "semanticId": "c07-02-prompt-p2"
            },
            {
              "semanticId": "c07-02-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c07-02-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-02-after-p1",
              "type": "math",
              "latex": "5\\times4=20"
            },
            {
              "semanticId": "c07-02-after-p2",
              "type": "text",
              "text": " 通り。選ぶ順で並びが変わります。この並べ方を"
            },
            {
              "semanticId": "c07-02-after-p3",
              "type": "term",
              "text": "順列",
              "usage": "first_definition"
            },
            {
              "semanticId": "c07-02-after-p4",
              "type": "text",
              "text": "といい、5個から2個取る順列の総数を "
            },
            {
              "semanticId": "c07-02-after-p5",
              "type": "math",
              "latex": "_5P_2"
            },
            {
              "semanticId": "c07-02-after-p6",
              "type": "text",
              "text": " と書きます。"
            }
          ]
        },
        {
          "id": "c07-03-heading",
          "type": "heading",
          "text": "5枚すべてを並べると、最後には何枚残るか？"
        },
        {
          "id": "c07-cards-five-slots-block",
          "type": "figure",
          "figureId": "c07-cards-five-slots"
        },
        {
          "id": "c07-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-03-prompt-p1",
              "type": "text",
              "text": "カード5枚すべてを並べるとき、最後の枠の候補は"
            },
            {
              "type": "choice",
              "itemId": "c07-03",
              "semanticId": "c07-03-prompt-p2"
            },
            {
              "semanticId": "c07-03-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c07-03-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-03-after-p1",
              "type": "text",
              "text": "最後には1枚残ります。列全体は "
            },
            {
              "semanticId": "c07-03-after-p2",
              "type": "math",
              "latex": "5\\times4\\times3\\times2\\times1=5!"
            },
            {
              "semanticId": "c07-03-after-p3",
              "type": "text",
              "text": " 通りです。"
            },
            {
              "semanticId": "c07-03-after-p4",
              "type": "math",
              "latex": "5!"
            },
            {
              "semanticId": "c07-03-after-p5",
              "type": "text",
              "text": " を5の"
            },
            {
              "semanticId": "c07-03-after-p6",
              "type": "term",
              "text": "階乗",
              "usage": "first_definition"
            },
            {
              "semanticId": "c07-03-after-p7",
              "type": "text",
              "text": "といいます。"
            }
          ]
        },
        {
          "id": "c07-cards-decreasing-choices-block",
          "type": "figure",
          "figureId": "c07-cards-decreasing-choices"
        },
        {
          "id": "c07-03-rule",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-03-rule-p1",
              "type": "text",
              "text": "異なる "
            },
            {
              "semanticId": "c07-03-rule-p2",
              "type": "math",
              "latex": "n"
            },
            {
              "semanticId": "c07-03-rule-p3",
              "type": "text",
              "text": " 個から "
            },
            {
              "semanticId": "c07-03-rule-p4",
              "type": "math",
              "latex": "r"
            },
            {
              "semanticId": "c07-03-rule-p5",
              "type": "text",
              "text": " 個を並べるとき、左から "
            },
            {
              "semanticId": "c07-03-rule-p6",
              "type": "math",
              "latex": "n,n-1,\\ldots,n-r+1"
            },
            {
              "semanticId": "c07-03-rule-p7",
              "type": "text",
              "text": " 通りと候補数が一つずつ減ります。"
            },
            {
              "semanticId": "c07-03-rule-p8",
              "type": "math",
              "latex": "1\\le r<n"
            },
            {
              "semanticId": "c07-03-rule-p9",
              "type": "text",
              "text": " のときは "
            },
            {
              "semanticId": "c07-03-rule-p10",
              "type": "math",
              "latex": "n!"
            },
            {
              "semanticId": "c07-03-rule-p11",
              "type": "text",
              "text": " の末尾の因数を "
            },
            {
              "semanticId": "c07-03-rule-p12",
              "type": "math",
              "latex": "(n-r)!"
            },
            {
              "semanticId": "c07-03-rule-p13",
              "type": "text",
              "text": " で割ると、先頭の "
            },
            {
              "semanticId": "c07-03-rule-p14",
              "type": "math",
              "latex": "r"
            },
            {
              "semanticId": "c07-03-rule-p15",
              "type": "text",
              "text": " 個の因数だけが残ります。"
            },
            {
              "semanticId": "c07-03-rule-p16",
              "type": "math",
              "latex": "r=n"
            },
            {
              "semanticId": "c07-03-rule-p17",
              "type": "text",
              "text": " なら全部を並べる "
            },
            {
              "semanticId": "c07-03-rule-p18",
              "type": "math",
              "latex": "n!"
            },
            {
              "semanticId": "c07-03-rule-p19",
              "type": "text",
              "text": " 通り。"
            },
            {
              "semanticId": "c07-03-rule-p20",
              "type": "math",
              "latex": "r=0"
            },
            {
              "semanticId": "c07-03-rule-p21",
              "type": "text",
              "text": " なら置くカードがなく、空の並びが一つあります。空の積を1とする "
            },
            {
              "semanticId": "c07-03-rule-p22",
              "type": "math",
              "latex": "0!=1"
            },
            {
              "semanticId": "c07-03-rule-p23",
              "type": "text",
              "text": " を使うと、どの場合も "
            },
            {
              "semanticId": "c07-03-rule-p24",
              "type": "math",
              "latex": "{}_nP_r=\\dfrac{n!}{(n-r)!}"
            },
            {
              "semanticId": "c07-03-rule-p25",
              "type": "text",
              "text": " と書けます。"
            }
          ]
        },
        {
          "id": "c07-04-heading",
          "type": "heading",
          "text": "一の位を先に決めると、どう数えられるか？"
        },
        {
          "id": "c07-even-number-zero-end-block",
          "type": "figure",
          "figureId": "c07-even-number-zero-end"
        },
        {
          "id": "c07-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-04-prompt-p1",
              "type": "text",
              "text": "0〜4から異なる3枚で3桁の偶数を作ります。百の位に0は置けません。一の位が0のものは"
            },
            {
              "type": "choice",
              "itemId": "c07-04",
              "semanticId": "c07-04-prompt-p2"
            },
            {
              "semanticId": "c07-04-prompt-p3",
              "type": "text",
              "text": "個です。"
            }
          ]
        },
        {
          "id": "c07-04-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-04-after-p1",
              "type": "text",
              "text": "百の位は1〜4の4候補、十の位は残り3候補。"
            },
            {
              "semanticId": "c07-04-after-p2",
              "type": "math",
              "latex": "4\\times3=12"
            },
            {
              "semanticId": "c07-04-after-p3",
              "type": "text",
              "text": " 個です。"
            }
          ]
        },
        {
          "id": "c07-even-number-zero-choices-block",
          "type": "figure",
          "figureId": "c07-even-number-zero-choices"
        },
        {
          "id": "c07-even-number-nonzero-ends-block",
          "type": "figure",
          "figureId": "c07-even-number-nonzero-ends"
        },
        {
          "id": "c07-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-05-prompt-p1",
              "type": "text",
              "text": "一の位が2か4の場合、どちらの末尾でも百の位の候補は"
            },
            {
              "type": "choice",
              "itemId": "c07-05",
              "semanticId": "c07-05-prompt-p2"
            },
            {
              "semanticId": "c07-05-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c07-05-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-05-after-p1",
              "type": "text",
              "text": "0と一の位に使った一枚を除くので3候補です。十の位は残り3候補で、ここには0も置けます。一の位が2、4のものは9個ずつ。一の位が0の12個と重ならないので、全部で30個です。"
            }
          ]
        },
        {
          "id": "c07-even-number-nonzero-choices-block",
          "type": "figure",
          "figureId": "c07-even-number-nonzero-choices"
        },
        {
          "id": "c07-05-heading",
          "type": "heading",
          "text": "先に決めたい位置や、続けて置く人がいたら？"
        },
        {
          "id": "c07-05-intro",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-05-intro-p1",
              "type": "text",
              "text": "大人2人と子ども3人が一列に並びます。5人は一人ずつ区別します。"
            }
          ]
        },
        {
          "id": "c07-line-endpoints-block",
          "type": "figure",
          "figureId": "c07-line-endpoints"
        },
        {
          "id": "c07-05-ends",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-05-ends-p1",
              "type": "text",
              "text": "両端が大人なら、大人2人を両端へ置く順が2通り。そのそれぞれで、間の子ども3人の並びが "
            },
            {
              "semanticId": "c07-05-ends-p2",
              "type": "math",
              "latex": "3!"
            },
            {
              "semanticId": "c07-05-ends-p3",
              "type": "text",
              "text": " 通りあるので、全部で "
            },
            {
              "semanticId": "c07-05-ends-p4",
              "type": "math",
              "latex": "2\\times3!=12"
            },
            {
              "semanticId": "c07-05-ends-p5",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        },
        {
          "id": "c07-line-child-block-block",
          "type": "figure",
          "figureId": "c07-line-child-block"
        },
        {
          "id": "c07-05-adjacent",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c07-05-adjacent-p1",
              "type": "text",
              "text": "子ども3人が続くなら、子ども3人を一つのまとまりにします。大人2人とまとまりの並びが "
            },
            {
              "semanticId": "c07-05-adjacent-p2",
              "type": "math",
              "latex": "3!"
            },
            {
              "semanticId": "c07-05-adjacent-p3",
              "type": "text",
              "text": " 通り、まとまりの中の子どもの並びも "
            },
            {
              "semanticId": "c07-05-adjacent-p4",
              "type": "math",
              "latex": "3!"
            },
            {
              "semanticId": "c07-05-adjacent-p5",
              "type": "text",
              "text": " 通りなので、全部で "
            },
            {
              "semanticId": "c07-05-adjacent-p6",
              "type": "math",
              "latex": "3!\\times3!=36"
            },
            {
              "semanticId": "c07-05-adjacent-p7",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "c07-01",
          "label": "C07-01",
          "prompt": "1枚目を置いたあと、2枚目は【　】通りです。",
          "answer": "4",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "4",
            "5"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "使ったカードは手元に残っていますか。"
          ],
          "unit": "通り"
        },
        {
          "id": "c07-02",
          "label": "C07-02",
          "prompt": "2枚を選んで左から並べる順は【　】通りです。",
          "answer": "20",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "9",
            "20",
            "25"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "左の候補の一つ一つに、右の候補が何通りずつありますか。"
          ],
          "unit": "通り"
        },
        {
          "id": "c07-03",
          "label": "C07-03",
          "prompt": "カード5枚すべてを並べるとき、最後の枠の候補は【　】通りです。",
          "answer": "1",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "0",
            "1",
            "5"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "4枚を置いた時点で、まだ使っていないカードは何枚ですか。"
          ],
          "unit": "通り"
        },
        {
          "id": "c07-04",
          "label": "C07-04",
          "prompt": "0〜4から異なる3枚で3桁の偶数を作ります。百の位に0は置けません。一の位が0のものは【　】個です。",
          "answer": "12",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "8",
            "12",
            "16"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "一の位に0を置いた後、百・十の位を順に選びます。"
          ],
          "unit": "個"
        },
        {
          "id": "c07-05",
          "label": "C07-05",
          "prompt": "一の位が2か4の場合、どちらの末尾でも百の位の候補は【　】通りです。",
          "answer": "3",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "2",
            "3",
            "4"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "百の位に置けないカードを二つ探します。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC07Unit] = validateTextbookUnits([rawUnit])
