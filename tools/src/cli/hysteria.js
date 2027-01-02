import { readArchive, show } from '../repository/archive.js'

const args = process.argv.slice(2).filter(arg => arg !== '--json')
try {
  if (args.length !== 2 || args[0] !== 'show' || args[1].startsWith('-')) {
    throw new Error('Usage: hysteria show EVENT_ID [--json]')
  }
  console.log(JSON.stringify(show(readArchive(), args[1]), null, 2))
} catch (error) {
  const { path, code, field, message } = error
  console.error(JSON.stringify({ path, code: code ?? 'usage', field, message }))
  process.exitCode = 1
}
