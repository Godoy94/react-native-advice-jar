import type { Advice, HistoryEntry } from '../types'

export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatLongDate(date: Date = new Date()): string {
  const text = date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`
}

/** Adiciona um conselho ao topo do histórico (permite repetições em momentos diferentes), limitado a `max`. */
export function addToHistory(history: HistoryEntry[], advice: Advice, drawnAt: string, max = 100): HistoryEntry[] {
  return [{ ...advice, drawnAt }, ...history].slice(0, max)
}

export function searchAdvice<T extends Advice>(items: T[], query: string): T[] {
  const q = normalize(query)
  if (!q) return items
  return items.filter((a) => normalize(a.advice).includes(q) || String(a.id) === q)
}

/** Remove duplicados por id mantendo a ordem. */
export function uniqueAdvice<T extends Advice>(items: T[]): T[] {
  const seen = new Set<number>()
  return items.filter((a) => {
    if (seen.has(a.id)) return false
    seen.add(a.id)
    return true
  })
}

export function sortById<T extends Advice>(items: T[]): T[] {
  return [...items].sort((a, b) => a.id - b.id)
}

/** Temas sugeridos: rótulo em pt-BR e termo em inglês usado na busca da API. */
export const SUGGESTED_TOPICS: { label: string; term: string; emoji: string }[] = [
  { label: 'Trabalho', term: 'work', emoji: '💼' },
  { label: 'Amor', term: 'love', emoji: '❤️' },
  { label: 'Vida', term: 'life', emoji: '🌱' },
  { label: 'Amigos', term: 'friend', emoji: '🤝' },
  { label: 'Tempo', term: 'time', emoji: '⏳' },
  { label: 'Felicidade', term: 'happy', emoji: '😊' },
  { label: 'Dinheiro', term: 'money', emoji: '💰' },
  { label: 'Sonhos', term: 'dream', emoji: '💭' },
]
