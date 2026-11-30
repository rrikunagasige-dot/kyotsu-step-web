import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c02",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C02",
    "orderInChapter": 2,
    "sourcePages": [
      19
    ]
  },
  "title": "研究　三つの集合の要素の個数",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.19",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "三つの集合の要素の個数の数え方を説明できる。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "02",
      "title": "研究　三つの集合の要素の個数",
      "role": "concept",
      "figures": [
        {
          "id": "c02-three-sets-thirty",
          "src": "/assets/math/textbook/counting/c02/three-sets-thirty.svg",
          "caption": "30と三つの集合",
          "alt": "Aは2、Bは3、Cは5の倍数。30は三つの輪の中央にある。",
          "overlays": []
        },
        {
          "id": "c02-three-sets-added",
          "src": "/assets/math/textbook/counting/c02/three-sets-added.svg",
          "caption": "各集合の個数を足した直後",
          "alt": "中央の30は三つの集合に一度ずつ数えられて3回。",
          "overlays": []
        },
        {
          "id": "c02-three-sets-pairs-removed",
          "src": "/assets/math/textbook/counting/c02/three-sets-pairs-removed.svg",
          "caption": "ペアの共通部分を引いた直後",
          "alt": "中央の30は3回から0回。どの輪にも入らない1は初めから0回。",
          "overlays": []
        },
        {
          "id": "c02-three-sets-restored",
          "src": "/assets/math/textbook/counting/c02/three-sets-restored.svg",
          "caption": "三つすべてに入る分を足した後",
          "alt": "所属数0、1、2、3の例は1、2、6、30。最終的に0回、1回、1回、1回数える。",
          "overlays": []
        },
        {
          "id": "c02-three-sets-union-tally",
          "src": "/assets/math/textbook/counting/c02/three-sets-union-tally.svg",
          "caption": "和集合の個数",
          "alt": "A、B、Cの15、10、6を足し、AB、BC、CAの5、2、3を引き、ABCの1を足して22個。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c02-heading",
          "type": "heading",
          "text": "研究　三つの集合の要素の個数"
        },
        {
          "id": "c02-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1から30までの整数のうち、2、3、5の少なくともどれか一つの倍数であるものを数えます。2の倍数の集合を ",
              "semanticId": "c02-intro-p1"
            },
            {
              "type": "math",
              "latex": "A",
              "semanticId": "c02-intro-p2"
            },
            {
              "type": "text",
              "text": "、3の倍数を ",
              "semanticId": "c02-intro-p3"
            },
            {
              "type": "math",
              "latex": "B",
              "semanticId": "c02-intro-p4"
            },
            {
              "type": "text",
              "text": "、5の倍数を ",
              "semanticId": "c02-intro-p5"
            },
            {
              "type": "math",
              "latex": "C",
              "semanticId": "c02-intro-p6"
            },
            {
              "type": "text",
              "text": " とします。",
              "semanticId": "c02-intro-p7"
            }
          ]
        },
        {
          "id": "c02-three-sets-thirty-block",
          "type": "figure",
          "figureId": "c02-three-sets-thirty"
        },
        {
          "id": "c02-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "三つの集合の個数をそのまま足すと、整数30を",
              "semanticId": "c02-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c02-01",
              "semanticId": "c02-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "回数えます。",
              "semanticId": "c02-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c02-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "30は三つの集合すべてに入るので3回数えます。30がどの輪に属するかを線で示します。",
              "semanticId": "c02-01-after-p1"
            }
          ]
        },
        {
          "id": "c02-three-sets-added-block",
          "type": "figure",
          "figureId": "c02-three-sets-added"
        },
        {
          "id": "c02-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "A",
              "semanticId": "c02-02-prompt-p1"
            },
            {
              "type": "text",
              "text": " と ",
              "semanticId": "c02-02-prompt-p2"
            },
            {
              "type": "math",
              "latex": "B",
              "semanticId": "c02-02-prompt-p3"
            },
            {
              "type": "text",
              "text": "、",
              "semanticId": "c02-02-prompt-p4"
            },
            {
              "type": "math",
              "latex": "B",
              "semanticId": "c02-02-prompt-p5"
            },
            {
              "type": "text",
              "text": " と ",
              "semanticId": "c02-02-prompt-p6"
            },
            {
              "type": "math",
              "latex": "C",
              "semanticId": "c02-02-prompt-p7"
            },
            {
              "type": "text",
              "text": "、",
              "semanticId": "c02-02-prompt-p8"
            },
            {
              "type": "math",
              "latex": "C",
              "semanticId": "c02-02-prompt-p9"
            },
            {
              "type": "text",
              "text": " と ",
              "semanticId": "c02-02-prompt-p10"
            },
            {
              "type": "math",
              "latex": "A",
              "semanticId": "c02-02-prompt-p11"
            },
            {
              "type": "text",
              "text": " の共通部分を一つずつ引くと、30は結局",
              "semanticId": "c02-02-prompt-p12"
            },
            {
              "type": "choice",
              "itemId": "c02-02",
              "semanticId": "c02-02-prompt-p13"
            },
            {
              "type": "text",
              "text": "回数えることになります。",
              "semanticId": "c02-02-prompt-p14"
            }
          ]
        },
        {
          "id": "c02-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "30は三つのペアすべてに含まれます。",
              "semanticId": "c02-02-after-p1"
            },
            {
              "type": "math",
              "latex": "3-3=0",
              "semanticId": "c02-02-after-p2"
            },
            {
              "type": "text",
              "text": " 回です。2は一つに属するので1回、6は二つに属するので ",
              "semanticId": "c02-02-after-p3"
            },
            {
              "type": "math",
              "latex": "2-1=1",
              "semanticId": "c02-02-after-p4"
            },
            {
              "type": "text",
              "text": " 回になります。輪の内側では、三つすべてに属する中央の領域だけが0回になります。",
              "semanticId": "c02-02-after-p5"
            }
          ]
        },
        {
          "id": "c02-three-sets-pairs-removed-block",
          "type": "figure",
          "figureId": "c02-three-sets-pairs-removed"
        },
        {
          "id": "c02-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "30も一度だけ数えたいので、最後に",
              "semanticId": "c02-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c02-03",
              "semanticId": "c02-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c02-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c02-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "三つすべてに入る個数を足し戻します。この整数の範囲では30だけです。輪の外の1は0回のままです。",
              "semanticId": "c02-03-after-p1"
            }
          ]
        },
        {
          "id": "c02-three-sets-restored-block",
          "type": "figure",
          "figureId": "c02-three-sets-restored"
        },
        {
          "id": "c02-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "各集合が15、10、6個。三つのペアの共通部分が5、2、3個。三つすべての共通部分は1個です。少なくとも一つに入るのは",
              "semanticId": "c02-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c02-04",
              "semanticId": "c02-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "個です。",
              "semanticId": "c02-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c02-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "math",
              "latex": "15+10+6-5-2-3+1=22",
              "semanticId": "c02-04-after-p1"
            },
            {
              "type": "text",
              "text": " 個です。6、15、10の倍数を数えるとペアの共通部分が5、2、3個になります。三集合でも、各集合を足し、二つずつの共通部分を引き、三つすべての共通部分を足す順序は同じです。",
              "semanticId": "c02-04-after-p2"
            },
            {
              "type": "math",
              "latex": "n(A\\cup B\\cup C)",
              "semanticId": "c02-04-after-p3"
            },
            {
              "type": "text",
              "text": " は、次の三つのまとまりで表せます。",
              "semanticId": "c02-04-after-p4"
            }
          ]
        },
        {
          "id": "c02-04-add-single-sets",
          "type": "paragraph",
          "parts": [{ "type": "math", "latex": "n(A)+n(B)+n(C)", "semanticId": "c02-04-add-single-sets-p1" }]
        },
        {
          "id": "c02-04-subtract-pairs",
          "type": "paragraph",
          "parts": [{ "type": "math", "latex": "-n(A\\cap B)-n(B\\cap C)-n(C\\cap A)", "semanticId": "c02-04-subtract-pairs-p1" }]
        },
        {
          "id": "c02-04-restore-triple",
          "type": "paragraph",
          "parts": [{ "type": "math", "latex": "+n(A\\cap B\\cap C)", "semanticId": "c02-04-restore-triple-p1" }]
        },
        {
          "id": "c02-three-sets-union-tally-block",
          "type": "figure",
          "figureId": "c02-three-sets-union-tally"
        }
      ],
      "items": [
        {
          "id": "c02-01",
          "label": "C02-01",
          "prompt": "三つの集合の個数をそのまま足すと、整数30を【　】回数えます。",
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
            "30は2・3・5それぞれで割り切れるか、一つずつ調べます。"
          ],
          "unit": "回"
        },
        {
          "id": "c02-02",
          "label": "C02-02",
          "prompt": "A と B、B と C、C と A の共通部分を一つずつ引くと、30は結局【　】回数えることになります。",
          "answer": "0",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "0",
            "1",
            "2"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "30はどの二つの輪の共通部分にも入るかを確認します。"
          ],
          "unit": "回"
        },
        {
          "id": "c02-03",
          "label": "C02-03",
          "prompt": "30も一度だけ数えたいので、最後に【　】。",
          "answer": "三つすべてに入る個数を足す",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "30をもう一度引く",
            "三つすべてに入る個数を足す",
            "二つに入る個数をすべて足す"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "いま0回になっていて、1回にしたい領域はどこですか。"
          ]
        },
        {
          "id": "c02-04",
          "label": "C02-04",
          "prompt": "各集合が15、10、6個。三つのペアの共通部分が5、2、3個。三つすべての共通部分は1個です。少なくとも一つに入るのは【　】個です。",
          "answer": "22",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "21",
            "22",
            "31"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "三つの集合を足し、二つずつの共通部分を引いたあと、三つの共通部分をどうしましたか。"
          ],
          "unit": "個"
        }
      ]
    }
  ]
}

export const [mathCountingC02Unit] = validateTextbookUnits([rawUnit])
