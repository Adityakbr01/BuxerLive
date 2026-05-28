import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Switch,
  Image,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { fontSize, spacing, radius } from "@/constants/tokens";
import { useImageUpload } from "@/lib/hooks/useImageUpload";

const CATEGORIES = [
  "local",
  "crime",
  "politics",
  "education",
  "sports",
  "health",
  "employment",
  "weather",
  "accident",
  "development",
  "religion",
  "entertainment",
];

export default function ManageNews() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const isEditMode = !!id;

  // Form states
  const [title, setTitle] = useState("");
  const [titleHindi, setTitleHindi] = useState("");
  const [content, setContent] = useState("");
  const [contentHindi, setContentHindi] = useState("");
  const [category, setCategory] = useState("local");
  const [subcategory, setSubcategory] = useState("");
  const [area, setArea] = useState("");
  const [tagsStr, setTagsStr] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const imageUpload = useImageUpload();

  const [isPublished, setIsPublished] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isLiveBlog, setIsLiveBlog] = useState(false);

  // Fetch article if editing
  const { data: article, isLoading: isFetchLoading } = useQuery({
    queryKey: ["admin-news-detail", id],
    queryFn: async () => {
      const res = await api.get(`/news/${id}`);
      return res.data.data;
    },
    enabled: isEditMode,
  });

  // Prepopulate form if in edit mode
  useEffect(() => {
    if (isEditMode && article) {
      setTitle(article.title || "");
      setTitleHindi(article.titleHindi || "");
      setContent(article.content || "");
      setContentHindi(article.contentHindi || "");
      setCategory(article.category || "local");
      setSubcategory(article.subcategory || "");
      setArea(article.location?.area || "");
      setTagsStr(article.tags?.join(", ") || "");
      setImageUrl(article.featuredImage?.url || "");

      setIsPublished(article.isPublished || false);
      setIsBreaking(article.isBreaking || false);
      setIsFeatured(article.isFeatured || false);
      setIsLiveBlog(article.isLiveBlog || false);
    }
  }, [isEditMode, article]);

  // Mutations
  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      if (isEditMode) {
        const res = await api.put(`/admin/news/${id}`, data);
        return res.data;
      } else {
        const res = await api.post("/admin/news", data);
        return res.data;
      }
    },
    onSuccess: (res) => {
      Alert.alert("Success", res.message || "News article saved successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-news"] });
      queryClient.invalidateQueries({ queryKey: ["news"] });
      router.back();
    },
    onError: (err: any) => {
      Alert.alert("Error", err.response?.data?.message || err.message || "Failed to save article");
    },
  });

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert("Error", "English title/headline is required");
      return;
    }
    if (!content.trim()) {
      Alert.alert("Error", "News content details are required");
      return;
    }

    const payload = {
      title,
      titleHindi: titleHindi.trim() || undefined,
      content,
      contentHindi: contentHindi.trim() || undefined,
      category,
      subcategory: subcategory.trim() || undefined,
      tags: tagsStr.split(",").map((t) => t.trim()).filter((t) => t.length > 0),
      location: {
        district: "Buxar",
        area: area.trim() || undefined,
      },
      featuredImage: imageUrl.trim()
        ? {
            url: imageUrl.trim(),
            publicId: `img_${Date.now()}`,
          }
        : undefined,
      isPublished,
      isBreaking,
      isFeatured,
      isLiveBlog,
    };

    submitMutation.mutate(payload);
  };

  if (isEditMode && isFetchLoading) {
    return (
      <SafeScreen style={[styles.loadingContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {isEditMode ? "Edit News (बदलें)" : "Create News (लिखें)"}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Form Container */}
        <View style={[styles.formCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
          {/* Title English */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Headline / Title (English) *</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter news headline in English"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Title Hindi */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>मुख्य शीर्षक / हेडलाइन (हिन्दी)</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={titleHindi}
              onChangeText={setTitleHindi}
              placeholder="खबर का हिन्दी शीर्षक दर्ज करें"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Content English */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Content / Story (English) *</Text>
            <TextInput
              style={[styles.input, styles.textArea, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={content}
              onChangeText={setContent}
              placeholder="Write complete article details in English..."
              placeholderTextColor={theme.neutral500}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          {/* Content Hindi */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>खबर का विवरण / मुख्य बॉडी (हिन्दी)</Text>
            <TextInput
              style={[styles.input, styles.textArea, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={contentHindi}
              onChangeText={setContentHindi}
              placeholder="खबर की पूरी जानकारी हिन्दी में लिखें..."
              placeholderTextColor={theme.neutral500}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          {/* Category Dropdown */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Category (श्रेणी) *</Text>
            <View style={styles.categoryRow}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    category === cat && { backgroundColor: theme.primary },
                    { borderColor: theme.border },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      category === cat ? { color: "#FFF" } : { color: theme.textSecondary },
                    ]}
                  >
                    {cat.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Subcategory */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Subcategory (उपश्रेणी)</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={subcategory}
              onChangeText={setSubcategory}
              placeholder="e.g. government, road-safety"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Area Locality */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Locality / Area Name</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={area}
              onChangeText={setArea}
              placeholder="e.g. Chausa, Brahmpur, Dumraon"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Tags */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Tags (separated by comma)</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={tagsStr}
              onChangeText={setTagsStr}
              placeholder="e.g. bihar, monsoon, safety"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Featured Image */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Featured Image</Text>
            {imageUrl ? (
              <View style={styles.imagePreviewWrapper}>
                <Image source={{ uri: imageUrl }} style={styles.imagePreview} />
                <TouchableOpacity
                  style={styles.imageRemoveBtn}
                  onPress={() => setImageUrl("")}
                >
                  <Ionicons name="close-circle" size={24} color="#FF3B30" />
                </TouchableOpacity>
              </View>
            ) : null}
            <View style={styles.imageUploadRow}>
              <TouchableOpacity
                style={[styles.imageUploadBtn, { borderColor: theme.border }]}
                onPress={async () => {
                  const result = await imageUpload.pickAndUpload()
                  if (result?.url) setImageUrl(result.url)
                }}
                disabled={imageUpload.uploading}
              >
                {imageUpload.uploading ? (
                  <ActivityIndicator size="small" color={theme.primary} />
                ) : (
                  <>
                    <Ionicons name="image-outline" size={20} color={theme.primary} />
                    <Text style={[styles.imageUploadText, { color: theme.primary }]}>Upload</Text>
                  </>
                )}
              </TouchableOpacity>
              <TextInput
                style={[styles.input, styles.imageUrlInput, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
                value={imageUrl}
                onChangeText={setImageUrl}
                placeholder="Or paste URL..."
                placeholderTextColor={theme.neutral500}
              />
            </View>
            {imageUpload.error ? (
              <Text style={{ color: "#FF3B30", fontSize: fontSize.caption, marginTop: 4 }}>
                {imageUpload.error}
              </Text>
            ) : null}
          </View>

          {/* Configuration Switches */}
          <View style={styles.switchesBlock}>
            <View style={styles.switchItem}>
              <View>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Publish Instantly</Text>
                <Text style={{ fontSize: 10, color: theme.textSecondary }}>Make this article visible to public</Text>
              </View>
              <Switch value={isPublished} onValueChange={setIsPublished} />
            </View>

            <View style={styles.switchItem}>
              <View>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Breaking News</Text>
                <Text style={{ fontSize: 10, color: theme.textSecondary }}>Show in home breaking marquee ticker</Text>
              </View>
              <Switch value={isBreaking} onValueChange={setIsBreaking} />
            </View>

            <View style={styles.switchItem}>
              <View>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Featured Banner</Text>
                <Text style={{ fontSize: 10, color: theme.textSecondary }}>Display in top home hero carousel slider</Text>
              </View>
              <Switch value={isFeatured} onValueChange={setIsFeatured} />
            </View>

            <View style={styles.switchItem}>
              <View>
                <Text style={[styles.switchLabel, { color: theme.text }]}>Live Blog</Text>
                <Text style={{ fontSize: 10, color: theme.textSecondary }}>Enable live chronological updates feed</Text>
              </View>
              <Switch value={isLiveBlog} onValueChange={setIsLiveBlog} />
            </View>
          </View>

          {/* Save Button */}
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: theme.primary }]}
            onPress={handleSave}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.saveBtnText}>
                {isEditMode ? "Update Article (सुरक्षित करें)" : "Create Article (प्रकाशित करें)"}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    borderBottomWidth: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: fontSize.h4,
    fontWeight: "bold",
  },
  scrollContent: {
    padding: spacing[4],
  },
  formCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 20,
  },
  inputField: {
    marginBottom: spacing[4],
  },
  label: {
    fontSize: fontSize.caption,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    height: 40,
    paddingHorizontal: spacing[3],
    fontSize: fontSize.body,
  },
  textArea: {
    height: 120,
    paddingTop: 8,
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
  },
  catChip: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing[3],
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  catChipText: {
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  switchesBlock: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(0,0,0,0.15)",
    paddingTop: spacing[4],
    gap: spacing[4],
    marginBottom: spacing[4],
  },
  switchItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  switchLabel: {
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  saveBtn: {
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[4],
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  imagePreviewWrapper: {
    position: "relative",
    marginBottom: spacing[2],
  },
  imagePreview: {
    width: "100%",
    height: 180,
    borderRadius: radius.md,
    resizeMode: "cover",
  },
  imageRemoveBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 12,
  },
  imageUploadRow: {
    flexDirection: "row",
    gap: spacing[2],
    alignItems: "center",
  },
  imageUploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderRadius: radius.md,
    height: 40,
    paddingHorizontal: spacing[3],
    borderStyle: "dashed",
  },
  imageUploadText: {
    fontSize: fontSize.caption,
    fontWeight: "600",
  },
  imageUrlInput: {
    flex: 1,
  },
});
