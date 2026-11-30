#!/usr/bin/env bash
set -euo pipefail

destination=public/p005-grade/runtime
base=https://cdn.jsdelivr.net/pyodide/v314.0.8/full
mkdir -p "$destination"
fetch_checked() {
  local url=$1 filename=$2 checksum=$3
  curl --fail --location --silent --show-error --retry 3 "$url" -o "$destination/$filename"
  printf '%s  %s\n' "$checksum" "$destination/$filename" | sha256sum --check
}

while read -r checksum filename; do
  fetch_checked "$base/$filename" "$filename" "$checksum"
done <<'CHECKSUMS'
e5ebd537e74b9066341a5152e83b63ff2fc37a6388fa7351e766b6e4640f7eee mpmath-1.4.1-py3-none-any.whl
5dc2fc119108bc148c7457dc86e7675b5c87e1cafd420b9c34c1eaef7b36c010 pyodide-lock.json
22514b8be6980e28a02c8b1d6387ce8dfe666fc4edf8d547cff5dce29ff4d972 pyodide.asm.mjs
e14d49ceca9b4a0e274ea918f3a898de2d3880b6e5573a6cfe1a2267ecc70329 pyodide.asm.wasm
1bb8cc14f9405aaa7cd4e00c12edd0a8539de9cc026618d6ee5a9663f367dc70 pyodide.mjs
2bd3394a145bfbbe5bbc9d9d6ab9136abbb986c6fef6c142b3a2962227aa5c28 python_stdlib.zip
61ea8bb98049ba1c702ba3ad2607acb7ab94b9af0b6f97498741f50d3249f428 sympy-1.14.0-py3-none-any.whl
CHECKSUMS

# Keep the upstream runtime notices beside the distributed files.
fetch_checked 'https://raw.githubusercontent.com/pyodide/pyodide/314.0.8/LICENSE' \
  LICENSE-PYODIDE.txt 1f256ecad192880510e84ad60474eab7589218784b9a50bc7ceee34c2b91f1d5
fetch_checked 'https://raw.githubusercontent.com/python/cpython/v3.14.2/LICENSE' \
  LICENSE-CPYTHON.txt b0e25a78cffb43f4d92de8b61ccfa1f1f98ecbc22330b54b5251e7b6ba010231
