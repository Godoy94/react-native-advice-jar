import { useRouter } from 'expo-router'
import { useMemo, useState } from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'
import { AdviceCard } from '../components/AdviceCard'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { Button, LoadingState, MessageState } from '../components/ui'
import { useHydrated } from '../hooks/useHydrated'
import { useAdviceStore } from '../store/adviceStore'
import { colors } from '../theme/colors'
import { formatDateTime, pluralize, searchAdvice } from '../utils/advice'

export default function FavoritesScreen() {
  const router = useRouter()
  const hydrated = useHydrated(useAdviceStore)
  const favorites = useAdviceStore((s) => s.favorites)
  const removeFavorite = useAdviceStore((s) => s.removeFavorite)
  const clearFavorites = useAdviceStore((s) => s.clearFavorites)
  const [query, setQuery] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)

  const visible = useMemo(() => searchAdvice(favorites, query), [favorites, query])

  return (
    <View style={styles.screen}>
      <FlatList
        data={hydrated ? visible : []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="favorites" />
            <Text style={styles.title}>Conselhos favoritos</Text>
            <Text style={styles.hint}>
              {favorites.length === 0 ? 'Salvos no aparelho com AsyncStorage.' : `${pluralize(favorites.length, 'conselho salvo', 'conselhos salvos')} no aparelho.`}
            </Text>
            {favorites.length > 0 ? <SearchBar value={query} onChangeText={setQuery} placeholder="Buscar nos favoritos…" /> : null}
          </View>
        }
        renderItem={({ item }) => (
          <AdviceCard
            advice={item}
            favorite
            onToggleFavorite={() => removeFavorite(item.id)}
            footer={`Salvo em ${formatDateTime(item.savedAt)}`}
          />
        )}
        ListEmptyComponent={
          !hydrated ? (
            <LoadingState label="Lendo os favoritos…" />
          ) : favorites.length === 0 ? (
            <MessageState emoji="⭐" title="Nenhum favorito ainda" hint="Toque na estrela de um conselho para guardá-lo aqui." actionLabel="Ir ao pote" onAction={() => router.replace('/')} />
          ) : (
            <MessageState emoji="🔍" title="Nenhum favorito encontrado" hint="Tente outra palavra." actionLabel="Limpar busca" onAction={() => setQuery('')} />
          )
        }
        ListFooterComponent={
          favorites.length > 0 ? (
            <View style={styles.footer}>
              {confirmClear ? (
                <>
                  <Text style={styles.hint}>Remover todos os favoritos?</Text>
                  <View style={styles.confirmRow}>
                    <Button label="Cancelar" variant="secondary" onPress={() => setConfirmClear(false)} style={{ flex: 1 }} />
                    <Button
                      label="Sim, limpar"
                      onPress={() => {
                        clearFavorites()
                        setConfirmClear(false)
                      }}
                      style={{ flex: 1 }}
                    />
                  </View>
                </>
              ) : (
                <Button label="Limpar favoritos" variant="ghost" onPress={() => setConfirmClear(true)} />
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
  footer: { gap: 10, marginTop: 8 },
  confirmRow: { flexDirection: 'row', gap: 10 },
})
