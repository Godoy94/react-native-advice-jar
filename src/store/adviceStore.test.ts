import AsyncStorage from '@react-native-async-storage/async-storage'
import { STORAGE_KEY, isFavorite, useAdviceStore } from './adviceStore'

const a = { id: 1, advice: 'Remember that spiders are more afraid of you.' }
const b = { id: 2, advice: 'Smile and the world smiles with you.' }

beforeEach(async () => {
  useAdviceStore.setState({ daily: null, history: [], favorites: [] })
  await AsyncStorage.clear()
})

describe('adviceStore', () => {
  it('guarda o conselho do dia', () => {
    useAdviceStore.getState().setDaily(a, '2026-12-26')
    expect(useAdviceStore.getState().daily).toEqual({ ...a, day: '2026-12-26' })
  })

  it('registra histórico e remove uma entrada', () => {
    useAdviceStore.getState().addHistory(a, '2026-12-26T10:00:00Z')
    useAdviceStore.getState().addHistory(b, '2026-12-26T11:00:00Z')
    expect(useAdviceStore.getState().history.map((h) => h.id)).toEqual([2, 1])
    useAdviceStore.getState().removeHistory('2026-12-26T10:00:00Z', 1)
    expect(useAdviceStore.getState().history.map((h) => h.id)).toEqual([2])
    useAdviceStore.getState().clearHistory()
    expect(useAdviceStore.getState().history).toEqual([])
  })

  it('favorita e desfavorita', () => {
    expect(useAdviceStore.getState().toggleFavorite(a)).toBe(true)
    expect(isFavorite(useAdviceStore.getState().favorites, 1)).toBe(true)
    expect(useAdviceStore.getState().toggleFavorite(a)).toBe(false)
    useAdviceStore.getState().toggleFavorite(b)
    useAdviceStore.getState().removeFavorite(2)
    expect(useAdviceStore.getState().favorites).toEqual([])
  })

  it('limpa favoritos', () => {
    useAdviceStore.getState().toggleFavorite(a)
    useAdviceStore.getState().toggleFavorite(b)
    useAdviceStore.getState().clearFavorites()
    expect(useAdviceStore.getState().favorites).toEqual([])
  })

  it('persiste no AsyncStorage', async () => {
    useAdviceStore.getState().setDaily(a, '2026-12-26')
    useAdviceStore.getState().toggleFavorite(b)
    await new Promise((r) => setTimeout(r, 0))
    const raw = await AsyncStorage.getItem(STORAGE_KEY)
    expect(raw).toContain('spiders')
    expect(raw).toContain('Smile')
  })
})
