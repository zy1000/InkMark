export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0

  const chineseChars = (trimmed.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length
  const englishWords = trimmed
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0).length

  return chineseChars + englishWords
}

export function countChars(text: string): number {
  return text.length
}

export function countLines(text: string): number {
  if (!text) return 0
  return text.split('\n').length
}

export function estimateReadTime(wordCount: number): string {
  const minutes = Math.max(1, Math.ceil(wordCount / 300))
  return `${minutes} 分钟`
}
