import { View, useWindowDimensions } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import { Pagination } from "react-native-reanimated-carousel";
import { useSharedValue } from "react-native-reanimated";
import { useTheme } from "@/lib/theme";
import CarouselSlide from "./carousel/CarouselSlide";
import { MOCK_BANNERS } from "../utils/mockData";
import { spacing, radius } from "@/constants/tokens";

const MAX_WIDTH = 800;

export default function TopNewsCarousel() {
  const { width: windowWidth } = useWindowDimensions();
  const progressValue = useSharedValue(0);
  const theme = useTheme();

  const carouselWidth = Math.min(windowWidth - spacing[4] * 2, MAX_WIDTH);
  const isSmallScreen = windowWidth < 600;
  const carouselHeight = isSmallScreen ? 210 : carouselWidth * 0.48;

  return (
    <View
      style={{
        alignItems: "center",
        marginBottom: spacing[4],
        marginTop: spacing[12],
      }}
    >
      <View style={{ width: carouselWidth }}>
        <Carousel
          width={carouselWidth}
          height={carouselHeight}
          data={MOCK_BANNERS}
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
            <CarouselSlide
              image={item.image}
              title={item.titleHindi}
              category={item.category}
            />
          )}
        />

        <Pagination.Basic
          progress={progressValue}
          data={MOCK_BANNERS}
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
