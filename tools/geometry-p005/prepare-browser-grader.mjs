import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cache = fileURLToPath(new URL('../../node_modules/.cache/p005-grade/314.0.8/', import.meta.url))
const output = fileURLToPath(new URL('../../dist/p005-grade/runtime/', import.meta.url))
const resources = [
  ["mpmath-1.4.1-py3-none-any.whl", "e5ebd537e74b9066341a5152e83b63ff2fc37a6388fa7351e766b6e4640f7eee", "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/mpmath-1.4.1-py3-none-any.whl"],
  ["pyodide-lock.json", "5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010", "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide-lock.json"],
  ["pyodide.asm.mjs", "22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972", "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.asm.mjs"],
  ["pyodide.asm.wasm", "e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329", "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.asm.wasm"],
  ["pyodide.mjs", "1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70", "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs"],
  ["python_stdlib.zip", "2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28", "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/python_stdlib.zip"],
  ["sympy-1.14.0-py3-none-any.whl", "61ea8bb98049ba1c702ba3ad2607acb7ab94b9af0b6f97498741f50d3249f428", "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/sympy-1.14.0-py3-none-any.whl"],
  ["LICENSE-PYODIDE.txt", "1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5", "https://raw.githubusercontent.com/pyodide/pyodide/314.0.8/LICENSE"],
  ["LICENSE-CPYTHON.txt", "b0e25a78cffb43f4d92de8b61ccfa1f1f98ecbc22330b54b5251e7b6ba010231", "https://raw.githubusercontent.com/python/cpython/v3.14.2/LICENSE"],
]

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex')
}

async function cachedResource(name, expected, url) {
  const target = join(cache, name)
  let stored
  try {
    stored = await readFile(target)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  if (stored && sha256(stored) === expected) return stored

  const response = await fetch(url, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new Error(`Cannot download ${name}: HTTP ${response.status}`)
  const data = Buffer.from(await response.arrayBuffer())
  if (sha256(data) !== expected) throw new Error(`Unexpected SHA-256 for ${name}`)

  const temporary = join(cache, `${name}.${randomUUID()}.part`)
  try {
    await writeFile(temporary, data)
    await rename(temporary, target)
  } finally {
    await rm(temporary, { force: true })
  }
  return data
}

await Promise.all([mkdir(cache, { recursive: true }), mkdir(output, { recursive: true })])
await Promise.all(resources.map(async ([name, hash, url]) => {
  const data = await cachedResource(name, hash, url)
  await writeFile(join(output, name), data)
  console.log(`Verified browser grading resource: ${name}`)
}))
