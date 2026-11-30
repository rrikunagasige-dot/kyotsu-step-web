import { gradeCommonInput, type GeometryInputGrade, type GeometryInputMode } from './p005CommonGrade'

let detailedWorker: Worker | undefined
const knownGrades: readonly GeometryInputGrade[] = ['correct', 'incorrect', 'format', 'empty']

function parseGrade(response: { result?: GeometryInputGrade }) {
  if (response.result && knownGrades.includes(response.result)) return response.result
  throw new Error('Unexpected grader result')
}

function gradeInWorker(input: string, mode: GeometryInputMode, answer: string, signal: AbortSignal) {
  const path = new URL(import.meta.env.BASE_URL + 'p005-grade/worker.mjs', window.location.href)
  const worker = detailedWorker ?? new Worker(path, { type: 'module' })
  detailedWorker = worker

  return new Promise<GeometryInputGrade>((resolve, reject) => {
    const clean = () => {
      clearTimeout(timeout)
      signal.removeEventListener('abort', abort)
      worker.removeEventListener('message', receive)
      worker.removeEventListener('error', fail)
    }
    const fail = () => {
      clean()
      worker.terminate()
      if (detailedWorker === worker) detailedWorker = undefined
      reject(new Error('Exact grading unavailable'))
    }
    const abort = () => fail()
    const receive = (event: MessageEvent<{ result?: GeometryInputGrade }>) => {
      try {
        const grade = parseGrade(event.data)
        clean()
        resolve(grade)
      } catch {
        fail()
      }
    }
    const timeout = setTimeout(fail, 30_000)
    signal.addEventListener('abort', abort, { once: true })
    worker.addEventListener('message', receive)
    worker.addEventListener('error', fail)
    if (signal.aborted) abort()
    else worker.postMessage({ input, mode, answer })
  })
}

export async function gradeGeometryInput(
  values: { questionId: string; input: string; mode: GeometryInputMode; answer: string },
  signal: AbortSignal,
): Promise<GeometryInputGrade> {
  const direct = gradeCommonInput(values.input, values.mode, values.answer)
  return direct ?? gradeInWorker(values.input, values.mode, values.answer, signal)
}
