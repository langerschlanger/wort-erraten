import type { Word } from '../game/types'
import { normalize } from '../game/engine.ts'

export const toText = (words: Word[]) => words.map(word => [word.term, ...Object.values(word.forbidden ?? {})].join(' | ')).join('\n')
export const toJson = (words: Word[]) => JSON.stringify({ version: 1, words: words.map(({ term, forbidden, aliases, synonyms, draw, tabu }) =>
  ({ term, forbidden: Object.values(forbidden ?? {}), aliases: Object.values(aliases ?? {}), synonyms: Object.values(synonyms ?? {}), draw, tabu })) }, null, 2)
export function parseWords(input: string, json = false): Word[] {
  const parsed: unknown = json ? JSON.parse(input) : input.split('\n').filter(line => line.trim()).map(line => {
    const [term, ...forbidden] = line.split('|')
    return { term, forbidden: forbidden.filter(value => value.trim()) }
  })
  const source = json && parsed && typeof parsed === 'object' && 'words' in parsed ? parsed.words : parsed
  if (!Array.isArray(source) || source.length > 200) throw new Error('Die Liste darf höchstens 200 Begriffe enthalten.')
  const keys = new Set<string>()
  return source.map((row, i) => {
    const fail = () => new Error('Prüfe Eintrag ' + (i + 1) + ': Begriff, Länge, Dubletten oder Wortlistenformat.')
    const valid = (value: unknown, max: number) => typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max
    if (!row || !valid(row.term, 60) || keys.has(normalize(row.term))) throw fail()
    const parts = (value: unknown, count: number, max: number): string[] => {
      if (value === undefined) return []
      if (!Array.isArray(value) || value.length > count || !value.every(item => valid(item, max))) throw fail()
      return value.map(item => item.trim())
    }
    keys.add(normalize(row.term))
    if ((row.draw !== undefined && typeof row.draw !== 'boolean') || (row.tabu !== undefined && typeof row.tabu !== 'boolean') ||
      (row.draw === false && row.tabu === false)) throw fail()
    return { id: 'custom-' + i, term: row.term.trim(), forbidden: parts(row.forbidden, 5, 36),
      aliases: parts(row.aliases, 8, 60), synonyms: parts(row.synonyms, 8, 60), draw: row.draw !== false,
      tabu: row.tabu !== false, category: 'Eigene Wörter', difficulty: 'mittel' }
  })
}
