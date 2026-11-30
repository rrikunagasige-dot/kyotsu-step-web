import { InlineMath } from 'react-katex'

export function GeometryStudyMathText({ text }: { text: string }) {
  return text.split(/(\\\(.*?\\\))/).map((part, index) =>
    part.startsWith('\\(') ? <InlineMath key={index} math={part.slice(2, -2)} /> : part)
}
