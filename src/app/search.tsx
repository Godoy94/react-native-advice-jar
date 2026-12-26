import { useState } from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'
import { AdviceCard } from '../components/AdviceCard'
import { NavTabs } from '../components/NavTabs'
import { SearchBar } from '../components/SearchBar'
import { Button, Chip, ErrorState, LoadingState, MessageState } from '../components/ui'
import { useAsync } from '../hooks/useAsync'
import { searchAdviceSlips } from '../services/adviceApi'
import { isFavorite, useAdviceStore } from '../store/adviceStore'
import { colors } from '../theme/colors'
import { SUGGESTED_TOPICS, pluralize, sortById } from '../utils/advice'

export default function SearchScreen() {
  const favorites = useAdviceStore((s) => s.favorites)
  const toggleFavorite = useAdviceStore((s) => s.toggleFavorite)
  const [draft, setDraft] = useState('')
  const [term, setTerm] = useState('')

  const { data, loading, error, reload } = useAsync(() => searchAdviceSlips(term), [term], term.length > 0)
  const results = sortById(data ?? [])

  const submit = (value: string) => {
    setDraft(value)
    setTerm(value.trim())
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={loading || error ? [] : results}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={styles.header}>
            <NavTabs active="search" />
            <Text style={styles.title}>Buscar por tema</Text>
            <Text style={styles.hint}>A busca usa termos em inglês. Escolha um tema ou digite uma palavra.</Text>
            <SearchBar value={draft} onChangeText={setDraft} placeholder="Ex.: work, love, life…" />
            <Button label="Buscar conselhos" onPress={() => submit(draft)} disabled={!draft.trim()} />
            <Text style={styles.filterLabel}>Temas sugeridos</Text>
            <View style={styles.chips}>
              {SUGGESTED_TOPICS.map((t) => (
                <Chip key={t.term} label={t.label} emoji={t.emoji} selected={term === t.term} onPress={() => submit(t.term)} />
              ))}
            </View>
            {term && !loading && !error ? (
              <Text style={styles.count} accessibilityLiveRegion="polite">
                {pluralize(results.length, 'conselho encontrado', 'conselhos encontrados')} para “{term}”
              </Text>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <AdviceCard advice={item} favorite={isFavorite(favorites, item.id)} onToggleFavorite={() => toggleFavorite(item)} />
        )}
        ListEmptyComponent={
          !term ? (
            <MessageState emoji="🔎" title="O que você procura?" hint="Digite um tema em inglês ou toque em um tema sugerido." />
          ) : loading ? (
            <LoadingState label="Buscando conselhos…" />
          ) : error ? (
            <ErrorState message={error} onRetry={reload} />
          ) : (
            <MessageState emoji="🫙" title="Nenhum conselho encontrado" hint={`Não há conselhos para “${term}”. Tente outra palavra em inglês.`} actionLabel="Limpar busca" onAction={() => submit('')} />
          )
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 4 },
  title: { color: colors.text, fontSize: 24, fontWeight: '900', marginTop: 4 },
  hint: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  filterLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  count: { color: colors.textMuted, fontSize: 13 },
})
