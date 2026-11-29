import { validateTextbookUnits } from '../../../../domain/textbookSchema'

export const acuteTrigA1UnitId = 'math-geometry-acute-trig-a1'
export const acuteTrigA1ChapterId = 'math-ch04-geometry-measurement'

type AcuteTrigScreen = {
  id: string
  title: string
  lead: string
  tail: string
  choices: { value: string; hint: string | null }[]
  answer: string
  explanation: string[]
  figureBefore: string
  figureAfter: string
}

export const acuteTrigScreens: ReadonlyArray<AcuteTrigScreen> = [
  {
    "id": "a1-01",
    "title": "高さを見つける",
    "lead": "一本のまっすぐな坂をAから二人が上る。一人は途中のB、もう一人はその先のD。B、Dから水平な地面に垂線を下ろし、足をC、Eとする。地面からBまでの高さを表す線分は",
    "tail": "。",
    "choices": [
      {
        "value": "AB",
        "hint": "坂に沿う線と地面に垂直な線を見比べよう。"
      },
      {
        "value": "BC",
        "hint": null
      },
      {
        "value": "AC",
        "hint": "その線を進むと地面からの高さは変わるかな。"
      }
    ],
    "answer": "BC",
    "explanation": [
      "BC が高さです。C が地面の上にあり、BC は地面に垂直だからです。AB は坂に沿った距離、AC は水平距離です。遠くまで進んだときも、順に DE、AD、AE が対応します。"
    ],
    "figureBefore": "水平な地面に左からA、C、Eがあります。Aから右上へ伸びる坂の線にB、Dがあり、BからC、DからEに垂線が下りています。C、Eは直角です。",
    "figureAfter": "Bの高さはBCです。ABは坂に沿う距離、ACは水平距離です。DについてはそれぞれDE、AD、AEです。"
  },
  {
    "id": "a1-02",
    "title": "相似の理由",
    "lead": "△ABCと△ADEが相似と言えるのは",
    "tail": "から。",
    "choices": [
      {
        "value": "Aの角だけが同じ",
        "hint": "もう一組、等しい角を探そう。"
      },
      {
        "value": "Aの角が同じでCとEはともに直角",
        "hint": null
      },
      {
        "value": "斜辺の長さが等しい",
        "hint": "AからBとDまでの長さを見比べ、角だけで言える条件も探そう。"
      }
    ],
    "answer": "Aの角が同じでCとEはともに直角",
    "explanation": [
      "二組の角がそれぞれ等しいので相似です。A↔A、B↔D、C↔E と対応し、対応する三辺が同じ倍率で伸びます。"
    ],
    "figureBefore": "水平なA、C、Eと、坂に沿うA、B、Dで二つの直角三角形ができます。角の弧はA、直角の印はC、Eにあります。",
    "figureAfter": "頂点の対応はAとA、BとD、CとEです。"
  },
  {
    "id": "a1-03",
    "title": "倍率を使う",
    "lead": "AB＝5 m、BC＝3 m、AD＝10 m。高さDEは",
    "tail": "。",
    "choices": [
      {
        "value": "3 m",
        "hint": "DはBと同じ高さにいるかな。"
      },
      {
        "value": "8 m",
        "hint": "坂に沿う距離は5 m増えたね。今度は、5 mを足す考え方でなく、ADがABの何倍かを使おう。"
      },
      {
        "value": "6 m",
        "hint": null
      }
    ],
    "answer": "6 m",
    "explanation": [
      "AD は AB の2倍。高さにも同じ倍率を使うので DE＝3×2＝6 m です。"
    ],
    "figureBefore": "二つの直角三角形が角Aを共有しています。ABは5メートル、BCは3メートル、ADは10メートルです。",
    "figureAfter": "二つの直角三角形が角Aを共有しています。ABは5メートル、BCは3メートル、ADは10メートル、DEは6メートルです。"
  },
  {
    "id": "a1-04",
    "title": "同じ比を見つける",
    "lead": "高さと坂に沿う距離がともに2倍になった。3/5と6/10は",
    "tail": "。",
    "choices": [
      {
        "value": "等しい",
        "hint": null
      },
      {
        "value": "6/10は3/5の2倍",
        "hint": "分子だけでなく分母もどう変わったかな。"
      },
      {
        "value": "6/10は3/5の半分",
        "hint": "分母と分子に同じ倍率がかかっていないか見よう。"
      }
    ],
    "answer": "等しい",
    "explanation": [
      "3/5＝6/10。相似なら、分子と分母にかかった共通の倍率が消えます。同じ理由で、水平距離と坂の長さの比も、高さと水平距離の比も、角 A の大きさだけで決まります。"
    ],
    "figureBefore": "二つの直角三角形が角Aを共有しています。ABは5メートル、BCは3メートル、ADは10メートル、DEは6メートルです。",
    "figureAfter": "二つの直角三角形が角Aを共有しています。ABは5メートル、BCは3メートル、ADは10メートル、DEは6メートルです。"
  },
  {
    "id": "a1-05",
    "title": "三角比に名前をつける",
    "lead": "直角三角形で、鋭角Aを基準にします。角Aの向かい側の辺が対辺、直角の向かい側の辺が斜辺、角Aに接する斜辺以外の辺が底辺です。正弦 sin A は対辺÷斜辺、余弦 cos A は底辺÷斜辺、正接 tan A は対辺÷底辺です。坂の高さを水平距離で割ったものは",
    "tail": "です。",
    "choices": [
      {
        "value": "sin A",
        "hint": "斜辺が分母の比です。今回は何で割りますか。"
      },
      {
        "value": "tan A",
        "hint": null
      },
      {
        "value": "cos A",
        "hint": "余弦の分子と、今回使いたい分子を照合しよう。"
      }
    ],
    "answer": "tan A",
    "explanation": [
      "tan A です。例えば水平に4 mで3 m上る坂では tan A＝3/4。前の画面でつくった高さ÷坂に沿う距離は sin A です。"
    ],
    "figureBefore": "直角三角形ABCで、角Aに対する対辺はBC、底辺はAC、斜辺はABです。",
    "figureAfter": "直角三角形ABCで、角Aに対する対辺はBC、底辺はAC、斜辺はABです。"
  },
  {
    "id": "a1-06",
    "title": "例題(1)",
    "lead": "Cは直角、AC＝12、BC＝5、AB＝13。Aの(sin, cos, tan)は",
    "tail": "。",
    "choices": [
      {
        "value": "(5/12,12/13,5/13)",
        "hint": "正弦と正接の分母を区別しよう。"
      },
      {
        "value": "(12/13,5/13,12/5)",
        "hint": "Bを基準にしたときの辺の選び方です。今回はどの角かな。"
      },
      {
        "value": "(5/13,12/13,5/12)",
        "hint": null
      }
    ],
    "answer": "(5/13,12/13,5/12)",
    "explanation": [
      "A の対辺は BC、底辺は AC、斜辺は AB。順に 5/13、12/13、5/12 です。"
    ],
    "figureBefore": "左下がA、右下がC、右上がB。角の弧はA、直角はC。ACは12、BCは5、ABは13です。",
    "figureAfter": "角Aに対する対辺はBCで5、底辺はACで12、斜辺はABで13です。"
  },
  {
    "id": "a1-07",
    "title": "例題(2)",
    "lead": "Cは直角、BC＝1、AC＝2、AB＝√5。右にあるAの(sin, cos, tan)は",
    "tail": "。",
    "choices": [
      {
        "value": "(1/√5,2/√5,1/2)",
        "hint": null
      },
      {
        "value": "(2/√5,1/√5,2)",
        "hint": "Aの向かい側を、左右でなく頂点名で追おう。"
      },
      {
        "value": "(1/2,2/√5,1/√5)",
        "hint": "直角の向かいを見つけ、正弦と正接の分母を照合しよう。"
      }
    ],
    "answer": "(1/√5,2/√5,1/2)",
    "explanation": [
      "(1/√5, 2/√5, 1/2) です。図の向きが変わっても、基準の角と直角を使う手順は同じです。"
    ],
    "figureBefore": "左下がC、左上がB、右下がA。角の弧はA、直角はC。BCは1、ACは2、ABはルート5です。",
    "figureAfter": "角Aに対する対辺はBCで1、底辺はACで2、斜辺はABでルート5です。"
  },
  {
    "id": "a1-08",
    "title": "例題(3)",
    "lead": "Cは直角、AC＝√5、BC＝2、AB＝3。Aの(sin, cos, tan)は",
    "tail": "。",
    "choices": [
      {
        "value": "(2/√5,√5/3,2/3)",
        "hint": "正弦と正接は分子が同じです。Cの直角を手がかりに、分母に斜辺を使う方を確かめよう。"
      },
      {
        "value": "(2/3,√5/3,2/√5)",
        "hint": null
      },
      {
        "value": "(√5/3,2/3,√5/2)",
        "hint": "Aに接する二辺を見つけ、直角Cの向かい側の辺を除こう。Aの向かい側の辺も確かめよう。"
      }
    ],
    "answer": "(2/3,√5/3,2/√5)",
    "explanation": [
      "(2/3, √5/3, 2/√5) です。紙面で水平な AB は斜辺。底辺 AC は A を基準に決めた呼び名です。",
      "基準となる鋭角が同じ直角三角形では、大きさが変わっても対応する辺の比は同じです。対辺と底辺は基準角で、斜辺は直角で決まります。"
    ],
    "figureBefore": "左下がA、右下がB、上がC。ABは水平で3。角の弧はA、直角はC。ACはルート5、BCは2です。",
    "figureAfter": "角Aに対する対辺はBCで2、底辺はACでルート5です。直角Cの向かいにある水平なABが斜辺で、長さは3です。"
  }
]

export const [acuteTrigA1Unit] = validateTextbookUnits([{
  schemaVersion: '1.1',
  unitId: acuteTrigA1UnitId,
  revision: 1,
  status: 'published',
  subject: 'math-1a',
  title: '鋭角の三角比',
  chapter: {
    chapterId: acuteTrigA1ChapterId,
    chapterNumber: '4',
    chapterTitle: '図形と計量',
    unitCode: '4A1',
    orderInChapter: 1,
    sourcePages: [106, 107],
  },
  source: { type: 'reference', label: '啓林館 深進数学Ⅰ 第4章 図形と計量', rightsNote: '教科書ガイド p.132–133。導入と図は描き起こし。' },
  objectives: ['直角三角形の三辺から三角比を求める。'],
  sections: [{
    id: 'acute-trig-a1',
    number: '1',
    title: '鋭角の三角比',
    role: 'concept',
    items: acuteTrigScreens.map(screen => ({
      id: screen.id,
      label: screen.title,
      prompt: screen.lead + '【　】' + screen.tail,
      answer: screen.answer,
      answerType: 'text',
      choices: screen.choices.map(choice => choice.value),
    })),
  }],
}])
