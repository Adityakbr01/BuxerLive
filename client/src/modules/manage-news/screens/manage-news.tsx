import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { useImageUpload } from "@/lib/hooks/useImageUpload";
import { AlertModal } from "@/components/ui/Alert";
import { mStyles } from "../styles/manageNews.styles";
import { useArticle, useSaveArticle } from "../hooks/manageNews.hooks";
import NewsForm from "../components/NewsForm";

export default function ManageNews() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditMode = !!id;

  const [title, setTitle] = useState("");
  const [titleHindi, setTitleHindi] = useState("");
  const [content, setContent] = useState("");
  const [contentHindi, setContentHindi] = useState("");
  const [category, setCategory] = useState("local");
  const [subcategory, setSubcategory] = useState("");
  const [area, setArea] = useState("");
  const [tagsStr, setTagsStr] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [isPublished, setIsPublished] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isLiveBlog, setIsLiveBlog] = useState(false);

  const [alertProps, setAlertProps] = useState<any>(null);

  const imageUpload = useImageUpload();
  const { data: article, isLoading: isFetchLoading } = useArticle(id);
  const submitMutation = useSaveArticle(id, setAlertProps);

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

  const handleSave = () => {
    if (!title.trim()) {
      setAlertProps({ title: "Error", message: "English title/headline is required", type: "error" });
      return;
    }
    if (!content.trim()) {
      setAlertProps({ title: "Error", message: "News content details are required", type: "error" });
      return;
    }

    submitMutation.mutate({
      title,
      titleHindi: titleHindi.trim() || undefined,
      content,
      contentHindi: contentHindi.trim() || undefined,
      category,
      subcategory: subcategory.trim() || undefined,
      tags: tagsStr.split(",").map((t) => t.trim()).filter((t) => t.length > 0),
      location: { district: "Buxar", area: area.trim() || undefined },
      featuredImage: imageUrl.trim()
        ? { url: imageUrl.trim(), publicId: `img_${Date.now()}` }
        : undefined,
      isPublished, isBreaking, isFeatured, isLiveBlog,
    });
  };

  const handlePickImage = async () => {
    const result = await imageUpload.pickAndUpload();
    if (result?.url) setImageUrl(result.url);
  };

  if (isEditMode && isFetchLoading) {
    return (
      <SafeScreen style={[mStyles.loadingContainer, { backgroundColor: theme.bg }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[mStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={mStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[mStyles.headerTitle, { color: theme.text }]}>
          {isEditMode ? "Edit News (बदलें)" : "Create News (लिखें)"}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={mStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <NewsForm
          isEditMode={isEditMode}
          title={title} setTitle={setTitle}
          titleHindi={titleHindi} setTitleHindi={setTitleHindi}
          content={content} setContent={setContent}
          contentHindi={contentHindi} setContentHindi={setContentHindi}
          category={category} setCategory={setCategory}
          subcategory={subcategory} setSubcategory={setSubcategory}
          area={area} setArea={setArea}
          tagsStr={tagsStr} setTagsStr={setTagsStr}
          imageUrl={imageUrl} setImageUrl={setImageUrl}
          isPublished={isPublished} setIsPublished={setIsPublished}
          isBreaking={isBreaking} setIsBreaking={setIsBreaking}
          isFeatured={isFeatured} setIsFeatured={setIsFeatured}
          isLiveBlog={isLiveBlog} setIsLiveBlog={setIsLiveBlog}
          onPickImage={handlePickImage}
          isUploadingImage={imageUpload.uploading}
          imageUploadError={imageUpload.error || null}
          onSubmit={handleSave}
          isPending={submitMutation.isPending}
        />
      </ScrollView>

      <AlertModal
        visible={!!alertProps}
        title={alertProps?.title || ""}
        message={alertProps?.message || ""}
        type={alertProps?.type}
        actions={alertProps?.actions}
        onDismiss={() => setAlertProps(null)}
      />
    </SafeScreen>
  );
}
