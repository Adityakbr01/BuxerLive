import { ScrollView, TouchableOpacity, Text } from 'react-native'
import { useTheme } from '@/lib/theme'
import { createStyles } from '../styles/homeFeed.styles'
import { CATEGORIES, type NewsCategory } from '../utils/types'

interface Props {
  selected: NewsCategory | null
  onSelect: (cat: NewsCategory | null) => void
}

export default function CategoryChips({ selected, onSelect }: Props) {
  const theme = useTheme()
  const styles = createStyles(theme)

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryScroll}
    >
      <TouchableOpacity
        style={[styles.categoryChip, selected === null && styles.categoryChipActive]}
        onPress={() => onSelect(null)}
      >
        <Text style={[styles.categoryText, selected === null && styles.categoryTextActive]}>
          All
        </Text>
      </TouchableOpacity>
      {CATEGORIES.map((cat) => (
        <TouchableOpacity
          key={cat.key}
          style={[styles.categoryChip, selected === cat.key && styles.categoryChipActive]}
          onPress={() => onSelect(cat.key)}
        >
          <Text style={[styles.categoryText, selected === cat.key && styles.categoryTextActive]}>
            {cat.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  )
}
