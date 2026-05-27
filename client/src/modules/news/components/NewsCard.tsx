import { View, Text, Image, TouchableOpacity } from 'react-native'
import { useRouter } from 'expo-router'
import { useTheme } from '@/lib/theme'
import { createStyles } from '../styles/homeFeed.styles'
import type { NewsItem } from '../utils/types'
import { spacing } from '@/constants/tokens'

interface Props {
  item: NewsItem
}

export default function NewsCard({ item }: Props) {
  const theme = useTheme()
  const styles = createStyles(theme)
  const router = useRouter()

  const publishedDate = item.publishedAt
    ? new Date(item.publishedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : ''

  return (
    <TouchableOpacity
      style={styles.newsCard}
      activeOpacity={0.85}
      onPress={() => router.push(`/news/${item.slug}` as any)}
    >
      {item.featuredImage?.url ? (
        <Image source={{ uri: item.featuredImage.url }} style={styles.newsImage} />
      ) : (
        <View style={styles.newsImagePlaceholder}>
          <Text style={{ fontSize: 24, color: theme.neutral500 }}>📰</Text>
        </View>
      )}
      <View style={styles.newsBody}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[1] }}>
          <Text style={styles.newsCategory}>{item.category}</Text>
          {item.isBreaking && (
            <View style={styles.breakingTag}>
              <Text style={styles.breakingTagText}>BREAKING</Text>
            </View>
          )}
          {item.isSponsored && (
            <View style={styles.sponsoredTag}>
              <Text style={styles.sponsoredTagText}>SPONSORED</Text>
            </View>
          )}
        </View>
        <Text style={styles.newsTitle} numberOfLines={2}>
          {item.title}
        </Text>
        {item.summary && (
          <Text style={styles.newsSummary} numberOfLines={2}>
            {item.summary}
          </Text>
        )}
        <View style={styles.newsMeta}>
          <Text style={styles.newsMetaText}>{publishedDate}</Text>
          {item.readTime && <Text style={styles.newsMetaText}>{item.readTime} min read</Text>}
          {item.reporterName && <Text style={styles.newsMetaText}>By {item.reporterName}</Text>}
        </View>
      </View>
    </TouchableOpacity>
  )
}
