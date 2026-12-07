type ExtremaExplanation = [prompt: string, expression?: string]

export type ExtremaRevisionRow = {
  id: string
  prompt: string
  expression?: string
  answer: string
  distractors: readonly string[]
  hint: string
  beforeRows?: readonly ExtremaExplanation[]
  afterRows?: readonly ExtremaExplanation[]
}

export const extremaRevisionEdits: Record<string, {
  question?: string
  title?: string
  result?: string
  before?: Record<string, readonly ExtremaRevisionRow[]>
  overrides?: Record<string, {
    prompt?: string
    expression?: string
    beforeRows?: readonly ExtremaExplanation[]
    afterRows?: readonly ExtremaExplanation[]
  }>
  closingRows?: readonly ExtremaExplanation[]
}> = {
  'q14-1': {
    before: {
      '3': [
        {
          id: 'square-added',
          prompt: '平方を展開したときの定数項を求めます。',
          expression: '(x−2)²=x²−4x+~',
          answer: '4',
          distractors: ['2', '−4'],
          hint: '定数項は括弧の中の定数どうしの積です。',
        },
        {
          id: 'cancel-sign',
          prompt: '平方の形を作るには4を足す必要があります。元の式と等しくなる符号を選びます。',
          expression: 'x²−4x=x²−4x+4~4',
          answer: '−',
          distractors: ['＋'],
          hint: '右辺に加わった分を、最後の4と合わせて打ち消します。',
          afterRows: [
            ['同じ4を引くと足した分が打ち消されます。右辺の最初の3項を平方にまとめます。', 'x²−4x=(x−2)²−4'],
            ['括弧の中に戻します。', 'y=2((x−2)²−4)+3'],
          ],
        },
      ],
    },
    overrides: {
      '2': {
        prompt: '展開したときの一次項が $−4x$ になるように、平方の中で引く数を求めます。',
        expression: '−2·~x=−4x',
        beforeRows: [['引く数を $u$ として平方を展開します。', '(x−u)²=x²−2ux+u²']],
      },
      '3': { prompt: '括弧の中の $−4$ にも外の2を掛けます。' },
      '4': { prompt: '$−8$ と3をまとめます。' },
      '7': {
        prompt: '$x>2$ で $x$ を大きくし続けるとき、軸からの距離と値はどうなるか考え、最大値を答えます。',
      },
    },
    result: '$2(x−2)²$ は0以上で、$x=2$ のとき0になります。最小値は $−5$、そのとき $x=2$ です。$x>2$ で $x$ を大きくし続けると軸からの距離はいくらでも大きくなるため、値にも上限がなく、最大値はありません。',
  },
  'q14-2': {
    before: {
      '3': [{
        id: 'square-added',
        prompt: '平方を展開したときの定数項を求めます。',
        expression: '(x−1)²=x²−2x+~',
        answer: '1',
        distractors: ['−1', '2'],
        hint: '括弧の中の負の数を、自分自身に掛けます。',
        afterRows: [
          ['平方を作るために1を足し、元の式と等しくなるように1を引きます。', 'x²−2x=x²−2x+1−1=(x−1)²−1'],
          ['', 'y=−3((x−1)²−1)'],
        ],
      }],
    },
    overrides: {
      '2': {
        prompt: '展開したときの一次項が $−2x$ になるように、平方の中で引く数を求めます。',
        expression: '−2·~x=−2x',
        beforeRows: [['引く数を $u$ とすると、展開したときの一次項は $−2ux$ です。']],
      },
      '3': {
        prompt: '括弧の中の $−1$ に外の $−3$ を掛けたときの符号を選びます。',
        afterRows: [['負の数どうしを掛けた結果です。', '(−3)·(−1)=3']],
      },
    },
  },
  'q15-1': {
    before: {
      '1': [{
        id: 'factored-linear',
        prompt: '二次の項と一次の項から $−2$ をくくります。',
        expression: 'y=−2(x²−~x)+2',
        answer: '6',
        distractors: ['12', '−6'],
        hint: '外の $−2$ を掛け戻したとき、一次項は $＋12x$ です。',
      }],
      '2': [
        {
          id: 'square-added',
          prompt: '平方を作るために補う定数を求めます。',
          expression: '(−3)²=~',
          answer: '9',
          distractors: ['6', '−9'],
          hint: '括弧の中の負の数を、自分自身に掛けます。',
          afterRows: [['9を足して平方を作り、元の式と等しくなるように9を引きます。', 'x²−6x=x²−6x+9−9=(x−3)²−9']],
        },
        {
          id: 'distributed-correction',
          prompt: '補正した項 $−9$ にも外の $−2$ を掛けます。',
          expression: 'y=−2(x−3)²+~+2',
          answer: '18',
          distractors: ['−18', '9'],
          hint: '二つの負の数を掛けた場合の符号も確かめます。',
          beforeRows: [['平方の形を元の式に戻します。', 'y=−2((x−3)²−9)+2']],
        },
      ],
    },
    overrides: {
      '1': {
        prompt: '括弧の中の一次係数 $−6$ を半分にして、平方の中で引く数を求めます。',
        expression: '−6÷2=−~',
        afterRows: [['平方の中は $x−3$ です。']],
      },
      '3': {
        prompt: '軸 $x=3$ の位置を右端の $x=2$ と比べ、定義域の内か外かを選びます。',
        afterRows: [['$3>2$ なので、区間全体は軸の左側にあります。']],
      },
      endpoints: {
        afterRows: [['区間内を右へ進むと軸に近づくため、$(x−3)²$ は小さくなります。その平方に $−2$ を掛けるので、関数の値は大きくなります。']],
      },
      '6': {
        expression: 'f(2)=−2·(−1)²+20=−2·1+20=~',
        beforeRows: [['ここから $f(x)$ は入力 $x$ のときの関数の値を表します。']],
      },
      '7': { expression: 'f(−1)=−2·(−4)²+20=−2·16+20=~' },
    },
  },
  'q15-2': {
    title: '頂点と両端の位置と値',
    question: '定義域は $1≤x≤4$ です。軸と両端の位置を比べ、最大値と最小値を求めます。',
    before: {
      '2': [{
        id: 'distributed-correction',
        prompt: '括弧の中の $−9$ に外の $−1$ を掛けます。',
        expression: 'y=−(x−3)²+~+5',
        answer: '9',
        distractors: ['−9', '14'],
        hint: '外の負号を掛けると、括弧の中の補正項の符号が変わります。',
        beforeRows: [
          ['9を足して引き、平方を作ります。', 'x²−6x=x²−6x+9−9=(x−3)²−9'],
          ['', 'y=−((x−3)²−9)+5'],
        ],
        afterRows: [['定数をまとめます。', 'y=−(x−3)²+14']],
      }],
    },
    overrides: {
      '1': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で引く数を求めます。',
        expression: '−6÷2=−~',
        beforeRows: [['二次の項と一次の項から負号をくくります。', 'y=−(x²−6x)+5']],
      },
      '2': { prompt: '軸の入力を空欄に入れ、この不等式が成り立つか確かめます。' },
      '6': { expression: 'f(3)=−(3−3)²+14=~' },
      '7': {
        expression: 'f(1)=−(1−3)²+14=−4+14=~',
        afterRows: [['右端 $x=4$ での値も確認します。', 'f(4)=−(4−3)²+14=−1+14=13']],
      },
    },
  },
  'q15-3': {
    question: '定義域は $0≤x≤3$ です。軸と定義域の位置を比べ、最大値と最小値を求めます。',
    before: {
      '2': [{
        id: 'distributed-correction',
        prompt: '括弧の中の補正項 $−1$ にも外の2を掛けます。',
        expression: 'y=2(x+1)²+(~)+1',
        answer: '−2',
        distractors: ['−1', '2'],
        hint: '括弧の中の定数項にも、外の正の係数を掛けます。',
      }],
    },
    overrides: {
      '1': {
        beforeRows: [['二次の項と一次の項から2をくくります。', 'y=2(x²+2x)+1']],
        afterRows: [['1を足して引き、平方にまとめます。', 'x²+2x=x²+2x+1−1=(x+1)²−1']],
      },
    },
  },
  'q15-4': {
    before: {
      '2': [{
        id: 'square-added',
        prompt: '一次係数の半分を二乗し、平方を作るために補う数を求めます。',
        expression: '(−8/2)²=~',
        answer: '16',
        distractors: ['4', '−16'],
        hint: 'まず一次係数を半分にし、その数を自分自身に掛けます。',
        afterRows: [['同じ数を足して引き、平方にまとめます。', 'y=x²−8x+16−16=(x−4)²−16']],
      }],
    },
    overrides: {
      '1': {
        prompt: '展開したときの一次項が $−8x$ になるように、平方の中で引く数を求めます。',
        expression: '−2·~x=−8x',
      },
      '5': {
        afterRows: [['両端で平方の値が等しく、区間内ではこれより大きい平方の値を取れません。']],
      },
      '6': { expression: 'y=4−16=~' },
      '7': {
        expression: 'y=0²−16=~',
        beforeRows: [['軸の入力 $x=4$ は定義域に含まれ、このとき平方は0です。']],
      },
    },
  },
  'q15-5': {
    before: {
      '2': [
        {
          id: 'square-added',
          prompt: '平方を展開したときの定数項を求めます。',
          expression: '(x+1)²=x²+2x+~',
          answer: '1',
          distractors: ['2', '−1'],
          hint: '定数項は、括弧の中の定数を自分自身に掛けた値です。',
          afterRows: [
            ['1を足して引き、平方にまとめます。', 'x²+2x=x²+2x+1−1=(x+1)²−1'],
            ['', 'y=−((x+1)²−1)+3'],
          ],
        },
        {
          id: 'distributed-sign',
          prompt: '括弧の中の $−1$ に外の $−1$ を掛けたときの符号を選びます。',
          expression: 'y=−(x+1)²~1+3',
          answer: '＋',
          distractors: ['−'],
          hint: '負の数どうしを掛けたときの符号を確かめます。',
          afterRows: [['定数をまとめます。', 'y=−(x+1)²+4']],
        },
      ],
    },
    overrides: {
      '1': {
        prompt: '平方を展開したときの一次項が $＋2x$ になる符号を選びます。',
        expression: '(x~1)²',
        beforeRows: [['二次の項と一次の項から負号をくくります。', 'y=−(x²+2x)+3']],
      },
      '3': {
        afterRows: [['$−1$ より大きいなら $−2$ よりも大きいので、$x+1$ の絶対値は2未満です。', '−2<x+1<2']],
      },
      '5': { beforeRows: [['平方が4未満なので、$4−(x+1)²$ は正です。']] },
      '6': { prompt: '右端そのものは定義域の外にあります。区間内から右端1に近づくとき、値はいくつに近づきますか。' },
    },
  },
  q16: {
    before: {
      '1': [{
        id: 'square-added',
        prompt: '平方を展開したときに生じる定数項を求めます。',
        expression: '(x+a/2)²=x²+ax+~',
        answer: 'a²/4',
        distractors: ['a²/2', 'a/2'],
        hint: '括弧の中の定数の分子と分母を、それぞれ二乗します。',
      }],
      '7': [{
        id: 'substituted-linear',
        prompt: '最も軸から遠い左端 $x=−2$ と、求めた $a=−2$ を使い、一次項を計算します。',
        expression: '4=f(−2)=4+~+b',
        answer: '4',
        distractors: ['−4', '−2'],
        hint: '一次項 $ax$ では、求めた係数と左端の入力を掛けます。',
        beforeRows: [['左端の関数の値は最大値の4です。', '4=f(−2)=(−2)²+(−2)(−2)+b']],
      }],
    },
    overrides: {
      '2': {
        prompt: '定義域の内側で最小になる入力が軸の位置を表します。軸の式を完成させます。',
        beforeRows: [['平方の中身を0にすると軸の入力が得られます。', 'x+a/2=0 ⇒ x=−a/2']],
      },
      '7': { prompt: '最大値の条件を表す等式から $b$ を求めます。' },
    },
  },
  q17: {
    before: {
      '2': [{
        id: 'right-end-square',
        prompt: '両辺が非負なので、二乗しても大小の向きは同じです。右辺を二乗します。',
        expression: '(x−2)²≥~',
        answer: '(a−2)²',
        distractors: ['a²', 'a²−4'],
        hint: '右辺の $2−a$ 全体を二乗します。',
        beforeRows: [['$0≤x≤a<2$ のとき、次の関係が成り立ちます。', '2−x≥2−a>0']],
      }],
    },
    overrides: {
      '2': { afterRows: [['$x=a$ で等号が成り立ち、平方が最小になります。']] },
    },
  },
  q18: {
    before: {
      '5': [
        {
          id: 'square-added',
          prompt: '面積の式の括弧内に、平方を作るために補う定数を求めます。',
          expression: '(x−6)²=x²−12x+~',
          answer: '36',
          distractors: ['12', '−36'],
          hint: '括弧の中の負の数を、自分自身に掛けます。',
          afterRows: [['同じ数を足して引き、平方にまとめます。', 'y=−(1/2)(x²−12x+36−36)=−(1/2)((x−6)²−36)']],
        },
        {
          id: 'distributed-correction',
          prompt: '括弧の中の $−36$ にも外の $−1/2$ を掛けます。',
          expression: 'y=−(x−6)²/2+~',
          answer: '18',
          distractors: ['−18', '36'],
          hint: '36を半分にし、負の数どうしを掛けたときの符号も確かめます。',
        },
      ],
    },
    overrides: {
      '3': { expression: 'y=(~)·x(12−x)' },
      '4': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で引く数を求めます。',
        expression: '−12÷2=−~',
        beforeRows: [['面積の式を展開し、二次の項と一次の項を $−1/2$ でくくります。', 'y=(1/2)·x(12−x)=−x²/2+6x=−(1/2)(x²−12x)']],
      },
      '6': { expression: 'y=−(6−6)²/2+18=~' },
    },
  },
  's1-1': {
    question: '$2≤x≤6$ で最大値と最小値を調べます。両端の値を比較します。',
    before: {
      '2': [{
        id: 'square-added',
        prompt: '平方を作るため、一次係数の半分を二乗します。',
        expression: '(−8/2)²=~',
        answer: '16',
        distractors: ['4', '−16'],
        hint: 'まず一次係数を半分にし、その数を自分自身に掛けます。',
        afterRows: [['同じ数を足して引き、平方にまとめます。', 'y=−(x²−8x+16−16)=−(x−4)²+16']],
      }],
    },
    overrides: {
      '1': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で引く数を求めます。',
        expression: '−8÷2=−~',
        beforeRows: [['外に負号をくくります。', 'y=−(x²−8x)']],
      },
      '5': { expression: 'y=−4+16=~' },
    },
  },
  's1-2': {
    before: {
      '3': [{
        id: 'distributed-correction',
        prompt: '括弧の中の補正項 $−1/9$ に、外の3を掛けます。',
        expression: 'y=3(x+1/3)²+(~)−1',
        answer: '−1/3',
        distractors: ['−1/9', '1/3'],
        hint: '分数に3を掛けるときは分子を3倍し、約分します。',
      }],
    },
    overrides: {
      '1': { expression: 'y=3(x²+(~)x)−1' },
      '2': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で足す数を求めます。',
        expression: '(2/3)÷2=~',
        afterRows: [
          ['平方を作るために補う数を確認します。', '(1/3)²=1/9'],
          ['同じ数を足して引き、平方にまとめます。', 'y=3((x+1/3)²−1/9)−1'],
        ],
      },
      '5': { expression: 'f(−2)=3·(−2)²+2·(−2)−1=12−4−1=~' },
      '6': { expression: 'f(−1/3)=3·(−1/3)²+2·(−1/3)−1=~' },
    },
  },
  's1-3': {
    before: {
      '1': [{
        id: 'factored-linear',
        prompt: '二次の項と一次の項から2をくくります。',
        expression: 'y=2(x²−(~)x)+3',
        answer: '3/2',
        distractors: ['3', '2/3'],
        hint: '外の2を掛け戻すと、一次項は $−3x$ になります。',
      }],
      '2': [{
        id: 'square-added',
        prompt: '平方を作るために補う定数を求めます。',
        expression: '(−3/4)²=~',
        answer: '9/16',
        distractors: ['3/4', '−9/16'],
        hint: '分子と分母をそれぞれ二乗します。',
        afterRows: [
          ['同じ数を足して引き、平方を作ります。', 'y=2(x²−(3/2)x+9/16−9/16)+3=2((x−3/4)²−9/16)+3'],
          ['補正項に外の2を掛けてから、定数をまとめます。', 'y=2(x−3/4)²−9/8+3=2(x−3/4)²+15/8'],
        ],
      }],
    },
    overrides: {
      '1': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で引く数を求めます。',
        expression: '(−3/2)÷2=−~',
      },
    },
  },
  s3: {
    before: {
      '2': [{
        id: 'square-added',
        prompt: '括弧の中で平方を作るために補う数を求めます。',
        expression: '(x−1)²=x²−2x+~',
        answer: '1',
        distractors: ['−1', '2'],
        hint: '定数項は、括弧の中の定数を自分自身に掛けた値です。',
        afterRows: [['同じ数を足して引き、補正項にも外の $a$ を掛けます。', 'y=a((x−1)²−1)+b=a(x−1)²−a+b']],
      }],
      '5': [{
        id: 'left-end-squared',
        prompt: '左端 $x=−1$ を入れたときの平方を求めます。',
        expression: 'a(−2)²−a+b=~a−a+b',
        answer: '4',
        distractors: ['−4', '2'],
        hint: '負の数を自分自身に掛けたときの符号も確かめます。',
      }],
    },
    overrides: {
      '1': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で引く数を求めます。',
        expression: '−2÷2=−~',
        beforeRows: [['二次の項と一次の項から $a$ をくくります。', 'y=a(x²−2x)+b']],
      },
      '3': {
        beforeRows: [['軸と両端の距離を比べると、左端までが2、右端までが1です。', '|−1−1|=2, |2−1|=1']],
      },
      '5': { prompt: '左端を入れた式 $4a−a+b$ をまとめ、最小値と等しく置きます。' },
    },
  },
  s4: {
    before: {
      '2': [{
        id: 'square-added',
        prompt: '平方を作るため、括弧の中の一次係数の半分を二乗します。',
        expression: '(−1/2)²=~',
        answer: '1/4',
        distractors: ['1/2', '−1/4'],
        hint: '分子と分母をそれぞれ二乗します。',
        afterRows: [
          ['同じ数を足して引き、平方を作ります。', 'y=−2((x−1/2)²−1/4)'],
          ['補正項にも外の $−2$ を掛けます。', 'y=−2(x−1/2)²+1/2'],
        ],
      }],
    },
    overrides: {
      '1': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で引く数を求めます。',
        expression: '−1÷2=−~',
        beforeRows: [['二次の項と一次の項から $−2$ をくくります。', 'y=−2(x²−x)']],
      },
      '2': { afterRows: [['右端が軸に達する $a=1/2$ を境に、最大値を取る場所が変わります。']] },
      '8': {
        beforeRows: [['左端の値は0です。右端の値も0になる等式を考えます。', '2a(1−a)=0']],
        afterRows: [['$a>0$ では $2a$ が正なので、右端の値の符号は $1−a$ の符号で決まります。']],
      },
    },
  },
  's5-1': {
    overrides: {
      '1': { afterRows: [['二乗を展開すると交差項が $−2ax$ になり、定数項は与えられた $a²$ と一致します。', '(x−a)²=x²+2x(−a)+a²=x²−2ax+a²']] },
    },
  },
  's5-2': {
    before: {
      '8': [{
        id: 'expanded-linear',
        prompt: '展開した式で、$a$ に掛かる一次係数を求めます。',
        expression: 'y=a²+(~)a+4+1',
        answer: '−4',
        distractors: ['4', '−2'],
        hint: '交差項では2と $−a$ の積を2倍します。',
        beforeRows: [['$a≥2$ では右端 $x=2$ を代入します。', 'y=(2−a)²+1=2²+2·2·(−a)+a²+1']],
      }],
    },
    overrides: {
      '8': { prompt: '展開した式の定数をまとめ、$a≥2$ のときの最小値を求めます。' },
    },
  },
  s6: {
    before: {
      '6': [{
        id: 'factored-linear',
        prompt: '二次の項と一次の項から5をくくります。',
        expression: 'y=5(t²−~t)+100',
        answer: '8',
        distractors: ['40', '5'],
        hint: '外の5を掛け戻したとき、一次項は $−40t$ です。',
      }],
      '7': [{
        id: 'square-added',
        prompt: '平方を作るために補う定数を求めます。',
        expression: '(−4)²=~',
        answer: '16',
        distractors: ['4', '−16'],
        hint: '一次係数の半分を自分自身に掛けます。',
        afterRows: [
          ['同じ数を足して引き、平方にまとめます。', 'y=5(t²−8t+16−16)+100=5((t−4)²−16)+100'],
          ['補正項に外の5を掛けてから、定数をまとめます。', 'y=5(t−4)²−80+100=5(t−4)²+20'],
        ],
      }],
    },
    overrides: {
      '5': { beforeRows: [['平方を展開します。', 'y=100−40t+4t²+t²']] },
      '6': {
        prompt: '括弧の中の一次係数を半分にして、平方の中で引く数を求めます。',
        expression: '−8÷2=−~',
      },
    },
  },
}
