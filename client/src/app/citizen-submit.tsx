import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft01Icon,
  Camera01Icon,
} from "@hugeicons/core-free-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { fontSize, spacing, radius } from "@/constants/tokens";

const MOCK_NEWS_IMAGES = [
  "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&auto=format&fit=crop", // Newspaper
  "https://images.unsplash.com/photo-1495020689067-958852a6565d?w=600&auto=format&fit=crop", // News writer
  "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop", // Bihar building/construction
]

export default function CitizenSubmitScreen() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("local");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);

  // Fetch my submissions
  const { data: submissions, isLoading: isListLoading } = useQuery({
    queryKey: ["my-submissions"],
    queryFn: async () => {
      const res = await api.get("/citizen/my-submissions");
      return res.data.data || [];
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post("/citizen/submit", data);
      return res.data;
    },
    onSuccess: (res) => {
      Alert.alert("Success", res.message || "News tip submitted successfully!");
      setTitle("");
      setDescription("");
      setArea("");
      setAttachedImage(null);
      queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || "Failed to submit tip";
      Alert.alert("Error", msg);
    },
  });

  const handlePickMockImage = () => {
    // Cycle/pick random mock image to simulate camera roll
    const idx = Math.floor(Math.random() * MOCK_NEWS_IMAGES.length);
    setAttachedImage(MOCK_NEWS_IMAGES[idx] || null);
    Alert.alert("Image Attached", "Mock news photo has been successfully attached.");
  };

  const handleSubmit = () => {
    if (!title.trim() || title.length < 5) {
      Alert.alert("Error", "Please enter a descriptive title (min 5 chars).");
      return;
    }
    if (!description.trim() || description.length < 15) {
      Alert.alert("Error", "Please enter full details of the event (min 15 chars).");
      return;
    }

    submitMutation.mutate({
      title,
      description,
      category,
      location: {
        district: "Buxar",
        area: area.trim() || undefined,
      },
      images: attachedImage ? [attachedImage] : [],
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "approved":
      case "published":
        return { color: theme.success, bg: theme.success + "20" };
      case "rejected":
        return { color: theme.error, bg: theme.error + "20" };
      default:
        return { color: theme.warning, bg: theme.warning + "20" };
    }
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Khabar Bhejo (Citizen Journalism)</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View style={[styles.infoBanner, { backgroundColor: theme.primary + "1A", borderColor: theme.primary }]}>
          <Text style={[styles.infoTitle, { color: theme.primary }]}>Apni Awaaz Uthayein! 📣</Text>
          <Text style={[styles.infoText, { color: theme.textSecondary }]}>
            Buxar ke kisi incident, development ya issue ki details bhejein. Admin team verification ke baad ise platform par publish karegi.
            Approved khabar par milenge **🪙 75 coins (₹7.5)**!
          </Text>
        </View>

        {/* Input Form */}
        <View style={[styles.formCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Khabar ki Title / Headline *</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={title}
              onChangeText={setTitle}
              placeholder="Headline likhein (max 100 chars)"
              placeholderTextColor={theme.neutral500}
              maxLength={100}
            />
          </View>

          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Khabar ki Details *</Text>
            <TextInput
              style={[styles.input, styles.textArea, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Khabar ki puri jaankari likhein (kya, kab aur kahan hua?)"
              placeholderTextColor={theme.neutral500}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Locality / Area Name</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={area}
              onChangeText={setArea}
              placeholder="e.g. Chausa, Dumraon, Sadar"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Category Select */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Category</Text>
            <View style={styles.categoryRow}>
              {["local", "crime", "development", "accident"].map((cat) => (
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

          {/* Media attachment */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Photo Attach Karein</Text>
            <View style={styles.mediaRow}>
              <TouchableOpacity
                style={[styles.cameraBtn, { borderColor: theme.border, backgroundColor: theme.bgSurface }]}
                onPress={handlePickMockImage}
              >
                <HugeiconsIcon icon={Camera01Icon} color={theme.textSecondary} size={24} />
                <Text style={[styles.cameraText, { color: theme.textSecondary }]}>Add Photo</Text>
              </TouchableOpacity>

              {attachedImage && (
                <View style={styles.attachedImageContainer}>
                  <Image source={{ uri: attachedImage }} style={styles.attachedImage} />
                  <TouchableOpacity
                    style={styles.removeImageBtn}
                    onPress={() => setAttachedImage(null)}
                  >
                    <Text style={{ color: "#FFF", fontWeight: "bold" }}>×</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>

          {/* Submit button */}
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: theme.primary }]}
            onPress={handleSubmit}
            disabled={submitMutation.isPending}
          >
            {submitMutation.isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.submitBtnText}>Submit Khabar</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* History of Submissions */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Aapki Bheji Gayi Khabarein</Text>

        {isListLoading ? (
          <ActivityIndicator color={theme.primary} />
        ) : submissions?.length > 0 ? (
          submissions.map((sub: any) => {
            const stStyle = getStatusStyle(sub.status);
            return (
              <View
                key={sub._id}
                style={[styles.subItem, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
              >
                <View style={styles.subItemHeader}>
                  <Text style={[styles.subTitle, { color: theme.text }]} numberOfLines={1}>
                    {sub.title}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: stStyle.bg }]}>
                    <Text style={[styles.statusText, { color: stStyle.color }]}>
                      {sub.status.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.subDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                  {sub.description}
                </Text>
                <Text style={[styles.subDate, { color: theme.neutral500 }]}>
                  Submitted: {new Date(sub.createdAt).toLocaleDateString("en-IN")}
                </Text>
                {sub.reviewNote && (
                  <View style={[styles.noteContainer, { backgroundColor: theme.bgSurface }]}>
                    <Text style={[styles.noteText, { color: theme.textSecondary }]}>
                      Feedback: {sub.reviewNote}
                    </Text>
                  </View>
                )}
              </View>
            );
          })
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Aapne abhi koi news tip submit nahi ki hai.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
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
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    padding: spacing[4],
  },
  infoBanner: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
  },
  infoTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
  },
  infoText: {
    fontSize: fontSize.bodySm,
    marginTop: 6,
    lineHeight: 18,
  },
  formCard: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[4],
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
    height: 100,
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
  mediaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  cameraBtn: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  cameraText: {
    fontSize: 10,
    fontWeight: "600",
    marginTop: 4,
  },
  attachedImageContainer: {
    width: 80,
    height: 80,
    position: "relative",
  },
  attachedImage: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
  },
  removeImageBtn: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "rgba(0,0,0,0.6)",
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtn: {
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[2],
  },
  submitBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: fontSize.bodyLg,
    fontWeight: "bold",
    marginTop: spacing[4],
    marginBottom: spacing[2],
  },
  subItem: {
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing[3],
  },
  subItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  subTitle: {
    fontSize: fontSize.body,
    fontWeight: "bold",
    flex: 1,
    marginRight: 10,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  statusText: {
    fontSize: 8,
    fontWeight: "bold",
  },
  subDesc: {
    fontSize: fontSize.bodySm,
    marginVertical: 6,
    lineHeight: 18,
  },
  subDate: {
    fontSize: fontSize.tiny,
  },
  noteContainer: {
    padding: spacing[2],
    borderRadius: radius.sm,
    marginTop: 8,
  },
  noteText: {
    fontSize: fontSize.tiny,
    fontStyle: "italic",
  },
  emptyContainer: {
    padding: spacing[5],
    alignItems: "center",
  },
  emptyText: {
    fontSize: fontSize.bodySm,
    textAlign: "center",
  },
});
