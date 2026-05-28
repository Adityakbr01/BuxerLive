import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import * as Clipboard from "expo-clipboard";
import { Alert } from "react-native";
import { rStyles } from "../styles/refer.styles";

interface ReferBannerProps {
  code: string;
}

export default function ReferBanner({ code }: ReferBannerProps) {
  const theme = useTheme();

  const handleCopyCode = async () => {
    await Clipboard.setStringAsync(code);
    Alert.alert("Copied!", "Referral code copied to clipboard.");
  };

  return (
    <View style={[rStyles.bannerCard, { backgroundColor: theme.primary }]}>
      <Text style={rStyles.bannerHeading}>Dosto ko bulao, coins kamao! 👥</Text>
      <Text style={rStyles.bannerSubtext}>
        Invites se joined har dost par paayein 50 coins (₹5). Aur unhe milenge 20 coins (₹2) signup par.
      </Text>

      <View style={rStyles.codeContainer}>
        <Text style={rStyles.codeLabel}>Aapka Referral Code:</Text>
        <View style={[rStyles.codeRow, { backgroundColor: theme.bgCard }]}>
          <Text style={[rStyles.codeText, { color: theme.text }]}>{code}</Text>
          <TouchableOpacity onPress={handleCopyCode} style={rStyles.copyBtn}>
            <Ionicons name="copy" color={theme.primary} size={20} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
