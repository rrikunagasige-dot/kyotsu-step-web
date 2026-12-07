type Row = readonly [prompt: string, expression?: string]

type AdditionalDecision = {
  before: string
  id: string
  prompt: string
  expression: string
  choices: string[]
  hint: string
  afterRows: readonly Row[]
}

export const remainingReviewAdditions: readonly AdditionalDecision[] = [
  {
    before: "qf2-s1-2-5", id: "qf2-s1-2-r7-left-square",
    prompt: "元の $y=3x^2+2x-1$ に左端の $-2$ を入れます。まず二次項の平方を求めましょう。",
    expression: "(-2)^2=~", choices: ["4","−4","2"],
    hint: "負の数を二回掛けます。",
    afterRows: [["二次項はこの平方を3倍したものです。次は一次項を計算します。"]],
  },
  {
    before: "qf2-s1-2-5", id: "qf2-s1-2-r7-left-linear",
    prompt: "一次項 $2x$ の $x$ にも $-2$ を入れます。",
    expression: "2(-2)=~", choices: ["−4","4","−2"],
    hint: "正の数と負の数の積の符号を考えます。",
    afterRows: [["二次項と一次項に、元の定数を合わせます。"]],
  },
  {
    before: "qf2-s2-2", id: "qf2-s2-r7-combine-cross",
    prompt: "交差する二つの積を、共通の $x$ をくくって一つにします。",
    expression: "x(-2)+(-2)x=x((-2)\\;~\\;(-2))", choices: ["＋","−"],
    hint: "各積は展開で現れた項です。片方を差し引く変形になっていないか考えます。",
    afterRows: [["括弧内で負の数を二つ足した結果の符号を確かめます。"]],
  },
  {
    before: "qf2-s3-2", id: "qf2-s3-r7-balance",
    prompt: "平方にしたことで括弧の中に加わった1を打ち消します。",
    expression: "y=a((x-1)^2\\;~\\;1)+b", choices: ["−","＋"],
    hint: "加わった1と合わせて0になるようにします。",
    afterRows: [["補正項にも外の $a$ を掛けます。","y=a(x-1)^2-a+b"]],
  },
  {
    before: "qf2-s3-3", id: "qf2-s3-r7-right-distance",
    prompt: "右端 $x=2$ と軸 $x=1$ の距離も、入力の差の絶対値で求めます。",
    expression: "\\lvert2-1\\rvert=~", choices: ["1","2","3"],
    hint: "二つの座標の差を取ります。",
    afterRows: [["両端から軸までの距離がそろいました。"]],
  },
  {
    before: "qf2-s3-8", id: "qf2-s3-r7-isolate-b",
    prompt: "頂点の式 $-a+b=5$ に $a=-2$ を入れると $2+b=5$ です。$b$ だけを残す操作を選びます。",
    expression: "b=5\\;~\\;2", choices: ["−","＋"],
    hint: "両辺に同じ操作を行い、左辺の2を打ち消します。",
    afterRows: [["残った計算で $b$ の値を求めます。"]],
  },
  {
    before: "qf2-s3-9", id: "qf2-s3-r7-check-right",
    prompt: "求めた係数を頂点形に入れた式に、右端 $x=2$ を代入し、値を確かめます。",
    expression: "f(2)=-2(2-1)^2+5=~", choices: ["3","5","−3"],
    hint: "差を二乗してから負の係数を掛け、5を足します。",
    afterRows: [["右端での値も確かめられました。残る係数の条件を確認します。"]],
  },
  {
    before: "qf2-s4-r3-distribute", id: "qf2-s4-r7-balance",
    prompt: "平方で増えた分を打ち消してから、外の $-2$ を掛けます。",
    expression: "y=-2((x-1/2)^2\\;~\\;1/4)", choices: ["−","＋"],
    hint: "平方で増えた量と合わせて0にします。",
    afterRows: [["次に補正項へ外の $-2$ を掛けます。"]],
  },
  {
    before: "qf2-s4-9", id: "qf2-s4-r7-positive-factor",
    prompt: "$0<a<1$ の枝で、右端の値を決める因数 $1-a$ の符号を求めます。",
    expression: "1-a\\;~\\;0", choices: ["＞","＝","＜"],
    hint: "1から、1より小さい数を引きます。",
    afterRows: [["正の $2a$ を掛けても符号は変わりません。"]],
  },
  {
    before: "qf2-s4-10", id: "qf2-s4-r7-equal-value",
    prompt: "$a=1$ のとき、右端への代入で求めた二次項と一次項を合わせます。",
    expression: "f(1)=-2+2=~", choices: ["0","−4","4"],
    hint: "絶対値が同じで符号が異なる二項を足します。",
    afterRows: [["右端の値を左端 $f(0)$ と比較します。"]],
  },
  {
    before: "qf2-s5-1-3", id: "qf2-s5-1-r7-axis-square",
    prompt: "平方完成した式の $x$ に軸の座標 $a$ を入れ、平方部分を計算します。",
    expression: "(a-a)^2=~", choices: ["0","1","a²"],
    hint: "同じ数の差を取ってから二乗します。",
    afterRows: [["定数項を合わせて頂点の高さを求めます。"]],
  },
  {
    before: "qf2-s5-2-r3-square-exponent", id: "qf2-s5-2-r7-left-product-sign",
    prompt: "$a<0$ で左端の0を代入すると括弧は $-a$ です。その積は0とどう比べられますか。",
    expression: "(-a)(-a)\\;~\\;0", choices: ["＞","＝","＜"],
    hint: "$a<0$ なら $-a$ は正です。",
    afterRows: [["次に積を指数で表します。"]],
  },
  {
    before: "qf2-s5-2-7", id: "qf2-s5-2-r7-axis-difference",
    prompt: "中央の枝では軸の座標 $a$ を入れます。括弧の値を計算します。",
    expression: "a-a=~", choices: ["0","a","2a"],
    hint: "同じ数どうしの差を考えます。",
    afterRows: [["その差を二乗して定数項を足します。"]],
  },
  {
    before: "qf2-s5-2-r2-expanded-linear", id: "qf2-s5-2-r7-right-cross",
    prompt: "右端の式を開きます。まず片方の交差積 $(-a)\\cdot2$ の係数を選びます。",
    expression: "(-a)\\cdot2=~a", choices: ["−2","2","−4"],
    hint: "符号と係数を分けて考えます。",
    afterRows: [["もう片方も $-2a$ です。両方を足して一次項を求めます。"]],
  },
  {
    before: "qf2-s6-r4-cross-coefficient", id: "qf2-s6-r7-constant-product",
    prompt: "$(10-2t)^2$ の定数同士の積を求めます。",
    expression: "10^2=~", choices: ["100","20","10"],
    hint: "定数10を二回掛けます。",
    afterRows: [["定数が求まりました。次は二つの交差積をまとめます。"]],
  },
  {
    before: "qf2-s6-8", id: "qf2-s6-r7-minimum-square",
    prompt: "平方完成した距離の二乗の式に $t=4$ を入れて、平方部分を求めます。",
    expression: "(4-4)^2=~", choices: ["0","4","16"],
    hint: "差を先に計算します。",
    afterRows: [["平方部分の値を距離の二乗の式に戻します。"]],
  },
  {
    before: "qf2-s6-9", id: "qf2-s6-r7-positive-root",
    prompt: "4を $2^2$ と表します。根号の外へ出る正の平方根を求めましょう。",
    expression: "\\sqrt{2^2}=~", choices: ["2","−2","4"],
    hint: "根号は非負の平方根を表します。",
    afterRows: [["この値を根号の外に出し、残った $\\sqrt{5}$ と合わせます。"]],
  },
]

export const remainingReviewEdits: Readonly<Record<string, { prompt?: string; expression?: string; afterRows?: readonly Row[] }>> = {
  "qf2-s1-2-5": {
    prompt: "左端で求めた二次項と一次項に、原式の定数を合わせて関数値を求めましょう。",
    afterRows: [["左端の値が求まりました。次は軸での値を求めます。"]],
  },
  "qf2-s2-2": {
    afterRows: [["交差項の符号が決まりました。次に定数をまとめます。"]],
  },
  "qf2-s3-r2-square-added": {
    afterRows: [["平方には元の括弧になかった1が加わります。"]],
  },
  "qf2-s3-r3-left-distance": {
    afterRows: [],
  },
  "qf2-s3-8": {
    prompt: "頂点の式から作った $5-2$ を計算して $b$ を求めましょう。",
    afterRows: [["係数がそろったので、右端の値も確かめます。"]],
  },
  "qf2-s3-9": {
    afterRows: [["求めた $a$ は負です。左端と軸の値に加え、右端での値も確認できました。","y=-2(x-1)^2+5"]],
  },
  "qf2-s4-r2-square-added": {
    afterRows: [["次の展開で、平方を作ると定数が加わることが分かります。","(x-1/2)^2=x^2-x+1/4"]],
  },
  "qf2-s4-r4-boundary-value": {
    afterRows: [["二次項は $-2$、一次項は $2$ です。これらを足して右端の値を求めます。"]],
  },
  "qf2-s5-1-r3-zero": {
    afterRows: [["この条件を満たす入力が軸の座標です。"]],
  },
  "qf2-s5-1-3": {
    afterRows: [["軸の座標と関数値から、頂点は $(a,1)$ です。"]],
  },
  "qf2-s5-2-7": {
    expression: "f(a)=0^2+~",
  },
  "qf2-s6-8": {
    prompt: "求めた平方部分の値を戻して、距離の二乗を求めましょう。",
    expression: "PQ^2=5\\cdot0-80+100=~",
  },
  "qf2-s6-9": {
    prompt: "平方因数の平方根を根号の外に出し、距離 $PQ$ を簡単な形で表しましょう。",
  },
}

