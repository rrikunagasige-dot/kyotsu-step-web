import { useId } from 'react'

const circles = {
  a: { cx: 139, cy: 101, r: 75 },
  b: { cx: 221, cy: 101, r: 75 },
  c: { cx: 180, cy: 162, r: 75 },
}

type SetName = keyof typeof circles

const regions = [
  { id: 'a-only', inside: ['a'], outside: ['b', 'c'], x: 100, y: 100 },
  { id: 'b-only', inside: ['b'], outside: ['a', 'c'], x: 260, y: 100 },
  { id: 'c-only', inside: ['c'], outside: ['a', 'b'], x: 180, y: 201 },
  { id: 'ab-only', inside: ['a', 'b'], outside: ['c'], x: 180, y: 66 },
  { id: 'bc-only', inside: ['b', 'c'], outside: ['a'], x: 229, y: 146 },
  { id: 'ca-only', inside: ['c', 'a'], outside: ['b'], x: 131, y: 146 },
  { id: 'abc', inside: ['a', 'b', 'c'], outside: [], x: 180, y: 123 },
] as const satisfies readonly {
  id: string
  inside: readonly [SetName, ...SetName[]]
  outside: readonly SetName[]
  x: number
  y: number
}[]

export type CountingResearchRegion = (typeof regions)[number]['id']

type CountingResearchValue = {
  label: string
  value: string
  region?: CountingResearchRegion
}

type CountingResearchFigureProps = {
  labels: readonly [string, string, string]
  highlighted?: readonly CountingResearchRegion[]
  values?: readonly CountingResearchValue[]
  description?: string
}

const viewport = { x: 0, y: 0, width: 360, height: 252 }
const names = ['A', 'B', 'C'] as const

export function CountingResearchFigure({
  labels,
  highlighted = [],
  values = [],
  description,
}: CountingResearchFigureProps) {
  const id = `counting-research-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const captionId = `${id}-caption`
  const clipFor = (name: SetName) => `url(#${id}-inside-${name})`

  return (
    <figure className="math-practice-figure" data-testid="counting-research-figure" aria-labelledby={captionId}>
      <svg className="math-practice-figure__svg" viewBox="0 0 360 252" aria-hidden="true" focusable="false">
        <defs>
          {Object.entries(circles).map(([name, circle]) => (
            <clipPath key={name} id={`${id}-inside-${name}`}>
              <circle {...circle} />
            </clipPath>
          ))}
          {regions.filter((region) => region.outside.length > 0).map((region) => (
            <mask key={region.id} id={`${id}-outside-${region.id}`} maskUnits="userSpaceOnUse" {...viewport}>
              <rect {...viewport} fill="white" />
              {region.outside.map((name) => <circle key={name} {...circles[name]} fill="black" />)}
            </mask>
          ))}
        </defs>

        {regions.map(({ id: region, inside: [first, second, third], outside }) => {
          const active = highlighted.includes(region)
          return (
            <g key={region} data-region={region} data-highlighted={active}>
              {active && (
                <g clipPath={third ? clipFor(third) : undefined}>
                  <g clipPath={second ? clipFor(second) : undefined}>
                    <circle
                      {...circles[first]}
                      fill="var(--color-primary)"
                      fillOpacity="0.2"
                      mask={outside.length > 0 ? `url(#${id}-outside-${region})` : undefined}
                    />
                  </g>
                </g>
              )}
            </g>
          )
        })}

        {Object.entries(circles).map(([name, circle]) => (
          <circle key={name} {...circle} className="mpf-line" />
        ))}
        <g fill="currentColor" fontSize="20" fontWeight="700" textAnchor="middle">
          <text x="99" y="70">A</text>
          <text x="261" y="70">B</text>
          <text x="180" y="226">C</text>
          {values.map(({ label, value, region }) => {
            const position = regions.find((area) => area.id === region)
            return position && (
              <text key={label} x={position.x} y={position.y} data-value-region={position.id}>{value}</text>
            )
          })}
        </g>
      </svg>

      <figcaption id={captionId} style={{ padding: '0 .65rem .55rem', fontSize: '.875rem', lineHeight: 1.5 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', columnGap: '1rem' }}>
          {names.map((name, index) => <span key={name}>{name}＝{labels[index]}</span>)}
        </div>
        {description && <div><strong>{description}</strong></div>}
        {values.length > 0 && (
          <ul style={{ display: 'flex', flexWrap: 'wrap', columnGap: '1rem', listStyle: 'none', margin: 0, padding: 0 }}>
            {values.map(({ label, value }) => <li key={label}>{label}：<strong>{value}</strong></li>)}
          </ul>
        )}
      </figcaption>
    </figure>
  )
}
