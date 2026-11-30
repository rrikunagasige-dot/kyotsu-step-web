import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c13",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C13",
    "orderInChapter": 13,
    "sourcePages": [
      39
    ]
  },
  "title": "研究　重複を許してとる組合せ",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.39",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "丸と仕切りの列で、重複を許す組合せと整数の組を数える。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "13",
      "title": "研究　重複を許してとる組合せ",
      "role": "concept",
      "figures": [
        {
          "id": "c13-fruit-separator-unlabelled",
          "src": "/assets/math/textbook/counting/c13/fruit-separator-unlabelled.svg",
          "caption": "二本の仕切りで種類を分ける",
          "alt": "左からりんご、みかん、バナナ。丸二つ、仕切り二本、丸三つの順に並ぶ。",
          "overlays": []
        },
        {
          "id": "c13-fruit-separator-zero",
          "src": "/assets/math/textbook/counting/c13/fruit-separator-zero.svg",
          "caption": "空の区画は0個",
          "alt": "真ん中が0個の列と、左端または右端の区画が0個になる列がある。",
          "overlays": []
        },
        {
          "id": "c13-fruit-separator-seven-slots",
          "src": "/assets/math/textbook/counting/c13/fruit-separator-seven-slots.svg",
          "caption": "7枠に仕切りを置く",
          "alt": "7つの空枠。例では3番目と4番目を仕切りにすると、ほかの5枠が丸になる。",
          "overlays": []
        },
        {
          "id": "c13-equation-three-compartments",
          "src": "/assets/math/textbook/counting/c13/equation-three-compartments.svg",
          "caption": "丸7個を左から三つの区画に入れる",
          "alt": "丸が七つ。下の三つの空区画は左がx、真ん中の変数名は空欄、右がz。",
          "overlays": []
        },
        {
          "id": "c13-equation-role-labels",
          "src": "/assets/math/textbook/counting/c13/equation-role-labels.svg",
          "caption": "左からx・y・z",
          "alt": "xの区画に丸が1個、yの区画に2個、zの区画に4個入った一例。",
          "overlays": []
        },
        {
          "id": "c13-equation-nine-slots",
          "src": "/assets/math/textbook/counting/c13/equation-nine-slots.svg",
          "caption": "9枠から仕切りの2枠を選ぶ",
          "alt": "2番目と5番目の枠を仕切りにした列を読むと、左1個、中央2個、右4個になる。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c13-01-heading",
          "type": "heading",
          "text": "空の区画には何個入っているか？"
        },
        {
          "id": "c13-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "りんご、みかん、バナナから合わせて5個を選びます。同じ種類はいくつ選んでもよく、0個の種類があってもかまいません。三つの種類の個数が同じなら一つの選び方です。",
              "semanticId": "c13-01-intro-p1"
            }
          ]
        },
        {
          "id": "c13-fruit-separator-unlabelled-block",
          "type": "figure",
          "figureId": "c13-fruit-separator-unlabelled"
        },
        {
          "id": "c13-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "五つの丸を、左からりんご、みかん、バナナの順に仕切ります。「○○｜｜○○○」のとき、みかんは",
              "semanticId": "c13-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c13-01",
              "semanticId": "c13-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c13-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c13-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "りんご2個、みかん0個、バナナ3個です。丸が入らない区画は0個を表します。左端の仕切りはりんご0個、右端の仕切りはバナナ0個を表します。",
              "semanticId": "c13-01-after-p1"
            }
          ]
        },
        {
          "id": "c13-fruit-separator-zero-block",
          "type": "figure",
          "figureId": "c13-fruit-separator-zero"
        },
        {
          "id": "c13-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "丸5個と仕切り2本の列は全部で7か所です。どの場所を選べば列が一つに決まりますか。",
              "semanticId": "c13-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c13-02",
              "semanticId": "c13-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c13-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c13-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "仕切りを置く2か所を選ぶと、残る5か所は丸に決まります。選び方は21通りです。空の7枠と、仕切りを置いた一例を並べます。",
              "semanticId": "c13-02-after-p1"
            }
          ]
        },
        {
          "id": "c13-fruit-separator-seven-slots-block",
          "type": "figure",
          "figureId": "c13-fruit-separator-seven-slots"
        },
        {
          "id": "c13-fruit-separator-seven-slots-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "個数の組が「りんご1個、みかん1個、バナナ3個」なら列は「○｜○｜○○○」です。反対に、図の「○○｜｜○○○」からは「りんご2個、みかん0個、バナナ3個」と読めます。",
              "semanticId": "c13-fruit-separator-seven-slots-supplement-p1"
            }
          ]
        },
        {
          "id": "c13-03-heading",
          "type": "heading",
          "text": "式の文字と区画をどう対応させるか？"
        },
        {
          "id": "c13-equation-three-compartments-block",
          "type": "figure",
          "figureId": "c13-equation-three-compartments"
        },
        {
          "id": "c13-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "0以上の整数 ",
              "semanticId": "c13-03-prompt-p1"
            },
            {
              "type": "math",
              "latex": "x,y,z",
              "semanticId": "c13-03-prompt-p2"
            },
            {
              "type": "text",
              "text": " が ",
              "semanticId": "c13-03-prompt-p3"
            },
            {
              "type": "math",
              "latex": "x+y+z=7",
              "semanticId": "c13-03-prompt-p4"
            },
            {
              "type": "text",
              "text": " を満たします。式に書かれた文字の順に左から区画を対応させます。真ん中の区画にある丸の個数は",
              "semanticId": "c13-03-prompt-p5"
            },
            {
              "type": "choice",
              "itemId": "c13-03",
              "semanticId": "c13-03-prompt-p6"
            },
            {
              "type": "text",
              "text": "を表します。",
              "semanticId": "c13-03-prompt-p7"
            }
          ]
        },
        {
          "id": "c13-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "真ん中は ",
              "semanticId": "c13-03-after-p1"
            },
            {
              "type": "math",
              "latex": "y",
              "semanticId": "c13-03-after-p2"
            },
            {
              "type": "text",
              "text": " です。",
              "semanticId": "c13-03-after-p3"
            },
            {
              "type": "math",
              "latex": "x,y,z",
              "semanticId": "c13-03-after-p4"
            },
            {
              "type": "text",
              "text": " の個数を順に書くと、例えば (1、2、4) は「○｜○○｜○○○○」に対応します。",
              "semanticId": "c13-03-after-p5"
            }
          ]
        },
        {
          "id": "c13-equation-role-labels-block",
          "type": "figure",
          "figureId": "c13-equation-role-labels"
        },
        {
          "id": "c13-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この方程式を満たす組は",
              "semanticId": "c13-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c13-04",
              "semanticId": "c13-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c13-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c13-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "丸7個と仕切り2本の計9か所から、仕切りの2か所を選ぶので ",
              "semanticId": "c13-04-after-p1"
            },
            {
              "type": "math",
              "latex": "\\binom{9}{2}=36",
              "semanticId": "c13-04-after-p2"
            },
            {
              "type": "text",
              "text": " 通りです。どの列も左・中・右の個数を読むと一つの組に戻り、どの組も同じ順で丸を並べると一つの列になります。端や隣り合う仕切りも、この対応に含まれます。",
              "semanticId": "c13-04-after-p3"
            }
          ]
        },
        {
          "id": "c13-equation-nine-slots-block",
          "type": "figure",
          "figureId": "c13-equation-nine-slots"
        }
      ],
      "items": [
        {
          "id": "c13-01",
          "label": "C13-01",
          "prompt": "五つの丸を、左からりんご、みかん、バナナの順に仕切ります。「○○｜｜○○○」のとき、みかんは【　】個です。",
          "answer": "0",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "0",
            "2",
            "3"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "二本の仕切りの間に丸はいくつありますか。"
          ],
          "unit": "個"
        },
        {
          "id": "c13-02",
          "label": "C13-02",
          "prompt": "丸5個と仕切り2本の列は全部で7か所です。どの場所を選べば列が一つに決まりますか。【　】。",
          "answer": "仕切りを置く2か所",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "仕切りを置く2か所",
            "丸を置く3か所",
            "丸を置く1か所"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "仕切りの位置を決めたら、残りの場所には何が入りますか。"
          ]
        },
        {
          "id": "c13-03",
          "label": "C13-03",
          "prompt": "0以上の整数 x,y,z が x+y+z=7 を満たします。式に書かれた文字の順に左から区画を対応させます。真ん中の区画にある丸の個数は【　】を表します。",
          "answer": "y",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "x",
            "y",
            "z"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "りんご・みかん・バナナの図と同じく、区画の順には意味があります。左端に一つ目を置くと、次は式のどの文字ですか。"
          ]
        },
        {
          "id": "c13-04",
          "label": "C13-04",
          "prompt": "この方程式を満たす組は【　】通りです。",
          "answer": "36",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "21",
            "28",
            "36"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "丸は7個で、区画は三つです。二本の仕切りを置く場所の総数を数えます。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC13Unit] = validateTextbookUnits([rawUnit])
