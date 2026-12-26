import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'
import { AdviceCard } from '../components/AdviceCard'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { Button, LoadingState, MessageState } from '../components/ui'
import { useHydrated } from '../hooks/useHydrated'
import { isFavorite, useAdviceStore } from '../store/adviceStore'
import { colors } from '../theme/colors'
import { formatDateTime, pluralize, searchAdvice, uniqueAdvice } from '../utils/advice'

export default function HistoryScreen() {
  const router = useRouter()
  const hydrated = useHydrated(useAdviceStore)
  const history = useAdviceStore((s) => s.history)
  const favorites = useAdviceStore((s) => s.favorites)
  const toggleFavorite = useAdviceStore((s) => s.toggleFavorite)
  const removeHistory = useAdviceStore((s) => s.removeHistory)
  const clearHistory = useAdviceStore((s) => s.clearHistory)
  const [query, setQuery] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const visible = useMemo(() => searchAdvice(history, query), [history, query])
  const distinct = uniqueAdvice(history).length

  return (
    <View style={styles.screen}>
      <FlatList
        data={hydrated ? visible : []}
        keyExtractor={(item) => `${item.drawnAt}-${item.id}`}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="history" />
            <Text style={styles.title}>Histórico de sorteios</Text>
            <Text style={styles.hint}>
              {history.length === 0
                ? 'Cada conselho sorteado fica registrado aqui, no aparelho.'
                : `${pluralize(history.length, 'sorteio', 'sorteios')} · ${pluralize(distinct, 'conselho diferente', 'conselhos diferentes')}.`}
            </Text>
            {history.length > 0 ? <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar no histórico…" /> : null}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <AdviceCard
              advice={item}
              favorite={isFavorite(favorites, item.id)}
              onToggleFavorite={() => toggleFavorite(item)}
              footer={`Sorteado em ${formatDateTime(item.drawnAt)}`}
            />
            <Button label="Remover do histórico" variant="ghost" accessibilityLabel={`Remover conselho #${item.id} do histórico`} onPress={() => removeHistory(item.drawnAt, item.id)} />
          </View>
        )}
        ListEmptyComponent={
          !hydrated ? (
            <LoadingState label="Lendo o histórico…" />
          ) : history.length === 0 ? (
            <MessageState emoji="🕘" title="Histórico vazio" hint="Tire um conselho do pote para começar seu histórico." actionLabel="Ir ao pote" onAction={() => router.replace('/')} />
          ) : (
            <MessageState emoji="🔍" title="Nada encontrado no histórico" hint="Tente outra palavra." actionLabel="Limpar busca" onAction={() => setQuery('')} />
          )
        }
        ListFooterComponent={
          history.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Apagar todo o histórico?</Text>
                  <View style={styles.confirmRow}>
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={{ flex: 1 }} />
                    <Button
                      label="Sim, limpar"
                      onPress={() => {
                        clearHistory()
                        setConfirmClear(false)
                      }}
                      style={{ flex: 1 }}
                    />
                  </View>
                </>
              ) : (
                <Button label="Limpar histórico" variant="ghost" onPress={() => setConfirmClear(true)} />
              )}
            </View>
          ) : undefined
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 4 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 14 },
  item: { gap: 4 },
  footer: { gap: 10, marginTop: 8 },
  confirmRow: { flexDirection: 'row', gap: 10 },
})
