import { validateTextbookUnits } from '../../../../domain/textbookSchema'

const rawUnit = {
  "schemaVersion": "1.1",
  "unitId": "math-counting-c14",
  "revision": 1,
  "status": "review",
  "subject": "math-1a",
  "chapter": {
    "chapterId": "math-a-ch01-counting",
    "chapterNumber": "1",
    "chapterTitle": "場合の数と確率",
    "unitCode": "1COUNT-C14",
    "orderInChapter": 14,
    "sourcePages": [
      40
    ]
  },
  "title": "第2節の節末",
  "source": {
    "type": "reference",
    "label": "啓林館版 α数学A（数A 061-901）p.40",
    "rightsNote": "教科書準拠ガイドと既存Word稿を参照した学習モード用の例・文章・図。"
  },
  "objectives": [
    "並び・選抜・図形・組分けで、何を一通りと数えるかを決める。"
  ],
  "sections": [
    {
      "id": "lesson",
      "number": "14",
      "title": "第2節の節末",
      "role": "concept",
      "figures": [
        {
          "id": "c14-alternate-line-empty",
          "src": "/assets/math/textbook/counting/c14/alternate-line-empty.svg",
          "caption": "交互に並ぶ六つの枠",
          "alt": "横一列に六つの空枠。大人と子どもが交互に並ぶ。",
          "overlays": []
        },
        {
          "id": "c14-alternate-line-two-starts",
          "src": "/assets/math/textbook/counting/c14/alternate-line-two-starts.svg",
          "caption": "先頭が異なる二列",
          "alt": "大人、子どもの順で交互に並ぶ列と、子ども、大人の順で交互に並ぶ列。",
          "overlays": []
        },
        {
          "id": "c14-alternate-circle-one-fixed",
          "src": "/assets/math/textbook/counting/c14/alternate-circle-one-fixed.svg",
          "caption": "大人一人を固定する",
          "alt": "円周に六つの枠。上の枠に固定する大人一人。空枠と時計回りの矢印が見える。",
          "overlays": []
        },
        {
          "id": "c14-alternate-circle-filled-roles",
          "src": "/assets/math/textbook/counting/c14/alternate-circle-filled-roles.svg",
          "caption": "残りの大人の枠と子どもの枠",
          "alt": "固定する大人から時計回りに、子、大、子、大、子の順で五つの枠。",
          "overlays": []
        },
        {
          "id": "c14-picked-odd-source",
          "src": "/assets/math/textbook/counting/c14/picked-odd-source.svg",
          "caption": "1から8と三つの選択枠",
          "alt": "1から8の整数が順に並び、その下に三つの空枠。",
          "overlays": []
        },
        {
          "id": "c14-picked-odd-complement",
          "src": "/assets/math/textbook/counting/c14/picked-odd-complement.svg",
          "caption": "除くのは偶数だけの組",
          "alt": "偶数2、4、6、8の中から選ぶ4組をまとめる。",
          "overlays": []
        },
        {
          "id": "c14-picked-maximum-five",
          "src": "/assets/math/textbook/counting/c14/picked-maximum-five.svg",
          "caption": "最大の数が5の組",
          "alt": "三つの枠のうち一つには5が入る。残る二つは空欄。",
          "overlays": []
        },
        {
          "id": "c14-picked-maximum-candidates",
          "src": "/assets/math/textbook/counting/c14/picked-maximum-candidates.svg",
          "caption": "残りは1〜4から",
          "alt": "5と合わせられる二数は、1と2、1と3、1と4、2と3、2と4、3と4の六組。",
          "overlays": []
        },
        {
          "id": "c14-parallel-grid-empty",
          "src": "/assets/math/textbook/counting/c14/parallel-grid-empty.svg",
          "caption": "二方向の平行線",
          "alt": "横方向に3本、斜め方向に5本の平行線。指定点と強調はない。",
          "overlays": []
        },
        {
          "id": "c14-parallel-quadrilateral",
          "src": "/assets/math/textbook/counting/c14/parallel-quadrilateral.svg",
          "caption": "各方向から二本",
          "alt": "横方向の二本、斜め方向の二本を強調する。囲まれた範囲が平行四辺形。",
          "overlays": []
        },
        {
          "id": "c14-parallel-point-p",
          "src": "/assets/math/textbook/counting/c14/parallel-point-p.svg",
          "caption": "点Pを頂点にする",
          "alt": "中央付近の交点に点Pを置く。ほかの線と線の太さは同じ。",
          "overlays": []
        },
        {
          "id": "c14-parallel-point-lines",
          "src": "/assets/math/textbook/counting/c14/parallel-point-lines.svg",
          "caption": "点Pを通る固定の二本",
          "alt": "点Pを通る横線と斜線は太い実線。残る横線二本と斜線四本は破線。",
          "overlays": []
        },
        {
          "id": "c14-group-size-two-two-four",
          "src": "/assets/math/textbook/counting/c14/group-size-two-two-four.svg",
          "caption": "二人用・二人用・四人用の枠",
          "alt": "二人組の空枠が二つ、四人組の空枠が一つある。",
          "overlays": []
        },
        {
          "id": "c14-group-two-pair-orders",
          "src": "/assets/math/textbook/counting/c14/group-two-pair-orders.svg",
          "caption": "2人組だけを入れ替えた二つの記録",
          "alt": "上段はAB、CD、EFGHの順。下段はCD、AB、EFGHの順。両段で四人組の位置は同じ。",
          "overlays": []
        }
      ],
      "readingFlow": [
        {
          "id": "c14-01-heading",
          "type": "heading",
          "text": "一列と輪では何が変わるか？"
        },
        {
          "id": "c14-alternate-line-empty-block",
          "type": "figure",
          "figureId": "c14-alternate-line-empty"
        },
        {
          "id": "c14-01-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大人3人と子ども3人が交互に一列に並びます。人は一人ずつ区別します。先頭が大人の場合と子どもの場合をどう扱いますか。",
              "semanticId": "c14-01-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-01",
              "semanticId": "c14-01-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c14-01-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-01-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "大人から始まる枠と子どもから始まる枠は別です。各場合 ",
              "semanticId": "c14-01-after-p1"
            },
            {
              "type": "math",
              "latex": "3!\\times3!=36",
              "semanticId": "c14-01-after-p2"
            },
            {
              "type": "text",
              "text": " 通りなので72通り。二列の枠を表示します。",
              "semanticId": "c14-01-after-p3"
            }
          ]
        },
        {
          "id": "c14-alternate-line-two-starts-block",
          "type": "figure",
          "figureId": "c14-alternate-line-two-starts"
        },
        {
          "id": "c14-alternate-circle-one-fixed-block",
          "type": "figure",
          "figureId": "c14-alternate-circle-one-fixed"
        },
        {
          "id": "c14-02-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "同じ6人が交互に輪を作ります。回すと一致する輪を同じとし、鏡に映した並びは別として数えます。大人一人を固定した場合、残る大人2人を置く順は",
              "semanticId": "c14-02-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-02",
              "semanticId": "c14-02-prompt-p2"
            },
            {
              "type": "text",
              "text": "通りです。",
              "semanticId": "c14-02-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-02-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "固定した人を手がかりに、各回転を一つの並びで表せます。残る大人は ",
              "semanticId": "c14-02-after-p1"
            },
            {
              "type": "math",
              "latex": "2!=2",
              "semanticId": "c14-02-after-p2"
            },
            {
              "type": "text",
              "text": " 通り。間の3か所に子どもを置く ",
              "semanticId": "c14-02-after-p3"
            },
            {
              "type": "math",
              "latex": "3!=6",
              "semanticId": "c14-02-after-p4"
            },
            {
              "type": "text",
              "text": " 通りと組み合わせて12通りです。円の枠に残る大人の位置と子どもの位置を加えます。",
              "semanticId": "c14-02-after-p5"
            }
          ]
        },
        {
          "id": "c14-alternate-circle-filled-roles-block",
          "type": "figure",
          "figureId": "c14-alternate-circle-filled-roles"
        },
        {
          "id": "c14-03-heading",
          "type": "heading",
          "text": "どの数を含む組を選ぶか？"
        },
        {
          "id": "c14-picked-odd-source-block",
          "type": "figure",
          "figureId": "c14-picked-odd-source"
        },
        {
          "id": "c14-03-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1〜8の整数から異なる3数を順序を区別せず選びます。奇数を少なくとも一つ含む組を数えるとき、全体から除くのは",
              "semanticId": "c14-03-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-03",
              "semanticId": "c14-03-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c14-03-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-03-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "56組から偶数4個から3個を選ぶ4組を除いて52組です。偶数だけの組の欄を表で強調します。",
              "semanticId": "c14-03-after-p1"
            }
          ]
        },
        {
          "id": "c14-picked-odd-complement-block",
          "type": "figure",
          "figureId": "c14-picked-odd-complement"
        },
        {
          "id": "c14-picked-maximum-five-block",
          "type": "figure",
          "figureId": "c14-picked-maximum-five"
        },
        {
          "id": "c14-04-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1〜8の整数から異なる3数を順序を区別せず選びます。最大の数が5になる組では、残る2数を",
              "semanticId": "c14-04-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-04",
              "semanticId": "c14-04-prompt-p2"
            },
            {
              "type": "text",
              "text": "から選びます。",
              "semanticId": "c14-04-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-04-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1〜4から2個を選ぶので6組です。5を固定し、残る2枠を表示します。",
              "semanticId": "c14-04-after-p1"
            }
          ]
        },
        {
          "id": "c14-picked-maximum-candidates-block",
          "type": "figure",
          "figureId": "c14-picked-maximum-candidates"
        },
        {
          "id": "c14-05-heading",
          "type": "heading",
          "text": "どの線が図形を決めるか？"
        },
        {
          "id": "c14-parallel-grid-empty-block",
          "type": "figure",
          "figureId": "c14-parallel-grid-empty"
        },
        {
          "id": "c14-05-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "一方向に3本、別方向に5本の平行線があり、二方向は交わります。平行四辺形一つを決めるには",
              "semanticId": "c14-05-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-05",
              "semanticId": "c14-05-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c14-05-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-05-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "各方向に平行な辺の位置を2本ずつ選ぶと、一つの平行四辺形に決まります。",
              "semanticId": "c14-05-after-p1"
            },
            {
              "type": "math",
              "latex": "3\\times10=30",
              "semanticId": "c14-05-after-p2"
            },
            {
              "type": "text",
              "text": " 個。選んだ4本と囲まれる領域を図で強調します。",
              "semanticId": "c14-05-after-p3"
            }
          ]
        },
        {
          "id": "c14-parallel-quadrilateral-block",
          "type": "figure",
          "figureId": "c14-parallel-quadrilateral"
        },
        {
          "id": "c14-parallel-point-p-block",
          "type": "figure",
          "figureId": "c14-parallel-point-p"
        },
        {
          "id": "c14-06-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "赤い点を頂点の一つに固定します。点を通る線は各方向に1本ずつあります。この場合、残る辺を決める選び方は",
              "semanticId": "c14-06-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-06",
              "semanticId": "c14-06-prompt-p2"
            },
            {
              "type": "text",
              "text": "。",
              "semanticId": "c14-06-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-06-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "点を通らない線を一方向の2本と他方向の4本から一つずつ選ぶので8個です。固定する二本と、残りの候補を違う線種で示します。",
              "semanticId": "c14-06-after-p1"
            }
          ]
        },
        {
          "id": "c14-parallel-point-lines-block",
          "type": "figure",
          "figureId": "c14-parallel-point-lines"
        },
        {
          "id": "c14-07-heading",
          "type": "heading",
          "text": "名前のない組はいつ同じになるか？"
        },
        {
          "id": "c14-group-size-two-two-four-block",
          "type": "figure",
          "figureId": "c14-group-size-two-two-four"
        },
        {
          "id": "c14-07-prompt",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "8人を名前のない2人・2人・4人の組に分けます。2人組を一組ずつ決めると、同じ組分けを",
              "semanticId": "c14-07-prompt-p1"
            },
            {
              "type": "choice",
              "itemId": "c14-07",
              "semanticId": "c14-07-prompt-p2"
            },
            {
              "type": "text",
              "text": "回ずつ数えます。",
              "semanticId": "c14-07-prompt-p3"
            }
          ]
        },
        {
          "id": "c14-07-after",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "最初の2人を8人から、次の2人を残る6人から選びます。残り4人はそのまま4人組になるので、選ぶ順を含む数は ",
              "semanticId": "c14-07-after-p1"
            },
            {
              "type": "math",
              "latex": "\\binom{8}{2}\\binom{6}{2}=420",
              "semanticId": "c14-07-after-p2"
            },
            {
              "type": "text",
              "text": " 通りです。同じ完成形が二つの選択順に対応するため、",
              "semanticId": "c14-07-after-p3"
            },
            {
              "type": "math",
              "latex": "420\\div2=210",
              "semanticId": "c14-07-after-p4"
            },
            {
              "type": "text",
              "text": " 通りです。4人組を固定し、2人組の枠だけが入れ替わる二つの記録を並べます。",
              "semanticId": "c14-07-after-p5"
            }
          ]
        },
        {
          "id": "c14-group-two-pair-orders-block",
          "type": "figure",
          "figureId": "c14-group-two-pair-orders"
        },
        {
          "id": "c14-group-two-pair-orders-supplement",
          "type": "paragraph",
          "parts": [
            {
              "type": "text",
              "text": "1人・3人・4人の三組なら、どの組も人数で見分けられます。1人組と3人組を選ぶだけで4人組は決まるので ",
              "semanticId": "c14-group-two-pair-orders-supplement-p1"
            },
            {
              "type": "math",
              "latex": "8\\times\\binom{7}{3}=280",
              "semanticId": "c14-group-two-pair-orders-supplement-p2"
            },
            {
              "type": "text",
              "text": " 通りです。すべて同じ大きさの場合は「選抜とグループ分け」で、同じ人数の三組を入れ替えて考えました。",
              "semanticId": "c14-group-two-pair-orders-supplement-p3"
            }
          ]
        }
      ],
      "items": [
        {
          "id": "c14-01",
          "label": "C14-01",
          "prompt": "大人3人と子ども3人が交互に一列に並びます。人は一人ずつ区別します。先頭が大人の場合と子どもの場合をどう扱いますか。【　】。",
          "answer": "二つの場合を足す",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "二つの場合を足す",
            "二つの場合を掛ける",
            "二つの場合の重なりを引く"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "先頭に立つ人の種類が違えば、同じ列になりますか。"
          ]
        },
        {
          "id": "c14-02",
          "label": "C14-02",
          "prompt": "同じ6人が交互に輪を作ります。回すと一致する輪を同じとし、鏡に映した並びは別として数えます。大人一人を固定した場合、残る大人2人を置く順は【　】通りです。",
          "answer": "2",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "1",
            "2",
            "6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "固定した一人の次から時計回りに、残る二人を並べます。"
          ],
          "unit": "通り"
        },
        {
          "id": "c14-03",
          "label": "C14-03",
          "prompt": "1〜8の整数から異なる3数を順序を区別せず選びます。奇数を少なくとも一つ含む組を数えるとき、全体から除くのは【　】。",
          "answer": "偶数だけの組",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "奇数だけの組",
            "偶数を一つ含む組",
            "偶数だけの組"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "「少なくとも一つの奇数」を含まないと、3数はすべてどちらになりますか。"
          ]
        },
        {
          "id": "c14-04",
          "label": "C14-04",
          "prompt": "1〜8の整数から異なる3数を順序を区別せず選びます。最大の数が5になる組では、残る2数を【　】から選びます。",
          "answer": "1〜4",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "1〜4",
            "1〜5",
            "6〜8"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "5は必ず使います。残る数は5と異なり、5より小さい数です。"
          ]
        },
        {
          "id": "c14-05",
          "label": "C14-05",
          "prompt": "一方向に3本、別方向に5本の平行線があり、二方向は交わります。平行四辺形一つを決めるには【　】。",
          "answer": "各方向から2本ずつ選ぶ",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "片方3本ともう片方1本を選ぶ",
            "各方向から2本ずつ選ぶ",
            "8本から任意の4本を選ぶ"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "平行四辺形の向かい合う辺は何組ありますか。"
          ]
        },
        {
          "id": "c14-06",
          "label": "C14-06",
          "prompt": "赤い点を頂点の一つに固定します。点を通る線は各方向に1本ずつあります。この場合、残る辺を決める選び方は【　】。",
          "answer": "2×4",
          "acceptedAnswers": [],
          "answerType": "text",
          "choices": [
            "3×5",
            "2×4",
            "2＋4"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "点を通る二本はすでに決まっています。各方向で、残る何本から選びますか。"
          ]
        },
        {
          "id": "c14-07",
          "label": "C14-07",
          "prompt": "8人を名前のない2人・2人・4人の組に分けます。2人組を一組ずつ決めると、同じ組分けを【　】回ずつ数えます。",
          "answer": "2",
          "acceptedAnswers": [],
          "answerType": "number",
          "choices": [
            "1",
            "2",
            "6"
          ],
          "scaffoldLevel": "medium",
          "hints": [
            "AとBの組を先に選び、その後CとDの組を選ぶとします。この二組を選ぶ順だけを逆にしたら、できる組分けは変わりますか。"
          ],
          "unit": "回"
        }
      ]
    }
  ]
}

export const [mathCountingC14Unit] = validateTextbookUnits([rawUnit])
