import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

const hash = createHash('sha256')
for (const path of ['index.html', 'studio.html', 'preview.jsx', 'studio.jsx', 'src/Reader.jsx',
  'src/style.css', 'src/Feed.jsx', 'src/feed.css', 'review.json', 'package-lock.json', '../tests/fixtures/f1/snapshot.json'])
  hash.update(path).update(readFileSync(path))

export default {
  define: { __REVISION__: JSON.stringify(hash.digest('hex').slice(0, 12)) },
  build: { rollupOptions: { input: ['index.html', 'studio.html'] } }
}
