import { fetchAdviceById, fetchRandomAdvice, mapSlip, searchAdviceSlips } from './adviceApi'

const mockFetch = (body: unknown, init: { ok?: boolean; status?: number } = {}) => {
  const fn = jest.fn().mockResolvedValue({ ok: init.ok ?? true, status: init.status ?? 200, json: async () => body })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

describe('mapSlip', () => {
  it('converte id em texto e remove espaços', () => {
    expect(mapSlip({ id: '12', advice: ' Olá ' })).toEqual({ id: 12, advice: 'Olá' })
    expect(mapSlip(null)).toEqual({ id: 0, advice: '' })
  })
})

describe('fetchRandomAdvice', () => {
  it('busca conselho aleatório', async () => {
    const fn = mockFetch({ slip: { id: 27, advice: 'Plant a tree.' } })
    expect(await fetchRandomAdvice()).toEqual({ id: 27, advice: 'Plant a tree.' })
    expect(String(fn.mock.calls[0][0])).toMatch(/^https:\/\/api\.adviceslip\.com\/advice\?t=\d+$/)
  })

  it('falha com resposta inválida', async () => {
    mockFetch({})
    await expect(fetchRandomAdvice()).rejects.toThrow('Resposta inválida')
  })

  it('trata rede e status', async () => {
    globalThis.fetch = jest.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch
    await expect(fetchRandomAdvice()).rejects.toThrow('Sem conexão com a Advice Slip API')
    mockFetch({}, { ok: false, status: 503 })
    await expect(fetchRandomAdvice()).rejects.toThrow('respondeu com erro (503)')
  })
})

describe('fetchAdviceById', () => {
  it('busca por id', async () => {
    mockFetch({ slip: { id: 1, advice: 'Remember that spiders are more afraid of you.' } })
    expect((await fetchAdviceById(1)).id).toBe(1)
  })

  it('falha quando não existe', async () => {
    mockFetch({ message: { type: 'error', text: 'Advice slip not found.' } })
    await expect(fetchAdviceById(99999)).rejects.toThrow('Conselho não encontrado.')
  })
})

describe('searchAdviceSlips', () => {
  it('busca por termo codificado', async () => {
    const fn = mockFetch({ total_results: '2', query: 'hard work', slips: [{ id: 2, advice: 'B' }, { id: 1, advice: 'A' }] })
    const results = await searchAdviceSlips('hard work')
    expect(fn).toHaveBeenCalledWith('https://api.adviceslip.com/advice/search/hard%20work')
    expect(results).toHaveLength(2)
  })

  it('retorna vazio quando a API informa que não há resultados', async () => {
    mockFetch({ message: { type: 'notice', text: 'No advice slips found matching that search term.' } })
    expect(await searchAdviceSlips('xyzzyqq')).toEqual([])
  })

  it('não chama a API com termo vazio', async () => {
    const fn = mockFetch({})
    expect(await searchAdviceSlips('   ')).toEqual([])
    expect(fn).not.toHaveBeenCalled()
  })

  it('propaga erro HTTP', async () => {
    mockFetch({}, { ok: false, status: 500 })
    await expect(searchAdviceSlips('work')).rejects.toThrow('respondeu com erro (500)')
  })
})
