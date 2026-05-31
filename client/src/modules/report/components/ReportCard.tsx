import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/report.styles";
import StatusBadge from "./StatusBadge";
import VerificationBadge from "./VerificationBadge";
import type { ReportListItem } from "../api/types";

interface ReportCardProps {
  item: ReportListItem;
}

export default function ReportCard({ item }: ReportCardProps) {
  const theme = useTheme();
  const router = useRouter();

  return (
    <Pressable
      style={({ pressed }) => [
        rStyles.card,
        { backgroundColor: theme.bgCard, borderColor: theme.border, borderWidth: 1 },
        pressed && { opacity: 0.92 },
      ]}
      onPress={() => router.push(`/citizen/reports/${item._id}` as any)}
    >
      {item.photos?.[0] && (
        <Image source={{ uri: item.photos[0] }} style={rStyles.cardImage} resizeMode="cover" />
      )}
      <View style={rStyles.cardHeader}>
        {item.author?.avatar && !item.isAnonymous ? (
          <Image source={{ uri: item.author.avatar }} style={rStyles.cardAvatar} />
        ) : (
          <View style={[rStyles.cardAvatar, { backgroundColor: theme.neutral200, alignItems: "center", justifyContent: "center" }]}>
            <Ionicons name="person" size={16} color={theme.textSecondary} />
          </View>
        )}
        <Text style={[rStyles.cardAuthor, { color: theme.text }]}>
          {item.isAnonymous ? "Anonymous" : item.author?.name || "Unknown"}
        </Text>
        <Text style={[rStyles.cardTime, { color: theme.textSecondary }]}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
      <Text style={[rStyles.cardTitle, { color: theme.text }]} numberOfLines={2}>
        {item.title}
      </Text>
      {item.description && (
        <Text style={[rStyles.cardDescription, { color: theme.textSecondary }]} numberOfLines={3}>
          {item.description}
        </Text>
      )}
      <View style={rStyles.cardMeta}>
        <StatusBadge status={item.status} />
        <VerificationBadge level={item.verificationLevel} />
      </View>
      <View style={[rStyles.row, rStyles.gap, { marginTop: 8 }]}>
        <View style={rStyles.row}>
          <Ionicons name="arrow-up" size={14} color={theme.textSecondary} />
          <Text style={[rStyles.cardMetaText, { color: theme.textSecondary }]}>{item.upvoteCount || 0}</Text>
        </View>
        <View style={rStyles.row}>
          <Ionicons name="chatbubble-outline" size={14} color={theme.textSecondary} />
          <Text style={[rStyles.cardMetaText, { color: theme.textSecondary }]}>{item.commentCount || 0}</Text>
        </View>
        {item.location?.placeName && (
          <View style={rStyles.row}>
            <Ionicons name="location-outline" size={14} color={theme.textSecondary} />
            <Text style={[rStyles.cardMetaText, { color: theme.textSecondary }]} numberOfLines={1}>
              {item.location.placeName}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
