import { checkCitation } from './citation.mjs'

const dialog = document.querySelector('dialog')
for (const shot of document.querySelectorAll('.shot')) {
  shot.addEventListener('click', event => {
    if (!dialog.showModal || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    const image = dialog.querySelector('img')
    image.src = shot.href
    image.alt = shot.querySelector('img').alt
    dialog.showModal()
  })
}
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})

const source = document.querySelector('blockquote').textContent
const input = document.querySelector('#quote')
const result = document.querySelector('output')
function render() {
  const row = { n: 1, text: '队列遵循先进先出原则。', quote: input.value }
  const check = checkCitation(row, [{ text: source }])
  result.dataset.ok = String(check.ok)
  result.textContent = check.ok ? '✓  匹配通过，原文包含这段引文。'
    : check.reason === 'invalid_length' ? '请输入 10 至 350 个字符。'
    : '未通过，原文里找不到这段引文。'
}
input.addEventListener('input', render)
for (const [id, value] of [['correct', source], ['wrong', input.defaultValue]]) {
  document.getElementById(id).addEventListener('click', () => {
    input.value = value
    render()
  })
}
render()
