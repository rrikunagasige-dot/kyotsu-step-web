type Label = { ja: string; zh: string }

type ResearchRegion = 'a-only' | 'b-only' | 'c-only' | 'ab-only' | 'bc-only' | 'ca-only' | 'abc'
type ResearchValue = { label: Label; value: string; region?: ResearchRegion }
type ResearchStage = {
  highlighted?: readonly ResearchRegion[]
  values?: readonly ResearchValue[]
  description?: Label
}

const regions: readonly ResearchRegion[] = ['a-only', 'b-only', 'c-only', 'ab-only', 'bc-only', 'ca-only', 'abc']
const pairs: readonly ResearchRegion[] = ['ab-only', 'bc-only', 'ca-only', 'abc']

const researchFigures: Record<number, {
  labels: readonly [Label, Label, Label]
  stages: readonly (readonly (ResearchStage & { after: string })[])[]
}> = {
  20: {
    labels: [{ ja: '2の倍数', zh: '2的倍数' }, { ja: '3の倍数', zh: '3的倍数' }, { ja: '7の倍数', zh: '7的倍数' }],
    stages: [[
      { after: 'single-counts', values: [
        { label: { ja: '2の倍数', zh: '2的倍数' }, value: '50' },
        { label: { ja: '3の倍数', zh: '3的倍数' }, value: '33' },
        { label: { ja: '7の倍数', zh: '7的倍数' }, value: '14' },
      ] },
      { after: 'pair-divisors', highlighted: pairs, description: { ja: '二つずつの重なり。どの重なりにも中央が入る。', zh: '两两重叠。每个交集都包含中央区域。' } },
      { after: 'pair-counts', highlighted: pairs, values: [
        { label: { ja: '2と3の共通', zh: '2与3的共同倍数' }, value: '16' },
        { label: { ja: '3と7の共通', zh: '3与7的共同倍数' }, value: '4' },
        { label: { ja: '7と2の共通', zh: '7与2的共同倍数' }, value: '7' },
      ] },
      { after: 'triple-count', highlighted: ['abc'], values: [{ label: { ja: '三つの共通', zh: '三个集合的交集' }, value: '2', region: 'abc' }] },
      { after: 'triple-correction', highlighted: ['abc'], description: { ja: '中央は3回足して3回引いた。ここで1回だけ戻す。', zh: '中央区域加了3次，也减了3次。现在加回1次。' } },
      { after: 'union-total', highlighted: regions, values: [{ label: { ja: '少なくとも一つ', zh: '至少满足一个条件' }, value: '72' }] },
    ], [
      { after: 'excluded-region', highlighted: ['ab-only', 'ca-only', 'abc'], description: { ja: 'Aの中でBかCにも入る領域を除く。三つすべてに入る中央も含む。', zh: '排除A中也属于B或C的区域，包括同时属于三个集合的中央区域。' } },
      { after: 'remaining-total', highlighted: ['a-only'], values: [{ label: { ja: 'Aだけ', zh: '只属于A' }, value: '29', region: 'a-only' }] },
    ]],
  },
  21: {
    labels: [{ ja: '都市A', zh: '城市A' }, { ja: '都市B', zh: '城市B' }, { ja: '都市C', zh: '城市C' }],
    stages: [[
      { after: 'pair-sum-rule', highlighted: ['bc-only', 'abc'], description: { ja: 'BとCの両方を訪れた人。中央もこの範囲に入る。', zh: '去过B和C的人也包括中央区域。' } },
      { after: 'pair-sum-values', description: { ja: '二都市について、それぞれを訪れた人数を足した値。', zh: '把这两个城市各自的到访人数相加。' }, values: [
        { label: { ja: 'b＋c', zh: 'b＋c' }, value: '80' },
        { label: { ja: 'c＋a', zh: 'c＋a' }, value: '75' },
        { label: { ja: 'a＋b', zh: 'a＋b' }, value: '85' },
      ] },
      { after: 'total-repetitions', highlighted: regions, description: { ja: '各都市の人数は2回ずつ現れる。', zh: '每个城市的人数都出现2次。' } },
      { after: 'visit-count-total', highlighted: regions, values: [{ label: { ja: '都市別の延べ人数（人分）', zh: '各城市人数之和（人次）' }, value: '120' }] },
      { after: 'city-counts', highlighted: regions, values: [
        { label: { ja: 'Aを訪れた人数', zh: '去过A的人数' }, value: '40' },
        { label: { ja: 'Bを訪れた人数', zh: '去过B的人数' }, value: '45' },
        { label: { ja: 'Cを訪れた人数', zh: '去过C的人数' }, value: '35' },
      ] },
    ], [
      { after: 'union-people', highlighted: ['abc'], values: [
        { label: { ja: '三つの都市の共通部分', zh: '去过三个城市的人' }, value: 't', region: 'abc' },
        { label: { ja: 'どの都市も訪れていない人数', zh: '三个城市都没去过的人数' }, value: '0' },
      ] },
      { after: 'triple-equation', highlighted: ['abc'], values: [{ label: { ja: '三つの都市の共通部分', zh: '去过三个城市的人' }, value: 't', region: 'abc' }] },
      { after: 'triple-people', highlighted: ['abc'], values: [{ label: { ja: '三つの都市すべてを訪れた人数', zh: '去过三个城市的人数' }, value: '13', region: 'abc' }] },
    ]],
  },
}

export function countingResearchFigureState(problemNo: number, subproblemIndex: number, resolved: (id: string) => boolean) {
  const figure = researchFigures[problemNo]
  if (!figure) return null

  const stage = figure.stages[subproblemIndex]?.filter(({ after }) => resolved(after)).at(-1)
  return { labels: figure.labels, highlighted: stage?.highlighted, values: stage?.values, description: stage?.description }
}
