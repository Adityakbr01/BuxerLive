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
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft01Icon, PlusSignIcon, Delete01Icon } from "@hugeicons/core-free-icons";
import { fontSize, spacing, radius } from "@/constants/tokens";

interface PollOptionInput {
  text: string;
  textHindi: string;
}

export default function ManagePoll() {
  const theme = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [question, setQuestion] = useState("");
  const [questionHindi, setQuestionHindi] = useState("");
  const [options, setOptions] = useState<PollOptionInput[]>([
    { text: "", textHindi: "" },
    { text: "", textHindi: "" },
  ]);
  const [expiryDays, setExpiryDays] = useState("3");

  const addOptionField = () => {
    if (options.length >= 6) {
      Alert.alert("Limit Reached", "Max 6 options are allowed");
      return;
    }
    setOptions([...options, { text: "", textHindi: "" }]);
  };

  const removeOptionField = (index: number) => {
    if (options.length <= 2) {
      Alert.alert("Limit Reached", "At least 2 options are required");
      return;
    }
    setOptions(options.filter((_, idx) => idx !== index));
  };

  const updateOptionText = (index: number, val: string, field: "text" | "textHindi") => {
    const updated = [...options];
    updated[index]![field] = val;
    setOptions(updated);
  };

  // Mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post("/admin/polls", data);
      return res.data;
    },
    onSuccess: (res) => {
      Alert.alert("Success", res.message || "Poll created successfully!");
      queryClient.invalidateQueries({ queryKey: ["admin-polls"] });
      queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
      router.back();
    },
    onError: (err: any) => {
      Alert.alert("Error", err.response?.data?.message || err.message || "Failed to create poll");
    },
  });

  const handleCreate = () => {
    if (!question.trim()) {
      Alert.alert("Error", "Question in English is required");
      return;
    }

    // Filter valid options
    const validOptions = options.map((o) => ({
      text: o.text.trim(),
      textHindi: o.textHindi.trim() || undefined,
    }));

    // Check if at least two options are typed
    const filledOptions = validOptions.filter((o) => o.text.length > 0);
    if (filledOptions.length < 2) {
      Alert.alert("Error", "Please fill out at least 2 options");
      return;
    }

    const days = parseInt(expiryDays, 10) || 3;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);

    const payload = {
      question,
      questionHindi: questionHindi.trim() || undefined,
      options: filledOptions,
      expiresAt,
    };

    createMutation.mutate(payload);
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <HugeiconsIcon icon={ArrowLeft01Icon} color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.text }]}>Create Poll (पोल बनाएं)</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.formCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
          {/* Question English */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Poll Question (English) *</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={question}
              onChangeText={setQuestion}
              placeholder="e.g. Should Buxar get a new public park?"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Question Hindi */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>मुख्य सवाल (हिन्दी)</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={questionHindi}
              onChangeText={setQuestionHindi}
              placeholder="उदाहरण: क्या बक्सर में नया पब्लिक पार्क बनना चाहिए?"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Expiry config */}
          <View style={styles.inputField}>
            <Text style={[styles.label, { color: theme.text }]}>Active Duration (in days)</Text>
            <TextInput
              style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
              value={expiryDays}
              onChangeText={setExpiryDays}
              placeholder="3"
              keyboardType="number-pad"
              placeholderTextColor={theme.neutral500}
            />
          </View>

          {/* Options Header */}
          <View style={styles.optionsHeader}>
            <Text style={[styles.label, { color: theme.text, marginBottom: 0 }]}>Poll Options *</Text>
            <TouchableOpacity
              onPress={addOptionField}
              style={[styles.addBtn, { backgroundColor: theme.primary + "1A" }]}
            >
              <HugeiconsIcon icon={PlusSignIcon} color={theme.primary} size={14} />
              <Text style={{ color: theme.primary, fontSize: 11, fontWeight: "bold", marginLeft: 4 }}>Add Option</Text>
            </TouchableOpacity>
          </View>

          {/* Options Fields */}
          {options.map((opt, idx) => (
            <View key={idx} style={[styles.optionContainer, { borderColor: theme.border }]}>
              <View style={styles.optionHeaderRow}>
                <Text style={{ fontSize: 12, fontWeight: "bold", color: theme.textSecondary }}>Option #{idx + 1}</Text>
                {options.length > 2 && (
                  <TouchableOpacity onPress={() => removeOptionField(idx)}>
                    <HugeiconsIcon icon={Delete01Icon} color={theme.error} size={16} />
                  </TouchableOpacity>
                )}
              </View>
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface, marginBottom: 8 }]}
                value={opt.text}
                onChangeText={(val) => updateOptionText(idx, val, "text")}
                placeholder="Option in English"
                placeholderTextColor={theme.neutral500}
              />
              <TextInput
                style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
                value={opt.textHindi}
                onChangeText={(val) => updateOptionText(idx, val, "textHindi")}
                placeholder="विकल्प हिन्दी में"
                placeholderTextColor={theme.neutral500}
              />
            </View>
          ))}

          {/* Create Button */}
          <TouchableOpacity
            style={[styles.createBtn, { backgroundColor: theme.primary }]}
            onPress={handleCreate}
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.createBtnText}>Create Poll (पोल प्रकाशित करें)</Text>
            )}
          </TouchableOpacity>
        </View>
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
  optionsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing[2],
    marginBottom: spacing[4],
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: radius.sm,
  },
  optionContainer: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing[3],
    marginBottom: spacing[4],
  },
  optionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  createBtn: {
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing[4],
  },
  createBtnText: {
    color: "#FFFFFF",
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
});
