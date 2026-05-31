import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Toggle } from "@/components/ui/Toggle";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { mStyles } from "../styles/management.styles";
import {
  useAdminNews,
  useTogglePublish,
  useToggleBreaking,
  useToggleFeatured,
  useDeleteNews,
} from "../hooks/management.hooks";
import EmptyList from "./EmptyList";

interface NewsPanelProps {
  search: string;
  onSearchChange: (v: string) => void;
}

export default function NewsPanel({ search, onSearchChange }: NewsPanelProps) {
  const theme = useTheme();
  const router = useRouter();
  const { data: newsList, isLoading } = useAdminNews(search);
  const togglePublish = useTogglePublish();
  const toggleBreaking = useToggleBreaking();
  const toggleFeatured = useToggleFeatured();
  const deleteNews = useDeleteNews();

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const renderItem = ({ item }: { item: any }) => (
    <View style={[mStyles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={mStyles.cardHeader}>
        <Text style={[mStyles.cardTitle, { color: theme.text }]} numberOfLines={2}>
          {item.titleHindi || item.title}
        </Text>
        <Text style={{ fontSize: 11, color: theme.primary, fontWeight: "600" }}>
          {item.category?.toUpperCase()}
        </Text>
      </View>
      <Text style={{ fontSize: 12, color: theme.textSecondary, marginTop: 4 }}>
        👁️ Views: {item.views} | 📅 Created: {new Date(item.createdAt).toLocaleDateString()}
      </Text>

      <View style={mStyles.switchRowContainer}>
        <View style={mStyles.switchItem}>
          <Text style={[mStyles.switchLabel, { color: theme.text }]}>Publish</Text>
          <Toggle value={item.isPublished} onValueChange={() => togglePublish.mutate(item._id)} />
        </View>
        <View style={mStyles.switchItem}>
          <Text style={[mStyles.switchLabel, { color: theme.text }]}>Breaking</Text>
          <Toggle value={item.isBreaking} onValueChange={() => toggleBreaking.mutate(item._id)} />
        </View>
        <View style={mStyles.switchItem}>
          <Text style={[mStyles.switchLabel, { color: theme.text }]}>Featured</Text>
          <Toggle value={item.isFeatured} onValueChange={() => toggleFeatured.mutate(item._id)} />
        </View>
      </View>

      <View style={mStyles.actionsRow}>
        <TouchableOpacity
          onPress={() => router.push(`/manage-news?id=${item._id}` as any)}
          style={[mStyles.actionBtnText, { borderColor: theme.border }]}
        >
          <Text style={{ color: theme.primary, fontWeight: "600", fontSize: 12 }}>Edit (बदलें)</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setDeleteId(item._id)}
          style={[mStyles.actionBtnText, { borderColor: theme.border }]}
        >
          <Ionicons name="trash" color={theme.error} size={16} />
        </TouchableOpacity>
      </View>
    </View>
  );

  if (isLoading) {
    return <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />;
  }

  return (
    <>
      <FlatList
        data={newsList}
        renderItem={renderItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={mStyles.listContent}
        ListEmptyComponent={<EmptyList text="No news articles found." theme={theme} />}
      />

      <ConfirmDialog
        visible={!!deleteId}
        title="Delete News Article"
        message="Are you sure you want to permanently delete this news article? This action cannot be undone."
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (deleteId) deleteNews.mutate(deleteId);
          setDeleteId(null);
        }}
        onCancel={() => setDeleteId(null)}
      />
    </>
  );
}
