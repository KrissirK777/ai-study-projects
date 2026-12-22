import { readFile } from 'node:fs/promises'
import { checkCitation } from './citation.mjs'

// Exit codes let other scripts distinguish rejected quotes from bad input.
async function main(args) {
  if (args.length !== 1 || args[0] === '--help') {
    console.error('Usage: node verify.mjs <input.json>')
    return args[0] === '--help' ? 0 : 2
  }
  const input = JSON.parse(await readFile(args[0], 'utf8'))
  if (!Array.isArray(input?.hits) || !Array.isArray(input?.lines)) {
    throw new Error('Expected JSON with hits[] and lines[]')
  }

  const results = input.lines.map((line, index) => ({
    line: index + 1,
    ...checkCitation(line, input.hits)
  }))
  const accepted = results.filter(result => result.ok).length
  const rejected = results.length - accepted
  console.log(JSON.stringify({ accepted, rejected, results }, null, 2))
  return rejected ? 1 : 0
}

try {
  process.exitCode = await main(process.argv.slice(2))
} catch (error) {
  console.error('verify:', error.message)
  process.exitCode = 2
}
