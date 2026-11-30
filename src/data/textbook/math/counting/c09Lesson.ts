import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c09",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C09",
    "orderInChapter": 9,
    "sourcePages": [
      30,
      31
    ]
  },
  "title": "重複順列",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.30–31",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "再使用できる記号の並びを数え、先頭や空室の条件を区別する。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "09",
      "title": "重複順列",
      "role": "concept",
      "figures": [
        {
          "id": "c09-repeat-word-slots",
          "src": "/assets/math/textbook/counting/c09/repeat-word-slots.svg",
          "caption": "先頭0を許す列",
          "alt": "使う記号は0、1、2。先頭にも0を置けます。同じ記号を使い直せる四つの空欄。",
          "overlays": []
        },
        {
          "id": "c09-repeat-word-choices",
          "src": "/assets/math/textbook/counting/c09/repeat-word-choices.svg",
          "caption": "各枠で再使用できる",
          "alt": "四つの各枠に0、1、2の3候補。前の枠と同じ記号を使ってよい。",
          "overlays": []
        },
        {
          "id": "c09-repeat-integer-slots",
          "src": "/assets/math/textbook/counting/c09/repeat-integer-slots.svg",
          "caption": "4桁の整数",
          "alt": "千、百、十、一の位の四つの空欄。",
          "overlays": []
        },
        {
          "id": "c09-repeat-integer-choices",
          "src": "/assets/math/textbook/counting/c09/repeat-integer-choices.svg",
          "caption": "4桁の整数で選べる候補",
          "alt": "千の位の候補は1、2の2通り。残る三つの位はそれぞれ0、1、2の3通り。",
          "overlays": []
        },
        {
          "id": "c09-rooms-excluded",
          "src": "/assets/math/textbook/counting/c09/rooms-excluded.svg",
          "caption": "片方が空になる二通り",
          "alt": "人1から人5までが全員部屋Aに入る場合と、全員部屋Bに入る場合。この二通りを除きます。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c09-01-heading",
          "type": "heading",
          "text": "同じものをまた使えるとき、候補数はどうなるか？"
        },
        {
          "id": "c09-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c09-01-intro-p1",
              "type": "text",
              "text": "0・1・2の記号で、長さ4の列を作ります。同じ記号を繰り返し使えます。先頭にも0を置けます。"
            }
          ]
        },
        {
          "id": "c09-repeat-word-slots-block",
          "type": "figure",
          "figureId": "c09-repeat-word-slots"
        },
        {
          "id": "c09-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c09-01-prompt-p1",
              "type": "text",
              "text": "最初の枠が1でも、次の枠の候補は"
            },
            {
              "type": "choice",
              "itemId": "c09-01",
              "semanticId": "c09-01-prompt-p2"
            },
            {
              "semanticId": "c09-01-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c09-01-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c09-01-after-p1",
              "type": "text",
              "text": "どの枠にも0・1・2を置けるので "
            },
            {
              "semanticId": "c09-01-after-p2",
              "type": "math",
              "latex": "3^4=81"
            },
            {
              "semanticId": "c09-01-after-p3",
              "type": "text",
              "text": " 通りです。"
            },
            {
              "semanticId": "c09-01-after-p4",
              "type": "math",
              "latex": "n"
            },
            {
              "semanticId": "c09-01-after-p5",
              "type": "text",
              "text": " 種類を何度も使って長さ "
            },
            {
              "semanticId": "c09-01-after-p6",
              "type": "math",
              "latex": "r"
            },
            {
              "semanticId": "c09-01-after-p7",
              "type": "text",
              "text": " の列を作ると "
            },
            {
              "semanticId": "c09-01-after-p8",
              "type": "math",
              "latex": "n^r"
            },
            {
              "semanticId": "c09-01-after-p9",
              "type": "text",
              "text": " 通り。この並べ方を"
            },
            {
              "semanticId": "c09-01-after-p10",
              "type": "term",
              "text": "重複順列",
              "usage": "first_definition"
            },
            {
              "semanticId": "c09-01-after-p11",
              "type": "text",
              "text": "といいます。"
            }
          ]
        },
        {
          "id": "c09-repeat-word-choices-block",
          "type": "figure",
          "figureId": "c09-repeat-word-choices"
        },
        {
          "id": "c09-02-heading",
          "type": "heading",
          "text": "先頭に0を置くと、4桁の整数になるか？"
        },
        {
          "id": "c09-repeat-integer-slots-block",
          "type": "figure",
          "figureId": "c09-repeat-integer-slots"
        },
        {
          "id": "c09-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c09-02-prompt-p1",
              "type": "text",
              "text": "同じ記号を繰り返し使って4桁の整数を作ります。作れるのは"
            },
            {
              "type": "choice",
              "itemId": "c09-02",
              "semanticId": "c09-02-prompt-p2"
            },
            {
              "semanticId": "c09-02-prompt-p3",
              "type": "text",
              "text": "個です。"
            }
          ]
        },
        {
          "id": "c09-02-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c09-02-after-p1",
              "type": "text",
              "text": "先頭では0を除き、残りでは0も使います。"
            },
            {
              "semanticId": "c09-02-after-p2",
              "type": "math",
              "latex": "2\\times3^3=54"
            },
            {
              "semanticId": "c09-02-after-p3",
              "type": "text",
              "text": " 個です。候補数は左から2、3、3、3。先頭に0を置ける前の問題と区別するため、正答後の図には「4桁の整数」と添えます。"
            }
          ]
        },
        {
          "id": "c09-repeat-integer-choices-block",
          "type": "figure",
          "figureId": "c09-repeat-integer-choices"
        },
        {
          "id": "c09-03-heading",
          "type": "heading",
          "text": "二つの部屋の両方を使うには？"
        },
        {
          "id": "c09-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c09-03-prompt-p1",
              "type": "text",
              "text": "区別できる5人が、それぞれ部屋Aか部屋Bに入ります。両方の部屋を少なくとも一人が使う入れ方は"
            },
            {
              "type": "choice",
              "itemId": "c09-03",
              "semanticId": "c09-03-prompt-p2"
            },
            {
              "semanticId": "c09-03-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c09-03-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c09-03-after-p1",
              "type": "text",
              "text": "二つの部屋に名前があるので、全員がAに入る場合と全員がBに入る場合は別です。全32通りからこの2通りを引いて "
            },
            {
              "semanticId": "c09-03-after-p2",
              "type": "math",
              "latex": "32-2=30"
            },
            {
              "semanticId": "c09-03-after-p3",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        },
        {
          "id": "c09-rooms-excluded-block",
          "type": "figure",
          "figureId": "c09-rooms-excluded"
        }
      ],
      "items": [
        {
          "id": "c09-01",
          "label": "C09-01",
          "prompt": "最初の枠が1でも、次の枠の候補は【　】通りです。",
          "answer": "3",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "1",
            "2",
            "3"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "一度使った1を次の枠でも使えますか。"
          ],
          "unit": "通り"
        },
        {
          "id": "c09-02",
          "label": "C09-02",
          "prompt": "同じ記号を繰り返し使って4桁の整数を作ります。作れるのは【　】個です。",
          "answer": "54",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "16",
            "54",
            "81"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "左端に0を置いた列は4桁の整数として読めますか。残り三つの枠についても考えます。"
          ],
          "unit": "個"
        },
        {
          "id": "c09-03",
          "label": "C09-03",
          "prompt": "区別できる5人が、それぞれ部屋Aか部屋Bに入ります。両方の部屋を少なくとも一人が使う入れ方は【　】通りです。",
          "answer": "30",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "2",
            "30",
            "32"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "片方が空の場合も含めると 2⁵ 通りです。どの入れ方を引きますか。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC09Unit] = validateTextbookUnits([rawUnit])
