import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c12",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C12",
    "orderInChapter": 12,
    "sourcePages": [
      36,
      37,
      38
    ]
  },
  "title": "同じものを含む順列・最短経路",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.36–38",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "重複の回数を除いて列を数え、最短経路と記号の列を対応させる。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "12",
      "title": "同じものを含む順列・最短経路",
      "role": "concept",
      "figures": [
        {
          "id": "c12-letter-number-slots",
          "src": "/assets/math/textbook/counting/c12/letter-number-slots.svg",
          "caption": "AABBBに仮の番号を付ける",
          "alt": "一例はA1、A2、B1、B2、B3。各カードに異なる仮の番号がある。",
          "overlays": []
        },
        {
          "id": "c12-letter-internal-permutations",
          "src": "/assets/math/textbook/counting/c12/letter-internal-permutations.svg",
          "caption": "番号だけを入れ替える",
          "alt": "Aの二つの位置で番号を入れ替えると2!通り。Bの三つの位置で番号を入れ替えると3!通り。",
          "overlays": []
        },
        {
          "id": "c12-letter-index-selection",
          "src": "/assets/math/textbook/counting/c12/letter-index-selection.svg",
          "caption": "Aを置く二か所",
          "alt": "5か所のうち2番目と4番目にAを置く一例。残る1、3、5番目はB。",
          "overlays": []
        },
        {
          "id": "c12-grid-endpoints",
          "src": "/assets/math/textbook/counting/c12/grid-endpoints.svg",
          "caption": "出発点と終点",
          "alt": "東に4区画、北に3区画の格子。左下が出発、右上が終点。方位は右が東、上が北。",
          "overlays": []
        },
        {
          "id": "c12-grid-word-example",
          "src": "/assets/math/textbook/counting/c12/grid-word-example.svg",
          "caption": "一歩ずつ記号に対応させる",
          "alt": "出発から東、北、東、北、東、北、東と進む例。順にE、N、E、N、E、N、E。",
          "overlays": []
        },
        {
          "id": "c12-grid-point-c",
          "src": "/assets/math/textbook/counting/c12/grid-point-c.svg",
          "caption": "途中点Cの位置",
          "alt": "出発より東へ2歩、北へ1歩の交点がC。経路線は描いていない。",
          "overlays": []
        },
        {
          "id": "c12-grid-via-c",
          "src": "/assets/math/textbook/counting/c12/grid-via-c.svg",
          "caption": "Cで区切った二つの経路",
          "alt": "Cまでは東2・北1。Cから終点までは東2・北2。経路の前半と後半を実線と破線で示す。",
          "overlays": []
        },
        {
          "id": "c12-grid-path-c-compare",
          "src": "/assets/math/textbook/counting/c12/grid-path-c-compare.svg",
          "caption": "Cを通る道と通らない道",
          "alt": "左はCを通る経路、右はCを通らずに同じ終点へ着く経路。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c12-01-heading",
          "type": "heading",
          "text": "番号を消すと、何通りが一つにまとまるか？"
        },
        {
          "id": "c12-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "Aが2枚、Bが3枚あるカードを一列に並べます。Aどうし、Bどうしはそれぞれ区別しません。",
              "semanticId": "c12-01-intro-p1"
            }
          ]
        },
        {
          "id": "c12-letter-number-slots-block",
          "type": "figure",
          "figureId": "c12-letter-number-slots"
        },
        {
          "id": "c12-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "5枚それぞれに仮の番号を付けます。番号を消すとAABBBになる列は",
              "semanticId": "c12-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c12-01",
              "semanticId": "c12-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c12-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c12-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "最初の二枠のAの番号は ",
              "semanticId": "c12-01-after-p1"
            },
            {
              "type": "math",
              "latex": "2!",
              "semanticId": "c12-01-after-p2"
            },
            {
              "type": "text",
              "text": " 通り、残り三枠のBの番号は ",
              "semanticId": "c12-01-after-p3"
            },
            {
              "type": "math",
              "latex": "3!",
              "semanticId": "c12-01-after-p4"
            },
            {
              "type": "text",
              "text": " 通りです。両方を独立に選べるので ",
              "semanticId": "c12-01-after-p5"
            },
            {
              "type": "math",
              "latex": "2!\\times3!=12",
              "semanticId": "c12-01-after-p6"
            },
            {
              "type": "text",
              "text": " 通り。番号の付け替えを別々の枠で示します。",
              "semanticId": "c12-01-after-p7"
            }
          ]
        },
        {
          "id": "c12-letter-internal-permutations-block",
          "type": "figure",
          "figureId": "c12-letter-internal-permutations"
        },
        {
          "id": "c12-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "番号がある5枚の並べ方は120通りです。番号を消した列は",
              "semanticId": "c12-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c12-02",
              "semanticId": "c12-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c12-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c12-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "5!/(2!3!)=10",
              "semanticId": "c12-02-after-p1"
            },
            {
              "type": "text",
              "text": " 通り。Aを置く2か所を5か所から選んでも10通りになります。位置の表で、残る3か所がBに決まることを示します。",
              "semanticId": "c12-02-after-p2"
            }
          ]
        },
        {
          "id": "c12-letter-index-selection-block",
          "type": "figure",
          "figureId": "c12-letter-index-selection"
        },
        {
          "id": "c12-letter-index-selection-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "全部で ",
              "semanticId": "c12-letter-index-selection-supplement-p1"
            },
            {
              "type": "math",
              "latex": "n",
              "semanticId": "c12-letter-index-selection-supplement-p2"
            },
            {
              "type": "text",
              "text": " 枚のカードがあり、種類ごとに ",
              "semanticId": "c12-letter-index-selection-supplement-p3"
            },
            {
              "type": "math",
              "latex": "p",
              "semanticId": "c12-letter-index-selection-supplement-p4"
            },
            {
              "type": "text",
              "text": " 枚、",
              "semanticId": "c12-letter-index-selection-supplement-p5"
            },
            {
              "type": "math",
              "latex": "q",
              "semanticId": "c12-letter-index-selection-supplement-p6"
            },
            {
              "type": "text",
              "text": " 枚、",
              "semanticId": "c12-letter-index-selection-supplement-p7"
            },
            {
              "type": "math",
              "latex": "r",
              "semanticId": "c12-letter-index-selection-supplement-p8"
            },
            {
              "type": "text",
              "text": " 枚、…あるとします。すべてに番号を付ければ ",
              "semanticId": "c12-letter-index-selection-supplement-p9"
            },
            {
              "type": "math",
              "latex": "n!",
              "semanticId": "c12-letter-index-selection-supplement-p10"
            },
            {
              "type": "text",
              "text": " 通りです。番号を消した一つの列には、その種類の位置の中だけで番号を付け替えた ",
              "semanticId": "c12-letter-index-selection-supplement-p11"
            },
            {
              "type": "math",
              "latex": "p!\\times q!\\times r!\\times\\cdots",
              "semanticId": "c12-letter-index-selection-supplement-p12"
            },
            {
              "type": "text",
              "text": " 通りが対応します。したがって番号を消した列の総数は ",
              "semanticId": "c12-letter-index-selection-supplement-p13"
            },
            {
              "type": "math",
              "latex": "\\dfrac{n!}{p!q!r!\\cdots}",
              "semanticId": "c12-letter-index-selection-supplement-p14"
            },
            {
              "type": "text",
              "text": " 通りです。",
              "semanticId": "c12-letter-index-selection-supplement-p15"
            }
          ]
        },
        {
          "id": "c12-03-heading",
          "type": "heading",
          "text": "最短経路をどう表すか？"
        },
        {
          "id": "c12-grid-endpoints-block",
          "type": "figure",
          "figureId": "c12-grid-endpoints"
        },
        {
          "id": "c12-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "格子の線に沿って、一歩ずつ出発点から終点へ進みます。終点は出発点より東に4歩、北に3歩の位置です。最短経路を東E・北Nで表すと、Eは",
              "semanticId": "c12-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c12-03",
              "semanticId": "c12-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c12-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c12-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "東に4歩分、北に3歩分進むので少なくとも7歩必要です。西や南への一歩は、その分を戻す一歩も必要です。7歩で着く道はEが4個、Nが3個。経路をたどると列が一つに決まり、列を読めば経路も一つに決まります。全体は ",
              "semanticId": "c12-03-after-p1"
            },
            {
              "type": "math",
              "latex": "7!/(4!3!)=35",
              "semanticId": "c12-03-after-p2"
            },
            {
              "type": "text",
              "text": " 通りです。",
              "semanticId": "c12-03-after-p3"
            }
          ]
        },
        {
          "id": "c12-grid-word-example-block",
          "type": "figure",
          "figureId": "c12-grid-word-example"
        },
        {
          "id": "c12-grid-point-c-block",
          "type": "figure",
          "figureId": "c12-grid-point-c"
        },
        {
          "id": "c12-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "出発点から東2歩・北1歩の位置をCとします。Cまでの最短経路は3通り、Cから終点までは6通りです。Cを通る最短経路の数は",
              "semanticId": "c12-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c12-04",
              "semanticId": "c12-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c12-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c12-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "Cまでの東2歩・北1歩は3通り。Cから先の東2歩・北2歩は6通りです。合わせ方は ",
              "semanticId": "c12-04-after-p1"
            },
            {
              "type": "math",
              "latex": "3\\times6=18",
              "semanticId": "c12-04-after-p2"
            },
            {
              "type": "text",
              "text": " 通り。格子でCの前後を区切ります。",
              "semanticId": "c12-04-after-p3"
            }
          ]
        },
        {
          "id": "c12-grid-via-c-block",
          "type": "figure",
          "figureId": "c12-grid-via-c"
        },
        {
          "id": "c12-grid-via-c-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "Cを通る最短経路はCで一か所に区切れます。前半と後半で最短の道を選んでつなぐと全体で7歩になり、もとの最短経路に戻ります。",
              "semanticId": "c12-grid-via-c-supplement-p1"
            }
          ]
        },
        {
          "id": "c12-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "Cを通らない最短経路は",
              "semanticId": "c12-05-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c12-05",
              "semanticId": "c12-05-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c12-05-prompt-p3"
            }
          ]
        },
        {
          "id": "c12-05-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "35-18=17",
              "semanticId": "c12-05-after-p1"
            },
            {
              "type": "text",
              "text": " 通りです。通る場合と通らない場合は重ならず、合わせると最短経路全体になります。",
              "semanticId": "c12-05-after-p2"
            }
          ]
        },
        {
          "id": "c12-grid-path-c-compare-block",
          "type": "figure",
          "figureId": "c12-grid-path-c-compare"
        }
      ],
      "items": [
        {
          "id": "c12-01",
          "label": "C12-01",
          "prompt": "5枚それぞれに仮の番号を付けます。番号を消すとAABBBになる列は【　】通りです。",
          "answer": "12",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "5",
            "12",
            "120"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "Aの二つの場所の中で番号を動かせます。Bの三つの場所でも同じように考えます。"
          ],
          "unit": "通り"
        },
        {
          "id": "c12-02",
          "label": "C12-02",
          "prompt": "番号がある5枚の並べ方は120通りです。番号を消した列は【　】通りです。",
          "answer": "10",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "5",
            "10",
            "12"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "番号付きの12通りが、一つの番号なしの列にまとまります。"
          ],
          "unit": "通り"
        },
        {
          "id": "c12-03",
          "label": "C12-03",
          "prompt": "格子の線に沿って、一歩ずつ出発点から終点へ進みます。終点は出発点より東に4歩、北に3歩の位置です。最短経路を東E・北Nで表すと、Eは【　】個です。",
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
            "Eは東に進む一歩です。東と西の移動を合わせて、出発点から何歩分東に進む必要がありますか。"
          ],
          "unit": "個"
        },
        {
          "id": "c12-04",
          "label": "C12-04",
          "prompt": "出発点から東2歩・北1歩の位置をCとします。Cまでの最短経路は3通り、Cから終点までは6通りです。Cを通る最短経路の数は【　】です。",
          "answer": "3×6",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "3＋6",
            "3×6",
            "35−6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "Cまでの一つの道順それぞれに対し、Cから先の道順は何通り選べますか。"
          ]
        },
        {
          "id": "c12-05",
          "label": "C12-05",
          "prompt": "Cを通らない最短経路は【　】通りです。",
          "answer": "17",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "6",
            "17",
            "18"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "全35通りは、Cを通る場合と通らない場合に分けられます。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC12Unit] = validateTextbookUnits([rawUnit])
