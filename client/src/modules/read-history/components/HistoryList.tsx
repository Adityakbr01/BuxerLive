import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useTheme } from "@/lib/theme";
import NewsCard from "@/modules/news/components/NewsCard";
import { hStyles } from "../styles/readHistory.styles";

interface HistoryListProps {
  historyList: any[];
  isLoading: boolean;
}

export default function HistoryList({ historyList, isLoading }: HistoryListProps) {
  const theme = useTheme();

  if (isLoading) {
    return <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />;
  }

  if (historyList?.length > 0) {
    return (
      <View style={{ paddingBottom: 20 }}>
        {historyList.map((histObj: any) => {
          const news = histObj.news;
          if (!news) return null;
          return (
            <View key={histObj._id}>
              <Text style={[hStyles.readAtText, { color: theme.textSecondary }]}>
                Padha gaya: {new Date(histObj.readAt).toLocaleString("en-IN", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Text>
              <NewsCard item={news} />
            </View>
          );
        })}
      </View>
    );
  }

  return (
    <View style={hStyles.emptyContainer}>
      <Text style={[hStyles.emptyText, { color: theme.textSecondary }]}>
        Aapne abhi koi khabar nahi padhi hai.
      </Text>
    </View>
  );
}
