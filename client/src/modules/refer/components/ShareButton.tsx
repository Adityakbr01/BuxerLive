import React from "react";
import { TouchableOpacity, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { Share, Alert } from "react-native";
import { rStyles } from "../styles/refer.styles";

interface ShareButtonProps {
  code: string;
}

export default function ShareButton({ code }: ShareButtonProps) {
  const theme = useTheme();

  const handleShareInvite = async () => {
    const inviteMessage = `🔴 *BuxarLive* — Buxar ki Dhadkan!\n\nBuxar zile ka pehla AI local news platform download karo aur reward kamao. Join karte hi paayein *20 Buxar Coins* bilkul free!\n\n👉 Download link: https://buxarlive.in/news\n👉 Mera Referral Code enter karein: *${code}*\n\nKhabar padhein aur reward kamaayein! 🪙`;

    try {
      await Share.share({ message: inviteMessage });
    } catch (err: any) {
      console.error("Failed to share referral:", err);
    }
  };

  return (
    <TouchableOpacity
      style={[rStyles.shareBtn, { backgroundColor: theme.success }]}
      onPress={handleShareInvite}
    >
      <Ionicons name="share" color="#FFF" size={20} />
      <Text style={rStyles.shareBtnText}>WhatsApp par invite bhejein</Text>
    </TouchableOpacity>
  );
}
