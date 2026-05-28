import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useTheme } from "@/lib/theme";
import { wStyles } from "../styles/wallet.styles";

interface WithdrawFormProps {
  upi: string;
  setUpi: (v: string) => void;
  name: string;
  setName: (v: string) => void;
  coinsStr: string;
  setCoinsStr: (v: string) => void;
  minCoins: number;
  rateVal: number;
  isPending: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}

export default function WithdrawForm({
  upi, setUpi, name, setName, coinsStr, setCoinsStr,
  minCoins, rateVal, isPending, onSubmit, onCancel,
}: WithdrawFormProps) {
  const theme = useTheme();

  return (
    <View style={[wStyles.withdrawForm, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <Text style={[wStyles.formHeading, { color: theme.text }]}>UPI Withdrawal Request</Text>
      <Text style={[wStyles.formSubtitle, { color: theme.textSecondary }]}>
        10 Coins = ₹1 (Min withdrawal: 🪙 {minCoins} = ₹{minCoins / rateVal})
      </Text>

      <View style={wStyles.inputField}>
        <Text style={[wStyles.inputLabel, { color: theme.text }]}>UPI Address</Text>
        <TextInput
          style={[wStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={upi}
          onChangeText={setUpi}
          placeholder="example@upi"
          placeholderTextColor={theme.neutral500}
          autoCapitalize="none"
        />
      </View>

      <View style={wStyles.inputField}>
        <Text style={[wStyles.inputLabel, { color: theme.text }]}>Account Holder Name</Text>
        <TextInput
          style={[wStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={name}
          onChangeText={setName}
          placeholder="Your full name"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={wStyles.inputField}>
        <Text style={[wStyles.inputLabel, { color: theme.text }]}>Coins to Redeem</Text>
        <TextInput
          style={[wStyles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={coinsStr}
          onChangeText={setCoinsStr}
          placeholder={`Min ${minCoins}`}
          placeholderTextColor={theme.neutral500}
          keyboardType="number-pad"
        />
      </View>

      <View style={wStyles.formActions}>
        <TouchableOpacity
          style={[wStyles.formBtn, wStyles.cancelBtn, { borderColor: theme.border }]}
          onPress={onCancel}
        >
          <Text style={[wStyles.cancelBtnText, { color: theme.textSecondary }]}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[wStyles.formBtn, wStyles.submitBtn, { backgroundColor: theme.primary }]}
          onPress={onSubmit}
          disabled={isPending}
        >
          {isPending ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={wStyles.submitBtnText}>Redeem</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
