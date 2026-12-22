import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdtemp, writeFile, unlink, rmdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkCitation, groundedAnswer } from './citation.mjs'

const quote = 'A queue follows first in, first out.'
const row = { text: '先进先出', n: 1, quote }
const hits = [{ text: quote }]
const inspect = patch => checkCitation({ ...row, ...patch }, hits)
const run = file => spawnSync(process.execPath, ['verify.mjs', file], {
  cwd: fileURLToPath(new URL('.', import.meta.url)), encoding: 'utf8'
})

test('normalize whitespace and case without discarding punctuation', () => {
  assert.equal(inspect({ quote: 'a QUEUE\n follows first in, first out.' }).ok, true)
  assert.equal(inspect({ quote: quote.replace(',', ':') }).reason, 'quote_mismatch')
})

test('guard boundaries on quote length and source numbers', () => {
  for (const length of [9, 10, 350, 351]) {
    const text = 'a'.repeat(length)
    assert.equal(checkCitation({ ...row, quote: text }, [{ text }]).ok,
      length >= 10 && length <= 350)
  }
  assert.equal(inspect({ n: 0 }).reason, 'missing_source')
  assert.equal(inspect({ n: 1.5 }).reason, 'invalid_row')
})

test('reject empty explanations and model-supplied links or numbers', () => {
  for (const text of [' ', 'https://example.org', '补充 [2]']) {
    assert.equal(inspect({ text }).ok, false)
  }
  assert.equal(groundedAnswer('null', hits), '')
})

test('keep at most six accepted rows, skipping malformed rows', () => {
  const lines = [null, ...Array(8).fill(row)]
  const answer = groundedAnswer(JSON.stringify({ lines }), hits)
  assert.equal(answer.split('\n\n').length, 6)
})

test('CLI returns machine-readable diagnostics for mixed input', () => {
  const result = run('sample.json')
  assert.equal(result.status, 1)
  const report = JSON.parse(result.stdout)
  assert.deepEqual([report.accepted, report.rejected], [1, 2])
  assert.deepEqual(report.results.map(item => item.reason),
    [undefined, 'quote_mismatch', 'missing_source'])
})

test('CLI distinguishes valid batches and unreadable inputs', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'citation-'))
  const input = join(dir, 'test input.json')
  t.after(async () => {
    await unlink(input)
    await rmdir(dir)
  })
  await writeFile(input, JSON.stringify({ hits, lines: [row] }))
  assert.equal(run(input).status, 0)
  for (const data of ['{', '{}']) {
    await writeFile(input, data)
    const result = run(input)
    assert.equal(result.status, 2)
    assert.equal(result.stdout, '')
  }
})
