import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c08",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C08",
    "orderInChapter": 8,
    "sourcePages": [
      29,
      30
    ]
  },
  "title": "円順列",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.29–30",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "回転で重なる円形の並びを一つとし、基準になる人を固定して数える。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "08",
      "title": "円順列",
      "role": "concept",
      "figures": [
        {
          "id": "c08-circle-rotations",
          "src": "/assets/math/textbook/counting/c08/circle-rotations.svg",
          "caption": "Aの位置が異なる二つの円卓",
          "alt": "上の席を起点に時計回りに読むと、図1はA、B、C、D、E、図2はD、E、A、B、Cと並んでいます。",
          "overlays": []
        },
        {
          "id": "c08-circle-matched-order",
          "src": "/assets/math/textbook/counting/c08/circle-matched-order.svg",
          "caption": "Aからの時計回りの順",
          "alt": "両方をAから時計回りに読むとA、B、C、D、E。鏡像はA、E、D、C、Bと逆になります。",
          "overlays": []
        },
        {
          "id": "c08-circle-fixed-a",
          "src": "/assets/math/textbook/counting/c08/circle-fixed-a.svg",
          "caption": "一人を固定する",
          "alt": "円卓の上にAを固定し、ほかの四席は空欄。",
          "overlays": []
        },
        {
          "id": "c08-circle-ab-block",
          "src": "/assets/math/textbook/counting/c08/circle-ab-block.svg",
          "caption": "AとBを一つのまとまりにする",
          "alt": "円卓にはAとBが入る一つの枠と、C、D、Eの席があります。まとまりの中の順序は未定。",
          "overlays": []
        },
        {
          "id": "c08-circle-ab-expanded",
          "src": "/assets/math/textbook/counting/c08/circle-ab-expanded.svg",
          "caption": "同じ位置で内部の順を替える",
          "alt": "左はA、B、C、D、Eの順、右はB、A、C、D、Eの順。C、D、Eの場所は同じで、AとBだけを入れ替えました。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c08-01-heading",
          "type": "heading",
          "text": "回しただけの円卓を何通りと数えるか？"
        },
        {
          "id": "c08-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c08-01-intro-p1",
              "type": "text",
              "text": "番号のない円卓の席にA・B・C・D・Eの5人が座ります。円卓を回して重なる並びは同じ一通りとします。"
            }
          ]
        },
        {
          "id": "c08-circle-rotations-block",
          "type": "figure",
          "figureId": "c08-circle-rotations"
        },
        {
          "id": "c08-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c08-01-prompt-p1",
              "type": "text",
              "text": "図のAを同じ位置に合わせます。Aから時計回りに読んだほかの4人の順番は"
            },
            {
              "type": "choice",
              "itemId": "c08-01",
              "semanticId": "c08-01-prompt-p2"
            },
            {
              "semanticId": "c08-01-prompt-p3",
              "type": "text",
              "text": "。"
            }
          ]
        },
        {
          "id": "c08-01-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c08-01-after-p1",
              "type": "text",
              "text": "Aからの時計回りの順がすべて同じなので、回すと重なる一通りです。この円卓の鏡像では4人の順が逆になり、回転だけでは重なりません。"
            }
          ]
        },
        {
          "id": "c08-circle-matched-order-block",
          "type": "figure",
          "figureId": "c08-circle-matched-order"
        },
        {
          "id": "c08-circle-fixed-a-block",
          "type": "figure",
          "figureId": "c08-circle-fixed-a"
        },
        {
          "id": "c08-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c08-02-prompt-p1",
              "type": "text",
              "text": "Aを上に固定します。残り4人を回りに並べる方法は"
            },
            {
              "type": "choice",
              "itemId": "c08-02",
              "semanticId": "c08-02-prompt-p2"
            },
            {
              "semanticId": "c08-02-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c08-02-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c08-02-after-p1",
              "type": "text",
              "text": "Aを上に置くと、回転で重なる一組を、Aの次から始まる一つの順番で表せます。逆に、その順番を決めれば円卓の並びが一つに決まります。よって "
            },
            {
              "semanticId": "c08-02-after-p2",
              "type": "math",
              "latex": "4!=24"
            },
            {
              "semanticId": "c08-02-after-p3",
              "type": "text",
              "text": " 通りです。この並べ方を"
            },
            {
              "semanticId": "c08-02-after-p4",
              "type": "term",
              "text": "円順列",
              "usage": "first_definition"
            },
            {
              "semanticId": "c08-02-after-p5",
              "type": "text",
              "text": "といいます。異なる "
            },
            {
              "semanticId": "c08-02-after-p6",
              "type": "math",
              "latex": "n"
            },
            {
              "semanticId": "c08-02-after-p7",
              "type": "text",
              "text": " 人なら "
            },
            {
              "semanticId": "c08-02-after-p8",
              "type": "math",
              "latex": "(n-1)!"
            },
            {
              "semanticId": "c08-02-after-p9",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        },
        {
          "id": "c08-03-heading",
          "type": "heading",
          "text": "隣り合う二人は、どう数えるか？"
        },
        {
          "id": "c08-circle-ab-block-block",
          "type": "figure",
          "figureId": "c08-circle-ab-block"
        },
        {
          "id": "c08-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c08-03-prompt-p1",
              "type": "text",
              "text": "AとBが隣り合うには、二人を一つのまとまりにした後、さらに"
            },
            {
              "type": "choice",
              "itemId": "c08-03",
              "semanticId": "c08-03-prompt-p2"
            },
            {
              "semanticId": "c08-03-prompt-p3",
              "type": "text",
              "text": "を数えます。"
            }
          ]
        },
        {
          "id": "c08-03-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c08-03-after-p1",
              "type": "text",
              "text": "まとまりと残り3人の円順列は "
            },
            {
              "semanticId": "c08-03-after-p2",
              "type": "math",
              "latex": "3!"
            },
            {
              "semanticId": "c08-03-after-p3",
              "type": "text",
              "text": " 通り。各場合にAB・BAの2通りがあるので、"
            },
            {
              "semanticId": "c08-03-after-p4",
              "type": "math",
              "latex": "3!\\times2=12"
            },
            {
              "semanticId": "c08-03-after-p5",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        },
        {
          "id": "c08-circle-ab-expanded-block",
          "type": "figure",
          "figureId": "c08-circle-ab-expanded"
        }
      ],
      "items": [
        {
          "id": "c08-01",
          "label": "C08-01",
          "prompt": "図のAを同じ位置に合わせます。Aから時計回りに読んだほかの4人の順番は【　】。",
          "answer": "二つの図で同じ",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "二つの図で同じ",
            "二つの図で逆になる",
            "開始位置を決めても比べられない"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "どちらもAの次に座っている人から順番に読みます。"
          ]
        },
        {
          "id": "c08-02",
          "label": "C08-02",
          "prompt": "Aを上に固定します。残り4人を回りに並べる方法は【　】通りです。",
          "answer": "24",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "12",
            "24",
            "120"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "Aの場所を決めたので、動かして数える人は何人ですか。"
          ],
          "unit": "通り"
        },
        {
          "id": "c08-03",
          "label": "C08-03",
          "prompt": "AとBが隣り合うには、二人を一つのまとまりにした後、さらに【　】を数えます。",
          "answer": "まとまりの中のA・Bの順",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "まとまりの中のA・Bの順",
            "同じ円卓の5回転",
            "残り3人のうち一人の席番号"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "ほかの人をその位置に置いたまま、ABの順とBAの順を区別できますか。"
          ]
        }
      ]
    }
  ]
}

export const [mathCountingC08Unit] = validateTextbookUnits([rawUnit])
