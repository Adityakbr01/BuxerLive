import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { fontSize, radius, spacing } from "@/constants/tokens";
import { rStyles } from "../styles/report.styles";

interface ThreadComposerProps {
  onSubmit: (text: string) => void;
  onCancelReply?: () => void;
  placeholder?: string;
  replyToLabel?: string;
  autoFocus?: boolean;
  isPending?: boolean;
}

export default function ThreadComposer({
  onSubmit,
  onCancelReply,
  placeholder = "Add to the discussion...",
  replyToLabel,
  autoFocus,
  isPending,
}: ThreadComposerProps) {
  const theme = useTheme();
  const [text, setText] = useState("");

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed || isPending) return;
    onSubmit(trimmed);
    setText("");
  };

  return (
    <View style={[rStyles.threadInput, { backgroundColor: theme.bg, borderTopColor: theme.border, alignItems: "stretch" }]}>
      <View style={{ flex: 1 }}>
        {replyToLabel && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              backgroundColor: theme.primaryLight,
              borderRadius: radius.md,
              paddingHorizontal: spacing[3],
              paddingVertical: 6,
              marginBottom: spacing[2],
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flex: 1 }}>
              <Ionicons name="return-down-forward" size={14} color={theme.primary} />
              <Text style={{ color: theme.primary, fontSize: fontSize.caption, fontWeight: "800" }} numberOfLines={1}>
                Replying to {replyToLabel}
              </Text>
            </View>
            <TouchableOpacity onPress={onCancelReply}>
              <Ionicons name="close-circle" size={18} color={theme.primary} />
            </TouchableOpacity>
          </View>
        )}

        <TextInput
          style={[rStyles.threadInputField, { backgroundColor: theme.bgSurface, borderColor: theme.border, color: theme.text }]}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          value={text}
          onChangeText={setText}
          multiline
          autoFocus={autoFocus}
          editable={!isPending}
        />
      </View>

      <TouchableOpacity
        style={[
          rStyles.threadSendButton,
          {
            backgroundColor: text.trim() && !isPending ? theme.primary : theme.neutral300,
            marginTop: replyToLabel ? 34 : 0,
          },
        ]}
        onPress={handleSubmit}
        disabled={!text.trim() || isPending}
      >
        <Ionicons name="arrow-up" size={17} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}
