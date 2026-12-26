import { fireEvent, screen, waitFor } from '@testing-library/react-native'
import { renderRouter } from 'expo-router/testing-library'
import JarScreen from '../app/index'
import SearchScreen from '../app/search'
import HistoryScreen from '../app/history'
import FavoritesScreen from '../app/favorites'
import { useAdviceStore } from '../store/adviceStore'
import { dayKey } from '../utils/advice'

jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

const routes = {
  index: JarScreen,
  search: SearchScreen,
  history: HistoryScreen,
  favorites: FavoritesScreen,
}

const daily = { id: 27, advice: 'Plant a tree.' }
const extra = { id: 42, advice: 'Smile and the world smiles with you.' }
const workSlips = [
  { id: 74, advice: 'Work is never as important as you think it is.' },
  { id: 49, advice: 'A long walk alone with some time to think, can work wonders.' },
]

type Handler = (url: string) => { body: unknown; ok?: boolean; status?: number } | undefined

const routeFetch = (handler?: Handler) => {
  let randomCalls = 0
  const fn = jest.fn(async (url: string) => {
    if (handler) {
      const custom = handler(url)
      if (custom) return { ok: custom.ok ?? true, status: custom.status ?? 200, json: async () => custom.body }
    }
    if (url.includes('/advice/search/')) {
      if (url.includes('/advice/search/work')) return { ok: true, status: 200, json: async () => ({ slips: workSlips }) }
      return { ok: true, status: 200, json: async () => ({ message: { type: 'notice', text: 'No advice slips found matching that search term.' } }) }
    }
    randomCalls += 1
    return { ok: true, status: 200, json: async () => ({ slip: randomCalls === 1 ? daily : extra }) }
  })
  globalThis.fetch = fn as unknown as typeof fetch
  return fn
}

beforeEach(() => {
  useAdviceStore.setState({ daily: null, history: [], favorites: [] })
  routeFetch()
})

describe('pote', () => {
  it('sorteia o conselho do dia e registra no histórico', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('“Plant a tree.”')).toBeTruthy()
    expect(screen.getByText('📅 Conselho do dia')).toBeTruthy()
    expect(useAdviceStore.getState().daily?.day).toBe(dayKey())
    expect(useAdviceStore.getState().history).toHaveLength(1)
  })

  it('reaproveita o conselho do dia já salvo', async () => {
    useAdviceStore.setState({ daily: { id: 5, advice: 'Saved daily advice.', day: dayKey() } })
    const fn = routeFetch()
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText('“Saved daily advice.”')).toBeTruthy()
    expect(fn).not.toHaveBeenCalled()
  })

  it('tira outro conselho e volta ao do dia', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await screen.findByText('“Plant a tree.”')
    await fireEvent.press(screen.getByText('🎲 Tirar outro conselho'))
    expect(await screen.findByText('“Smile and the world smiles with you.”')).toBeTruthy()
    expect(screen.getByText('🎲 Conselho extra')).toBeTruthy()
    expect(useAdviceStore.getState().history).toHaveLength(2)
    await fireEvent.press(screen.getByText('Voltar ao conselho do dia'))
    expect(await screen.findByText('“Plant a tree.”')).toBeTruthy()
  })

  it('guarda o conselho nos favoritos', async () => {
    await renderRouter(routes, { initialUrl: '/' })
    await fireEvent.press(await screen.findByText('☆ Guardar nos favoritos'))
    expect(useAdviceStore.getState().favorites.map((f) => f.id)).toEqual([27])
    expect(screen.getByText('⭐ Nos favoritos')).toBeTruthy()
  })

  it('mostra erro e permite tentar novamente', async () => {
    let fail = true
    routeFetch(() => (fail ? { body: {}, ok: false, status: 503 } : undefined))
    await renderRouter(routes, { initialUrl: '/' })
    expect(await screen.findByText(/respondeu com erro \(503\)/)).toBeTruthy()
    fail = false
    await fireEvent.press(screen.getByText('Tentar novamente'))
    expect(await screen.findByText('“Plant a tree.”')).toBeTruthy()
  })
})

describe('busca', () => {
  it('mostra estado inicial', async () => {
    await renderRouter(routes, { initialUrl: '/search' })
    expect(await screen.findByText('O que você procura?')).toBeTruthy()
  })

  it('busca por tema sugerido e favorita resultado', async () => {
    await renderRouter(routes, { initialUrl: '/search' })
    await fireEvent.press(await screen.findByLabelText('Trabalho'))
    expect(await screen.findByText('2 conselhos encontrados para “work”')).toBeTruthy()
    expect(screen.getByText('“A long walk alone with some time to think, can work wonders.”')).toBeTruthy()
    await fireEvent.press(screen.getByLabelText('Adicionar conselho #49 aos favoritos'))
    expect(useAdviceStore.getState().favorites.map((f) => f.id)).toEqual([49])
  })

  it('busca por texto digitado e mostra vazio', async () => {
    await renderRouter(routes, { initialUrl: '/search' })
    await fireEvent.changeText(await screen.findByLabelText('Ex.: work, love, life…'), 'xyzzy')
    await fireEvent.press(screen.getByText('Buscar conselhos'))
    expect(await screen.findByText('Nenhum conselho encontrado')).toBeTruthy()
    await fireEvent.press(screen.getByText('Limpar busca'))
    expect(await screen.findByText('O que você procura?')).toBeTruthy()
  })

  it('mostra erro de busca', async () => {
    routeFetch((url) => (url.includes('/search/') ? { body: {}, ok: false, status: 500 } : undefined))
    await renderRouter(routes, { initialUrl: '/search' })
    await fireEvent.press(await screen.findByLabelText('Amor'))
    expect(await screen.findByText(/respondeu com erro \(500\)/)).toBeTruthy()
  })
})

describe('histórico', () => {
  const entries = [
    { id: 27, advice: 'Plant a tree.', drawnAt: '2026-12-26T12:00:00Z' },
    { id: 42, advice: 'Smile and the world smiles with you.', drawnAt: '2026-12-25T12:00:00Z' },
  ]

  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/history' })
    expect(await screen.findByText('Histórico vazio')).toBeTruthy()
  })

  it('lista, busca e remove do histórico', async () => {
    useAdviceStore.setState({ history: entries })
    await renderRouter(routes, { initialUrl: '/history' })
    expect(await screen.findByText('2 sorteios · 2 conselhos diferentes.')).toBeTruthy()
    await fireEvent.changeText(screen.getByLabelText('Buscar no histórico…'), 'smile')
    await waitFor(() => expect(screen.queryByText('“Plant a tree.”')).toBeNull())
    await fireEvent.changeText(screen.getByLabelText('Buscar no histórico…'), '')
    await fireEvent.press(await screen.findByLabelText('Remover conselho #27 do histórico'))
    await waitFor(() => expect(useAdviceStore.getState().history).toHaveLength(1))
  })

  it('limpa o histórico com confirmação', async () => {
    useAdviceStore.setState({ history: entries })
    await renderRouter(routes, { initialUrl: '/history' })
    await fireEvent.press(await screen.findByText('Limpar histórico'))
    await fireEvent.press(screen.getByText('Sim, limpar'))
    expect(await screen.findByText('Histórico vazio')).toBeTruthy()
  })
})

describe('favoritos', () => {
  it('mostra estado vazio', async () => {
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('Nenhum favorito ainda')).toBeTruthy()
  })

  it('lista, busca e remove favoritos', async () => {
    useAdviceStore.setState({
      favorites: [
        { id: 27, advice: 'Plant a tree.', savedAt: '2026-12-26T12:00:00Z' },
        { id: 42, advice: 'Smile and the world smiles with you.', savedAt: '2026-12-25T12:00:00Z' },
      ],
    })
    await renderRouter(routes, { initialUrl: '/favorites' })
    expect(await screen.findByText('2 conselhos salvos no aparelho.')).toBeTruthy()
    await fireEvent.changeText(screen.getByLabelText('Buscar nos favoritos…'), 'plant')
    await waitFor(() => expect(screen.queryByText('“Smile and the world smiles with you.”')).toBeNull())
    await fireEvent.press(screen.getByLabelText('Remover conselho #27 dos favoritos'))
    expect(await screen.findByText('Nenhum favorito encontrado')).toBeTruthy()
  })

  it('limpa favoritos com confirmação', async () => {
    useAdviceStore.setState({ favorites: [{ id: 27, advice: 'Plant a tree.', savedAt: '2026-12-26T12:00:00Z' }] })
    await renderRouter(routes, { initialUrl: '/favorites' })
    await fireEvent.press(await screen.findByText('Limpar favoritos'))
    await fireEvent.press(screen.getByText('Sim, limpar'))
    expect(await screen.findByText('Nenhum favorito ainda')).toBeTruthy()
  })
})
