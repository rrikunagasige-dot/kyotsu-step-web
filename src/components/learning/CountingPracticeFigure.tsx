import { useId } from 'react'

export type CountingPracticeFigureVariant =
  | 'neutral'
  | 'union'
  | 'left'
  | 'left-only'
  | 'outside'
  | 'overlap'
  | 'except-overlap'
  | 'nested'
  | 'covered'
  | 'nested-outside'
  | 'covered-zero'

type CountingPracticeFigureProps = {
  leftLabel: string
  rightLabel: string
  variant: CountingPracticeFigureVariant
  percentages?: boolean
  regionLabel?: string
}

const frame = { x: 14, y: 10, width: 332, height: 132 }
const leftCircle = { cx: 144, cy: 76, r: 53 }
const rightCircle = { cx: 216, cy: 76, r: 53 }

const regionNotation = {
  union: 'A ∪ B',
  left: 'A',
  'left-only': 'A ∖ B',
  outside: 'U ∖ (A ∪ B)',
  overlap: 'A ∩ B',
  'except-overlap': 'U ∖ (A ∩ B)',
  nested: 'A ⊆ B, A ∩ B = A',
  covered: 'A ∪ B = U, A ∩ B',
  'nested-outside': 'A ⊆ B, U ∖ (A ∪ B)',
  'covered-zero': 'A ∪ B = U, U ∖ (A ∪ B) = ∅',
}

function VennDiagram({
  id,
  variant,
}: {
  id: string
  variant: CountingPracticeFigureVariant
}) {
  const outsideLeft = `url(#${id}-outside-left)`
  const outsideRight = `url(#${id}-outside-right)`
  const outsideBoth = `url(#${id}-outside-both)`
  const insideLeft = `url(#${id}-inside-left)`
  const hatching = `url(#${id}-hatching)`
  return (
    <svg className="math-practice-figure__svg" viewBox="0 0 360 152" aria-hidden="true" focusable="false">
        <defs>
          <mask id={`${id}-outside-left`} maskUnits="userSpaceOnUse" {...frame}>
            <rect {...frame} fill="white" />
            <circle {...leftCircle} fill="black" />
          </mask>
          <mask id={`${id}-outside-right`} maskUnits="userSpaceOnUse" {...frame}>
            <rect {...frame} fill="white" />
            <circle {...rightCircle} fill="black" />
          </mask>
          <mask id={`${id}-outside-both`} maskUnits="userSpaceOnUse" {...frame}>
            <rect {...frame} fill="white" />
            <circle {...leftCircle} fill="black" />
            <circle {...rightCircle} fill="black" />
          </mask>
          <clipPath id={`${id}-inside-left`}>
            <circle {...leftCircle} />
          </clipPath>
          <pattern id={`${id}-hatching`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="7" stroke="var(--color-primary)" strokeWidth="2" />
          </pattern>
        </defs>

        <g fill="var(--color-primary)" fillOpacity="0.2">
          {variant === 'union' && (
            <>
              <circle {...leftCircle} />
              <circle {...rightCircle} mask={outsideLeft} />
            </>
          )}
          {variant === 'left' && <circle {...leftCircle} />}
          {variant === 'left-only' && <circle {...leftCircle} mask={outsideRight} />}
          {variant === 'outside' && <rect {...frame} mask={outsideBoth} />}
          {variant === 'overlap' && <circle {...rightCircle} clipPath={insideLeft} />}
          {variant === 'except-overlap' && (
            <>
              <rect {...frame} mask={outsideLeft} />
              <circle {...leftCircle} mask={outsideRight} />
            </>
          )}
        </g>
        {(variant === 'union' || variant === 'overlap') && (
          <circle {...rightCircle} clipPath={insideLeft} fill={hatching} opacity="0.65" />
        )}

        <rect {...frame} className="mpf-line" />
        <circle {...leftCircle} className="mpf-line" />
        <circle {...rightCircle} className="mpf-line" />
        <g fill="currentColor" fontSize="19" fontWeight="700" textAnchor="middle">
          <text x="34" y="35">U</text>
          <text x="129" y="83">A</text>
          <text x="231" y="83">B</text>
        </g>
    </svg>
  )
}

type ExtremalVariant = 'nested' | 'covered' | 'nested-outside' | 'covered-zero'

const outerOval = { cx: 180, cy: 76, rx: 90, ry: 55 }
const innerCircle = { cx: 156, cy: 76, r: 34 }
const sharedCell = { x: 122, y: frame.y, width: 116, height: frame.height }

function ExtremalDiagram({ id, variant }: { id: string; variant: ExtremalVariant }) {
  const nested = variant === 'nested' || variant === 'nested-outside'
  const outsideMask = `${id}-outside-nested`
  return (
    <svg className="math-practice-figure__svg" viewBox="0 0 360 152" aria-hidden="true" focusable="false">
      {variant === 'nested-outside' && (
        <defs>
          <mask id={outsideMask} maskUnits="userSpaceOnUse" {...frame}>
            <rect {...frame} fill="white" />
            <ellipse {...outerOval} fill="black" />
          </mask>
        </defs>
      )}
      <g fill="var(--color-primary)" fillOpacity="0.2">
        {variant === 'nested' && <circle {...innerCircle} />}
        {variant === 'nested-outside' && <rect {...frame} mask={`url(#${outsideMask})`} />}
        {variant === 'covered' && <rect {...sharedCell} />}
      </g>
      <rect {...frame} className="mpf-line" />
      {nested ? (
        <>
          <ellipse {...outerOval} className="mpf-line" />
          <circle {...innerCircle} className="mpf-line" />
        </>
      ) : (
        <>
          <line x1={sharedCell.x} y1={frame.y} x2={sharedCell.x} y2={frame.y + frame.height} className="mpf-line" />
          <line x1={sharedCell.x + sharedCell.width} y1={frame.y} x2={sharedCell.x + sharedCell.width} y2={frame.y + frame.height} className="mpf-line" />
        </>
      )}
      <g fill="currentColor" fontSize="19" fontWeight="700" textAnchor="middle">
        <text x="34" y="35">U</text>
        {nested ? (
          <>
            <text x={innerCircle.cx} y="83">A</text>
            <text x="224" y="83">B</text>
          </>
        ) : (
          <>
            <text x="68" y="83">A ∖ B</text>
            <text x="180" y="83">A ∩ B</text>
            <text x="292" y="83">B ∖ A</text>
          </>
        )}
      </g>
    </svg>
  )
}

export function CountingPracticeFigure({
  leftLabel,
  rightLabel,
  variant,
  percentages,
  regionLabel,
}: CountingPracticeFigureProps) {
  const id = `counting-venn-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const region = variant === 'neutral' ? null : regionLabel ?? regionNotation[variant]
  const isExtremal = variant === 'nested' || variant === 'covered' || variant === 'nested-outside' || variant === 'covered-zero'

  return (
    <figure className="math-practice-figure" data-testid="counting-practice-figure" data-variant={variant}>
      {isExtremal ? <ExtremalDiagram id={id} variant={variant} /> : <VennDiagram id={id} variant={variant} />}

      <figcaption style={{ padding: '0 .65rem .55rem', fontSize: '.875rem', lineHeight: 1.5 }}>
        <span style={{ display: 'inline-block', marginInlineEnd: '1rem' }}>A＝{leftLabel}{percentages && ' 50%'}</span>
        <span style={{ display: 'inline-block' }}>B＝{rightLabel}{percentages && ' 60%'}</span>
        {percentages && <span>A ∩ B＝30%</span>}
        {region && <div><strong>{region}</strong></div>}
      </figcaption>
    </figure>
  )
}
