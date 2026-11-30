import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c06",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C06",
    "orderInChapter": 6,
    "sourcePages": [
      24
    ]
  },
  "title": "第1節の節末",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.24",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "集合、硬貨、さいころの条件に応じて、数えたい場合を漏れなく重複なく数える。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "06",
      "title": "第1節の節末",
      "role": "concept",
      "figures": [
        {
          "id": "c06-sets-givens",
          "src": "/assets/math/textbook/counting/c06/sets-givens.svg",
          "caption": "全体と二つの集合",
          "alt": "全体30人の枠に集合AとBの輪。Aの18人とBの15人のうち、両方に入る人は7人。強調された領域はありません。",
          "overlays": []
        },
        {
          "id": "c06-sets-outside-a",
          "src": "/assets/math/textbook/counting/c06/sets-outside-a.svg",
          "caption": "Aに入らない人",
          "alt": "Aの輪の外側を斜線で示します。Bだけの領域と、どちらの輪にも入らない領域が含まれます。",
          "overlays": []
        },
        {
          "id": "c06-sets-union",
          "src": "/assets/math/textbook/counting/c06/sets-union.svg",
          "caption": "一方以上に入る人",
          "alt": "AまたはBの輪の内側すべてに斜線。Aだけ、Bだけ、重なりのすべてを含みます。",
          "overlays": []
        },
        {
          "id": "c06-sets-both-complement",
          "src": "/assets/math/textbook/counting/c06/sets-both-complement.svg",
          "caption": "両方に入る人以外と、どちらにも入らない人",
          "alt": "上の図は、両方に入る人以外。中央を除いた全体に斜線。下は、どちらにも入らない人。二つの輪の外側だけに斜線。",
          "overlays": []
        },
        {
          "id": "c06-coins-one-hundred",
          "src": "/assets/math/textbook/counting/c06/coins-one-hundred.svg",
          "caption": "100円硬貨を1枚使った場合",
          "alt": "100円は1枚で残り100円。50円と10円の硬貨の欄は空欄。",
          "overlays": []
        },
        {
          "id": "c06-coins-one-row",
          "src": "/assets/math/textbook/counting/c06/coins-one-row.svg",
          "caption": "100円が1枚の場合",
          "alt": "50円の枚数が0、1、2枚のとき、10円の枚数は順に10、5、0枚。",
          "overlays": []
        },
        {
          "id": "c06-coins-cases",
          "src": "/assets/math/textbook/counting/c06/coins-cases.svg",
          "caption": "100円の枚数ごとに分ける",
          "alt": "100円を0枚、1枚、2枚使う三つの場合。1枚の場合だけ、残り100円で3通りと記入。",
          "overlays": []
        },
        {
          "id": "c06-coins-complete",
          "src": "/assets/math/textbook/counting/c06/coins-complete.svg",
          "caption": "200円ちょうどの支払い方",
          "alt": "100円が0枚のとき残り200円で5通り、1枚なら残り100円で3通り、2枚なら残り0円で1通り。",
          "overlays": []
        },
        {
          "id": "c06-dice-sum-rows",
          "src": "/assets/math/textbook/counting/c06/dice-sum-rows.svg",
          "caption": "大の目ごとに行を分ける",
          "alt": "大の目1〜6の6行。中と小に必要な和と組の数の欄は空欄。",
          "overlays": []
        },
        {
          "id": "c06-dice-sum-eight",
          "src": "/assets/math/textbook/counting/c06/dice-sum-eight.svg",
          "caption": "和が8になる組",
          "alt": "大の目1〜6に対し、中と小に必要な和は順に7、6、5、4、3、2。組の数は順に6、5、4、3、2、1。",
          "overlays": []
        },
        {
          "id": "c06-dice-odd-slots",
          "src": "/assets/math/textbook/counting/c06/dice-odd-slots.svg",
          "caption": "積が奇数になる出目",
          "alt": "大・中・小のどの枠にも、奇数の1、3、5。",
          "overlays": []
        },
        {
          "id": "c06-dice-product-split",
          "src": "/assets/math/textbook/counting/c06/dice-product-split.svg",
          "caption": "積が奇数と積が偶数",
          "alt": "全216通りを、積が奇数の27通りと、積が偶数の189通りに分けます。二つを合わせると全体になります。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c06-01-heading",
          "type": "heading",
          "text": "集合のどの領域を数えるか？"
        },
        {
          "id": "c06-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-01-intro-p1",
              "type": "text",
              "text": "30人を全体とします。Aに入る人は18人、Bに入る人は15人、両方に入る人は7人です。Aに入らない人、一方以上に入る人、両方に入る人以外、Bだけに入る人を数えます。"
            }
          ]
        },
        {
          "id": "c06-sets-givens-block",
          "type": "figure",
          "figureId": "c06-sets-givens"
        },
        {
          "id": "c06-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-01-prompt-p1",
              "type": "text",
              "text": "Aに入らない人がいるのは、図の"
            },
            {
              "type": "choice",
              "itemId": "c06-01",
              "semanticId": "c06-01-prompt-p2"
            },
            {
              "semanticId": "c06-01-prompt-p3",
              "type": "text",
              "text": "です。"
            }
          ]
        },
        {
          "id": "c06-01-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-01-after-p1",
              "type": "text",
              "text": "左の輪Aの外側をまとめて数えるので "
            },
            {
              "semanticId": "c06-01-after-p2",
              "type": "math",
              "latex": "30-18=12"
            },
            {
              "semanticId": "c06-01-after-p3",
              "type": "text",
              "text": " 人です。図の網掛けは、Bだけの領域と二つの輪の外側です。Bだけは "
            },
            {
              "semanticId": "c06-01-after-p4",
              "type": "math",
              "latex": "15-7=8"
            },
            {
              "semanticId": "c06-01-after-p5",
              "type": "text",
              "text": " 人です。"
            }
          ]
        },
        {
          "id": "c06-sets-outside-a-block",
          "type": "figure",
          "figureId": "c06-sets-outside-a"
        },
        {
          "id": "c06-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-02-prompt-p1",
              "type": "text",
              "text": "一方以上に入る人は"
            },
            {
              "type": "choice",
              "itemId": "c06-02",
              "semanticId": "c06-02-prompt-p2"
            },
            {
              "semanticId": "c06-02-prompt-p3",
              "type": "text",
              "text": "人です。"
            }
          ]
        },
        {
          "id": "c06-02-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-02-after-p1",
              "type": "text",
              "text": "両方に入る7人を一度分引き、"
            },
            {
              "semanticId": "c06-02-after-p2",
              "type": "math",
              "latex": "18+15-7=26"
            },
            {
              "semanticId": "c06-02-after-p3",
              "type": "text",
              "text": " 人です。図の網掛けは、左右の輪の内側全体です。"
            }
          ]
        },
        {
          "id": "c06-sets-union-block",
          "type": "figure",
          "figureId": "c06-sets-union"
        },
        {
          "id": "c06-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-03-prompt-p1",
              "type": "text",
              "text": "「両方に入る人以外」は"
            },
            {
              "type": "choice",
              "itemId": "c06-03",
              "semanticId": "c06-03-prompt-p2"
            },
            {
              "semanticId": "c06-03-prompt-p3",
              "type": "text",
              "text": "人です。"
            }
          ]
        },
        {
          "id": "c06-03-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-03-after-p1",
              "type": "text",
              "text": "全体から両方に入る7人を除くと "
            },
            {
              "semanticId": "c06-03-after-p2",
              "type": "math",
              "latex": "30-7=23"
            },
            {
              "semanticId": "c06-03-after-p3",
              "type": "text",
              "text": " 人です。Aだけ、Bだけ、輪の外が含まれます。「どちらにも入らない人」は輪の外だけなので "
            },
            {
              "semanticId": "c06-03-after-p4",
              "type": "math",
              "latex": "30-26=4"
            },
            {
              "semanticId": "c06-03-after-p5",
              "type": "text",
              "text": " 人です。二枚の図の凡例で、数える範囲の違いを示します。"
            }
          ]
        },
        {
          "id": "c06-sets-both-complement-block",
          "type": "figure",
          "figureId": "c06-sets-both-complement"
        },
        {
          "id": "c06-04-heading",
          "type": "heading",
          "text": "硬貨の枚数をどう分けて数えるか？"
        },
        {
          "id": "c06-04-intro",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-04-intro-p1",
              "type": "text",
              "text": "100円、50円、10円の硬貨が十分にあります。200円ちょうどを支払います。支払う順は区別せず、額面ごとの枚数が同じなら一つの支払い方です。0枚の額面があってもよいものとします。"
            }
          ]
        },
        {
          "id": "c06-coins-one-hundred-block",
          "type": "figure",
          "figureId": "c06-coins-one-hundred"
        },
        {
          "id": "c06-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-04-prompt-p1",
              "type": "text",
              "text": "100円硬貨を1枚使ったとき、50円硬貨の枚数は"
            },
            {
              "type": "choice",
              "itemId": "c06-04",
              "semanticId": "c06-04-prompt-p2"
            },
            {
              "semanticId": "c06-04-prompt-p3",
              "type": "text",
              "text": "。"
            }
          ]
        },
        {
          "id": "c06-04-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-04-after-p1",
              "type": "text",
              "text": "50円が0、1、2枚なら、10円はそれぞれ10、5、0枚です。"
            }
          ]
        },
        {
          "id": "c06-coins-one-row-block",
          "type": "figure",
          "figureId": "c06-coins-one-row"
        },
        {
          "id": "c06-coins-cases-block",
          "type": "figure",
          "figureId": "c06-coins-cases"
        },
        {
          "id": "c06-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-05-prompt-p1",
              "type": "text",
              "text": "100円硬貨を0、1、2枚使う場合を合わせると、支払い方は全体で"
            },
            {
              "type": "choice",
              "itemId": "c06-05",
              "semanticId": "c06-05-prompt-p2"
            },
            {
              "semanticId": "c06-05-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c06-05-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-05-after-p1",
              "type": "text",
              "text": "100円が0枚なら50円は0〜4枚で、10円は順に20、15、10、5、0枚です。100円が1枚なら前の問の3通り、2枚なら残り0円で1通りです。100円の枚数ごとの場合は重ならないので "
            },
            {
              "semanticId": "c06-05-after-p2",
              "type": "math",
              "latex": "5+3+1=9"
            },
            {
              "semanticId": "c06-05-after-p3",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        },
        {
          "id": "c06-coins-complete-block",
          "type": "figure",
          "figureId": "c06-coins-complete"
        },
        {
          "id": "c06-06-heading",
          "type": "heading",
          "text": "さいころでは、条件ごとに何を数えるか？"
        },
        {
          "id": "c06-06-intro",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-06-intro-p1",
              "type": "text",
              "text": "大・中・小のさいころを一つずつ投げます。出た目を大、中、小の順に書いた組を一通りと数えます。"
            }
          ]
        },
        {
          "id": "c06-dice-sum-rows-block",
          "type": "figure",
          "figureId": "c06-dice-sum-rows"
        },
        {
          "id": "c06-06-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-06-prompt-p1",
              "type": "text",
              "text": "和が8になる結果は、全部で"
            },
            {
              "type": "choice",
              "itemId": "c06-06",
              "semanticId": "c06-06-prompt-p2"
            },
            {
              "semanticId": "c06-06-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c06-06-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-06-after-p1",
              "type": "text",
              "text": "大の目が1〜6のとき、中・小で必要な和は順に7、6、5、4、3、2です。中と小はどちらも1〜6なので、順に6、5、4、3、2、1組。大の目が異なる組は重ならず、"
            },
            {
              "semanticId": "c06-06-after-p2",
              "type": "math",
              "latex": "6+5+4+3+2+1=21"
            },
            {
              "semanticId": "c06-06-after-p3",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        },
        {
          "id": "c06-dice-sum-eight-block",
          "type": "figure",
          "figureId": "c06-dice-sum-eight"
        },
        {
          "id": "c06-07-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-07-prompt-p1",
              "type": "text",
              "text": "積が奇数になる条件は"
            },
            {
              "type": "choice",
              "itemId": "c06-07",
              "semanticId": "c06-07-prompt-p2"
            },
            {
              "semanticId": "c06-07-prompt-p3",
              "type": "text",
              "text": "。"
            }
          ]
        },
        {
          "id": "c06-07-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-07-after-p1",
              "type": "text",
              "text": "各さいころで1、3、5のいずれかが出るので "
            },
            {
              "semanticId": "c06-07-after-p2",
              "type": "math",
              "latex": "3\\times3\\times3=27"
            },
            {
              "semanticId": "c06-07-after-p3",
              "type": "text",
              "text": " 通りです。"
            }
          ]
        },
        {
          "id": "c06-dice-odd-slots-block",
          "type": "figure",
          "figureId": "c06-dice-odd-slots"
        },
        {
          "id": "c06-08-prompt",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-08-prompt-p1",
              "type": "text",
              "text": "積が偶数になる結果は"
            },
            {
              "type": "choice",
              "itemId": "c06-08",
              "semanticId": "c06-08-prompt-p2"
            },
            {
              "semanticId": "c06-08-prompt-p3",
              "type": "text",
              "text": "通りです。"
            }
          ]
        },
        {
          "id": "c06-08-after",
          "type": "paragraph",
          "parts": [
            {
              "semanticId": "c06-08-after-p1",
              "type": "text",
              "text": "全216通りのうち、積が奇数になる27通りを除いて "
            },
            {
              "semanticId": "c06-08-after-p2",
              "type": "math",
              "latex": "216-27=189"
            },
            {
              "semanticId": "c06-08-after-p3",
              "type": "text",
              "text": " 通りです。この189通りには、偶数の目が1個、2個、3個の場合がすべて含まれます。"
            }
          ]
        },
        {
          "id": "c06-dice-product-split-block",
          "type": "figure",
          "figureId": "c06-dice-product-split"
        }
      ],
      "items": [
        {
          "id": "c06-01",
          "label": "C06-01",
          "prompt": "Aに入らない人がいるのは、図の【　】です。",
          "answer": "Bだけと二つの輪の外側",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "Bだけ",
            "二つの輪の外側だけ",
            "Bだけと二つの輪の外側"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "「Aに入らない」は「Bに入る」ことも「Bに入らない」ことも含みます。"
          ]
        },
        {
          "id": "c06-02",
          "label": "C06-02",
          "prompt": "一方以上に入る人は【　】人です。",
          "answer": "26",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "19",
            "26",
            "33"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "18人と15人を足すと、どの領域の人が二度入りますか。"
          ],
          "unit": "人"
        },
        {
          "id": "c06-03",
          "label": "C06-03",
          "prompt": "「両方に入る人以外」は【　】人です。",
          "answer": "23",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "4",
            "19",
            "23"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "Aだけに入る人は、両方に入っていますか。その人を数える範囲に入れますか。"
          ],
          "unit": "人"
        },
        {
          "id": "c06-04",
          "label": "C06-04",
          "prompt": "100円硬貨を1枚使ったとき、50円硬貨の枚数は【　】。",
          "answer": "0枚・1枚・2枚",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "0枚か1枚",
            "0枚・1枚・2枚",
            "1枚か2枚"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "残りは100円です。50円を使わなくても10円で払えます。"
          ]
        },
        {
          "id": "c06-05",
          "label": "C06-05",
          "prompt": "100円硬貨を0、1、2枚使う場合を合わせると、支払い方は全体で【　】通りです。",
          "answer": "9",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "8",
            "9",
            "15"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "100円を0枚にすると、残りは200円です。50円を0枚から順に試し、それぞれ残額を10円で払えるか調べましょう。"
          ],
          "unit": "通り"
        },
        {
          "id": "c06-06",
          "label": "C06-06",
          "prompt": "和が8になる結果は、全部で【　】通りです。",
          "answer": "21",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "15",
            "21",
            "36"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "大の目を一つ決めると、中・小で必要な和が決まります。例えば大が1なら中と小の和は7で、中の目を1から順に動かせます。"
          ],
          "unit": "通り"
        },
        {
          "id": "c06-07",
          "label": "C06-07",
          "prompt": "積が奇数になる条件は【　】。",
          "answer": "三つとも奇数",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "奇数が少なくとも一つ",
            "三つとも奇数",
            "ちょうど一つだけ奇数"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "出目に偶数が一つでもあると、積は奇数ですか。"
          ]
        },
        {
          "id": "c06-08",
          "label": "C06-08",
          "prompt": "積が偶数になる結果は【　】通りです。",
          "answer": "189",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "108",
            "162",
            "189"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "三つの出方の全体216通りを、積が奇数の場合と偶数の場合に分けます。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC06Unit] = validateTextbookUnits([rawUnit])
