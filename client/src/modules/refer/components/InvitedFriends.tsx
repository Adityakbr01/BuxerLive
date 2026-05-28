import React from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useTheme } from "@/lib/theme";
import { rStyles } from "../styles/refer.styles";

interface InvitedFriendsProps {
  history: any[];
  isLoading: boolean;
}

export default function InvitedFriends({ history, isLoading }: InvitedFriendsProps) {
  const theme = useTheme();

  return (
    <>
      <Text style={[rStyles.sectionTitle, { color: theme.text }]}>Invited Friends</Text>
      {isLoading ? (
        <ActivityIndicator color={theme.primary} />
      ) : history?.length > 0 ? (
        history.map((tx: any) => {
          const friend = tx.referred;
          if (!friend) return null;
          return (
            <View key={tx._id} style={[rStyles.friendItem, { borderBottomColor: theme.border }]}>
              <View>
                <Text style={[rStyles.friendName, { color: theme.text }]}>{friend.name}</Text>
                <Text style={[rStyles.friendEmail, { color: theme.textSecondary }]}>
                  Joined: {new Date(tx.createdAt).toLocaleDateString("en-IN")}
                </Text>
              </View>
              <Text style={[rStyles.friendCoins, { color: theme.success }]}>+50 Coins</Text>
            </View>
          );
        })
      ) : (
        <View style={rStyles.emptyContainer}>
          <Text style={[rStyles.emptyText, { color: theme.textSecondary }]}>
            Abhi aapne kisi ko invite nahi kiya hai. Apne referral code se dosto ko join karayein!
          </Text>
        </View>
      )}
    </>
  );
}
