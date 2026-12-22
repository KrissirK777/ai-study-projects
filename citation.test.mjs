import test from 'node:test'
import assert from 'node:assert/strict'
import { groundedAnswer } from './citation.mjs'

const quote = 'A queue follows first in, first out.'
const hits = [{ text: quote }]
const line = { n: 1, quote, text: '队列遵循先进先出原则。' }
const check = row => groundedAnswer(JSON.stringify({ lines: [row] }), hits)

test('保留有原文依据的引文及编号', () => {
  assert.equal(check(line), line.text + ' [1]\n“' + quote + '”')
})
test('过滤原文里没有的引文', () => {
  assert.equal(check({ ...line, quote: 'A queue follows last in, first out.' }), '')
})
test('过滤无效来源编号', () => {
  assert.equal(check({ ...line, n: 2 }), '')
})
test('模型输出格式异常时返回空结果', () => {
  assert.equal(groundedAnswer('invalid', hits), '')
})
