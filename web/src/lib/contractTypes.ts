/** The same short forms the extraction uses (see server/src/extract/claude.ts); users can type their own. */
export const CONTRACT_TYPE_SUGGESTIONS = ['UoP', 'B2B', 'UZ', 'UoD']

/** Trims the items and drops empty ones and repeats (ignoring case), keeping the first spelling. */
export function uniqueItems(items: string[]): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const raw of items) {
    const item = raw.trim()
    if (item && !seen.has(item.toLowerCase())) {
      seen.add(item.toLowerCase())
      result.push(item)
    }
  }
  return result
}
