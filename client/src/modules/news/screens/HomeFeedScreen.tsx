import SafeScreen from "@/components/common/SafeScreen";
import { spacing } from "@/constants/tokens";
import api from "@/lib/api";
import { useTheme } from "@/lib/theme";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import {
  useBreakingNewsQuery,
  useNewsByCategoryQuery,
  useNewsFeedQuery,
  useTrendingNewsQuery,
} from "../api/news";
import BreakingMarquee from "../components/BreakingMarquee";
import CategoryChips from "../components/CategoryChips";
import FeedHeader from "../components/FeedHeader";
import HomeSkeleton from "../components/HomeSkeleton";
import NewsBannerAd from "../components/BannerAd";
import NewsCard from "../components/NewsCard";
import PollCard from "../components/PollCard";
import TopNewsCarousel from "../components/TopNewsCarousel";
import { createStyles } from "../styles/homeFeed.styles";
import type { NewsCategory, NewsItem } from "../utils/types";

type FeedRow =
  | { type: "news"; key: string; item: NewsItem; index: number }
  | { type: "ad"; key: string }
  | { type: "poll"; key: string };

export default function HomeFeedScreen() {
  const theme = useTheme();
  const styles = createStyles(theme);
  const router = useRouter();
  const queryClient = useQueryClient();

  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isCategoryLoading, setIsCategoryLoading] = useState(false);

  const { data: breakingRes } = useBreakingNewsQuery();
  const { data: trendingRes } = useTrendingNewsQuery();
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
  const feedList = selectedCategory ? catRes?.items || [] : feedRes?.items || [];
  const pollItem = activePolls && activePolls.length > 0 ? activePolls[0] : undefined;
  const showSkeleton = Boolean(isCategoryLoading || isFeedLoading || (selectedCategory && isCatLoading));

  const feedRows = useMemo<FeedRow[]>(() => {
    const rows: FeedRow[] = [];

    feedList.forEach((item, index) => {
      rows.push({ type: "news", key: `news-${item._id}`, item, index });

      const shouldInsertAd = __DEV__ ? index === 1 : (index + 1) % 2 === 0;

      if (shouldInsertAd) {
        rows.push({ type: "ad", key: `ad-after-${item._id}` });
      }

      if (index === 1 && pollItem) {
        rows.push({ type: "poll", key: "poll-active" });
      }
    });

    return rows;
  }, [feedList, pollItem]);

  const handleCategorySelect = (category: NewsCategory | null) => {
    setIsCategoryLoading(true);
    setSelectedCategory(category);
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

  return (
    <SafeScreen edges={["top", "left", "right"]}>
      <FeedHeader
        notificationCount={3}
        onSearchPress={() => router.push("/search" as any)}
        onNotificationsPress={() => router.push("/notifications" as any)}
      />

      <BreakingMarquee
        items={breakingList}
        onPressItem={(slug) => router.push(`/news/${slug}` as any)}
      />

      <View style={localStyles.container}>
        <FlatList
          style={localStyles.container}
          data={showSkeleton ? [] : feedRows}
          keyExtractor={(item) => item.key}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={false}
          initialNumToRender={5}
          maxToRenderPerBatch={4}
          windowSize={7}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={theme.primary}
            />
          }
          ListHeaderComponent={
            <>
              <TopNewsCarousel />

              <View style={{ marginBottom: spacing[5] }}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Trending Today</Text>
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
                      {index < 3 ? (
                        <LinearGradient
                          colors={
                            index === 0
                              ? ["#FFDF00", "#FFA500"]
                              : index === 1
                              ? ["#F0F0F0", "#B0B0B0"]
                              : ["#D2691E", "#8B4513"]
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

                      {item.featuredImage?.url && (
                        <Image source={{ uri: item.featuredImage.url }} style={styles.trendingImage} />
                      )}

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
                          {item.views ? item.views.toLocaleString("en-IN") : "1.2k"} views
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>

              <CategoryChips selected={selectedCategory} onSelect={handleCategorySelect} />
            </>
          }
          ListEmptyComponent={showSkeleton ? <HomeSkeleton /> : null}
          renderItem={({ item }) => {
            if (item.type === "ad") {
              return <NewsBannerAd />;
            }

            if (item.type === "poll") {
              return pollItem ? <PollCard poll={pollItem} /> : null;
            }

            return <NewsCard item={item.item} />;
          }}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      </View>
    </SafeScreen>
  );
}

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
