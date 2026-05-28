import React from "react";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Toggle } from "@/components/ui/Toggle";
import { fontSize } from "@/constants/tokens";
import { mStyles } from "../styles/manageNews.styles";

const CATEGORIES = [
  "local", "crime", "politics", "education", "sports", "health",
  "employment", "weather", "accident", "development", "religion", "entertainment",
];

interface NewsFormProps {
  isEditMode: boolean;
  title: string; setTitle: (v: string) => void;
  titleHindi: string; setTitleHindi: (v: string) => void;
  content: string; setContent: (v: string) => void;
  contentHindi: string; setContentHindi: (v: string) => void;
  category: string; setCategory: (v: string) => void;
  subcategory: string; setSubcategory: (v: string) => void;
  area: string; setArea: (v: string) => void;
  tagsStr: string; setTagsStr: (v: string) => void;
  imageUrl: string; setImageUrl: (v: string) => void;
  isPublished: boolean; setIsPublished: (v: boolean) => void;
  isBreaking: boolean; setIsBreaking: (v: boolean) => void;
  isFeatured: boolean; setIsFeatured: (v: boolean) => void;
  isLiveBlog: boolean; setIsLiveBlog: (v: boolean) => void;
  onPickImage: () => void;
  isUploadingImage: boolean;
  imageUploadError: string | null;
  onSubmit: () => void;
  isPending: boolean;
}

export default function NewsForm({
  isEditMode, title, setTitle, titleHindi, setTitleHindi,
  content, setContent, contentHindi, setContentHindi,
  category, setCategory, subcategory, setSubcategory,
  area, setArea, tagsStr, setTagsStr,
  imageUrl, setImageUrl,
  isPublished, setIsPublished, isBreaking, setIsBreaking,
  isFeatured, setIsFeatured, isLiveBlog, setIsLiveBlog,
  onPickImage, isUploadingImage, imageUploadError,
  onSubmit, isPending,
}: NewsFormProps) {
  const theme = useTheme();

  return (
    <View style={[mStyles.formCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>Headline / Title (English) *</Text>
        <TextInput
          style={[mStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={title} onChangeText={setTitle}
          placeholder="Enter news headline in English"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>मुख्य शीर्षक / हेडलाइन (हिन्दी)</Text>
        <TextInput
          style={[mStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={titleHindi} onChangeText={setTitleHindi}
          placeholder="खबर का हिन्दी शीर्षक दर्ज करें"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>Content / Story (English) *</Text>
        <TextInput
          style={[mStyles.input, mStyles.textArea, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={content} onChangeText={setContent}
          placeholder="Write complete article details in English..."
          placeholderTextColor={theme.neutral500}
          multiline numberOfLines={6} textAlignVertical="top"
        />
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>खबर का विवरण / मुख्य बॉडी (हिन्दी)</Text>
        <TextInput
          style={[mStyles.input, mStyles.textArea, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={contentHindi} onChangeText={setContentHindi}
          placeholder="खबर की पूरी जानकारी हिन्दी में लिखें..."
          placeholderTextColor={theme.neutral500}
          multiline numberOfLines={6} textAlignVertical="top"
        />
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>Category (श्रेणी) *</Text>
        <View style={mStyles.categoryRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[mStyles.catChip, category === cat && { backgroundColor: theme.primary }, { borderColor: theme.border }]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[mStyles.catChipText, category === cat ? { color: "#FFF" } : { color: theme.textSecondary }]}>
                {cat.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>Subcategory (उपश्रेणी)</Text>
        <TextInput
          style={[mStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={subcategory} onChangeText={setSubcategory}
          placeholder="e.g. government, road-safety"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>Locality / Area Name</Text>
        <TextInput
          style={[mStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={area} onChangeText={setArea}
          placeholder="e.g. Chausa, Brahmpur, Dumraon"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>Tags (separated by comma)</Text>
        <TextInput
          style={[mStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={tagsStr} onChangeText={setTagsStr}
          placeholder="e.g. bihar, monsoon, safety"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={mStyles.inputField}>
        <Text style={[mStyles.label, { color: theme.text }]}>Featured Image</Text>
        {imageUrl ? (
          <View style={mStyles.imagePreviewWrapper}>
            <Image source={{ uri: imageUrl }} style={mStyles.imagePreview} onError={() => setImageUrl("")} />
            <TouchableOpacity style={mStyles.imageRemoveBtn} onPress={() => setImageUrl("")}>
              <Ionicons name="close-circle" size={24} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={[mStyles.imageUploadBtn, { borderColor: theme.border }]}
            onPress={onPickImage}
            disabled={isUploadingImage}
          >
            {isUploadingImage ? (
              <ActivityIndicator size="small" color={theme.primary} />
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={28} color={theme.primary} />
                <Text style={[mStyles.imageUploadText, { color: theme.primary, marginTop: 4 }]}>Upload Image</Text>
                <Text style={{ fontSize: fontSize.caption, color: theme.textSecondary }}>JPG, PNG, WebP</Text>
              </>
            )}
          </TouchableOpacity>
        )}
        {imageUploadError && (
          <Text style={{ color: "#FF3B30", fontSize: fontSize.caption, marginTop: 4 }}>{imageUploadError}</Text>
        )}
      </View>

      <View style={mStyles.switchesBlock}>
        {[{ l: "Publish Instantly", d: "Make this article visible to public", v: isPublished, s: setIsPublished },
          { l: "Breaking News", d: "Show in home breaking marquee ticker", v: isBreaking, s: setIsBreaking },
          { l: "Featured Banner", d: "Display in top home hero carousel slider", v: isFeatured, s: setIsFeatured },
          { l: "Live Blog", d: "Enable live chronological updates feed", v: isLiveBlog, s: setIsLiveBlog },
        ].map((sw) => (
          <View key={sw.l} style={mStyles.switchItem}>
            <View>
              <Text style={[mStyles.switchLabel, { color: theme.text }]}>{sw.l}</Text>
              <Text style={{ fontSize: 10, color: theme.textSecondary }}>{sw.d}</Text>
            </View>
            <Toggle value={sw.v} onValueChange={sw.s} />
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[mStyles.saveBtn, { backgroundColor: theme.primary }]}
        onPress={onSubmit}
        disabled={isPending}
      >
        {isPending ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={mStyles.saveBtnText}>
            {isEditMode ? "Update Article (सुरक्षित करें)" : "Create Article (प्रकाशित करें)"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
