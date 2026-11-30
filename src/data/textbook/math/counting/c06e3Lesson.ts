import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c06-e3",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C06-E3",
    "orderInChapter": 63,
    "sourcePages": [
      24
    ]
  },
  "title": "補足　両端がある区間の倍数",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.24",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "両端がある区間の倍数の数え方を説明できる。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "63",
      "title": "補足　両端がある区間の倍数",
      "role": "concept",
      "figures": [
        {
          "id": "c06-e3-ext-multiples-interval",
          "src": "/assets/math/textbook/counting/c06-e3/ext-multiples-interval.svg",
          "caption": "20と50を含む区間",
          "alt": "20から50までの整数を取る数直線。倍数の目印は未表示。",
          "overlays": []
        },
        {
          "id": "c06-e3-ext-multiples-first",
          "src": "/assets/math/textbook/counting/c06-e3/ext-multiples-first.svg",
          "caption": "範囲内で最初の倍数",
          "alt": "4の倍数は20から、6の倍数は24から。",
          "overlays": []
        },
        {
          "id": "c06-e3-ext-multiples-overlap",
          "src": "/assets/math/textbook/counting/c06-e3/ext-multiples-overlap.svg",
          "caption": "4と6の両方の倍数",
          "alt": "4の倍数は実線、6の倍数は破線。24、36、48に二種類の印がつく。",
          "overlays": []
        },
        {
          "id": "c06-e3-ext-multiples-only-and-neither",
          "src": "/assets/math/textbook/counting/c06-e3/ext-multiples-only-and-neither.svg",
          "caption": "4だけと、どちらでもない場合",
          "alt": "4の倍数で6の倍数ではない整数は5個。どちらの倍数でもない整数は21個。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c06-e3-heading",
          "type": "heading",
          "text": "補足　両端がある区間の倍数"
        },
        {
          "id": "c06-e3-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "20から50までの整数を数えます。20と50も含めます。",
              "semanticId": "c06-e3-intro-p1"
            }
          ]
        },
        {
          "id": "c06-e3-ext-multiples-interval-block",
          "type": "figure",
          "figureId": "c06-e3-ext-multiples-interval"
        },
        {
          "id": "c06-e3-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この範囲で最初に出る4の倍数と6の倍数は、それぞれ",
              "semanticId": "c06-e3-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c06-e3-01",
              "semanticId": "c06-e3-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c06-e3-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c06-e3-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "4の倍数は20から、6の倍数は24からです。数直線では、最初の倍数の位置にそれぞれ印があります。",
              "semanticId": "c06-e3-01-after-p1"
            }
          ]
        },
        {
          "id": "c06-e3-ext-multiples-first-block",
          "type": "figure",
          "figureId": "c06-e3-ext-multiples-first"
        },
        {
          "id": "c06-e3-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "4の倍数または6の倍数である整数は",
              "semanticId": "c06-e3-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c06-e3-02",
              "semanticId": "c06-e3-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c06-e3-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c06-e3-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "4の倍数が8個、6の倍数が5個。両方に入る24、36、48の3個を1回分引き、8＋5−3＝10個です。数直線では、この三つの位置で実線と破線の印が重なります。",
              "semanticId": "c06-e3-02-after-p1"
            }
          ]
        },
        {
          "id": "c06-e3-ext-multiples-overlap-block",
          "type": "figure",
          "figureId": "c06-e3-ext-multiples-overlap"
        },
        {
          "id": "c06-e3-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "4の倍数で、6の倍数ではない整数は",
              "semanticId": "c06-e3-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c06-e3-03",
              "semanticId": "c06-e3-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c06-e3-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c06-e3-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "4の倍数8個から両方の3個を引いて5個です。一方、どちらの倍数でもない整数は、範囲内の31個から一方以上の10個を引いて21個です。該当する二つの範囲を別々に示します。",
              "semanticId": "c06-e3-03-after-p1"
            }
          ]
        },
        {
          "id": "c06-e3-ext-multiples-only-and-neither-block",
          "type": "figure",
          "figureId": "c06-e3-ext-multiples-only-and-neither"
        }
      ],
      "items": [
        {
          "id": "c06-e3-01",
          "label": "C06-E3-01",
          "prompt": "この範囲で最初に出る4の倍数と6の倍数は、それぞれ【　】です。",
          "answer": "20と24",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "20と18",
            "20と24",
            "24と24"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "20で数え始めます。20より小さい倍数は範囲に入りますか。"
          ]
        },
        {
          "id": "c06-e3-02",
          "label": "C06-E3-02",
          "prompt": "4の倍数または6の倍数である整数は【　】個です。",
          "answer": "10",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "8",
            "10",
            "13"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "どちらの倍数にも入る整数は、12ずつ離れて並びます。"
          ],
          "unit": "個"
        },
        {
          "id": "c06-e3-03",
          "label": "C06-E3-03",
          "prompt": "4の倍数で、6の倍数ではない整数は【　】個です。",
          "answer": "5",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "5",
            "7"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "4の倍数の列を出発点にし、両方にある印を除きます。"
          ],
          "unit": "個"
        }
      ]
    }
  ]
}

export const [mathCountingC06E3Unit] = validateTextbookUnits([rawUnit])
