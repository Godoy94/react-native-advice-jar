import { Pressable, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme/colors'
import type { Advice } from '../types'
import { Badge } from './ui'

interface Props {
  advice: Advice
  favorite: boolean
  onToggleFavorite: () => void
  footer?: string
}

export function AdviceCard({ advice, favorite, onToggleFavorite, footer }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <Badge label={`Conselho #${advice.id}`} tone="accent" />
        <Pressable
          onPress={onToggleFavorite}
          accessibilityRole="button"
          accessibilityLabel={favorite ? `Remover conselho #${advice.id} dos favoritos` : `Adicionar conselho #${advice.id} aos favoritos`}
          accessibilityState={{ selected: favorite }}
          hitSlop={8}
        >
          <Text style={styles.star}>{favorite ? '⭐' : '☆'}</Text>
        </Pressable>
      </View>
      <Text style={styles.text}>“{advice.advice}”</Text>
      {footer ? <Text style={styles.footer}>{footer}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 10 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  star: { fontSize: 22, color: colors.primary },
  text: { color: colors.text, fontSize: 16, lineHeight: 24, fontWeight: '600' },
  footer: { color: colors.textMuted, fontSize: 12 },
})
