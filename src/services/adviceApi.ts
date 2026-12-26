import type { Advice } from '../types'
import { ApiError, getJson } from './http'

export const ADVICE_API = 'https://api.adviceslip.com'
const SERVICE = 'Advice Slip API'

interface RawSlip {
  id?: number | string
  advice?: string
}

export function mapSlip(raw: RawSlip | null | undefined): Advice {
  const id = typeof raw?.id === 'string' ? Number(raw.id) : raw?.id
  return {
    id: typeof id === 'number' && Number.isFinite(id) ? id : 0,
    advice: typeof raw?.advice === 'string' ? raw.advice.trim() : '',
  }
}

/** Evita resposta em cache do navegador/CDN (a API guarda cache por alguns segundos). */
const bust = () => `t=${Date.now()}`

export async function fetchRandomAdvice(): Promise<Advice> {
  const data = await getJson<{ slip?: RawSlip }>(`${ADVICE_API}/advice?${bust()}`, SERVICE)
  const advice = mapSlip(data?.slip)
  if (!advice.advice) throw new ApiError('Resposta inválida da Advice Slip API.')
  return advice
}

export async function fetchAdviceById(id: number | string): Promise<Advice> {
  const data = await getJson<{ slip?: RawSlip; message?: unknown }>(`${ADVICE_API}/advice/${encodeURIComponent(String(id))}?${bust()}`, SERVICE, 'Conselho não encontrado.')
  const advice = mapSlip(data?.slip)
  if (!advice.advice) throw new ApiError('Conselho não encontrado.')
  return advice
}

/** Busca por termo. A API responde 200 com uma mensagem quando não há resultados: devolvemos lista vazia. */
export async function searchAdviceSlips(query: string): Promise<Advice[]> {
  const term = query.trim()
  if (!term) return []
  const data = await getJson<{ slips?: RawSlip[]; message?: unknown; total_results?: string }>(
    `${ADVICE_API}/advice/search/${encodeURIComponent(term)}`,
    SERVICE,
    'Nenhum conselho encontrado.',
  )
  if (!data || !Array.isArray(data.slips)) return []
  return data.slips.map(mapSlip).filter((a) => a.advice.length > 0)
}
