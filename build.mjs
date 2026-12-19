import { copyFile, mkdir, readFile, rm } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const files = new Set(['index.html', 'style.css', 'app.js', 'pixel-scene.js'])
for (const source of ['index.html', 'style.css']) {
  const text = await readFile(source, 'utf8')
  for (const [path] of text.matchAll(/kebutuhan\/[\w/-]+\.png/g)) files.add(path)
}

// Publish only the web page and referenced graphics. Keep editable masters out of dist.
await rm('dist', { recursive: true, force: true })
for (const file of files) {
  const target = 'dist/' + file
  await mkdir(dirname(target), { recursive: true })
  await copyFile(file, target)
}
console.log(`Built ${files.size} files in dist/`)
