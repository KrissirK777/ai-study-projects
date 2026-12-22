// 摘自 StudyPilot 的 library.mjs，核对引文与检索片段。
const fold=s=>s.toLowerCase().replace(/\s+/g,' ').trim()

export function groundedAnswer(content,hits){
 let lines
 try{lines=JSON.parse(content).lines}catch{return ''}
 if(!Array.isArray(lines))return ''
 return lines.flatMap(row=>{
  if(!row||typeof row.text!=='string'||typeof row.quote!=='string'||!Number.isInteger(row.n))return []
  const source=hits[row.n-1],quote=row.quote.trim()
  if(!source||quote.length<10||quote.length>350||!fold(source.text).includes(fold(quote)))return []
  if(/(?:https?:|www\.|\[\d+\])/i.test(row.text))return []
  return [row.text.trim()+' ['+row.n+']\n“'+quote+'”']
 }).slice(0,6).join('\n\n')
}
