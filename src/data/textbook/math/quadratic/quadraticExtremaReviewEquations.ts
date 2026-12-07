type ReviewRow = readonly [prompt: string, expression?: string]

type ReviewEquationEdit = {
  prompt?: string
  hint?: string
  heading?: string
  expression?: string
  equationGroup?: string
  afterEquationGroup?: string
  beforeRows?: readonly ReviewRow[]
  afterRows?: readonly ReviewRow[]
}

export const reviewEquationEdits: Readonly<Record<string, Readonly<Record<string, ReviewEquationEdit>>>> = {
  "s1-1": {
    "1": {
      "heading": "平方の括弧に入れる数",
      "prompt": "$y=-(x^2-8x)$ とくくります。$(x+u)^2$ の一次項は $2ux$ です。元の一次係数にそろえるため、$-8$ を半分にしましょう。",
      "expression": "u=\\frac{-8}{2}=-~",
      "hint": "$(x+u)(x+u)$ の交差項は $ux$ が二つです。",
      "afterRows": []
    },
    "r2-square-added": {
      "heading": "平方を作ると増える定数",
      "prompt": "式(2)で求めた $u=-4$ を使います。平方を展開したときの定数項 $u^2$ を求めましょう。",
      "expression": "u^2=(-4)^2=~"
    },
    "r4-balance": {
      "prompt": "足した16を打ち消すには、後ろの16にどの符号を付けますか。",
      "equationGroup": "qf2-s1-1-balance",
      "afterRows": [["", "x^2-8x=(x-4)^2-16"]]
    },
    "r3-distribute": {
      "prompt": "括弧全体に $-1$ を掛けます。補正の $-16$ にも $-1$ を掛けると、符号はどうなりますか。",
      "expression": "y=-((x-4)^2-16)=-(x-4)^2~16",
      "afterRows": [["平方部分が0になる軸は $x=4$ で、区間に含まれます。"]]
    },
    "2": {
      "prompt": "軸 $x=4$ から遠いほど、平方完成した式で引く量が大きくなります。左端 $x=2$ と右端 $x=6$ を、同じ平方部分 $(x-4)^2$ の $x$ に入れましょう。",
      "expression": "\\underbrace{(2-4)^2}_{\\text{左端}}=\\underbrace{(6-4)^2}_{\\text{右端}}=~"
    },
    "4": {
      "prompt": "入力 $x$ に対応する値を $f(x)$ と書きます。区間内の軸 $x=4$ を平方完成した式に入れ、最大値を求めましょう。",
      "expression": "f(4)=-(4-4)^2+16=~"
    },
    "5": {
      "expression": "f(2)=f(6)=-4+16=~"
    }
  },
  "s1-2": {
    "2": {
      "prompt": "括弧内の一次係数の半分を、平方の括弧に足す数 $u$ とします。",
      "expression": "u=\\frac{2}{3}\\div2=~",
      "afterRows": [
        [
          "作る平方は $(x+u)^2$ です。"
        ]
      ]
    },
    "3": {
      "prompt": "分母3を保ち、二つの分子を合わせます。定数 $C$ はいくらを引く形になりますか。",
      "expression": "C=-\\frac13-\\frac33=-~",
      "equationGroup": "qf2-s1-2-constant",
      "afterEquationGroup": "qf2-s1-2-completed-square",
      "hint": "分母を3のままにして二つの分子を合わせます。",
      "afterRows": [
        [
          "入力 $x$ に対応する値を $f(x)$ と書きます。",
          "f(x)=3(x+\\frac13)^2-\\frac43"
        ],
        [
          "平方部分が0になる軸は $x=-\\frac13$ です。"
        ]
      ]
    },
    "5": {
      "prompt": "元の式の二次項は $3A$、一次項は $B$、定数は $-1$ です。これらを合わせましょう。",
      "expression": "f(-2)=3A+B-1=12-4-1=~",
      "hint": "二次項には $A$ を3倍した値を使います。"
    },
    "6": {
      "heading": "軸での関数値",
      "expression": "f(-\\frac13)=3\\cdot0^2-\\frac43=~"
    },
    "r3-denominator": {
      "prompt": "平方にすると定数 $u^2$ が加わります。分数を二乗したときの分母を求めましょう。",
      "expression": "u^2=(\\frac13)^2=\\frac{1}{~}"
    },
    "r5-cross-count": {
      "expression": "(x+\\frac13)^2=x^2+~\\cdot\\frac13x+\\frac19"
    },
    "r5-balance-sign": {
      "expression": "y=3((x+\\frac13)^2~\\frac19)-1"
    },
    "r2-distributed-correction": {
      "expression": "y=3(x+\\frac13)^2+(~)-1"
    },
    "r4-common-denominator": {
      "heading": "平方の外の定数を整理する",
      "prompt": "平方の外にある定数を $C$ とします。元の定数 $-1$ を分母3の分数で表しましょう。",
      "expression": "C=-\\frac13-1=-\\frac13-\\frac{~}{3}",
      "equationGroup": "qf2-s1-2-constant"
    },
    "r3-left-distance": {
      "beforeRows": [
        [
          "左端 $x=-2$"
        ]
      ],
      "expression": "\\lvert-2-(-\\frac13)\\rvert=~",
      "afterRows": [
        [
          "右端 $x=0$",
          "\\lvert0-(-\\frac13)\\rvert=\\frac13"
        ]
      ]
    },
    "r7-left-square": {
      "prompt": "左端 $x=-2$ を元の式に入れます。$A$ を $x^2$ の値、$B$ を $2x$ の値として、まず $A$ を求めましょう。",
      "expression": "A=(-2)^2=~",
      "afterRows": []
    },
    "r7-left-linear": {
      "prompt": "同じ左端 $x=-2$ で、一次項 $B$ を求めましょう。",
      "expression": "B=2(-2)=~"
    }
  },
  "s1-3": {
    "1": {
      "prompt": "平方の括弧に足す数を $u$ とします。括弧内の一次係数を半分にしましょう。",
      "expression": "u=(-\\frac32)\\div2=-~",
      "afterRows": [
        [
          "作る平方は $(x+u)^2$ です。"
        ]
      ]
    },
    "5": {
      "expression": "f(3)=\\frac{81}{8}+\\frac{15}{8}=~"
    },
    "6": {
      "expression": "f(1)=\\frac18+\\frac{15}{8}=~"
    },
    "r2-factored-linear": {
      "expression": "y=2(x^2-(~)x)+3"
    },
    "r6-cross-count": {
      "prompt": "交差する二つの積は $xu$ と $ux$ です。$ux$ は何個できますか。",
      "expression": "xu+ux=~\\cdot ux"
    },
    "r2-square-added": {
      "prompt": "平方を作ることで増える定数 $u^2$ を求めましょう。",
      "expression": "u^2=(-\\frac34)^2=~",
      "afterRows": [
        [
          "",
          "(x-\\frac34)^2=x^2-\\frac32x+\\frac9{16}"
        ]
      ]
    },
    "r6-balance": {
      "expression": "y=2((x-\\frac34)^2~\\frac9{16})+3"
    },
    "r3-distribute": {
      "expression": "2\\cdot(-\\frac9{16})=~"
    },
    "r6-constant": {
      "expression": "-\\frac98+3=\\frac{-9+24}{8}=\\frac{~}{8}",
      "afterRows": [
        [
          "入力 $x$ に対応する値を $f(x)$ と書きます。",
          "f(x)=2(x-\\frac34)^2+\\frac{15}{8}"
        ]
      ]
    },
    "r6-right-common": {
      "heading": "右端で最大値を求める",
      "prompt": "右端 $x=3$ を平方完成した式に入れます。$\\frac34$ を引けるように、3を分母4の分数にします。",
      "expression": "3=\\frac{~}{4}"
    },
    "r3-right-distance": {
      "expression": "\\frac{12}{4}-\\frac34=~"
    },
    "r6-right-square": {
      "expression": "(\\frac94)^2=\\frac{~}{16}",
      "afterRows": [
        [
          "外の2を掛けると、右端の平方の項は $\\frac{81}{8}$ です。"
        ]
      ]
    },
    "r6-left-common": {
      "heading": "左端で最小値を求める",
      "prompt": "同じ式の $x$ に左端の1を入れます。まず1を分母4の分数にしましょう。",
      "expression": "1=\\frac{~}{4}"
    },
    "r4-left-distance": {
      "expression": "\\frac44-\\frac34=~"
    },
    "r6-left-square": {
      "expression": "(\\frac14)^2=\\frac{1}{~}",
      "hint": "分母の4も二乗します。",
      "afterRows": [
        [
          "外の2を掛けると、左端の平方の項は $\\frac18$ です。"
        ]
      ]
    }
  },
  "s2": {
    "2": {
      "prompt": "括弧内は $(-2)+(-2)$ です。負の数二つを足すと、一次項の符号はどうなりますか。"
    },
    "3": {
      "prompt": "平方から出た4と、元の $-3$ を足し、定数項を求めましょう。"
    },
    "4": {
      "heading": "元の式と比べて係数を読む"
    },
    "r3-constant": {
      "heading": "展開で生まれる定数",
      "prompt": "頂点形を展開します。まず平方の中の $-2$ を二乗して、定数を求めましょう。"
    },
    "r7-combine-cross": {
      "heading": "二つの積から一次項を作る",
      "afterRows": []
    }
  },
  "s3": {
    "1": {
      "prompt": "$a<0$、$-1\\le x\\le2$ です。最大・最小を取る入力を先に定めます。$y=a(x^2-2x)+b$ とくくり、平方の括弧に足す数 $u$ を求めましょう。",
      "expression": "u=-2\\div2=-~"
    },
    "4": {
      "heading": "最大の入力を関数値の式へ入れる",
      "prompt": "入力 $x$ に対応する値を $f(x)$ と書きます。最大を取る $x=1$ では、平方部分が0で関数値は5です。残る $a$ の符号を選びましょう。",
      "expression": "f(1)=~a+b=5",
      "afterRows": []
    },
    "5": {
      "expression": "f(-1)=~a+b=-3",
      "afterRows": []
    },
    "6": {
      "prompt": "左辺は $4a$ です。右辺の差を求めましょう。",
      "expression": "4a=-3-5=~",
      "hint": "右辺の5も引くので、$-3$ からさらに5小さくなります。",
      "afterRows": []
    },
    "r2-square-added": {
      "prompt": "$u=-1$ です。この平方を展開し、元の括弧にいくつ加わるか確かめましょう。"
    },
    "r2-left-end-squared": {
      "heading": "最小の入力を関数値の式へ入れる",
      "prompt": "最小を取る左端 $x=-1$ を同じ式に入れます。$(-1-1)^2$ を計算しましょう。",
      "expression": "f(-1)=a(-2)^2-a+b=~a-a+b",
      "afterRows": []
    },
    "r4-eliminate-b": {
      "heading": "左右を同じ順で引いて b を消す",
      "prompt": "$f(-1)=3a+b=-3$ と $f(1)=-a+b=5$ から $b$ を消します。左辺をどの演算で結びますか。",
      "afterRows": [
        [
          "右辺も同じ順に引きます。",
          "(3a+b)-(-a+b)=-3-5"
        ]
      ]
    },
    "r3-equation-coefficient": {
      "prompt": "左辺の $a$ の係数を求めましょう。$3$ から $-1$ を引きます。",
      "afterRows": []
    },
    "r7-isolate-b": {
      "heading": "求めた a を頂点での式に戻す",
      "beforeRows": [
        [
          "",
          "2+b=5"
        ]
      ],
      "prompt": "$f(1)=5$ の式に $a=-2$ を入れると上の式になります。左辺に $b$ を残す操作を選びましょう。"
    }
  },
  "s4": {
    "1": {
      "prompt": "軸を調べるため、$y=-2(x^2-x)$ とくくります。平方の括弧に足す数を $u$ として、一次係数を半分にしましょう。",
      "expression": "u=\\frac{-1}{2}=-~"
    },
    "4": {
      "heading": "軸が区間に入る場合"
    },
    "5": {
      "prompt": "右端を代入した式を、この場合の最大値として選びましょう。",
      "expression": "\\text{最大値}=~"
    },
    "6": {
      "expression": "f(\\frac12)=-2\\cdot0+~"
    },
    "7": {
      "heading": "最小を求めるため左右端の値を比べる",
      "prompt": "左端は $x=0$ で、$f(0)=0$ です。右端と左端の差を調べるために、右端の式から $2a$ をくくりましょう。",
      "expression": "f(a)=2a(1~a)",
      "afterRows": [
        [
          "$f(0)=0$ なので、右端と左端の値の差は $f(a)$ です。$2a>0$ だから、その符号は $1-a$ で決まります。"
        ]
      ]
    },
    "12": {
      "heading": "各場合の最小値を確かめる"
    },
    "r2-square-added": {
      "prompt": "平方にすると定数 $u^2$ が加わります。$u=-\\frac12$ を二乗しましょう。",
      "expression": "u^2=(-\\frac12)^2=~",
      "afterRows": [
        [
          "",
          "(x-\\frac12)^2=x^2-x+\\frac14"
        ]
      ]
    },
    "r7-balance": {
      "expression": "y=-2((x-\\frac12)^2~\\frac14)"
    },
    "r3-distribute": {
      "expression": "(-2)\\cdot(-\\frac14)=~",
      "afterRows": [
        [
          "入力 $x$ に対応する値を $f(x)$ と書きます。",
          "f(x)=-2(x-\\frac12)^2+\\frac12"
        ]
      ]
    },
    "r4-distance": {
      "heading": "軸が右端より右の場合",
      "expression": "\\lvert x-\\frac12\\rvert=\\frac12-~"
    },
    "r4-right-substitution": {
      "heading": "右端での最大値",
      "prompt": "$0<a<\\frac12$ のとき、最大を取る右端 $x=a$ を元の式に入れましょう。"
    },
    "r4-axis-square": {
      "heading": "軸での最大値",
      "expression": "(\\frac12-\\frac12)^2=~"
    },
    "r4-equal-endpoints": {
      "beforeRows": [
        [
          "左右の値が等しい場合",
          "f(a)=f(0)"
        ],
        [
          "",
          "2a(1-a)=0"
        ]
      ],
      "prompt": "$a>0$ なので $2a>0$ です。両辺を $2a$ で割ると、右辺は何になりますか。",
      "hint": "右辺の0も同じ正の数で割ります。"
    },
    "r7-positive-factor": {
      "heading": "左端が小さくなるかを確かめる"
    },
    "r4-boundary-value": {
      "heading": "左右の値が等しい境界"
    },
    "r3-right-sign": {
      "heading": "右端が小さくなるかを確かめる"
    }
  },
  "s5-1": {
    "1": {
      "prompt": "入力 $x$ に対応する値を $f(x)$ と書きます。上の係数の等式を使い、平方の括弧の符号を選びましょう。",
      "expression": "f(x)=(x~a)^2+1",
      "hint": "一次係数 $2u$ と $-2a$ を比べます。",
      "afterRows": [
        [
          "$u=-a$ です。この平方で生まれる定数 $u^2=a^2$ は元の式の定数部分の一つです。"
        ]
      ]
    },
    "3": {
      "prompt": "平方部分が0なので、関数値には定数項だけが残ります。頂点での関数値を求めましょう。",
      "expression": "f(a)=0^2+~"
    },
    "r4-cross-factor": {
      "prompt": "問題の $a$ は固定した数です。平方の括弧に足す数を $u$ と置きます。交差項を合わせたとき、$ux$ の係数はいくつになりますか。",
      "afterRows": [
        [
          "元の一次係数は $-2a$ です。係数を比べます。",
          "2u=-2a"
        ]
      ]
    },
    "r3-zero": {
      "heading": "頂点の入力を求める",
      "prompt": "平方が最小になるのは、括弧の中がいくつのときですか。"
    },
    "r7-axis-square": {
      "heading": "頂点の値を求める",
      "prompt": "軸 $x=a$ を入れた平方部分を求めましょう。"
    }
  },
  "s5-2": {
    "1": {
      "prompt": "軸は $x=a$、定義域は $0\\le x\\le2$ です。まず軸と左端が重なる $a$ の値を求めましょう。"
    },
    "3": {
      "heading": "$a<0$　左端の値 $f(0)$"
    },
    "4": {
      "heading": "$0\\le a<2$　軸の値 $f(a)$"
    },
    "5": {
      "heading": "$a\\ge2$　右端の値 $f(2)$"
    },
    "8": {
      "prompt": "展開で生まれた定数4と、元の定数1を合わせ、右端での関数値を仕上げましょう。"
    },
    "r7-left-product-sign": {
      "prompt": "左端 $x=0$ では $x-a=-a$ です。この数を二回掛けた積を、0と比べましょう。"
    },
    "r3-square-exponent": {
      "prompt": "左端での同じ積を $a$ のべきで表しましょう。",
      "afterRows": []
    },
    "r4-constant-product": {
      "prompt": "右端 $x=2$ を入れると $f(2)=(2-a)^2+1$ です。展開で定数を作る積 $2\\cdot2$ を求めましょう。"
    },
    "r7-right-cross": {
      "prompt": "右端での展開です。片方の交差項 $(-a)\\cdot2$ の係数を求めましょう。"
    },
    "r2-expanded-linear": {
      "prompt": "片方の交差項は $-2a$ でした。もう片方も同じなので、二つを足した係数を求めましょう。",
      "expression": "f(2)=a^2+(~)a+4+1",
      "hint": "片方の交差項の係数は $-2$ です。もう片方の分も加えます。",
      "afterRows": []
    }
  },
  "s6": {
    "3": {
      "prompt": "点Qは進んだ長さ $CQ=t$ が辺 $CD$ 以下です。元の辺の長さと速さを使い、二点が動ける時間の上限を求めましょう。",
      "hint": "Pは10 cmを毎秒2 cm、Qは5 cmを毎秒1 cmで進みます。",
      "afterRows": [
        [
          "$P$ の条件 $2t\\le10$ と $Q$ の条件 $t\\le5$ は、同じ上限になります。"
        ]
      ]
    },
    "4": {
      "expression": "PQ^2=(10-2t)^2~t^2",
      "prompt": "直角を挟む $PC$ と $CQ$ を使います。三平方の定理から、二つの辺の平方をどう結びますか。",
      "afterRows": [
        [
          "長さ $PQ$ は0以上なので、$PQ^2$ を比べれば最短になる時刻が分かります。"
        ]
      ]
    },
    "5": {
      "prompt": "$PC^2$ の展開に $CQ^2=t^2$ を加えます。距離の二乗の二次係数はいくつになりますか。",
      "expression": "PQ^2=~t^2-40t+100",
      "afterRows": []
    },
    "6": {
      "prompt": "平方の括弧に足す数を $u$ として、括弧内の一次係数を半分にしましょう。",
      "expression": "u=\\frac{-8}{2}=-~"
    },
    "7": {
      "prompt": "平方が0になる時刻を選びましょう。その時刻が $0\\le t\\le5$ に入ることを確かめます。"
    },
    "r4-time-inequality": {
      "beforeRows": [
        [
          "点PがCまで動ける条件",
          "PC\\ge0"
        ],
        [
          "点QがDまで動ける条件",
          "CQ\\le CD"
        ]
      ],
      "prompt": "点Pの条件 $10-2t\\ge0$ を移項します。$2t$ と10を比べましょう。"
    },
    "r3-square-coefficient": {
      "heading": "PC² の展開",
      "prompt": "$PC^2=(10-2t)^2$ の展開で、二次項を作る積 $(-2t)^2$ の係数を求めましょう。"
    },
    "r7-constant-product": {
      "prompt": "同じ展開で、定数項を作る積 $10\\cdot10$ を求めましょう。"
    },
    "r4-cross-coefficient": {
      "prompt": "同じ展開で、交差する二つの積を足して一次項を求めましょう。"
    },
    "r2-factored-linear": {
      "expression": "PQ^2=5(t^2-~t)+100"
    },
    "r2-square-added": {
      "prompt": "平方を作ったときに増える定数項 $u^2$ を求めましょう。",
      "expression": "u^2=(-4)^2=~"
    },
    "r3-distribute": {
      "afterRows": [
        [
          "",
          "PQ^2=5(t-4)^2-80+100"
        ]
      ]
    },
    "r4-root-factor": {
      "heading": "距離の二乗から距離を求める"
    }
  }
}
