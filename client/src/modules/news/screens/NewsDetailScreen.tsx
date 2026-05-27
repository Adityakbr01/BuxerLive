import { useEffect, useRef } from 'react'
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useTheme } from '@/lib/theme'
import { useNewsBySlugQuery, useRelatedNewsQuery, useViewNewsMutation, useLikeNewsMutation, useSaveNewsMutation, useShareNewsMutation } from '../api/news'
import { createStyles } from '../styles/newsDetail.styles'
import { spacing } from '@/constants/tokens'

export default function NewsDetailScreen() {
  const theme = useTheme()
  const styles = createStyles(theme)
  const router = useRouter()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const tracked = useRef(false)

  const { data: news, isLoading } = useNewsBySlugQuery(slug ?? '')
  const { data: related } = useRelatedNewsQuery(news?._id ?? '')
  const viewMutation = useViewNewsMutation()
  const likeMutation = useLikeNewsMutation()
  const saveMutation = useSaveNewsMutation()
  const shareMutation = useShareNewsMutation()

  useEffect(() => {
    if (news?._id && !tracked.current) {
      tracked.current = true
      viewMutation.mutate(news._id)
    }
  }, [news?._id])

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={theme.primary} size="large" />
      </View>
    )
  }

  if (!news) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.bg, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: theme.textSecondary }}>News not found</Text>
      </View>
    )
  }

  const publishedDate = news.publishedAt
    ? new Date(news.publishedAt).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''

  const bodyParagraphs = news.content?.split('\n').filter(Boolean) ?? []

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView style={styles.scroll}>
        {news.featuredImage?.url ? (
          <Image source={{ uri: news.featuredImage.url }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={{ fontSize: 40 }}>📰</Text>
          </View>
        )}

        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={{ color: '#FFFFFF', fontSize: 18 }}>←</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          <Text style={styles.category}>{news.category.toUpperCase()}</Text>
          <Text style={styles.title}>{news.title}</Text>
          {news.titleHindi && <Text style={styles.titleHindi}>{news.titleHindi}</Text>}

          <View style={styles.meta}>
            <Text style={styles.metaText}>{publishedDate}</Text>
            {news.reporterName && <Text style={styles.metaText}>By {news.reporterName}</Text>}
            {news.readTime && <Text style={styles.metaText}>{news.readTime} min read</Text>}
            <Text style={styles.metaText}>{news.views} views</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => likeMutation.mutate(news._id)}
            >
              <Text style={{ fontSize: 16 }}>{likeMutation.data?.liked ? '❤️' : '🤍'}</Text>
              <Text style={[styles.actionText, likeMutation.data?.liked && styles.actionTextActive]}>
                {news.likes + (likeMutation.data?.liked ? 1 : 0)}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => saveMutation.mutate(news._id)}
            >
              <Text style={{ fontSize: 16 }}>{saveMutation.data?.saved ? '🔖' : '🏷️'}</Text>
              <Text style={[styles.actionText, saveMutation.data?.saved && styles.actionTextActive]}>
                Save
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => shareMutation.mutate(news._id)}
            >
              <Text style={{ fontSize: 16 }}>↗️</Text>
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionButton}>
              <Text style={{ fontSize: 16 }}>💬</Text>
              <Text style={styles.actionText}>{news.comments}</Text>
            </TouchableOpacity>
          </View>

          {news.aiSummary && (
            <View style={styles.aiSummaryCard}>
              <Text style={styles.aiSummaryLabel}>AI Summary</Text>
              <Text style={styles.aiSummaryText}>{news.aiSummary}</Text>
            </View>
          )}

          <View style={styles.body}>
            {bodyParagraphs.map((para, idx) => (
              <Text key={idx} style={styles.bodyText}>
                {para}
              </Text>
            ))}
            {news.contentHindi && (
              <>
                <View style={styles.divider} />
                {news.contentHindi.split('\n').filter(Boolean).map((para, idx) => (
                  <Text key={`hi-${idx}`} style={styles.bodyTextHindi}>
                    {para}
                  </Text>
                ))}
              </>
            )}
          </View>

          {news.tags && news.tags.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], marginTop: spacing[4] }}>
              {news.tags.map((tag) => (
                <View
                  key={tag}
                  style={{
                    backgroundColor: theme.bgSurface,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: 12,
                  }}
                >
                  <Text style={{ fontSize: 12, color: theme.textSecondary }}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {related && related.length > 0 && (
          <View style={{ marginTop: spacing[4], marginBottom: spacing[8] }}>
            <Text style={styles.relatedTitle}>Related News</Text>
            {related.map((item) => (
              <TouchableOpacity
                key={item._id}
                style={styles.relatedCard}
                onPress={() => router.push(`/news/${item.slug}` as any)}
              >
                {item.featuredImage?.url && (
                  <Image source={{ uri: item.featuredImage.url }} style={styles.relatedImage} />
                )}
                <View style={styles.relatedBody}>
                  <Text style={styles.relatedCategory}>{item.category}</Text>
                  <Text style={styles.relatedCardTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  )
}
