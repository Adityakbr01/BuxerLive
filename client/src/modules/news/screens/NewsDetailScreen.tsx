import { useEffect, useRef, useState } from 'react'
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert } from 'react-native'
import { useRouter, useLocalSearchParams } from 'expo-router'
import { useTheme } from '@/lib/theme'
import { useAuthStore } from '@/store/authStore'
import { useNewsBySlugQuery, useRelatedNewsQuery, useViewNewsMutation, useLikeNewsMutation, useSaveNewsMutation, useShareNewsMutation } from '../api/news'
import { createStyles } from '../styles/newsDetail.styles'
import { spacing } from '@/constants/tokens'
import * as Speech from 'expo-speech'
import { CommentsSheet, type CommentsSheetRef } from '../components/CommentsSheet'

export default function NewsDetailScreen() {
  const theme = useTheme()
  const styles = createStyles(theme)
  const router = useRouter()
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const tracked = useRef(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  const { data: news, isLoading } = useNewsBySlugQuery(slug ?? '')
  const { data: related } = useRelatedNewsQuery(news?._id ?? '')
  const viewMutation = useViewNewsMutation()
  const likeMutation = useLikeNewsMutation()
  const saveMutation = useSaveNewsMutation()
  const shareMutation = useShareNewsMutation()

  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechRate, setSpeechRate] = useState(1.0)
  const commentsSheetRef = useRef<CommentsSheetRef>(null)

  useEffect(() => {
    if (news?._id && !tracked.current && isAuthenticated) {
      tracked.current = true
      viewMutation.mutate(news._id)
    }
  }, [news?._id, isAuthenticated])

  const promptLogin = () => {
    Alert.alert("Login Required", "Please login to perform this action", [
      { text: "Cancel", style: "cancel" },
      { text: "Login", onPress: () => router.push("/(auth)/login" as any) },
    ]);
  };

  useEffect(() => {
    return () => {
      Speech.stop()
    }
  }, [])

  const startSpeaking = () => {
    if (isSpeaking) {
      Speech.stop()
      setIsSpeaking(false)
      return;
    }

    if (!news) return;

    // Prefer Hindi elements, fallback to English
    const textToRead = news.titleHindi 
      ? `${news.titleHindi}। ${news.aiSummary || news.contentHindi || news.content}` 
      : `${news.title}। ${news.aiSummary || news.content}`;

    setIsSpeaking(true)
    Speech.speak(textToRead, {
      language: 'hi-IN',
      rate: speechRate,
      onDone: () => setIsSpeaking(false),
      onStopped: () => setIsSpeaking(false),
      onError: () => {
        setIsSpeaking(false)
        Alert.alert('Error', 'Failed to play news audio.')
      }
    })
  };

  const changeRate = () => {
    let nextRate = 1.0
    if (speechRate === 1.0) nextRate = 1.25
    else if (speechRate === 1.25) nextRate = 1.5
    else if (speechRate === 1.5) nextRate = 1.75
    else if (speechRate === 1.75) nextRate = 2.0

    setSpeechRate(nextRate)

    if (isSpeaking && news) {
      Speech.stop()
      setTimeout(() => {
        const textToRead = news.titleHindi 
          ? `${news.titleHindi}। ${news.aiSummary || news.contentHindi || news.content}` 
          : `${news.title}। ${news.aiSummary || news.content}`;
        Speech.speak(textToRead, {
          language: 'hi-IN',
          rate: nextRate,
          onDone: () => setIsSpeaking(false),
          onStopped: () => setIsSpeaking(false),
          onError: () => setIsSpeaking(false),
        })
      }, 100)
    }
  };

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
              onPress={() => {
                if (!isAuthenticated) {
                  promptLogin();
                  return;
                }
                likeMutation.mutate(news._id);
              }}
            >
              <Text style={{ fontSize: 16 }}>{news.isLiked ? '❤️' : '🤍'}</Text>
              <Text style={[styles.actionText, news.isLiked && styles.actionTextActive]}>
                {news.likes}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                if (!isAuthenticated) {
                  promptLogin();
                  return;
                }
                saveMutation.mutate(news._id);
              }}
            >
              <Text style={{ fontSize: 16 }}>{news.isSaved ? '🔖' : '🏷️'}</Text>
              <Text style={[styles.actionText, news.isSaved && styles.actionTextActive]}>
                {news.isSaved ? 'Saved' : 'Save'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                if (isAuthenticated) {
                  shareMutation.mutate(news._id);
                }
                Alert.alert("Shared", "News shared successfully! Coins rewarded.");
              }}
            >
              <Text style={{ fontSize: 16 }}>↗️</Text>
              <Text style={styles.actionText}>Share</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => commentsSheetRef.current?.present()}
            >
              <Text style={{ fontSize: 16 }}>💬</Text>
              <Text style={styles.actionText}>{news.comments}</Text>
            </TouchableOpacity>
          </View>

          {/* TTS Audio Player Bar */}
          <View style={styles.audioPlayerCard}>
            <TouchableOpacity style={styles.audioPlayBtn} onPress={startSpeaking}>
              <Text style={{ color: "#FFF", fontWeight: "bold" }}>
                {isSpeaking ? "⏸ Stop Reading (रोकें)" : "🔊 Listen News (सुनें)"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.audioRateBtn} onPress={changeRate}>
              <Text style={{ color: theme.text, fontSize: 12, fontWeight: "bold" }}>
                Speed: {speechRate}x
              </Text>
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

      {/* Mount Comments bottom sheet */}
      <CommentsSheet ref={commentsSheetRef} newsId={news._id} />
    </View>
  )
}
