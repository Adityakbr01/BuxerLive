import { View, useWindowDimensions, ActivityIndicator, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import Carousel from "react-native-reanimated-carousel";
import { Pagination } from "react-native-reanimated-carousel";
import { useSharedValue } from "react-native-reanimated";
import { useTheme } from "@/lib/theme";
import CarouselSlide from "./carousel/CarouselSlide";
import { useFeaturedNewsQuery } from "../api/news";
import { spacing, radius } from "@/constants/tokens";

const MAX_WIDTH = 800;

export default function TopNewsCarousel() {
  const { width: windowWidth } = useWindowDimensions();
  const progressValue = useSharedValue(0);
  const theme = useTheme();
  const router = useRouter();

  const { data: featuredNews, isLoading } = useFeaturedNewsQuery();

  if (featuredNews) {
    console.log("💎 [CLIENT VERIFICATION] TopNewsCarousel - Banners received from Server:", featuredNews.map(item => ({ id: item._id, title: item.title, titleHindi: item.titleHindi })));
  }

  const carouselWidth = Math.min(windowWidth - spacing[4] * 2, MAX_WIDTH);
  const isSmallScreen = windowWidth < 600;
  const carouselHeight = isSmallScreen ? 210 : carouselWidth * 0.48;

  if (isLoading) {
    return (
      <View
        style={{
          width: carouselWidth,
          height: carouselHeight,
          justifyContent: "center",
          alignItems: "center",
          alignSelf: "center",
          marginBottom: spacing[4],
          marginTop: spacing[4],
        }}
      >
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  if (!featuredNews || featuredNews.length === 0) {
    return null;
  }

  return (
    <View
      style={{
        alignItems: "center",
        marginBottom: spacing[4],
        marginTop: spacing[4],
      }}
    >
      <View style={{ width: carouselWidth }}>
        <Carousel
          width={carouselWidth}
          height={carouselHeight}
          data={featuredNews}
          autoPlay
          loop
          autoPlayInterval={3500}
          mode="parallax"
          modeConfig={{
            parallaxScrollingScale: isSmallScreen ? 0.94 : 0.98,
            parallaxScrollingOffset: isSmallScreen ? 25 : 10,
          }}
          onProgressChange={(_, absoluteProgress) => {
            progressValue.value = absoluteProgress;
          }}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.9}
              style={{ flex: 1 }}
              onPress={() => router.push(`/news/${item.slug}` as any)}
            >
              <CarouselSlide
                image={item.featuredImage?.url || ""}
                title={item.titleHindi || item.title}
                category={item.category}
              />
            </TouchableOpacity>
          )}
        />

        <Pagination.Basic
          progress={progressValue}
          data={featuredNews}
          containerStyle={{ gap: 4, marginTop: 10 }}
          dotStyle={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: theme.neutral300,
          }}
          activeDotStyle={{
            width: 24,
            height: 8,
            borderRadius: 4,
            backgroundColor: theme.primary,
            overflow: "hidden",
          }}
        />
      </View>
    </View>
  );
}

