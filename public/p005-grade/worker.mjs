import { loadPyodide } from './runtime/pyodide.mjs'

const setup = (async () => {
  const runtime = await loadPyodide({
    indexURL: new URL('./runtime/', import.meta.url).href,
    packages: ['sympy'],
  })
  const script = await fetch(new URL('grade.py', import.meta.url))
  if (!script.ok) throw new Error('Missing exact grading code')
  runtime.FS.writeFile('/p005-grade.py', new Uint8Array(await script.arrayBuffer()))
  runtime.runPython(
    "import json, re, runpy\n" +
    "scope = runpy.run_path('/p005-grade.py')\n" +
    "def answer(payload):\n" +
    "    canonical = re.sub(r'√([0-9]+)',r'sqrt(\\1)',payload['answer'])\n" +
    "    canonical = re.sub(r'(?<=[0-9)])(?=sqrt)', '*', canonical)\n" +
    "    expected = scope['exact_expression'](scope['ast'].parse(canonical,mode='eval').body)\n" +
    "    return scope['grade_example'](payload['input'],payload['mode'],expected)\n"
  )
  return runtime
})()

self.addEventListener('message', async ({ data }) => {
  try {
    const runtime = await setup
    runtime.globals.set('grade_payload', JSON.stringify(data))
    const result = runtime.runPython("answer(json.loads(grade_payload))")
    self.postMessage({ result })
  } catch {
    self.postMessage({ error: true })
  }
})
