import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c03",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C03",
    "orderInChapter": 3,
    "sourcePages": [
      20
    ]
  },
  "title": "樹形図と列挙",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.20",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "分かれ方を樹形図で表し、漏れや重複がないように結果を数える。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "03",
      "title": "樹形図と列挙",
      "role": "concept",
      "figures": [
        {
          "id": "c03-match-opening",
          "src": "/assets/math/textbook/counting/c03/match-opening.svg",
          "caption": "第1試合の分かれ目",
          "alt": "枝の記録はA、B。終了印はまだありません。",
          "overlays": []
        },
        {
          "id": "c03-match-a-second",
          "src": "/assets/math/textbook/counting/c03/match-a-second.svg",
          "caption": "第1試合でAが勝った場合の途中",
          "alt": "枝の記録はA、B、AA、AB。終了印はまだありません。",
          "overlays": []
        },
        {
          "id": "c03-match-aa-terminal",
          "src": "/assets/math/textbook/counting/c03/match-aa-terminal.svg",
          "caption": "AAで優勝決定",
          "alt": "枝の記録はA、B、AA、AB。終了印はAA。",
          "overlays": []
        },
        {
          "id": "c03-match-a-complete",
          "src": "/assets/math/textbook/counting/c03/match-a-complete.svg",
          "caption": "第1試合でAが勝った場合",
          "alt": "枝の記録はA、B、AA、AB、ABA、ABB。終了印はAA、ABA、ABB。",
          "overlays": []
        },
        {
          "id": "c03-match-b-second",
          "src": "/assets/math/textbook/counting/c03/match-b-second.svg",
          "caption": "第1試合でBが勝った場合の途中",
          "alt": "枝の記録はA、B、BA、BB。終了印はまだありません。",
          "overlays": []
        },
        {
          "id": "c03-match-complete",
          "src": "/assets/math/textbook/counting/c03/match-complete.svg",
          "caption": "優勝までの樹形図",
          "alt": "枝の記録はA、B、AA、AB、BA、BB、ABA、ABB、BAA、BAB。終了印はAA、ABA、ABB、BAA、BAB、BB。",
          "overlays": []
        },
        {
          "id": "c03-dice-empty",
          "src": "/assets/math/textbook/counting/c03/dice-empty.svg",
          "caption": "大・中・小を区別する",
          "alt": "列の見出しは大、中、小。表の中は空欄。",
          "overlays": []
        },
        {
          "id": "c03-dice-large-one",
          "src": "/assets/math/textbook/counting/c03/dice-large-one.svg",
          "caption": "大が1の場合",
          "alt": "列の見出しは大、中、小。出目は1・1・3、1・2・2、1・3・1。",
          "overlays": []
        },
        {
          "id": "c03-dice-valid-rows",
          "src": "/assets/math/textbook/counting/c03/dice-valid-rows.svg",
          "caption": "和が5になる結果",
          "alt": "列の見出しは大、中、小。出目は1・1・3、1・2・2、1・3・1、2・1・2、2・2・1、3・1・1。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c03-01-heading",
          "type": "heading",
          "text": "試合を止める場所はどこか？"
        },
        {
          "id": "c03-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "AとBが対戦します。引き分けはなく、先に2勝した方が優勝です。優勝が決まったら次の試合はしません。第1試合から優勝が決まるまでの勝者を順に書き、その一続きの記録を1通りとします。",
              "semanticId": "c03-01-intro-p1"
            }
          ]
        },
        {
          "id": "c03-match-opening-block",
          "type": "figure",
          "figureId": "c03-match-opening"
        },
        {
          "id": "c03-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "第1試合はA、第2試合はBが勝ちました。ここまでの勝者を順に書くと",
              "semanticId": "c03-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-01",
              "semanticId": "c03-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c03-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ABです。先にBが勝ったBAとは別の記録です。この段階では両方とも1勝なので、優勝までの記録は途中です。",
              "semanticId": "c03-01-after-p1"
            }
          ]
        },
        {
          "id": "c03-match-a-second-block",
          "type": "figure",
          "figureId": "c03-match-a-second"
        },
        {
          "id": "c03-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "記録がAAになりました。この枝は",
              "semanticId": "c03-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-02",
              "semanticId": "c03-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c03-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "Aが2勝したので、AAが一つの終点です。",
              "semanticId": "c03-02-after-p1"
            }
          ]
        },
        {
          "id": "c03-match-aa-terminal-block",
          "type": "figure",
          "figureId": "c03-match-aa-terminal"
        },
        {
          "id": "c03-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "記録がABになりました。この枝の先には",
              "semanticId": "c03-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-03",
              "semanticId": "c03-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c03-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "ABAならAの2勝、ABBならBの2勝です。",
              "semanticId": "c03-03-after-p1"
            }
          ]
        },
        {
          "id": "c03-match-a-complete-block",
          "type": "figure",
          "figureId": "c03-match-a-complete"
        },
        {
          "id": "c03-match-b-second-block",
          "type": "figure",
          "figureId": "c03-match-b-second"
        },
        {
          "id": "c03-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "第1試合でBが勝った側には、終点が",
              "semanticId": "c03-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-04",
              "semanticId": "c03-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "個あります。",
              "semanticId": "c03-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "BB、BAA、BABの3個です。",
              "semanticId": "c03-04-after-p1"
            }
          ]
        },
        {
          "id": "c03-match-complete-block",
          "type": "figure",
          "figureId": "c03-match-complete"
        },
        {
          "id": "c03-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "優勝までの記録は、全部で",
              "semanticId": "c03-05-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-05",
              "semanticId": "c03-05-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c03-05-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-05-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "2試合で終わるAA、BBが2通り。3試合で終わるABA、ABB、BAA、BABが4通り。合わせて6通りです。",
              "semanticId": "c03-05-after-p1"
            }
          ]
        },
        {
          "id": "c03-05-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "第1試合の勝者で分けると、異なる側の記録が重複しません。",
              "semanticId": "c03-05-supplement-p1"
            }
          ]
        },
        {
          "id": "c03-06-heading",
          "type": "heading",
          "text": "さいころでは、どんな順に列挙すると漏れを防げるか？"
        },
        {
          "id": "c03-06-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大・中・小の3個のさいころを投げます。出た目を大・中・小の順に書き、和が5になる組を数えます。たとえば、大が1、中が2、小が2の組は ",
              "semanticId": "c03-06-intro-p1"
            },
            {
              "type": "math",
              "latex": "(1,2,2)",
              "semanticId": "c03-06-intro-p2"
            },
            {
              "type": "text",
              "text": " と書きます。",
              "semanticId": "c03-06-intro-p3"
            }
          ]
        },
        {
          "id": "c03-dice-empty-block",
          "type": "figure",
          "figureId": "c03-dice-empty"
        },
        {
          "id": "c03-06-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大が1なら、中と小の出目を合わせると",
              "semanticId": "c03-06-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-06",
              "semanticId": "c03-06-prompt-p2"
            },
            {
              "type": "text",
              "text": "です。",
              "semanticId": "c03-06-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-06-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "中と小の和は4です。中を1、2、3の順にすると、残りの小は3、2、1です。",
              "semanticId": "c03-06-after-p1"
            }
          ]
        },
        {
          "id": "c03-dice-large-one-block",
          "type": "figure",
          "figureId": "c03-dice-large-one"
        },
        {
          "id": "c03-07-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大が4以上の場合、和が5になる組は",
              "semanticId": "c03-07-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-07",
              "semanticId": "c03-07-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c03-07-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-07-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大が4なら最小でも ",
              "semanticId": "c03-07-after-p1"
            },
            {
              "type": "math",
              "latex": "4+1+1=6",
              "semanticId": "c03-07-after-p2"
            },
            {
              "type": "text",
              "text": " です。大が4以上の行では和が5になりません。",
              "semanticId": "c03-07-after-p3"
            }
          ]
        },
        {
          "id": "c03-dice-valid-rows-block",
          "type": "figure",
          "figureId": "c03-dice-valid-rows"
        },
        {
          "id": "c03-07-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大が2なら ",
              "semanticId": "c03-07-supplement-p1"
            },
            {
              "type": "math",
              "latex": "(2,1,2),(2,2,1)",
              "semanticId": "c03-07-supplement-p2"
            },
            {
              "type": "text",
              "text": "、大が3なら ",
              "semanticId": "c03-07-supplement-p3"
            },
            {
              "type": "math",
              "latex": "(3,1,1)",
              "semanticId": "c03-07-supplement-p4"
            },
            {
              "type": "text",
              "text": " を追加します。",
              "semanticId": "c03-07-supplement-p5"
            }
          ]
        },
        {
          "id": "c03-08-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "表の結果を合わせると、和が5になるものは",
              "semanticId": "c03-08-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c03-08",
              "semanticId": "c03-08-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c03-08-prompt-p3"
            }
          ]
        },
        {
          "id": "c03-08-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大の目が異なる行は重ならないので、",
              "semanticId": "c03-08-after-p1"
            },
            {
              "type": "math",
              "latex": "3+2+1=6",
              "semanticId": "c03-08-after-p2"
            },
            {
              "type": "text",
              "text": " 通りです。",
              "semanticId": "c03-08-after-p3"
            }
          ]
        },
        {
          "id": "c03-08-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大のさいころの目で分けたように、結果が重ならない分け方を次の教材で考えます。",
              "semanticId": "c03-08-supplement-p1"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "c03-01",
          "label": "C03-01",
          "prompt": "第1試合はA、第2試合はBが勝ちました。ここまでの勝者を順に書くと【　】です。",
          "answer": "AB",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "AB",
            "BA",
            "AAB"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "左に第1試合、右に第2試合の勝者を書きます。"
          ]
        },
        {
          "id": "c03-02",
          "label": "C03-02",
          "prompt": "記録がAAになりました。この枝は【　】。",
          "answer": "AAで止める",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "AAで止める",
            "第3試合を1本だけ足す",
            "第3試合のA・Bを足す"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "Aは何回勝ちましたか。何勝で優勝が決まりますか。"
          ]
        },
        {
          "id": "c03-03",
          "label": "C03-03",
          "prompt": "記録がABになりました。この枝の先には【　】。",
          "answer": "AとBの両方を書く",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "Aだけを書く",
            "Bだけを書く",
            "AとBの両方を書く"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "今の勝数は1対1です。次の試合の勝者として考えられるチームはどこですか。"
          ]
        },
        {
          "id": "c03-04",
          "label": "C03-04",
          "prompt": "第1試合でBが勝った側には、終点が【　】個あります。",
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
            "BBは何試合で終わりますか。BAの次の勝者は何通り考えられますか。"
          ],
          "unit": "個"
        },
        {
          "id": "c03-05",
          "label": "C03-05",
          "prompt": "優勝までの記録は、全部で【　】通りです。",
          "answer": "6",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "4",
            "6",
            "8"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "終了印がある枝の端だけを数えます。Aから始まる側と、Bから始まる側を別々に確認します。"
          ],
          "unit": "通り"
        },
        {
          "id": "c03-06",
          "label": "C03-06",
          "prompt": "大が1なら、中と小の出目を合わせると【　】です。",
          "answer": "和が4",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "和が3",
            "和が4",
            "和が5"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "大の1を含めて、三つの目の和を5にします。"
          ]
        },
        {
          "id": "c03-07",
          "label": "C03-07",
          "prompt": "大が4以上の場合、和が5になる組は【　】。",
          "answer": "ない",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "1組だけある",
            "2組ある",
            "ない"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "中と小の目はどちらも1以上です。三つの和を一番小さくしてみましょう。"
          ]
        },
        {
          "id": "c03-08",
          "label": "C03-08",
          "prompt": "表の結果を合わせると、和が5になるものは【　】通りです。",
          "answer": "6",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "5",
            "6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "大の目が違う組が、同じ一組として重なることはありますか。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC03Unit] = validateTextbookUnits([rawUnit])
