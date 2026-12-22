// Adapted from StudyPilot's library.mjs. Source numbers are one-based.
const fold = text => text.toLowerCase().replace(/\s+/g, ' ').trim()

/** Verify the quoted span, not the interpretation that accompanies it. */
export function checkCitation(row, hits) {
  if (typeof row?.text !== 'string' || !row.text.trim() ||
      typeof row.quote !== 'string' || !Number.isInteger(row.n)) {
    return { ok: false, reason: 'invalid_row' }
  }

  const source = hits?.[row.n - 1]?.text
  if (row.n < 1 || typeof source !== 'string') {
    return { ok: false, reason: 'missing_source' }
  }

  const quote = row.quote.trim()
  if (quote.length < 10 || quote.length > 350) {
    return { ok: false, reason: 'invalid_length' }
  }
  if (!fold(source).includes(fold(quote))) {
    return { ok: false, reason: 'quote_mismatch' }
  }
  // Only the renderer should add references to the explanation.
  if (/(?:https?:|www\.|\[\d+\])/i.test(row.text)) {
    return { ok: false, reason: 'unexpected_reference' }
  }
  return { ok: true, formatted: row.text.trim() + ' [' + row.n + ']\n“' + quote + '”' }
}

export function groundedAnswer(content, hits) {
  let data
  try {
    data = JSON.parse(content)
  } catch {
    return ''
  }
  if (!Array.isArray(data?.lines)) return ''
  return data.lines
    .map(row => checkCitation(row, hits))
    .filter(result => result.ok)
    .slice(0, 6)
    .map(result => result.formatted)
    .join('\n\n')
}
