import type { HistoryEntry } from '../types'
import {
  SUGGESTED_TOPICS,
  addToHistory,
  dayKey,
  formatDateTime,
  formatLongDate,
  normalize,
  pluralize,
  searchAdvice,
  sortById,
  uniqueAdvice,
} from './advice'

const history: HistoryEntry[] = [
  { id: 5, advice: 'Work hard.', drawnAt: '2026-12-26T10:00:00Z' },
  { id: 2, advice: 'Love yourself.', drawnAt: '2026-12-25T10:00:00Z' },
  { id: 5, advice: 'Work hard.', drawnAt: '2026-12-24T10:00:00Z' },
]

describe('datas', () => {
  it('gera chave do dia local', () => {
    expect(dayKey(new Date(2026, 0, 3))).toBe('2026-01-03')
  })

  it('formata data longa em pt-BR', () => {
    expect(formatLongDate(new Date(2026, 11, 26))).toBe('Sábado, 26 de dezembro')
  })

  it('formata data e hora e trata inválidas', () => {
    expect(formatDateTime('2026-12-26T15:00:00Z')).toMatch(/\d{2}\/\d{2}\/2026/)
    expect(formatDateTime('nada')).toBe('')
  })
})

describe('histórico', () => {
  it('adiciona no topo', () => {
    const next = addToHistory(history, { id: 9, advice: 'Novo' }, '2026-12-27T10:00:00Z')
    expect(next[0].id).toBe(9)
    expect(next).toHaveLength(4)
  })

  it('respeita o limite', () => {
    expect(addToHistory(history, { id: 9, advice: 'Novo' }, 'x', 2)).toHaveLength(2)
  })

  it('remove duplicados por id', () => {
    expect(uniqueAdvice(history).map((h) => h.id)).toEqual([5, 2])
  })

  it('ordena por id sem mutar', () => {
    expect(sortById(history).map((h) => h.id)).toEqual([2, 5, 5])
    expect(history[0].id).toBe(5)
  })
})

describe('busca', () => {
  it('normaliza', () => {
    expect(normalize(' Ação ')).toBe('acao')
  })

  it('busca por texto ou id', () => {
    expect(searchAdvice(history, 'love')).toHaveLength(1)
    expect(searchAdvice(history, '2')).toHaveLength(1)
    expect(searchAdvice(history, '')).toHaveLength(3)
  })

  it('pluraliza', () => {
    expect(pluralize(1, 'sorteio', 'sorteios')).toBe('1 sorteio')
    expect(pluralize(4, 'sorteio', 'sorteios')).toBe('4 sorteios')
  })

  it('tem temas sugeridos com termo em inglês', () => {
    expect(SUGGESTED_TOPICS.find((t) => t.label === 'Trabalho')?.term).toBe('work')
    expect(SUGGESTED_TOPICS.length).toBeGreaterThanOrEqual(6)
  })
})
