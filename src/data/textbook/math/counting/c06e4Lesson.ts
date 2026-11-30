import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c06-e4",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C06-E4",
    "orderInChapter": 64,
    "sourcePages": [
      24
    ]
  },
  "title": "補足　限られた硬貨から作る金額",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.24",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "限られた硬貨から作る金額の数え方を説明できる。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "64",
      "title": "補足　限られた硬貨から作る金額",
      "role": "concept",
      "figures": [
        {
          "id": "c06-e4-ext-coins-inventory",
          "src": "/assets/math/textbook/counting/c06-e4/ext-coins-inventory.svg",
          "caption": "使える硬貨",
          "alt": "100円2枚、50円1枚、10円3枚。合計欄は空白。",
          "overlays": []
        },
        {
          "id": "c06-e4-ext-coins-under-hundred",
          "src": "/assets/math/textbook/counting/c06-e4/ext-coins-under-hundred.svg",
          "caption": "100円を使わない場合",
          "alt": "50円1枚と10円3枚をすべて使って80円。",
          "overlays": []
        },
        {
          "id": "c06-e4-ext-coins-zero-case",
          "src": "/assets/math/textbook/counting/c06-e4/ext-coins-zero-case.svg",
          "caption": "全部0枚を除く",
          "alt": "100円1枚、50円0枚、10円2枚で120円。全部0枚は0円として除く。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c06-e4-heading",
          "type": "heading",
          "text": "補足　限られた硬貨から作る金額"
        },
        {
          "id": "c06-e4-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "100円硬貨2枚、50円硬貨1枚、10円硬貨3枚があります。これらの硬貨から、いくらの金額を作れるでしょうか。同じ金額は一つに数えます。",
              "semanticId": "c06-e4-intro-p1"
            }
          ]
        },
        {
          "id": "c06-e4-ext-coins-inventory-block",
          "type": "figure",
          "figureId": "c06-e4-ext-coins-inventory"
        },
        {
          "id": "c06-e4-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "100円硬貨を使わずに作れる最も大きい金額は",
              "semanticId": "c06-e4-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c06-e4-01",
              "semanticId": "c06-e4-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "円です。",
              "semanticId": "c06-e4-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c06-e4-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "50＋30＝80円です。100円を1枚増やした分を、これらの硬貨だけで補うことはできません。同じ100円の枚数でも、50円1枚の差を10円硬貨で補うことはできません。手元の硬貨を額面別の三枠に示します。",
              "semanticId": "c06-e4-01-after-p1"
            }
          ]
        },
        {
          "id": "c06-e4-ext-coins-under-hundred-block",
          "type": "figure",
          "figureId": "c06-e4-ext-coins-under-hundred"
        },
        {
          "id": "c06-e4-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "作れる正の金額は",
              "semanticId": "c06-e4-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c06-e4-02",
              "semanticId": "c06-e4-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "種類です。",
              "semanticId": "c06-e4-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c06-e4-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "100円、50円、10円の枚数は、それぞれ3、2、4通りです。枚数の組が違えば金額が違うので24種類。このうち全部0枚の1種類を除き23種類です。3×2×4と、そこから除く0円の組を対応づけます。",
              "semanticId": "c06-e4-02-after-p1"
            }
          ]
        },
        {
          "id": "c06-e4-ext-coins-zero-case-block",
          "type": "figure",
          "figureId": "c06-e4-ext-coins-zero-case"
        }
      ],
      "items": [
        {
          "id": "c06-e4-01",
          "label": "C06-E4-01",
          "prompt": "100円硬貨を使わずに作れる最も大きい金額は【　】円です。",
          "answer": "80",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "30",
            "80",
            "100"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "50円硬貨1枚と10円硬貨3枚を全部使うといくらになりますか。"
          ],
          "unit": "円"
        },
        {
          "id": "c06-e4-02",
          "label": "C06-E4-02",
          "prompt": "作れる正の金額は【　】種類です。",
          "answer": "23",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "20",
            "23",
            "24"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "額面ごとの枚数を選んだ後、まだ数に入っている0円の作り方を考えます。"
          ],
          "unit": "種類"
        }
      ]
    }
  ]
}

export const [mathCountingC06E4Unit] = validateTextbookUnits([rawUnit])
