import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c05",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C05",
    "orderInChapter": 5,
    "sourcePages": [
      22,
      23
    ]
  },
  "title": "積の法則",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.22–23",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "枝の数がそろうときに掛けて数え、正の約数の個数を求める。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "05",
      "title": "積の法則",
      "role": "concept",
      "figures": [
        {
          "id": "c05-snack-first-branch",
          "src": "/assets/math/textbook/counting/c05/snack-first-branch.svg",
          "caption": "おやつと飲み物の候補",
          "alt": "おやつと飲み物の候補。クッキーから水・お茶へ枝が続く、せんべいから先の枝は未表示、ゼリーから先の枝は未表示。",
          "overlays": []
        },
        {
          "id": "c05-snack-all",
          "src": "/assets/math/textbook/counting/c05/snack-all.svg",
          "caption": "すべて組にできるとき",
          "alt": "すべて組にできるとき。クッキーから水・お茶へ枝が続く、せんべいから水・お茶へ枝が続く、ゼリーから水・お茶へ枝が続く。",
          "overlays": []
        },
        {
          "id": "c05-snack-restricted",
          "src": "/assets/math/textbook/counting/c05/snack-restricted.svg",
          "caption": "ゼリーと水を組にできないとき",
          "alt": "ゼリーと水を組にできないとき。クッキーから水・お茶へ枝が続く、せんべいから水・お茶へ枝が続く、ゼリーからお茶へ枝が続く。",
          "overlays": []
        },
        {
          "id": "c05-dice-slots",
          "src": "/assets/math/textbook/counting/c05/dice-slots.svg",
          "caption": "大・中・小のさいころの候補",
          "alt": "大・中・小の各枠で1から6のいずれかを選べます。",
          "overlays": []
        },
        {
          "id": "c05-divisor-primes",
          "src": "/assets/math/textbook/counting/c05/divisor-primes.svg",
          "caption": "2と3の指数を選ぶ",
          "alt": "素因数2と3の列。指数は空欄です。",
          "overlays": []
        },
        {
          "id": "c05-divisor-exponent-choices",
          "src": "/assets/math/textbook/counting/c05/divisor-exponent-choices.svg",
          "caption": "二つの指数の候補",
          "alt": "2の指数は0から3、3の指数は0から2。",
          "overlays": []
        },
        {
          "id": "c05-divisor-exponent-row",
          "src": "/assets/math/textbook/counting/c05/divisor-exponent-row.svg",
          "caption": "2の指数が2の場合",
          "alt": "2の指数が2。3の指数0、1、2に対応する約数は4、12、36。",
          "overlays": []
        },
        {
          "id": "c05-divisor-exponent-all",
          "src": "/assets/math/textbook/counting/c05/divisor-exponent-all.svg",
          "caption": "指数を組にして約数を作る",
          "alt": "2の指数が0、1、2、3の順。各行で3の指数を0、1、2とすると、約数は順に1・3・9、2・6・18、4・12・36、8・24・72。",
          "overlays": []
        },
        {
          "id": "c05-product-terms",
          "src": "/assets/math/textbook/counting/c05/product-terms.svg",
          "caption": "各因子から1項ずつ選ぶ",
          "alt": "左の因子のa、bと右の因子のx、y、zを組み合わせるとax、ay、az、bx、by、bz。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c05-01-heading",
          "type": "heading",
          "text": "おやつと飲み物では、何を一組と数えるか？"
        },
        {
          "id": "c05-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "クッキー、せんべい、ゼリーの3種類のおやつと、水、お茶の2種類の飲み物があります。おやつから1種類、飲み物から1種類を選んでセットを作ります。",
              "semanticId": "c05-01-intro-p1"
            }
          ]
        },
        {
          "id": "c05-snack-first-branch-block",
          "type": "figure",
          "figureId": "c05-snack-first-branch"
        },
        {
          "id": "c05-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "せんべいを選んだときも、飲み物の候補は",
              "semanticId": "c05-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c05-01",
              "semanticId": "c05-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c05-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c05-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どのおやつにも、水とお茶の2通りがあります。",
              "semanticId": "c05-01-after-p1"
            }
          ]
        },
        {
          "id": "c05-snack-all-block",
          "type": "figure",
          "figureId": "c05-snack-all"
        },
        {
          "id": "c05-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "おやつと飲み物を一つずつ選んだセットは",
              "semanticId": "c05-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c05-02",
              "semanticId": "c05-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c05-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c05-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "2+2+2=3\\times2=6",
              "semanticId": "c05-02-after-p1"
            },
            {
              "type": "text",
              "text": " 通りです。最初の選び方が3通りあり、その一つ一つに次の選び方が2通りずつあります。一つの道筋がおやつと飲み物の一組に対応するので、最初の通り数に次の通り数を掛けます。この数え方を",
              "semanticId": "c05-02-after-p2"
            },
            {
              "type": "term",
              "text": "積の法則",
              "usage": "first_definition",
              "semanticId": "c05-02-after-p3"
            },
            {
              "type": "text",
              "text": "といいます。",
              "semanticId": "c05-02-after-p4"
            }
          ]
        },
        {
          "id": "c05-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ゼリーと水だけは組にできないとします。クッキー、せんべい、ゼリーの順に、おやつごとのセットの数を足す式は",
              "semanticId": "c05-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c05-03",
              "semanticId": "c05-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c05-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c05-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "クッキーとせんべいには各2通り、ゼリーにはお茶の1通りが残ります。おやつが異なれば別のセットなので、対応する本数を足して ",
              "semanticId": "c05-03-after-p1"
            },
            {
              "type": "math",
              "latex": "2+2+1=5",
              "semanticId": "c05-03-after-p2"
            },
            {
              "type": "text",
              "text": " 通りです。",
              "semanticId": "c05-03-after-p3"
            }
          ]
        },
        {
          "id": "c05-snack-restricted-block",
          "type": "figure",
          "figureId": "c05-snack-restricted"
        },
        {
          "id": "c05-03-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大・中・小のさいころ3個なら、どの途中結果からも、次のさいころの目は1から6までの6通りです。全部で ",
              "semanticId": "c05-03-supplement-p1"
            },
            {
              "type": "math",
              "latex": "6\\times6\\times6=216",
              "semanticId": "c05-03-supplement-p2"
            },
            {
              "type": "text",
              "text": " 通りです。",
              "semanticId": "c05-03-supplement-p3"
            }
          ]
        },
        {
          "id": "c05-dice-slots-block",
          "type": "figure",
          "figureId": "c05-dice-slots"
        },
        {
          "id": "c05-04-heading",
          "type": "heading",
          "text": "約数では、何を組み合わせるか？"
        },
        {
          "id": "c05-04-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "72=2^3\\cdot3^2",
              "semanticId": "c05-04-intro-p1"
            },
            {
              "type": "text",
              "text": " です。72の正の約数は、2を何個と3を何個使うかで決まります。",
              "semanticId": "c05-04-intro-p2"
            }
          ]
        },
        {
          "id": "c05-divisor-primes-block",
          "type": "figure",
          "figureId": "c05-divisor-primes"
        },
        {
          "id": "c05-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "約数9を作るとき、2には",
              "semanticId": "c05-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c05-04",
              "semanticId": "c05-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "を選びます。",
              "semanticId": "c05-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c05-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "2は使わないので指数は0です。",
              "semanticId": "c05-04-after-p1"
            },
            {
              "type": "math",
              "latex": "2^0=1",
              "semanticId": "c05-04-after-p2"
            },
            {
              "type": "text",
              "text": " として、2の指数0・1・2・3を列に並べます。3の指数は0・1・2です。",
              "semanticId": "c05-04-after-p3"
            }
          ]
        },
        {
          "id": "c05-divisor-exponent-choices-block",
          "type": "figure",
          "figureId": "c05-divisor-exponent-choices"
        },
        {
          "id": "c05-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "2の指数を2とすると、約数4と12のほかに",
              "semanticId": "c05-05-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c05-05",
              "semanticId": "c05-05-prompt-p2"
            },
            {
              "type": "text",
              "text": "ができます。",
              "semanticId": "c05-05-prompt-p3"
            }
          ]
        },
        {
          "id": "c05-05-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "4\\times9=36",
              "semanticId": "c05-05-after-p1"
            },
            {
              "type": "text",
              "text": " です。表では2の指数が2の行だけを出し、",
              "semanticId": "c05-05-after-p2"
            },
            {
              "type": "math",
              "latex": "2^2\\cdot3^0",
              "semanticId": "c05-05-after-p3"
            },
            {
              "type": "text",
              "text": "、",
              "semanticId": "c05-05-after-p4"
            },
            {
              "type": "math",
              "latex": "2^2\\cdot3^1",
              "semanticId": "c05-05-after-p5"
            },
            {
              "type": "text",
              "text": "、",
              "semanticId": "c05-05-after-p6"
            },
            {
              "type": "math",
              "latex": "2^2\\cdot3^2",
              "semanticId": "c05-05-after-p7"
            },
            {
              "type": "text",
              "text": " と4、12、36を対応づけます。",
              "semanticId": "c05-05-after-p8"
            }
          ]
        },
        {
          "id": "c05-divisor-exponent-row-block",
          "type": "figure",
          "figureId": "c05-divisor-exponent-row"
        },
        {
          "id": "c05-06-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "72の正の約数は全部で",
              "semanticId": "c05-06-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c05-06",
              "semanticId": "c05-06-prompt-p2"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c05-06-prompt-p3"
            }
          ]
        },
        {
          "id": "c05-06-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "72の約数には2と3以外の素因数がなく、各指数は72に含まれる個数までです。反対に、その範囲の指数を選べば必ず72の約数になります。素因数分解が一通りに決まるので、異なる指数の組が同じ約数を表すこともありません。そこで ",
              "semanticId": "c05-06-after-p1"
            },
            {
              "type": "math",
              "latex": "4\\times3=12",
              "semanticId": "c05-06-after-p2"
            },
            {
              "type": "text",
              "text": " 個です。指数を両方0にすると、約数1になります。",
              "semanticId": "c05-06-after-p3"
            }
          ]
        },
        {
          "id": "c05-divisor-exponent-all-block",
          "type": "figure",
          "figureId": "c05-divisor-exponent-all"
        },
        {
          "id": "c05-06-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "(a+b)(x+y+z)",
              "semanticId": "c05-06-supplement-p1"
            },
            {
              "type": "text",
              "text": " では各因子から一項ずつ選んで ",
              "semanticId": "c05-06-supplement-p2"
            },
            {
              "type": "math",
              "latex": "ax,ay,az,bx,by,bz",
              "semanticId": "c05-06-supplement-p3"
            },
            {
              "type": "text",
              "text": " の6項です。",
              "semanticId": "c05-06-supplement-p4"
            },
            {
              "type": "math",
              "latex": "(a+b)^2",
              "semanticId": "c05-06-supplement-p5"
            },
            {
              "type": "text",
              "text": " では4通りの選び方のうち ",
              "semanticId": "c05-06-supplement-p6"
            },
            {
              "type": "math",
              "latex": "ab",
              "semanticId": "c05-06-supplement-p7"
            },
            {
              "type": "text",
              "text": " と ",
              "semanticId": "c05-06-supplement-p8"
            },
            {
              "type": "math",
              "latex": "ba",
              "semanticId": "c05-06-supplement-p9"
            },
            {
              "type": "text",
              "text": " が同類項になり、整理すると ",
              "semanticId": "c05-06-supplement-p10"
            },
            {
              "type": "math",
              "latex": "a^2,2ab,b^2",
              "semanticId": "c05-06-supplement-p11"
            },
            {
              "type": "text",
              "text": " の3項です。",
              "semanticId": "c05-06-supplement-p12"
            }
          ]
        },
        {
          "id": "c05-product-terms-block",
          "type": "figure",
          "figureId": "c05-product-terms"
        }
      ],
      "items": [
        {
          "id": "c05-01",
          "label": "C05-01",
          "prompt": "せんべいを選んだときも、飲み物の候補は【　】通りです。",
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
            "水・お茶の選び方に、おやつによる制限はありますか。"
          ],
          "unit": "通り"
        },
        {
          "id": "c05-02",
          "label": "C05-02",
          "prompt": "おやつと飲み物を一つずつ選んだセットは【　】通りです。",
          "answer": "6",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "2",
            "5",
            "6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "おやつごとに飲み物の候補が2通りずつあります。2が何組あるか数えましょう。"
          ],
          "unit": "通り"
        },
        {
          "id": "c05-03",
          "label": "C05-03",
          "prompt": "ゼリーと水だけは組にできないとします。クッキー、せんべい、ゼリーの順に、おやつごとのセットの数を足す式は【　】です。",
          "answer": "2＋2＋1",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "3×2",
            "2＋2＋1",
            "3＋2"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "ゼリーを選んだときに残る飲み物を調べます。"
          ]
        },
        {
          "id": "c05-04",
          "label": "C05-04",
          "prompt": "約数9を作るとき、2には【　】を選びます。",
          "answer": "指数0",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "指数0",
            "指数1",
            "指数3"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "9=3² です。2を掛けずに作るには、2の因子を何個使いますか。"
          ]
        },
        {
          "id": "c05-05",
          "label": "C05-05",
          "prompt": "2の指数を2とすると、約数4と12のほかに【　】ができます。",
          "answer": "約数36",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "約数18",
            "約数24",
            "約数36"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "2² に、3の累乗である1、3、9のどれを掛けるか考えます。"
          ]
        },
        {
          "id": "c05-06",
          "label": "C05-06",
          "prompt": "72の正の約数は全部で【　】個です。",
          "answer": "12",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "7",
            "9",
            "12"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "2の指数の候補一つ一つに、3の指数の候補が何通りずつありますか。"
          ],
          "unit": "個"
        }
      ]
    }
  ]
}

export const [mathCountingC05Unit] = validateTextbookUnits([rawUnit])
