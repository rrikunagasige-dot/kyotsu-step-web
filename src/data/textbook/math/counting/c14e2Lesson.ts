import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c14-e2",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C14-E2",
    "orderInChapter": 142,
    "sourcePages": [
      40
    ]
  },
  "title": "補足　部分集合を数える",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.40",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "部分集合を数えるの数え方を説明できる。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "142",
      "title": "補足　部分集合を数える",
      "role": "concept",
      "figures": [
        {
          "id": "c14-e2-ext-subset-four-elements",
          "src": "/assets/math/textbook/counting/c14-e2/ext-subset-four-elements.svg",
          "caption": "四つの要素",
          "alt": "a、b、c、dの欄はまだ空白。",
          "overlays": []
        },
        {
          "id": "c14-e2-ext-subset-ac-row",
          "src": "/assets/math/textbook/counting/c14-e2/ext-subset-ac-row.svg",
          "caption": "aとcを入れる例",
          "alt": "aとcは入れる、bとdは入れない。",
          "overlays": []
        },
        {
          "id": "c14-e2-ext-subset-empty-row",
          "src": "/assets/math/textbook/counting/c14-e2/ext-subset-empty-row.svg",
          "caption": "全部を入れないと空集合",
          "alt": "4要素すべてで入れないと空集合になる。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c14-e2-heading",
          "type": "heading",
          "text": "補足　部分集合を数える"
        },
        {
          "id": "c14-e2-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "集合は ",
              "semanticId": "c14-e2-intro-p1"
            },
            {
              "type": "math",
              "latex": "\\{a,b,c,d\\}",
              "semanticId": "c14-e2-intro-p2"
            },
            {
              "type": "text",
              "text": " です。この集合からどの要素を入れるかを決めて、部分集合を数えます。",
              "semanticId": "c14-e2-intro-p3"
            }
          ]
        },
        {
          "id": "c14-e2-ext-subset-four-elements-block",
          "type": "figure",
          "figureId": "c14-e2-ext-subset-four-elements"
        },
        {
          "id": "c14-e2-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "部分集合を一つ指定するため、各要素について",
              "semanticId": "c14-e2-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-e2-01",
              "semanticId": "c14-e2-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "を決めます。",
              "semanticId": "c14-e2-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-e2-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "aとcを入れ、bとdを入れません。要素ごとの選択を一行に示します。",
              "semanticId": "c14-e2-01-after-p1"
            }
          ]
        },
        {
          "id": "c14-e2-ext-subset-ac-row-block",
          "type": "figure",
          "figureId": "c14-e2-ext-subset-ac-row"
        },
        {
          "id": "c14-e2-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この集合の部分集合は",
              "semanticId": "c14-e2-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-e2-02",
              "semanticId": "c14-e2-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c14-e2-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-e2-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "2^4=16",
              "semanticId": "c14-e2-02-after-p1"
            },
            {
              "type": "text",
              "text": " 個です。四つすべてで「入れない」を選んだ一行が空集合です。どの選択列からも部分集合が一つ決まり、部分集合から選択列にも戻れます。",
              "semanticId": "c14-e2-02-after-p2"
            }
          ]
        },
        {
          "id": "c14-e2-ext-subset-empty-row-block",
          "type": "figure",
          "figureId": "c14-e2-ext-subset-empty-row"
        }
      ],
      "items": [
        {
          "id": "c14-e2-01",
          "label": "C14-E2-01",
          "prompt": "部分集合を一つ指定するため、各要素について【　】を決めます。",
          "answer": "入れるか入れないか",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "入れるか入れないか",
            "並べる順序",
            "同じ要素を何個入れるか"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "たとえば {a,c} を作るとき、bとdはどうしますか。"
          ]
        },
        {
          "id": "c14-e2-02",
          "label": "C14-E2-02",
          "prompt": "この集合の部分集合は【　】個です。",
          "answer": "16",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "8",
            "15",
            "16"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "四つの要素それぞれにある選択と、全部を入れない選択を確認します。"
          ],
          "unit": "個"
        }
      ]
    }
  ]
}

export const [mathCountingC14E2Unit] = validateTextbookUnits([rawUnit])
