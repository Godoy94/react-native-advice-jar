export interface Advice {
  id: number
  advice: string
}

export interface HistoryEntry extends Advice {
  drawnAt: string
}

export interface FavoriteAdvice extends Advice {
  savedAt: string
}

export interface DailyAdvice extends Advice {
  /** Dia local (AAAA-MM-DD) em que o conselho foi sorteado. */
  day: string
}
