import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c14-e6",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C14-E6",
    "orderInChapter": 146,
    "sourcePages": [
      40
    ]
  },
  "title": "補足　同じ色の玉を並べる",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.40",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "同じ色の玉を並べるの数え方を説明できる。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "146",
      "title": "補足　同じ色の玉を並べる",
      "role": "concept",
      "figures": [
        {
          "id": "c14-e6-ext-beads-joined-red",
          "src": "/assets/math/textbook/counting/c14-e6/ext-beads-joined-red.svg",
          "caption": "隣り合う赤を囲む",
          "alt": "赤、赤、青、白、青、青、白の一列。隣り合う赤2個を一つの枠で囲んでいる。",
          "overlays": []
        },
        {
          "id": "c14-e6-ext-beads-same-red-swap",
          "src": "/assets/math/textbook/counting/c14-e6/ext-beads-same-red-swap.svg",
          "caption": "赤を交換しても同じ色の列",
          "alt": "枠の中の赤2個を交換しても同じ列。枠の外の色の順序も同じ。",
          "overlays": []
        },
        {
          "id": "c14-e6-ext-beads-unfold",
          "src": "/assets/math/textbook/counting/c14-e6/ext-beads-unfold.svg",
          "caption": "まとまりを元に戻す",
          "alt": "赤の組、青、白、青、青、白の六つを並べ、赤の組を二つに開くと七個の元の列になる。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c14-e6-heading",
          "type": "heading",
          "text": "補足　同じ色の玉を並べる"
        },
        {
          "id": "c14-e6-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "赤2個、青3個、白2個の玉を一列に並べます。赤2個は続いて並びます。同じ色の玉は区別しません。",
              "semanticId": "c14-e6-intro-p1"
            }
          ]
        },
        {
          "id": "c14-e6-ext-beads-joined-red-block",
          "type": "figure",
          "figureId": "c14-e6-ext-beads-joined-red"
        },
        {
          "id": "c14-e6-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "赤2個を一つのまとまりとして数えます。まとまりの中の赤を交換すると",
              "semanticId": "c14-e6-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-e6-01",
              "semanticId": "c14-e6-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c14-e6-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-e6-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "赤には区別がないので、交換しても同じ色の列です。赤2個を一枠で囲み、まとまりの図を示します。",
              "semanticId": "c14-e6-01-after-p1"
            }
          ]
        },
        {
          "id": "c14-e6-ext-beads-same-red-swap-block",
          "type": "figure",
          "figureId": "c14-e6-ext-beads-same-red-swap"
        },
        {
          "id": "c14-e6-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "この条件を満たす並べ方は",
              "semanticId": "c14-e6-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-e6-02",
              "semanticId": "c14-e6-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c14-e6-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-e6-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "まとまり1つを含め6個あり、青3個と白2個の内部の順は区別しません。6!/(3!×2!)＝60通りです。赤のまとまりを二つの赤に戻せば、条件を満たす列を一つ作れます。",
              "semanticId": "c14-e6-02-after-p1"
            }
          ]
        },
        {
          "id": "c14-e6-ext-beads-unfold-block",
          "type": "figure",
          "figureId": "c14-e6-ext-beads-unfold"
        }
      ],
      "items": [
        {
          "id": "c14-e6-01",
          "label": "C14-E6-01",
          "prompt": "赤2個を一つのまとまりとして数えます。まとまりの中の赤を交換すると【　】。",
          "answer": "同じ列になる",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "同じ列になる",
            "別の列になる",
            "青の位置によって変わる"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "赤の2個に名前や番号は付いていますか。"
          ]
        },
        {
          "id": "c14-e6-02",
          "label": "C14-E6-02",
          "prompt": "この条件を満たす並べ方は【　】通りです。",
          "answer": "60",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "30",
            "60",
            "120"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "赤のまとまり1つ、青3つ、白2つを並べます。同じ色の中で区別しないものを確かめます。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC14E6Unit] = validateTextbookUnits([rawUnit])
