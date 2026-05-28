import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useTheme } from "@/lib/theme";
import NewsCard from "@/modules/news/components/NewsCard";
import { sStyles } from "../styles/savedNews.styles";

interface SavedNewsListProps {
  savedList: any[];
  isLoading: boolean;
}

export default function SavedNewsList({ savedList, isLoading }: SavedNewsListProps) {
  const theme = useTheme();

  if (isLoading) {
    return <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />;
  }

  if (savedList?.length > 0) {
    return (
      <View style={{ paddingBottom: 20 }}>
        {savedList.map((item: any) => (
          <NewsCard key={item._id} item={item} />
        ))}
      </View>
    );
  }

  return (
    <View style={sStyles.emptyContainer}>
      <Text style={[sStyles.emptyText, { color: theme.textSecondary }]}>
        Aapne abhi koi khabar save nahi ki hai.
      </Text>
    </View>
  );
}
