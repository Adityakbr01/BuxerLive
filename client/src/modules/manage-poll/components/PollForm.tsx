import React from "react";
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Toggle } from "@/components/ui/Toggle";
import { pStyles } from "../styles/managePoll.styles";

interface PollOptionInput {
  text: string;
  textHindi: string;
}

interface PollFormProps {
  isEditMode: boolean;
  question: string;
  setQuestion: (v: string) => void;
  questionHindi: string;
  setQuestionHindi: (v: string) => void;
  expiryDays: string;
  setExpiryDays: (v: string) => void;
  coinsReward: string;
  setCoinsReward: (v: string) => void;
  isActive: boolean;
  setIsActive: (v: boolean) => void;
  options: PollOptionInput[];
  addOption: () => void;
  removeOption: (index: number) => void;
  updateOption: (index: number, val: string, field: "text" | "textHindi") => void;
  onSubmit: () => void;
  isPending: boolean;
}

export default function PollForm({
  isEditMode, question, setQuestion, questionHindi, setQuestionHindi,
  expiryDays, setExpiryDays, coinsReward, setCoinsReward,
  isActive, setIsActive, options, addOption, removeOption,
  updateOption, onSubmit, isPending,
}: PollFormProps) {
  const theme = useTheme();

  return (
    <View style={[pStyles.formCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={pStyles.inputField}>
        <Text style={[pStyles.label, { color: theme.text }]}>Poll Question (English) *</Text>
        <TextInput
          style={[pStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={question}
          onChangeText={setQuestion}
          placeholder="e.g. Should Buxar get a new public park?"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={pStyles.inputField}>
        <Text style={[pStyles.label, { color: theme.text }]}>मुख्य सवाल (हिन्दी)</Text>
        <TextInput
          style={[pStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={questionHindi}
          onChangeText={setQuestionHindi}
          placeholder="उदाहरण: क्या बक्सर में नया पब्लिक पार्क बनना चाहिए?"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={pStyles.inputRow}>
        <View style={pStyles.halfField}>
          <Text style={[pStyles.label, { color: theme.text }]}>Active Duration (in days)</Text>
          <TextInput
            style={[pStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
            value={expiryDays}
            onChangeText={setExpiryDays}
            placeholder="3"
            keyboardType="number-pad"
            placeholderTextColor={theme.neutral500}
          />
        </View>
        <View style={pStyles.halfField}>
          <Text style={[pStyles.label, { color: theme.text }]}>🪙 Coin Reward per Vote</Text>
          <TextInput
            style={[pStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
            value={coinsReward}
            onChangeText={setCoinsReward}
            placeholder="1"
            keyboardType="number-pad"
            placeholderTextColor={theme.neutral500}
          />
        </View>
      </View>

      {isEditMode && (
        <View style={[pStyles.toggleRow, { borderColor: theme.border }]}>
          <Text style={[pStyles.label, { color: theme.text, marginBottom: 0 }]}>Active Status</Text>
          <Toggle
            value={isActive}
            onValueChange={setIsActive}
          />
        </View>
      )}

      <View style={pStyles.optionsHeader}>
        <Text style={[pStyles.label, { color: theme.text, marginBottom: 0 }]}>Poll Options *</Text>
        <TouchableOpacity onPress={addOption} style={[pStyles.addBtn, { backgroundColor: theme.primary + "1A" }]}>
          <Ionicons name="add" color={theme.primary} size={14} />
          <Text style={{ color: theme.primary, fontSize: 11, fontWeight: "bold", marginLeft: 4 }}>Add Option</Text>
        </TouchableOpacity>
      </View>

      {options.map((opt, idx) => (
        <View key={idx} style={[pStyles.optionContainer, { borderColor: theme.border }]}>
          <View style={pStyles.optionHeaderRow}>
            <Text style={{ fontSize: 12, fontWeight: "bold", color: theme.textSecondary }}>Option #{idx + 1}</Text>
            {options.length > 2 && (
              <TouchableOpacity onPress={() => removeOption(idx)}>
                <Ionicons name="trash" color={theme.error} size={16} />
              </TouchableOpacity>
            )}
          </View>
          <TextInput
            style={[pStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface, marginBottom: 8 }]}
            value={opt.text}
            onChangeText={(val) => updateOption(idx, val, "text")}
            placeholder="Option in English"
            placeholderTextColor={theme.neutral500}
          />
          <TextInput
            style={[pStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
            value={opt.textHindi}
            onChangeText={(val) => updateOption(idx, val, "textHindi")}
            placeholder="विकल्प हिन्दी में"
            placeholderTextColor={theme.neutral500}
          />
        </View>
      ))}

      <TouchableOpacity
        style={[pStyles.createBtn, { backgroundColor: theme.primary }]}
        onPress={onSubmit}
        disabled={isPending}
      >
        {isPending ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={pStyles.createBtnText}>
            {isEditMode ? "Update Poll (पोल अपडेट करें)" : "Create Poll (पोल प्रकाशित करें)"}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
