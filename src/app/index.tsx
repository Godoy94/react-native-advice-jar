import { useEffect, useRef, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { NavTabs } from '../components/NavTabs'
import { Badge, Button, Card, ErrorState, LoadingState } from '../components/ui'
import { useHydrated } from '../hooks/useHydrated'
import { fetchRandomAdvice } from '../services/adviceApi'
import { isFavorite, useAdviceStore } from '../store/adviceStore'
import { colors } from '../theme/colors'
import type { Advice } from '../types'
import { dayKey, formatLongDate, pluralize } from '../utils/advice'

export default function JarScreen() {
  const hydrated = useHydrated(useAdviceStore)
  const daily = useAdviceStore((s) => s.daily)
  const history = useAdviceStore((s) => s.history)
  const favorites = useAdviceStore((s) => s.favorites)
  const setDaily = useAdviceStore((s) => s.setDaily)
  const addHistory = useAdviceStore((s) => s.addHistory)
  const toggleFavorite = useAdviceStore((s) => s.toggleFavorite)

  const [extra, setExtra] = useState<Advice | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestedDay = useRef<string | null>(null)

  const today = dayKey()
  const hasToday = daily?.day === today

  const drawDaily = async () => {
    setLoading(true)
    setError(null)
    try {
      const advice = await fetchRandomAdvice()
      setDaily(advice, dayKey())
      addHistory(advice)
      setExtra(null)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro inesperado.')
    } finally {
      setLoading(false)
    }
  }

  const drawAnother = async () => {
    setLoading(true)
    setError(null)
    try {
      const advice = await fetchRandomAdvice()
      setExtra(advice)
      addHistory(advice)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro inesperado.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!hydrated || hasToday || requestedDay.current === today) return
    requestedDay.current = today
    void drawDaily()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, hasToday, today])

  const shown: Advice | null = extra ?? (hasToday && daily ? { id: daily.id, advice: daily.advice } : null)
  const fav = shown ? isFavorite(favorites, shown.id) : false

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <NavTabs active="jar" />
      <View style={styles.hero}>
        <Text style={styles.kicker}>Sorteio diário</Text>
        <Text style={styles.date}>{formatLongDate()}</Text>
        <Text style={styles.heroText}>Abra o pote e tire um conselho do dia. Os conselhos vêm da Advice Slip API, em inglês.</Text>
      </View>

      <View style={styles.jar} accessibilityLabel="Pote de conselhos">
        <Text style={styles.jarEmoji}>🫙</Text>
      </View>

      {!hydrated || (loading && !shown) ? (
        <LoadingState label="Tirando um conselho do pote…" />
      ) : error && !shown ? (
        <ErrorState
          message={error}
          onRetry={() => {
            requestedDay.current = null
            void drawDaily()
          }}
        />
      ) : shown ? (
        <Card style={styles.slip}>
          <View style={styles.slipTop}>
            <Badge label={extra ? '🎲 Conselho extra' : '📅 Conselho do dia'} tone={extra ? 'accent' : 'primary'} />
            <Badge label={`#${shown.id}`} tone="muted" />
          </View>
          <Text style={styles.slipText}>“{shown.advice}”</Text>
          <Button
            label={fav ? '⭐ Nos favoritos' : '☆ Guardar nos favoritos'}
            variant={fav ? 'secondary' : 'primary'}
            accessibilityLabel={fav ? `Remover conselho #${shown.id} dos favoritos` : `Adicionar conselho #${shown.id} aos favoritos`}
            onPress={() => toggleFavorite(shown)}
          />
        </Card>
      ) : null}

      {error && shown ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}

      <Button label={loading ? 'Sorteando…' : '🎲 Tirar outro conselho'} onPress={drawAnother} disabled={loading || !hydrated} variant="secondary" />
      {extra ? <Button label="Voltar ao conselho do dia" variant="ghost" onPress={() => setExtra(null)} /> : null}

      <View style={styles.stats}>
        <Card style={styles.stat}>
          <Text style={styles.statValue}>{history.length}</Text>
          <Text style={styles.statLabel}>{history.length === 1 ? 'no histórico' : 'no histórico'}</Text>
        </Card>
        <Card style={styles.stat}>
          <Text style={styles.statValue}>{favorites.length}</Text>
          <Text style={styles.statLabel}>{pluralize(favorites.length, 'favorito', 'favoritos').replace(/^\d+ /, '')}</Text>
        </Card>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 14, paddingBottom: 40 },
  hero: { gap: 4, marginTop: 4 },
  kicker: { color: colors.primary, fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  date: { color: colors.text, fontSize: 24, fontWeight: '900' },
  heroText: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  jar: { alignItems: 'center', paddingVertical: 4 },
  jarEmoji: { fontSize: 84 },
  slip: { gap: 14, paddingVertical: 22, borderColor: colors.primary },
  slipTop: { flexDirection: 'row', justifyContent: 'space-between' },
  slipText: { color: colors.text, fontSize: 22, lineHeight: 32, fontWeight: '700', textAlign: 'center' },
  error: { color: colors.danger, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { color: colors.accent, fontSize: 24, fontWeight: '900' },
  statLabel: { color: colors.textMuted, fontSize: 13 },
})
