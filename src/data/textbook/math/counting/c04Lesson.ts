import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c04",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C04",
    "orderInChapter": 4,
    "sourcePages": [
      21
    ]
  },
  "title": "和の法則",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.21",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "求める結果を重ならない場合に分け、それぞれの場合の数を足す。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "04",
      "title": "和の法則",
      "role": "concept",
      "figures": [
        {
          "id": "c04-dice-grid-empty",
          "src": "/assets/math/textbook/counting/c04/dice-grid-empty.svg",
          "caption": "大小のさいころの表",
          "alt": "大の目を行、小の目を列にした6×6の表。強調したマスはありません。",
          "overlays": []
        },
        {
          "id": "c04-dice-grid-sum4",
          "src": "/assets/math/textbook/counting/c04/dice-grid-sum4.svg",
          "caption": "和が4",
          "alt": "大の目を行、小の目を列にした6×6の表。和が4は大1・小3、大2・小2、大3・小1。",
          "overlays": []
        },
        {
          "id": "c04-dice-grid-sums4-9",
          "src": "/assets/math/textbook/counting/c04/dice-grid-sums4-9.svg",
          "caption": "和が4と和が9",
          "alt": "大の目を行、小の目を列にした6×6の表。和が4は大1・小3、大2・小2、大3・小1。和が9は大3・小6、大4・小5、大5・小4、大6・小3。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c04-01-heading",
          "type": "heading",
          "text": "どんなときに場合の数を足せるか？"
        },
        {
          "id": "c04-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大小2個のさいころを投げます。目は「大、小」の順です。",
              "semanticId": "c04-01-intro-p1"
            },
            {
              "type": "math",
              "latex": "(1,3)",
              "semanticId": "c04-01-intro-p2"
            },
            {
              "type": "text",
              "text": " と ",
              "semanticId": "c04-01-intro-p3"
            },
            {
              "type": "math",
              "latex": "(3,1)",
              "semanticId": "c04-01-intro-p4"
            },
            {
              "type": "text",
              "text": " は別の結果です。目の和が4または9になる結果は、何通りありますか。",
              "semanticId": "c04-01-intro-p5"
            }
          ]
        },
        {
          "id": "c04-dice-grid-empty-block",
          "type": "figure",
          "figureId": "c04-dice-grid-empty"
        },
        {
          "id": "c04-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "一つの結果が、和が4の場合と和が9の場合の両方に入ることは",
              "semanticId": "c04-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c04-01",
              "semanticId": "c04-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c04-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c04-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "同じ結果の和が4と9の両方になることはありません。和が4と和が9を、分けて調べます。",
              "semanticId": "c04-01-after-p1"
            }
          ]
        },
        {
          "id": "c04-01-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "和が4になる場合と、和が9になる場合を別々に調べます。",
              "semanticId": "c04-01-supplement-p1"
            }
          ]
        },
        {
          "id": "c04-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "和が4になる結果は",
              "semanticId": "c04-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c04-02",
              "semanticId": "c04-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c04-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c04-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "(1,3),(2,2),(3,1)",
              "semanticId": "c04-02-after-p1"
            },
            {
              "type": "text",
              "text": " の3通りです。",
              "semanticId": "c04-02-after-p2"
            }
          ]
        },
        {
          "id": "c04-dice-grid-sum4-block",
          "type": "figure",
          "figureId": "c04-dice-grid-sum4"
        },
        {
          "id": "c04-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "和が9になる結果は",
              "semanticId": "c04-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c04-03",
              "semanticId": "c04-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c04-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c04-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "(3,6),(4,5),(5,4),(6,3)",
              "semanticId": "c04-03-after-p1"
            },
            {
              "type": "text",
              "text": " の4通りです。",
              "semanticId": "c04-03-after-p2"
            }
          ]
        },
        {
          "id": "c04-dice-grid-sums4-9-block",
          "type": "figure",
          "figureId": "c04-dice-grid-sums4-9"
        },
        {
          "id": "c04-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "和が4または9になる結果は、全部で",
              "semanticId": "c04-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c04-04",
              "semanticId": "c04-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c04-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c04-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "一重の枠の3マスと二重の枠の4マスで、求める結果を一つずつ数え尽くせます。両方に属するマスはないので、",
              "semanticId": "c04-04-after-p1"
            },
            {
              "type": "math",
              "latex": "3+4=7",
              "semanticId": "c04-04-after-p2"
            },
            {
              "type": "text",
              "text": " 通りです。互いに重ならない場合に分け、そのすべてで求める結果を数え尽くすときは、各場合の数を足せます。これが",
              "semanticId": "c04-04-after-p3"
            },
            {
              "type": "term",
              "text": "和の法則",
              "usage": "first_definition",
              "semanticId": "c04-04-after-p4"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c04-04-after-p5"
            }
          ]
        },
        {
          "id": "c04-05-heading",
          "type": "heading",
          "text": "重なる場合はどう数えるか？"
        },
        {
          "id": "c04-05-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1個のさいころを使います。2の倍数の目は2、4、6。3の倍数の目は3、6です。",
              "semanticId": "c04-05-intro-p1"
            }
          ]
        },
        {
          "id": "c04-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "さいころを1個投げます。目が2の倍数または3の倍数になる結果を数えるとき、2の倍数の3通りと3の倍数の2通りを足すと、二重に数えるのは",
              "semanticId": "c04-05-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c04-05",
              "semanticId": "c04-05-prompt-p2"
            },
            {
              "type": "text",
              "text": "の場合です。",
              "semanticId": "c04-05-prompt-p3"
            }
          ]
        },
        {
          "id": "c04-05-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "6が両方に入ります。二重に数えた分を1回引くと ",
              "semanticId": "c04-05-after-p1"
            },
            {
              "type": "math",
              "latex": "3+2-1=4",
              "semanticId": "c04-05-after-p2"
            },
            {
              "type": "text",
              "text": " 通りです。「2の倍数」の2、4、6と、「2の倍数には入らない3の倍数」の3に分け直しても、",
              "semanticId": "c04-05-after-p3"
            },
            {
              "type": "math",
              "latex": "3+1=4",
              "semanticId": "c04-05-after-p4"
            },
            {
              "type": "text",
              "text": " 通りです。求める結果がすべて含まれ、どの目も1回ずつ数えられます。",
              "semanticId": "c04-05-after-p5"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "c04-01",
          "label": "C04-01",
          "prompt": "一つの結果が、和が4の場合と和が9の場合の両方に入ることは【　】。",
          "answer": "ない",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "ある",
            "ない",
            "大と小が同じときだけある"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "大と小の目が一つずつ決まると、その和も一つに決まります。"
          ]
        },
        {
          "id": "c04-02",
          "label": "C04-02",
          "prompt": "和が4になる結果は【　】通りです。",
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
            "大の目を1、2、3の順に考え、小の目を決めます。小は1以上です。"
          ],
          "unit": "通り"
        },
        {
          "id": "c04-03",
          "label": "C04-03",
          "prompt": "和が9になる結果は【　】通りです。",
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
            "小の目は1から6までです。大の目が2のとき、小はいくつ必要でしょうか。"
          ],
          "unit": "通り"
        },
        {
          "id": "c04-04",
          "label": "C04-04",
          "prompt": "和が4または9になる結果は、全部で【　】通りです。",
          "answer": "7",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "4",
            "7",
            "12"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "一重の枠と二重の枠に、同じマスがあるか振り返ります。"
          ],
          "unit": "通り"
        },
        {
          "id": "c04-05",
          "label": "C04-05",
          "prompt": "さいころを1個投げます。目が2の倍数または3の倍数になる結果を数えるとき、2の倍数の3通りと3の倍数の2通りを足すと、二重に数えるのは【　】の場合です。",
          "answer": "目が6",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "目が2",
            "目が3",
            "目が6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "「2、4、6」と「3、6」の両方にある目を探します。"
          ]
        }
      ]
    }
  ]
}

export const [mathCountingC04Unit] = validateTextbookUnits([rawUnit])
