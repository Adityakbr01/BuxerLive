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
import { useQueryClient, useQuery } from "@tanstack/react-query";
import SafeScreen from "@/components/common/SafeScreen";
import { useTheme } from "@/lib/theme";
import TopNewsCarousel from "../components/TopNewsCarousel";
import NewsCard from "../components/NewsCard";
import CategoryChips from "../components/CategoryChips";
import FeedHeader from "../components/FeedHeader";
import BreakingMarquee from "../components/BreakingMarquee";
import PollCard from "../components/PollCard";
import HomeSkeleton from "../components/HomeSkeleton";
import type { NewsCategory } from "../utils/types";
import { createStyles } from "../styles/homeFeed.styles";
import { LinearGradient } from "expo-linear-gradient";
import { fontSize, spacing, radius, colors } from "@/constants/tokens";
import { useNewsFeedQuery, useBreakingNewsQuery, useTrendingNewsQuery, useNewsByCategoryQuery } from "../api/news";
import api from "@/lib/api";

export default function HomeFeedScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const router = useRouter();
  const queryClient = useQueryClient();
  
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCategoryLoading, setIsCategoryLoading] = useState(false);

  // Queries
  const { data: breakingRes, isLoading: isBreakingLoading } = useBreakingNewsQuery();
  const { data: trendingRes, isLoading: isTrendingLoading } = useTrendingNewsQuery();
  const { data: feedRes, isLoading: isFeedLoading } = useNewsFeedQuery();
  const { data: catRes, isLoading: isCatLoading } = useNewsByCategoryQuery(selectedCategory);

  const { data: activePolls } = useQuery({
    queryKey: ["polls", "active"],
    queryFn: async () => {
      const res = await api.get("/polls/active");
      return res.data.data || [];
    },
  });

  const breakingList = breakingRes || [];
  const trendingList = trendingRes || [];
  const feedList = selectedCategory
    ? (catRes?.items || [])
    : (feedRes?.items || []);
  const pollItem = activePolls && activePolls.length > 0 ? activePolls[0] : undefined;

  if (breakingRes) {
    console.log("🔥 [CLIENT VERIFICATION] HomeFeedScreen - Breaking news received from Server:", breakingRes.map(item => ({ id: item._id, title: item.title })));
  }
  if (trendingRes) {
    console.log("📈 [CLIENT VERIFICATION] HomeFeedScreen - Trending news received from Server:", trendingRes.map(item => ({ id: item._id, title: item.title })));
  }
  if (feedRes?.items) {
    console.log("📰 [CLIENT VERIFICATION] HomeFeedScreen - Main Feed news received from Server:", feedRes.items.map(item => ({ id: item._id, title: item.title })));
  }
  if (catRes?.items && selectedCategory) {
    console.log(`🏷️ [CLIENT VERIFICATION] HomeFeedScreen - Category [${selectedCategory}] news received from Server:`, catRes.items.map(item => ({ id: item._id, title: item.title })));
  }
  if (activePolls) {
    console.log("🗳️ [CLIENT VERIFICATION] HomeFeedScreen - Active Polls received from Server:", activePolls.map((item: any) => ({ id: item._id, question: item.question })));
  }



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
      await queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
      await new Promise((r) => setTimeout(r, 1000));
    } finally {
      setIsRefreshing(false);
    }
  }, [isRefreshing, queryClient]);

  const showSkeleton = isCategoryLoading || isFeedLoading || (selectedCategory && isCatLoading);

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
        items={breakingList}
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
              {trendingList.slice(0, 5).map((item, index) => (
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
          {showSkeleton ? (
            <HomeSkeleton />
          ) : (
            <View style={{ paddingBottom: 24 }}>
              {feedList.map((item, idx) => (
                <React.Fragment key={item._id}>
                  <NewsCard item={item} />
                  {/* Interspersed Poll widget */}
                  {idx === 1 && pollItem && (
                    <PollCard poll={pollItem} />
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
