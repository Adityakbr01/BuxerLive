import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import SafeScreen from "@/components/common/SafeScreen";
import { useTheme } from "@/lib/theme";
import TopNewsCarousel from "../components/TopNewsCarousel";
import NewsCard from "../components/NewsCard";
import CategoryChips from "../components/CategoryChips";
import FeedHeader from "../components/FeedHeader";
import BreakingMarquee from "../components/BreakingMarquee";
import PollCard from "../components/PollCard";
import HomeSkeleton from "../components/HomeSkeleton";
import { MOCK_BREAKING, MOCK_TRENDING, MOCK_NEWS, MOCK_POLLS } from "../utils/mockData";
import type { NewsCategory } from "../utils/types";
import { createStyles } from "../styles/homeFeed.styles";
import { LinearGradient } from "expo-linear-gradient";
import { fontSize, spacing, radius, colors } from "@/constants/tokens";

export default function HomeFeedScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCategoryLoading, setIsCategoryLoading] = useState(false);

  const filtered = selectedCategory
    ? MOCK_NEWS.filter((n) => n.category === selectedCategory)
    : MOCK_NEWS;

  const handleCategorySelect = (category: NewsCategory | null) => {
    setIsCategoryLoading(true);
    setSelectedCategory(category);
    // Simulate minor network/loading latency for premium visual shimmer feedback
    setTimeout(() => {
      setIsCategoryLoading(false);
    }, 450);
  };

  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await queryClient.invalidateQueries({ queryKey: ["news"] });
      await new Promise((r) => setTimeout(r, 1000));
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, queryClient]);

  return (
    <SafeScreen edges={["top", "left", "right"]}>
      {/* 1. Sticky Brand Header */}
      <FeedHeader
        notificationCount={3}
        onSearchPress={() => router.push("/search" as any)}
        onNotificationsPress={() => router.push("/notifications" as any)}
      />

      {/* 2. Scrolling Breaking News Ticker */}
      <BreakingMarquee
        items={MOCK_BREAKING}
        onPressItem={(slug) => router.push(`/news/${slug}` as any)}
      />

      <View style={localStyles.container}>
        <ScrollView
          style={localStyles.container}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
            />
          }
        >
          {/* Featured Hero Carousel Banner */}
          <TopNewsCarousel />

          {/* 3. Trending Today Section */}
          <View style={{ marginBottom: spacing[5] }}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>🔥 Trending Today</Text>
              <TouchableOpacity onPress={() => router.push("/news/trending" as any)}>
                <Text style={styles.sectionLink}>See all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.trendingScroll}
            >
              {MOCK_TRENDING.slice(0, 5).map((item, index) => (
                <TouchableOpacity
                  key={item._id}
                  style={styles.trendingCard}
                  onPress={() => router.push(`/news/${item.slug}` as any)}
                >
                  {/* Rank circle with metallic gradients */}
                  {index < 3 ? (
                    <LinearGradient
                      colors={
                        index === 0
                          ? ['#FFDF00', '#FFA500'] // Gold
                          : index === 1
                          ? ['#F0F0F0', '#B0B0B0'] // Silver
                          : ['#D2691E', '#8B4513'] // Bronze
                      }
                      style={styles.trendingRankBadge}
                    >
                      <Text style={styles.trendingRankText}>{index + 1}</Text>
                    </LinearGradient>
                  ) : (
                    <View style={[styles.trendingRankBadge, { backgroundColor: theme.primary }]}>
                      <Text style={styles.trendingRankText}>{index + 1}</Text>
                    </View>
                  )}

                  {/* Tiny Thumbnail */}
                  {item.featuredImage?.url && (
                    <Image source={{ uri: item.featuredImage.url }} style={styles.trendingImage} />
                  )}

                  {/* Card text content */}
                  <View style={styles.trendingContent}>
                    <Text style={[styles.trendingCardCategory, { color: theme.primary }]}>
                      {item.category}
                    </Text>
                    <Text
                      style={[styles.trendingCardTitle, { color: theme.text }]}
                      numberOfLines={2}
                    >
                      {item.titleHindi || item.title}
                    </Text>
                    <Text style={[styles.trendingCardViews, { color: theme.neutral500 }]}>
                      👁 {item.views ? item.views.toLocaleString("en-IN") : "1.2k"} views
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* 4. Horizontal Category Chips */}
          <CategoryChips
            selected={selectedCategory}
            onSelect={handleCategorySelect}
          />

          {/* 5. Vertical News Feed Stream */}
          {isCategoryLoading ? (
            <HomeSkeleton />
          ) : (
            <View style={{ paddingBottom: 24 }}>
              {filtered.map((item, idx) => (
                <React.Fragment key={item._id}>
                  <NewsCard item={item} />
                  {/* Interspersed Poll widget */}
                  {idx === 1 && MOCK_POLLS[0] && (
                    <PollCard poll={MOCK_POLLS[0]} />
                  )}
                </React.Fragment>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </SafeScreen>
  );
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
