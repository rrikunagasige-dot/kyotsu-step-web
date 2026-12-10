import type { CSSProperties, ReactNode } from 'react'

type Props = {
  problemNo: number
  resolved: (blankId: string) => boolean
  language: 'ja' | 'zh'
}

type Translate = (ja: string, zh: string) => string
type Pair = readonly [label: string, value: string]

const testId = 'counting-cross-topic-review-'

const captionStyle = {
  fontWeight: 700,
  textAlign: 'start',
  marginBottom: '0.45rem',
} satisfies CSSProperties

const cardsStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 7rem), 1fr))',
  gap: '0.4rem',
  margin: '0.5rem 0',
} satisfies CSSProperties

const cardStyle = {
  border: '1px solid currentColor',
  borderRadius: '0.45rem',
  padding: '0.35rem 0.5rem',
  overflowWrap: 'anywhere',
} satisfies CSSProperties

const tableCell = {
  textAlign: 'start',
  borderBottom: '1px solid currentColor',
  padding: '0.3rem 0.4rem',
} satisfies CSSProperties

function Cards({ caption, entries }: { caption: string; entries: readonly Pair[] }) {
  return (
    <figure style={{ margin: '0.65rem 0' }}>
      <figcaption style={captionStyle}>{caption}</figcaption>
      <dl style={cardsStyle}>
        {entries.map(([label, value]) => (
          <div key={label} style={cardStyle}>
            <dt>{label}</dt>
            {value && <dd style={{ margin: 0 }}>{value}</dd>}
          </div>
        ))}
      </dl>
    </figure>
  )
}

function GridTable({ caption, headings, rows }: {
  caption: string
  headings: readonly [string, string]
  rows: readonly Pair[]
}) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', margin: '0.65rem 0' }}>
      <caption style={captionStyle}>{caption}</caption>
      <thead>
        <tr>{headings.map((heading) => <th key={heading} scope="col" style={tableCell}>{heading}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label}>
            <th scope="row" style={tableCell}>{label}</th>
            <td style={tableCell}>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const ringLayouts = {
  4: ['1 / 2', '2 / 3', '3 / 2', '2 / 1'],
  5: ['1 / 2', '2 / 3', '3 / 3', '3 / 1', '2 / 1'],
} as const

function Ring({ caption, entries, layout }: {
  caption: string
  entries: readonly Pair[]
  layout: keyof typeof ringLayouts
}) {
  return (
    <figure style={{ margin: '0.65rem 0' }}>
      <figcaption style={captionStyle}>{caption}</figcaption>
      <ol style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: '0.25rem',
        listStyle: 'none',
        margin: '0.5rem auto',
        padding: '0.45rem',
        border: '1px solid currentColor',
        borderRadius: '38%',
        maxWidth: '19rem',
      }}>
        {entries.map(([label, detail], index) => (
          <li key={label} style={{ ...cardStyle, gridArea: ringLayouts[layout][index], textAlign: 'center' }}>
            <strong>{label}</strong>
            {detail && <div>{detail}</div>}
          </li>
        ))}
      </ol>
    </figure>
  )
}

function Seats({ caption, remarks }: { caption: string; remarks: readonly string[] }) {
  return (
    <figure style={{ margin: '0.65rem 0' }}>
      <figcaption style={captionStyle}>{caption}</figcaption>
      <ol style={{ ...cardsStyle, gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', padding: 0, listStyle: 'none' }}>
        {remarks.map((remark, index) => (
          <li
            key={index}
            data-position={index + 1}
            style={{ ...cardStyle, textAlign: 'center', borderStyle: remark ? 'solid' : 'dashed' }}
          >
            <span>{index + 1}</span>
            {remark && <div>{remark}</div>}
          </li>
        ))}
      </ol>
    </figure>
  )
}

const renderReason: Record<number, (text: Translate) => ReactNode> = {
  1: (text) => (
    <Cards caption={text('片方だけに参加した領域', '只参加一项活动的区域')} entries={[
      [text('工作だけ', '只参加手工'), text('実験にも参加した人を除く', '去掉也参加实验的人')],
      [text('実験だけ', '只参加实验'), text('工作にも参加した人を除く', '去掉也参加手工的人')],
    ]} />
  ),
  2: (text) => (
    <Cards caption={text('番号の三つの桁', '编号的三个数位')} entries={[
      [text('先頭', '首位'), text('0以外', '不能填0')],
      [text('第2桁', '第2位'), text('0〜4', '0至4')],
      [text('第3桁', '第3位'), text('0〜4', '0至4')],
    ]} />
  ),
  3: (text) => (
    <Cards caption={text('役を順に決めるときの候補', '依次分配角色时的候选人数')} entries={[
      [text('司会', '主持'), text('6人', '6人')],
      [text('記録', '记录'), text('6人', '6人')],
      [text('案内', '引导'), text('5人', '5人')],
    ]} />
  ),
  4: (text) => (
    <Ring caption={text('AとBを一まとまりにした四つの単位', '将A与B视为一组后得到的四个单位')} layout={4} entries={[
      ['A・B', text('一まとまり', '一组')], ['C', ''], ['D', ''], ['E', ''],
    ]} />
  ),
  5: (text) => (
    <GridTable caption={text('両科目を含む冊数の分け方', '两门学科都选时的册数分配')}
      headings={[text('数学の本', '数学书'), text('物理の本', '物理书')]}
      rows={[[text('1冊', '1册'), text('2冊', '2册')], [text('2冊', '2册'), text('1冊', '1册')]]} />
  ),
  6: (text) => (
    <>
      <Cards caption={text('Cのために確保する券と残り', '留给C的券与剩余的券')} entries={[
        [text('Cへ確保', '先留给C'), text('2枚', '2张')],
        [text('残り', '剩余'), text('5枚', '5张')],
      ]} />
      <Cards caption={text('残りを配る三つの箱', '分配剩余兑换券的三个箱子')} entries={[
        [text('箱A', '箱子A'), ''], [text('箱B', '箱子B'), ''], [text('箱C', '箱子C'), ''],
      ]} />
    </>
  ),
  7: (text) => (
    <>
      <Seats caption={text('Cを置けるのは内側の三つの位置', 'C可以放在中间三个位置')}
        remarks={['', text('C可', '可放C'), text('C可', '可放C'), text('C可', '可放C'), '']} />
      <Cards caption={text('残りの札', '剩余的牌')} entries={[['A', text('2枚', '2张')], ['B', text('2枚', '2张')]]} />
    </>
  ),
}

const renderCheck: Record<number, (text: Translate) => ReactNode> = {
  1: (text) => (
    <Cards caption={text('全員を分けた四つの領域', '全体人员分成四个区域')} entries={[
      [text('工作だけ', '只参加手工'), '12人'],
      [text('実験だけ', '只参加实验'), '10人'],
      [text('両方', '两项都参加'), '8人'],
      [text('どちらにも参加しなかった', '两项都没参加'), '6人'],
    ]} />
  ),
  2: (text) => (
    <GridTable caption={text('0の個数で分けた検算', '按0的个数分类核对')}
      headings={[text('0の個数', '0的个数'), text('番号の個数', '编号的数量')]}
      rows={[
        [text('0が一つ', '恰好有一个0'), text('32個', '32个')],
        [text('0が二つ', '恰好有两个0'), text('4個', '4个')],
      ]} />
  ),
  3: (text) => (
    <Cards caption={text('全ての配置からAが司会の場合だけを除く', '从所有分配中去除A担任主持的情况')} entries={[
      [text('全ての配置', '所有分配'), text('210通り', '210种')],
      [text('Aが司会の配置', 'A担任主持的分配'), text('30通り', '30种')],
      [text('条件を満たす配置', '符合条件的分配'), '210−30＝180'],
    ]} />
  ),
  4: (text) => (
    <Ring caption={text('Aを固定するとBは隣り合わない2席を選べる', '固定A后，B可坐两个不与A相邻的座位')} layout={5}
      entries={[
        [text('1番席', '1号座位'), text('Aを固定', '固定A')],
        [text('2番席', '2号座位'), text('Aの隣', '与A相邻')],
        [text('3番席', '3号座位'), text('B可', 'B可坐')],
        [text('4番席', '4号座位'), text('B可', 'B可坐')],
        [text('5番席', '5号座位'), text('Aの隣', '与A相邻')],
      ]} />
  ),
  5: (text) => (
    <GridTable caption={text('全ての組から単科だけの組を除く', '从所有组合中去除只选一门学科的组合')}
      headings={[text('本の組', '书的组合'), text('組の数', '组合数')]}
      rows={[
        [text('全ての3冊の組', '所有三本书的组合'), text('56組', '56种')],
        [text('数学だけで3冊', '三本都是数学书'), text('10組', '10种')],
        [text('物理だけで3冊', '三本都是物理书'), text('1組', '1种')],
      ]} />
  ),
  6: (text) => (
    <GridTable caption={text('Cに入れる枚数を順に固定した検算', '依次固定C箱的张数进行核对')}
      headings={[text('Cに入れる枚数', 'C箱的张数'), text('A・Bへの割当て', 'A、B箱的分配数')]}
      rows={Array.from({ length: 6 }, (_, index) => [
        text((index + 2) + '枚', (index + 2) + '张'), text((6 - index) + '通り', (6 - index) + '种'),
      ])} />
  ),
  7: (text) => (
    <Cards caption={text('全30列からCが端に来る列を除く', '从全部30个排列中去除C位于任一端的排列')} entries={[
      [text('Cが左端', 'C在左端'), text('6列', '6种排列')],
      [text('Cが右端', 'C在右端'), text('6列', '6种排列')],
      [text('Cが端に来ない列', 'C不在两端的排列'), '30−6−6＝18'],
    ]} />
  ),
}

export function CountingCrossTopicReviewFigure({ problemNo, resolved, language }: Props) {
  if (!resolved('reason') || !renderReason[problemNo]) return null
  const text: Translate = (ja, zh) => language === 'ja' ? ja : zh

  return (
    <div data-testid={testId + 'figure'} style={{ margin: '0.75rem 0' }}>
      <div data-testid={testId + 'reason'}>{renderReason[problemNo](text)}</div>
      {resolved('check') && <div data-testid={testId + 'check'}>{renderCheck[problemNo](text)}</div>}
    </div>
  )
}
