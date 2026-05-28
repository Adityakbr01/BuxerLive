import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { pStyles } from "../styles/managePoll.styles";
import { useCreatePoll } from "../hooks/managePoll.hooks";
import PollForm from "../components/PollForm";
import { Alert } from "react-native";

interface PollOptionInput {
  text: string;
  textHindi: string;
}

export default function ManagePoll() {
  const theme = useTheme();
  const router = useRouter();

  const [question, setQuestion] = useState("");
  const [questionHindi, setQuestionHindi] = useState("");
  const [options, setOptions] = useState<PollOptionInput[]>([
    { text: "", textHindi: "" },
    { text: "", textHindi: "" },
  ]);
  const [expiryDays, setExpiryDays] = useState("3");

  const createMutation = useCreatePoll();

  const addOption = () => {
    if (options.length >= 6) {
      Alert.alert("Limit Reached", "Max 6 options are allowed");
      return;
    }
    setOptions([...options, { text: "", textHindi: "" }]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) {
      Alert.alert("Limit Reached", "At least 2 options are required");
      return;
    }
    setOptions(options.filter((_, idx) => idx !== index));
  };

  const updateOption = (index: number, val: string, field: "text" | "textHindi") => {
    const updated = [...options];
    updated[index]![field] = val;
    setOptions(updated);
  };

  const handleCreate = () => {
    if (!question.trim()) {
      Alert.alert("Error", "Question in English is required");
      return;
    }

    const validOptions = options.map((o) => ({
      text: o.text.trim(),
      textHindi: o.textHindi.trim() || undefined,
    }));

    const filledOptions = validOptions.filter((o) => o.text.length > 0);
    if (filledOptions.length < 2) {
      Alert.alert("Error", "Please fill out at least 2 options");
      return;
    }

    const days = parseInt(expiryDays, 10) || 3;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + days);

    createMutation.mutate({
      question,
      questionHindi: questionHindi.trim() || undefined,
      options: filledOptions,
      expiresAt,
    });
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[pStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={pStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[pStyles.headerTitle, { color: theme.text }]}>Create Poll (पोल बनाएं)</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={pStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <PollForm
          question={question} setQuestion={setQuestion}
          questionHindi={questionHindi} setQuestionHindi={setQuestionHindi}
          expiryDays={expiryDays} setExpiryDays={setExpiryDays}
          options={options} addOption={addOption} removeOption={removeOption} updateOption={updateOption}
          onSubmit={handleCreate} isPending={createMutation.isPending}
        />
      </ScrollView>
    </SafeScreen>
  );
}
