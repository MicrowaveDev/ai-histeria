import { readArchive, show } from '../repository/archive.js'
import { validateArchive } from '../validation/archive.js'

function run([command, option, ...extra]) {
  if (!extra.length && command === 'show' && option && !option.startsWith('-')) {
    return show(readArchive(), option)
  }
  if (!extra.length && command === 'validate' && (!option || option === '--changed')) {
    // At pilot size a full pass also catches dependencies of removed files.
    return validateArchive(readArchive())
  }
  throw new Error('Usage: hysteria show EVENT_ID | validate [--changed] [--json]')
}

try {
  console.log(JSON.stringify(run(process.argv.slice(2).filter(arg => arg !== '--json')), null, 2))
} catch (error) {
  const { path, code, field, message } = error
  console.error(JSON.stringify({ path, code: code ?? 'usage', field, message }))
  process.exitCode = 1
}
