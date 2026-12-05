import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { TextbookUnitProgress } from '../../domain/textbook'
import type { TextbookFigure as TextbookFigureData, TextbookItem } from '../../domain/textbookSchema'
import { TextbookFigure } from './TextbookFigure'

const figure: TextbookFigureData = {
  id: 'figure-1',
  src: '/assets/physics/test.webp',
  alt: '位置ベクトルの図',
  caption: '図1',
  overlays: [
    {
      id: 'mask-a-1',
      itemId: 'a-1',
      mode: 'mask',
      x: 20,
      y: 30,
      width: 12,
      height: 8,
      reveal: 'after-answer',
    },
  ],
}

const items: TextbookItem[] = [
  {
    id: 'a-1',
    label: 'A-1',
    prompt: '図中のベクトルを答えよ。',
    answer: 'r₁',
    acceptedAnswers: [],
    answerType: 'formula',
    choices: ['r₁', 'r₂', 'Δr'],
    scaffoldLevel: 'strong',
    hints: ['図の始点と終点を見る。', '原点から位置へ向かう矢印を考える。'],
  },
]

describe('TextbookFigure', () => {
  it('renders an unresolved figure overlay as an interactive mask', () => {
    const html = renderToStaticMarkup(
      <TextbookFigure figure={figure} items={items} progress={undefined} onOpen={vi.fn()} />,
    )

    expect(html).toContain('textbook-figure-overlay--mask')
    expect(html).toContain('data-testid="textbook-figure-overlay-mask-a-1"')
    expect(html).toContain('left:20%')
    expect(html).toContain('top:30%')
  })

  it('reveals the source figure after the referenced item is resolved', () => {
    const progress: TextbookUnitProgress = {
      unitId: 'physics-1a-test',
      unitRevision: 1,
      startedAt: 1,
      updatedAt: 2,
      answers: {
        'a-1': {
          itemId: 'a-1',
          value: 'r₁',
          firstValue: 'r₁',
          isFirstCorrect: true,
          resolved: true,
          attemptCount: 1,
          firstAnsweredAt: 1,
          lastAnsweredAt: 2,
        },
      },
    }

    const html = renderToStaticMarkup(
      <TextbookFigure figure={figure} items={items} progress={progress} onOpen={vi.fn()} />,
    )

    expect(html).not.toContain('textbook-figure-overlay--mask')
    expect(html).toContain('位置ベクトルの図')
  })
  it('keeps the base mounted and exposes an answer image only after every prerequisite is correct', () => {
    const plot: TextbookFigureData = {
      id: 'plot', src: '/axes.svg', alt: '長さと幅の座標軸', overlays: [],
      answerLayers: { width: 408, height: 212, images: [
        { id: 'first', src: '/first.svg', alt: '最初の点', afterItemIds: ['a-1'] },
        { id: 'rest', src: '/rest.svg', alt: '残りの点', afterItemIds: ['a-1', 'a-2'] },
      ] },
    }
    const second = { ...items[0], id: 'a-2' }
    const correct = {
      itemId: 'a-1', value: 'r₁', firstValue: 'r₁', isFirstCorrect: true,
      resolved: true, attemptCount: 1, firstAnsweredAt: 1, lastAnsweredAt: 2,
    }
    const render = (answers: TextbookUnitProgress['answers']) => renderToStaticMarkup(
      <TextbookFigure figure={plot} items={[...items, second]} onOpen={vi.fn()}
        progress={{ unitId: 'test', unitRevision: 1, startedAt: 1, updatedAt: 2, answers }} />,
    )
    const unanswered = render({})
    expect(unanswered).toContain('alt="長さと幅の座標軸" width="408" height="212"')
    expect(unanswered).not.toContain('最初の点')
    const one = render({ 'a-1': correct, 'a-2': { ...correct, itemId: 'a-2', value: 'r₂', firstValue: 'r₂', isFirstCorrect: false, resolved: false } })
    expect(one).toContain('最初の点')
    expect(one).not.toContain('残りの点')
    const all = render({ 'a-1': correct, 'a-2': { ...correct, itemId: 'a-2' } })
    expect(all).toContain('alt="長さと幅の座標軸" width="408" height="212"')
    expect(all).toContain('最初の点')
    expect(all).toContain('残りの点')
    expect(all).not.toContain('<button')
  })

})
