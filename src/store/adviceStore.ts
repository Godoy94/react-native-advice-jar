import AsyncStorage from '@react-native-async-storage/async-storage'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Advice, DailyAdvice, FavoriteAdvice, HistoryEntry } from '../types'
import { addToHistory } from '../utils/advice'

export const STORAGE_KEY = 'advice-jar:v1'

interface State {
  daily: DailyAdvice | null
  history: HistoryEntry[]
  favorites: FavoriteAdvice[]
}

interface Actions {
  setDaily: (advice: Advice, day: string) => void
  addHistory: (advice: Advice, drawnAt?: string) => void
  removeHistory: (drawnAt: string, id: number) => void
  clearHistory: () => void
  /** Adiciona ou remove dos favoritos. Retorna true se passou a ser favorito. */
  toggleFavorite: (advice: Advice) => boolean
  removeFavorite: (id: number) => void
  clearFavorites: () => void
}

export type AdviceStore = State & Actions

export const useAdviceStore = create<AdviceStore>()(
  persist(
    (set, get) => ({
      daily: null,
      history: [],
      favorites: [],

      setDaily: (advice, day) => set({ daily: { ...advice, day } }),

      addHistory: (advice, drawnAt = new Date().toISOString()) => set((s) => ({ history: addToHistory(s.history, advice, drawnAt) })),

      removeHistory: (drawnAt, id) => set((s) => ({ history: s.history.filter((h) => !(h.drawnAt === drawnAt && h.id === id)) })),

      clearHistory: () => set({ history: [] }),

      toggleFavorite: (advice) => {
        const { favorites } = get()
        if (favorites.some((f) => f.id === advice.id)) {
          set({ favorites: favorites.filter((f) => f.id !== advice.id) })
          return false
        }
        set({ favorites: [{ id: advice.id, advice: advice.advice, savedAt: new Date().toISOString() }, ...favorites] })
        return true
      },

      removeFavorite: (id) => set((s) => ({ favorites: s.favorites.filter((f) => f.id !== id) })),

      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ daily: state.daily, history: state.history, favorites: state.favorites }),
    },
  ),
)

export const isFavorite = (favorites: FavoriteAdvice[], id: number) => favorites.some((f) => f.id === id)
