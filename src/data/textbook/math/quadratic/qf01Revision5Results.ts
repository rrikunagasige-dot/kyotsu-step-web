type ResultReference = {
  blockId: string
  view?: 'prose-equation' | 'last-step' | 'endpoint-conclusion' | 'full-derivation'
  contextBlockId?: string
}

export const qf01Revision5ResultSources: readonly (readonly ResultReference[])[] = [
  [{ blockId: 'qf01-r3-c1-s01-p06', view: 'prose-equation' }],
  [
    { blockId: 'qf01-r3-c1-s02-p01', view: 'prose-equation' },
    { blockId: 'qf01-r3-c1-s02-f01', view: 'full-derivation' },
    { blockId: 'qf01-r3-c1-s02-f03', view: 'full-derivation' },
  ],
  [{ blockId: 'qf01-r3-c1-s03-f03', view: 'last-step', contextBlockId: 'qf01-r3-c1-s03-f01' }],
  [
    { blockId: 'qf01-r3-c2-s04-p01', view: 'prose-equation' },
    { blockId: 'qf01-r3-c2-s04-f04' },
  ],
  [{ blockId: 'qf01-r3-c2-s05-f04' }],
  [{ blockId: 'qf01-r3-c2-s06-f09', view: 'last-step' }],
  [{ blockId: 'qf01-r3-c3-s07-f07', view: 'last-step' }],
  [
    { blockId: 'qf01-r3-c3-s08-f04' },
    { blockId: 'qf01-r3-c3-s08-p07', view: 'endpoint-conclusion' },
  ],
  [
    { blockId: 'qf01-r3-c3-s09-f03' },
    { blockId: 'qf01-r3-c3-s09-p08' },
    { blockId: 'qf01-r3-c3-s09-f05' },
    { blockId: 'qf01-r3-c3-s09-p09' },
  ],
]

export const qf01Revision5EndpointConclusion = 'x=0では縦の長さが0、x=20では横の長さが0になります。縦も横も正でなければならないので、0と20は定義域に含めません。'
export const qf01Revision5FinalConclusion = 'qf01-r3-c3-s09-p09'

export function qf01Revision5DisplayedNumber(blockId: string, number: number) {
  if (!blockId.startsWith('qf01-r3-c2-s06-')) return number
  if (number === 6) return 7
  if (number === 7) return 6
  return number
}
