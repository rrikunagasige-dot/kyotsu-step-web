import { previousPrompts } from './blankText'
import { sheetFilled, validSketch, type Sketch } from './sketchModel'
import { byCode, writtenRevision, questionKey, type Exercise } from '../../../data/mathPractice/dataAnalysis/catalog'

export const blankPath = (ex: Exercise, bookOrder: boolean) =>
  '/learning/data-analysis/' + ex.id + '?paper=1' + (bookOrder ? '&order=book' : '')

export const blankKey = (ex: Exercise) =>
  'juku.da.blank.v1.' + questionKey(ex) + '.' + writtenRevision(questionKey(ex))

export const levels = ['根拠まで説明できた', '見直す点がある', 'まだ判断できない']
export type Attempt = { reasonVersion?: 2; sketch?: Sketch; step: number; words: string[]; paper: boolean[]; review: string; note: string }
type Book = { attempts: Attempt[]; status: 'ok' | 'protected' | 'unsaved' }
const revised = (key:string) => key === 'juku.da.replot.words.v1.A35.3' || Object.keys(previousPrompts).some(id => blankKey(byCode.get(id)!) === key)

export function fresh(key?:string): Attempt {
  const item:Attempt = {step:0, words:['',''], paper:[false,false], review:'', note:''}
  if (key && revised(key)) item.reasonVersion = 2
  return item
}
export const answered = (r: Attempt, i: number) => r.paper[i] || !!r.words[i].trim() || (i===0 && sheetFilled(r.sketch))

function valid(r: Attempt, last: boolean, key: string) {
  return r && (r.reasonVersion === undefined || (r.reasonVersion === 2 && revised(key))) &&
    [0,1,2].includes(r.step) && (last || r.step === 2) &&
    Array.isArray(r.words) && r.words.length === 2 && r.words.every(x=>typeof x === 'string' && x.length <= 4800) &&
    Array.isArray(r.paper) && r.paper.length === 2 && r.paper.every(x=>typeof x === 'boolean') &&
    (r.sketch===undefined || (r.sketch && byCode.has(r.sketch.code) && blankKey(byCode.get(r.sketch.code)!)===key && validSketch(r.sketch,r.sketch.code))) &&
    (r.step > 0 ? answered(r,0) : !r.words[1] && !r.paper[1]) &&
    typeof r.note === 'string' && r.note.length <= 1600 &&
    (r.step === 2 ? answered(r,1) && (r.review === '' || levels.includes(r.review)) : r.review === '' && !r.note)
}

export function readBook(key: string): Book {
  try {
    const raw = sessionStorage.getItem(key)
    if (raw === null) return { attempts:[fresh(key)], status:'ok' }
    const a: Attempt[] = JSON.parse(raw)
    if (Array.isArray(a) && a.length && a.every((r,i)=>valid(r, i === a.length - 1, key))) {
      return { attempts:a, status:'ok' }
    }
  } catch { /* Leave the original untouched. */ }
  return { attempts:[fresh(key)], status:'protected' }
}

export function writeBook(key: string, book: Book, attempts: Attempt[]): Book {
  if (book.status === 'protected') return { attempts, status:'protected' }
  try {
    sessionStorage.setItem(key, JSON.stringify(attempts))
    return { attempts, status:'ok' }
  } catch {
    return { attempts, status:'unsaved' }
  }
}
