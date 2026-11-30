import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c10",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C10",
    "orderInChapter": 10,
    "sourcePages": [
      32,
      33,
      34
    ]
  },
  "title": "組合せ",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.32–34",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "選んだ順序を数える場合と数えない場合を区別し、組合せの総数を求める。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "10",
      "title": "組合せ",
      "role": "concept",
      "figures": [
        {
          "id": "c10-representative-orders",
          "src": "/assets/math/textbook/counting/c10/representative-orders.svg",
          "caption": "選ぶ順と、できた組",
          "alt": "AからBの順とBからAの順の二行。できた組の欄は空欄。",
          "overlays": []
        },
        {
          "id": "c10-representative-pair",
          "src": "/assets/math/textbook/counting/c10/representative-pair.svg",
          "caption": "AとBの組",
          "alt": "AからBとBからAの二行が、AとBの同じ組に集まる。",
          "overlays": []
        },
        {
          "id": "c10-representative-pair-counts",
          "src": "/assets/math/textbook/counting/c10/representative-pair-counts.svg",
          "caption": "一組に対応する並び",
          "alt": "A・Bの組にはABとBA、A・Cの組にはACとCAが対応する。",
          "overlays": []
        },
        {
          "id": "c10-representative-complement-open",
          "src": "/assets/math/textbook/counting/c10/representative-complement-open.svg",
          "caption": "選んだ側と残る側の表",
          "alt": "名簿はA、B、C、D、E。選んだ人はAとB。残る人の欄は空欄。",
          "overlays": []
        },
        {
          "id": "c10-representative-complement-closed",
          "src": "/assets/math/textbook/counting/c10/representative-complement-closed.svg",
          "caption": "選んだ側と残る側",
          "alt": "AとBを選ぶとC、D、Eが残る。残る側から選んだ側にも戻れる。",
          "overlays": []
        },
        {
          "id": "c10-hexagon-vertices",
          "src": "/assets/math/textbook/counting/c10/hexagon-vertices.svg",
          "caption": "正六角形の頂点",
          "alt": "正六角形の頂点を周に沿ってA、B、C、D、E、Fと付けている。",
          "overlays": []
        },
        {
          "id": "c10-hexagon-shapes",
          "src": "/assets/math/textbook/counting/c10/hexagon-shapes.svg",
          "caption": "頂点を選んでできる図形",
          "alt": "A・B・D・Eを周に沿って結んだ四角形。2点の例は、辺ABと対角線AD。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c10-01-heading",
          "type": "heading",
          "text": "並べた順が違うと別の組か？"
        },
        {
          "id": "c10-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "5人のA、B、C、D、Eから、役割の同じ代表を2人決めます。",
              "semanticId": "c10-01-intro-p1"
            }
          ]
        },
        {
          "id": "c10-representative-orders-block",
          "type": "figure",
          "figureId": "c10-representative-orders"
        },
        {
          "id": "c10-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "A・Bの順とB・Aの順で選んだとき、代表は",
              "semanticId": "c10-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c10-01",
              "semanticId": "c10-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c10-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c10-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どちらもAとBの組です。二つの並べ方を一つの組の枠に集めます。",
              "semanticId": "c10-01-after-p1"
            }
          ]
        },
        {
          "id": "c10-representative-pair-block",
          "type": "figure",
          "figureId": "c10-representative-pair"
        },
        {
          "id": "c10-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "5人から順序を区別して2人選ぶと20通りです。一つの組を",
              "semanticId": "c10-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c10-02",
              "semanticId": "c10-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "回ずつ数えています。",
              "semanticId": "c10-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c10-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "各組には二通りの順序があり、別の組の順序とは重なりません。よって ",
              "semanticId": "c10-02-after-p1"
            },
            {
              "type": "math",
              "latex": "20/2=10",
              "semanticId": "c10-02-after-p2"
            },
            {
              "type": "text",
              "text": " 組です。順序を区別せずに選ぶことを",
              "semanticId": "c10-02-after-p3"
            },
            {
              "type": "term",
              "text": "組合せ",
              "semanticId": "c10-02-after-p4"
            },
            {
              "type": "text",
              "text": "といい、ここでの組数を ",
              "semanticId": "c10-02-after-p5"
            },
            {
              "type": "math",
              "latex": "\\vphantom{C}_5C_2",
              "semanticId": "c10-02-after-p6"
            },
            {
              "type": "text",
              "text": " と書きます。",
              "semanticId": "c10-02-after-p7"
            }
          ]
        },
        {
          "id": "c10-representative-pair-counts-block",
          "type": "figure",
          "figureId": "c10-representative-pair-counts"
        },
        {
          "id": "c10-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "n",
              "semanticId": "c10-03-prompt-p1"
            },
            {
              "type": "text",
              "text": " 人から ",
              "semanticId": "c10-03-prompt-p2"
            },
            {
              "type": "math",
              "latex": "r",
              "semanticId": "c10-03-prompt-p3"
            },
            {
              "type": "text",
              "text": " 人を順序つきで選ぶと、各組を",
              "semanticId": "c10-03-prompt-p4"
            },
            {
              "type": "choice",
              "itemId": "c10-03",
              "semanticId": "c10-03-prompt-p5"
            },
            {
              "type": "text",
              "text": "ずつ数えます。",
              "semanticId": "c10-03-prompt-p6"
            }
          ]
        },
        {
          "id": "c10-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どの組にも順序が ",
              "semanticId": "c10-03-after-p1"
            },
            {
              "type": "math",
              "latex": "r!",
              "semanticId": "c10-03-after-p2"
            },
            {
              "type": "text",
              "text": " 通りずつあります。順序つきの記録は、選ばれた ",
              "semanticId": "c10-03-after-p3"
            },
            {
              "type": "math",
              "latex": "r",
              "semanticId": "c10-03-after-p4"
            },
            {
              "type": "text",
              "text": " 人によってどれか一つの組に入るので、組数は ",
              "semanticId": "c10-03-after-p5"
            },
            {
              "type": "math",
              "latex": "\\vphantom{C}_nC_r=\\vphantom{P}_nP_r/r!",
              "semanticId": "c10-03-after-p6"
            },
            {
              "type": "text",
              "text": " です。誰も選ばない組は空集合一つ、全員を選ぶ組も一つです。",
              "semanticId": "c10-03-after-p7"
            }
          ]
        },
        {
          "id": "c10-representative-complement-open-block",
          "type": "figure",
          "figureId": "c10-representative-complement-open"
        },
        {
          "id": "c10-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "AとBを選んだときの「選ばれなかった3人」は",
              "semanticId": "c10-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c10-04",
              "semanticId": "c10-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c10-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c10-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "選んだ2人を決めれば残り3人は一つに決まります。その逆も成り立つので ",
              "semanticId": "c10-04-after-p1"
            },
            {
              "type": "math",
              "latex": "_5C_2={}_5C_3",
              "semanticId": "c10-04-after-p2"
            },
            {
              "type": "text",
              "text": "。一般に ",
              "semanticId": "c10-04-after-p3"
            },
            {
              "type": "math",
              "latex": "_nC_r={}_nC_{n-r}",
              "semanticId": "c10-04-after-p4"
            },
            {
              "type": "text",
              "text": " です。表では、選んだ組と残る組が同じ行に並びます。",
              "semanticId": "c10-04-after-p5"
            }
          ]
        },
        {
          "id": "c10-representative-complement-closed-block",
          "type": "figure",
          "figureId": "c10-representative-complement-closed"
        },
        {
          "id": "c10-hexagon-vertices-block",
          "type": "figure",
          "figureId": "c10-hexagon-vertices"
        },
        {
          "id": "c10-hexagon-vertices-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "正六角形では、4頂点を周に沿って結ぶと四角形が一つできます。その四角形の頂点を見れば、選んだ4点に戻れます。",
              "semanticId": "c10-hexagon-vertices-supplement-p1"
            }
          ]
        },
        {
          "id": "c10-hexagon-shapes-block",
          "type": "figure",
          "figureId": "c10-hexagon-shapes"
        },
        {
          "id": "c10-hexagon-shapes-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "四角形は ",
              "semanticId": "c10-hexagon-shapes-supplement-p1"
            },
            {
              "type": "math",
              "latex": "\\binom{6}{4}=15",
              "semanticId": "c10-hexagon-shapes-supplement-p2"
            },
            {
              "type": "text",
              "text": " 個です。2頂点を結ぶ線分は ",
              "semanticId": "c10-hexagon-shapes-supplement-p3"
            },
            {
              "type": "math",
              "latex": "\\binom{6}{2}=15",
              "semanticId": "c10-hexagon-shapes-supplement-p4"
            },
            {
              "type": "text",
              "text": " 本で、隣り合う頂点を結ぶ辺6本を除くと、対角線は9本です。",
              "semanticId": "c10-hexagon-shapes-supplement-p5"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "c10-01",
          "label": "C10-01",
          "prompt": "A・Bの順とB・Aの順で選んだとき、代表は【　】。",
          "answer": "同じ組",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "同じ組",
            "別の組",
            "役割を決めるまで数えられない"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "代表二人の名前だけを書くと、どちらにも誰が入りますか。"
          ]
        },
        {
          "id": "c10-02",
          "label": "C10-02",
          "prompt": "5人から順序を区別して2人選ぶと20通りです。一つの組を【　】回ずつ数えています。",
          "answer": "2",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "1",
            "2",
            "5"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "AとB以外でも、二人の順を入れ替えると何通りになるか考えます。"
          ],
          "unit": "回"
        },
        {
          "id": "c10-03",
          "label": "C10-03",
          "prompt": "n 人から r 人を順序つきで選ぶと、各組を【　】ずつ数えます。",
          "answer": "r!回",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "r回",
            "r!回",
            "n!回"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "一つの組が決まったあと、その組の r 人だけを並べ替えます。"
          ]
        },
        {
          "id": "c10-04",
          "label": "C10-04",
          "prompt": "AとBを選んだときの「選ばれなかった3人」は【　】です。",
          "answer": "C・D・E",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "A・C・D",
            "B・D・E",
            "C・D・E"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "元の5人から選んだ二人を除きます。"
          ]
        }
      ]
    }
  ]
}

export const [mathCountingC10Unit] = validateTextbookUnits([rawUnit])
