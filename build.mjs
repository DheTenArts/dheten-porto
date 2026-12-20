import { copyFile, mkdir, readFile, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const sources = ['index.html', 'assets/css/style.css', 'assets/js/app.js', 'assets/js/music.js', 'assets/js/pixel-scene.js']
const files = new Set([...sources, 'assets/audio/novocaine-instrumental.m4a', 'assets/fonts/pixelify.ttf', 'assets/fonts/OFL.txt'])
for (const source of sources) {
  const text = await readFile(source, 'utf8')
  const base = source.endsWith('.css') ? dirname(source) : '.'
  for (const [path] of text.matchAll(/(?:assets|\.\.)\/img\/[\w/-]+\.png/g)) {
    files.add(join(base, path))
  }
}

// Publish only the web page and referenced graphics. Keep editable masters out of dist.
await rm('dist', { recursive: true, force: true })
for (const file of files) {
  const target = 'dist/' + file
  await mkdir(dirname(target), { recursive: true })
  await copyFile(file, target)
}
console.log(`Built ${files.size} files in dist/`)
