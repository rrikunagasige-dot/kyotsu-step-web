import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c11",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C11",
    "orderInChapter": 11,
    "sourcePages": [
      34,
      35
    ]
  },
  "title": "選抜とグループ分け",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.34–35",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "班の条件や組の名前に応じて、選び方や分け方を求める。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "11",
      "title": "選抜とグループ分け",
      "role": "concept",
      "figures": [
        {
          "id": "c11-class-rosters",
          "src": "/assets/math/textbook/counting/c11/class-rosters.svg",
          "caption": "二つの班の名簿と4つの枠",
          "alt": "A班はA、B、C、D。B班はE、F、G、H、I。代表の四枠は空欄。",
          "overlays": []
        },
        {
          "id": "c11-class-pair-join",
          "src": "/assets/math/textbook/counting/c11/class-pair-join.svg",
          "caption": "班ごとの組を合わせる",
          "alt": "A班のAとBの組を、B班のEとFの組につなぐ一例。",
          "overlays": []
        },
        {
          "id": "c11-class-excluded-b-zero",
          "src": "/assets/math/textbook/counting/c11/class-excluded-b-zero.svg",
          "caption": "B班が0人の組",
          "alt": "代表の四枠にA、B、C、Dを入れる。B班の人は含まれない。",
          "overlays": []
        },
        {
          "id": "c11-named-rooms-p-fixed",
          "src": "/assets/math/textbook/counting/c11/named-rooms-p-fixed.svg",
          "caption": "Pに入る2人だけを決めた状態",
          "alt": "P室にAとBを入れた。QとRの二人分の枠は空欄。",
          "overlays": []
        },
        {
          "id": "c11-named-rooms-filled",
          "src": "/assets/math/textbook/counting/c11/named-rooms-filled.svg",
          "caption": "Qが決まるとRも決まる",
          "alt": "P室にAとB、Q室にCとDを入れると、残ったEとFがR室に入る。",
          "overlays": []
        },
        {
          "id": "c11-unnamed-pairs",
          "src": "/assets/math/textbook/counting/c11/unnamed-pairs.svg",
          "caption": "名前のない三つの組",
          "alt": "AとB、CとD、EとFの三組。どの組にも部屋名はない。",
          "overlays": []
        },
        {
          "id": "c11-room-label-permutations",
          "src": "/assets/math/textbook/counting/c11/room-label-permutations.svg",
          "caption": "同じ三組への名札の付け方",
          "alt": "一例目は組ABがP、組CDがQ、組EFがR。二例目は組CDがP、組ABがQ、組EFがR。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c11-01-heading",
          "type": "heading",
          "text": "班ごとの選び方をどう合わせるか？"
        },
        {
          "id": "c11-01-intro",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "A班4人とB班5人から、役割の同じ代表4人を選びます。",
              "semanticId": "c11-01-intro-p1"
            }
          ]
        },
        {
          "id": "c11-class-rosters-block",
          "type": "figure",
          "figureId": "c11-class-rosters"
        },
        {
          "id": "c11-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "各班から2人ずつ選びます。A班から選ぶ6組、B班から選ぶ10組をどう数えますか。",
              "semanticId": "c11-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c11-01",
              "semanticId": "c11-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c11-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c11-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "A班のそれぞれにB班の10組が対応します。できた代表4人を班ごとに分けると、どの二組を合わせたかも一つに決まります。よって60組です。図のA班の一枠と、対応するB班の枠を線で結びます。",
              "semanticId": "c11-01-after-p1"
            }
          ]
        },
        {
          "id": "c11-class-pair-join-block",
          "type": "figure",
          "figureId": "c11-class-pair-join"
        },
        {
          "id": "c11-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "代表のうち少なくとも一人をB班から選びます。全体から除くのは",
              "semanticId": "c11-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c11-02",
              "semanticId": "c11-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "場合です。",
              "semanticId": "c11-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c11-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "除くのはB班が0人の場合です。A班の4人全員を選ぶ一組だけが該当します。9人から4人の126組のうち、これを除いて125組です。",
              "semanticId": "c11-02-after-p1"
            }
          ]
        },
        {
          "id": "c11-class-excluded-b-zero-block",
          "type": "figure",
          "figureId": "c11-class-excluded-b-zero"
        },
        {
          "id": "c11-03-heading",
          "type": "heading",
          "text": "部屋に名前があるとき、何を区別するか？"
        },
        {
          "id": "c11-named-rooms-p-fixed-block",
          "type": "figure",
          "figureId": "c11-named-rooms-p-fixed"
        },
        {
          "id": "c11-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "6人をP・Q・Rの3室へ2人ずつ入れます。Pに入る2人を決めると、Qに入る2人は",
              "semanticId": "c11-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c11-03",
              "semanticId": "c11-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "の中から選びます。",
              "semanticId": "c11-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c11-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "6人からPの2人、残り4人からQの2人を選び、残りはRに入ります。",
              "semanticId": "c11-03-after-p1"
            },
            {
              "type": "math",
              "latex": "15\\times6\\times1=90",
              "semanticId": "c11-03-after-p2"
            },
            {
              "type": "text",
              "text": " 通り。P・Q・Rの枠を決めた順に表示します。",
              "semanticId": "c11-03-after-p3"
            }
          ]
        },
        {
          "id": "c11-named-rooms-filled-block",
          "type": "figure",
          "figureId": "c11-named-rooms-filled"
        },
        {
          "id": "c11-unnamed-pairs-block",
          "type": "figure",
          "figureId": "c11-unnamed-pairs"
        },
        {
          "id": "c11-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "部屋の名前を外して、名前のない2人組3つにします。同じ組分けに対応する部屋の付け方は",
              "semanticId": "c11-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c11-04",
              "semanticId": "c11-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c11-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c11-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "どの組分けでも、組の中の二人を変えずに部屋名を付ける方法が ",
              "semanticId": "c11-04-after-p1"
            },
            {
              "type": "math",
              "latex": "3!=6",
              "semanticId": "c11-04-after-p2"
            },
            {
              "type": "text",
              "text": " 通りあります。部屋名のある90通りはこの6通りずつに分かれるので、",
              "semanticId": "c11-04-after-p3"
            },
            {
              "type": "math",
              "latex": "90/6=15",
              "semanticId": "c11-04-after-p4"
            },
            {
              "type": "text",
              "text": " 通りです。同じ三組に名札を付け替えた図を出します。",
              "semanticId": "c11-04-after-p5"
            }
          ]
        },
        {
          "id": "c11-room-label-permutations-block",
          "type": "figure",
          "figureId": "c11-room-label-permutations"
        },
        {
          "id": "c11-04-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "2人・2人・4人に分ける節末問題では、同じ大きさの2人組だけを入れ替えられます。",
              "semanticId": "c11-04-supplement-p1"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "c11-01",
          "label": "C11-01",
          "prompt": "各班から2人ずつ選びます。A班から選ぶ6組、B班から選ぶ10組をどう数えますか。【　】。",
          "answer": "6×10",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "6×10",
            "6＋10",
            "10−6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "A班の一つの組に対して、B班のどの組も合わせられますか。"
          ]
        },
        {
          "id": "c11-02",
          "label": "C11-02",
          "prompt": "代表のうち少なくとも一人をB班から選びます。全体から除くのは【　】場合です。",
          "answer": "B班から選ばない",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "A班から選ばない",
            "B班から選ばない",
            "B班から一人だけ選ぶ"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "「少なくとも一人」は、1人、2人、3人、4人のどれを含みますか。"
          ]
        },
        {
          "id": "c11-03",
          "label": "C11-03",
          "prompt": "6人をP・Q・Rの3室へ2人ずつ入れます。Pに入る2人を決めると、Qに入る2人は【　】の中から選びます。",
          "answer": "残った4人",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "Pに入る2人",
            "元の6人",
            "残った4人"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "同じ人が二つの部屋に入ることはありますか。"
          ]
        },
        {
          "id": "c11-04",
          "label": "C11-04",
          "prompt": "部屋の名前を外して、名前のない2人組3つにします。同じ組分けに対応する部屋の付け方は【　】通りです。",
          "answer": "6",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "3",
            "6",
            "8"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "ある三組をP・Q・Rに置く順を考えます。Pの組を決めると、Qの候補は何組ですか。"
          ],
          "unit": "通り"
        }
      ]
    }
  ]
}

export const [mathCountingC11Unit] = validateTextbookUnits([rawUnit])
