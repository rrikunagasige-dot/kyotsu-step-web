import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c06-e2",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C06-E2",
    "orderInChapter": 62,
    "sourcePages": [
      24
    ]
  },
  "title": "補足　和集合と共通部分の範囲",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.24",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "和集合と共通部分の範囲の数え方を説明できる。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "62",
      "title": "補足　和集合と共通部分の範囲",
      "role": "concept",
      "figures": [
        {
          "id": "c06-e2-ext-sets-givens",
          "src": "/assets/math/textbook/counting/c06-e2/ext-sets-givens.svg",
          "caption": "全体と各集合の人数",
          "alt": "全体24人、Aは10人、Bは17人。重なり方は未確定。",
          "overlays": []
        },
        {
          "id": "c06-e2-ext-sets-nested",
          "src": "/assets/math/textbook/counting/c06-e2/ext-sets-nested.svg",
          "caption": "Aの全員がBに入るとき",
          "alt": "Aの10人すべてがBの17人に含まれる。全体は24人。",
          "overlays": []
        },
        {
          "id": "c06-e2-ext-sets-cover-all",
          "src": "/assets/math/textbook/counting/c06-e2/ext-sets-cover-all.svg",
          "caption": "24人がすべて輪に入るとき",
          "alt": "Aだけ7人、両方3人、Bだけ14人。輪の外は0人。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c06-e2-heading",
          "type": "heading",
          "text": "補足　和集合と共通部分の範囲"
        },
        {
          "id": "c06-e2-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "全体は24人。Aに入る人は10人、Bに入る人は17人です。両方に入る人数は分かっていません。",
              "semanticId": "c06-e2-intro-p1"
            }
          ]
        },
        {
          "id": "c06-e2-ext-sets-givens-block",
          "type": "figure",
          "figureId": "c06-e2-ext-sets-givens"
        },
        {
          "id": "c06-e2-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "Aに入る10人が全員Bにも入るとき、少なくとも一方に入る人数は",
              "semanticId": "c06-e2-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c06-e2-01",
              "semanticId": "c06-e2-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "人です。",
              "semanticId": "c06-e2-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c06-e2-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "A全体がBの内側に入り、和集合はBの17人です。和集合には常にBの17人が入るため、これが最小です。AがBの内側にある図を出します。",
              "semanticId": "c06-e2-01-after-p1"
            }
          ]
        },
        {
          "id": "c06-e2-ext-sets-nested-block",
          "type": "figure",
          "figureId": "c06-e2-ext-sets-nested"
        },
        {
          "id": "c06-e2-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "24人全員が少なくとも一方に入るとき、両方に入る人数は",
              "semanticId": "c06-e2-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c06-e2-02",
              "semanticId": "c06-e2-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "人です。",
              "semanticId": "c06-e2-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c06-e2-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "両方に入る人数は27−24で3人です。Aだけ7人、Bだけ14人、両方3人、外側0人の図を示します。どの配置でも両方に入る人数は3人以上で、Aに入る10人を超えません。両方に入る人数を3〜10人のどれかに決めると、Bだけに必要な人数は17からその人数を引いた7〜14人で、Aの外の14人から選べます。したがって共通部分は3〜10人、和集合は17〜24人の全範囲を実現できます。",
              "semanticId": "c06-e2-02-after-p1"
            }
          ]
        },
        {
          "id": "c06-e2-ext-sets-cover-all-block",
          "type": "figure",
          "figureId": "c06-e2-ext-sets-cover-all"
        }
      ],
      "items": [
        {
          "id": "c06-e2-01",
          "label": "C06-E2-01",
          "prompt": "Aに入る10人が全員Bにも入るとき、少なくとも一方に入る人数は【　】人です。",
          "answer": "17",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "10",
            "17",
            "24"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "Aの人を数えると、Bの17人に新しく何人加わりますか。"
          ],
          "unit": "人"
        },
        {
          "id": "c06-e2-02",
          "label": "C06-E2-02",
          "prompt": "24人全員が少なくとも一方に入るとき、両方に入る人数は【　】人です。",
          "answer": "3",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "7",
            "10"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "10人と17人を足すと、全体の24人を何人分上回りますか。"
          ],
          "unit": "人"
        }
      ]
    }
  ]
}

export const [mathCountingC06E2Unit] = validateTextbookUnits([rawUnit])
