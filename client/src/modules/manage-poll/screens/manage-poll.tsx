import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { pStyles } from "../styles/managePoll.styles";
import { usePoll, useSavePoll } from "../hooks/managePoll.hooks";
import PollForm from "../components/PollForm";

interface PollOptionInput {
  text: string;
  textHindi: string;
}

export default function ManagePoll() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEditMode = !!id;

  const [question, setQuestion] = useState("");
  const [questionHindi, setQuestionHindi] = useState("");
  const [options, setOptions] = useState<PollOptionInput[]>([
    { text: "", textHindi: "" },
    { text: "", textHindi: "" },
  ]);
  const [expiryDays, setExpiryDays] = useState("3");
  const [coinsReward, setCoinsReward] = useState("1");
  const [isActive, setIsActive] = useState(true);

  const { data: poll, isLoading: isFetchLoading } = usePoll(id);
  const saveMutation = useSavePoll(id);

  useEffect(() => {
    if (isEditMode && poll) {
      setQuestion(poll.question || "");
      setQuestionHindi(poll.questionHindi || "");
      setOptions(
        poll.options.map((opt: any) => ({
          text: opt.text || "",
          textHindi: opt.textHindi || "",
        }))
      );
      setCoinsReward(String(poll.coinsReward ?? 1));
      setIsActive(poll.isActive ?? true);
    }
  }, [isEditMode, poll]);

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

  const handleSave = () => {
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

    const payload: any = {
      question,
      questionHindi: questionHindi.trim() || undefined,
      options: filledOptions,
      expiresAt,
      coinsReward: parseInt(coinsReward, 10) || 1,
    };

    if (isEditMode) {
      payload.isActive = isActive;
    }

    saveMutation.mutate(payload);
  };

  if (isEditMode && isFetchLoading) {
    return (
      <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
        <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 60 }} />
      </SafeScreen>
    );
  }

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[pStyles.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={pStyles.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[pStyles.headerTitle, { color: theme.text }]}>
          {isEditMode ? "Edit Poll (पोल बदलें)" : "Create Poll (पोल बनाएं)"}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={pStyles.scrollContent} showsVerticalScrollIndicator={false}>
        <PollForm
          isEditMode={isEditMode}
          question={question} setQuestion={setQuestion}
          questionHindi={questionHindi} setQuestionHindi={setQuestionHindi}
          expiryDays={expiryDays} setExpiryDays={setExpiryDays}
          coinsReward={coinsReward} setCoinsReward={setCoinsReward}
          isActive={isActive} setIsActive={setIsActive}
          options={options} addOption={addOption} removeOption={removeOption} updateOption={updateOption}
          onSubmit={handleSave} isPending={saveMutation.isPending}
        />
      </ScrollView>
    </SafeScreen>
  );
}
