import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/lib/theme';
import { useAuthStore } from '@/store/authStore';
import { spacing, fontSize, radius, colors } from '@/constants/tokens';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

interface PollOption {
  key?: string;
  text: string;
  textHindi?: string;
  votes: number;
  voters?: string[];
}

interface PollItem {
  _id: string;
  question: string;
  questionHindi?: string;
  options: PollOption[];
  totalVotes: number;
  coinsReward: number;
}

interface PollCardProps {
  poll: PollItem;
}

export default function PollCard({ poll }: PollCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  const userId = user?._id || '';
  
  // Find if user has already voted on any option in the poll
  const alreadyVotedIndex = poll.options.findIndex(opt => 
    opt.voters?.some(vId => String(vId) === String(userId))
  );

  const [hasVoted, setHasVoted] = useState(alreadyVotedIndex !== -1);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(alreadyVotedIndex !== -1 ? alreadyVotedIndex : null);
  const [options, setOptions] = useState<PollOption[]>(poll.options);
  const [totalVotes, setTotalVotes] = useState(poll.totalVotes);

  // Sync state if poll updates from query invalidation
  useEffect(() => {
    setOptions(poll.options);
    setTotalVotes(poll.totalVotes);
    const index = poll.options.findIndex(opt => 
      opt.voters?.some(vId => String(vId) === String(userId))
    );
    if (index !== -1) {
      setHasVoted(true);
      setSelectedOptionIndex(index);
    } else {
      setHasVoted(false);
      setSelectedOptionIndex(null);
    }
  }, [poll, userId]);

  const voteMutation = useMutation({
    mutationFn: async (optionIndex: number) => {
      const res = await api.post(`/polls/${poll._id}/vote`, { optionIndex });
      return res.data;
    },
    onSuccess: (res) => {
      // Award coin to user in store
      if (user && user.wallet) {
        setUser({
          ...user,
          wallet: {
            ...user.wallet,
            coins: user.wallet.coins + (poll.coinsReward ?? 1),
          },
        });
      }
      // Let the user know
      Alert.alert(
        '🏆 धन्यवाद / Thank You!',
        `आपके मत के लिए धन्यवाद! आपको 🪙 +${poll.coinsReward ?? 1} कॉइन मिला।\nThanks for voting! You earned 🪙 +${poll.coinsReward ?? 1} coin.`,
        [{ text: 'OK' }]
      );
      queryClient.invalidateQueries({ queryKey: ["polls", "active"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || "Failed to submit vote";
      Alert.alert("Error", msg);
      // Rollback
      setHasVoted(false);
      setSelectedOptionIndex(null);
    }
  });

  const handleVote = (optionIndex: number) => {
    if (hasVoted) return;

    if (!isAuthenticated) {
      Alert.alert("Login Required", "Please login to vote on polls", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login" as any) },
      ]);
      return;
    }

    setSelectedOptionIndex(optionIndex);
    setHasVoted(true);

    // Update locally for instant responsiveness
    const updatedOptions = options.map((opt, idx) => {
      if (idx === optionIndex) {
        return { 
          ...opt, 
          votes: opt.votes + 1,
          voters: [...(opt.voters || []), userId]
        };
      }
      return opt;
    });

    setOptions(updatedOptions as any);
    setTotalVotes(totalVotes + 1);

    // Trigger API
    voteMutation.mutate(optionIndex);
  };

  return (
    <View style={[styles.cardContainer, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Poll Header */}
      <View style={styles.pollHeader}>
        <View style={styles.labelRow}>
          <Text style={[styles.headingHindi, { color: theme.textSecondary }]}>📊 आपका क्या मानना है?</Text>
          {!hasVoted && (
            <View style={[styles.coinRewardBadge, { backgroundColor: colors.coinGold + '20' }]}>
              <Text style={[styles.coinRewardText, { color: colors.coinText }]}>🪙 +{poll.coinsReward ?? 1} Coin</Text>
            </View>
          )}
        </View>
        <Text style={[styles.question, { color: theme.text }]}>
          {poll.questionHindi || poll.question}
        </Text>
        {poll.questionHindi && (
          <Text style={[styles.questionSub, { color: theme.textSecondary }]}>
            {poll.question}
          </Text>
        )}
      </View>

      {/* Poll Options */}
      <View style={styles.optionsList}>
        {options.map((opt, index) => {
          const isSelected = selectedOptionIndex === index;
          const votePercentage = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;

          return (
            <PollOptionRow
              key={index}
              option={opt}
              percentage={votePercentage}
              hasVoted={hasVoted}
              isSelected={isSelected}
              onPress={() => handleVote(index)}
            />
          );
        })}
      </View>

      {/* Poll Footer */}
      {hasVoted && (
        <View style={styles.pollFooter}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            {totalVotes.toLocaleString('en-IN')} लोगों ने वोट दिया है • परिणाम लाइव हैं
          </Text>
        </View>
      )}
    </View>
  );
}

// Sub-component for individual Poll Options with reanimated progress bars
interface OptionRowProps {
  option: PollOption;
  percentage: number;
  hasVoted: boolean;
  isSelected: boolean;
  onPress: () => void;
}

function PollOptionRow({ option, percentage, hasVoted, isSelected, onPress }: OptionRowProps) {
  const theme = useTheme();
  const widthVal = useSharedValue(0);

  useEffect(() => {
    if (hasVoted) {
      // Animate percentage bar fill
      widthVal.value = withDelay(100, withTiming(percentage, { duration: 700 }));
    } else {
      widthVal.value = 0;
    }
  }, [hasVoted, percentage]);

  const animatedBarStyle = useAnimatedStyle(() => {
    return {
      width: `${widthVal.value}%`,
    };
  });

  if (hasVoted) {
    return (
      <View style={[styles.optionVotedContainer, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
        {/* Animated fill bar */}
        <Animated.View
          style={[
            styles.fillBar,
            { backgroundColor: isSelected ? theme.primary + '25' : theme.neutral200 },
            animatedBarStyle,
          ]}
        />
        {/* Content Layer */}
        <View style={styles.votedContentRow}>
          <View style={styles.votedTextWrapper}>
            {isSelected && (
              <Ionicons
                name="checkmark-circle"
                size={16}
                color={theme.primary}
                style={{ marginRight: 6 }}
              />
            )}
            <Text
              style={[
                styles.optionText,
                { color: theme.text, fontWeight: isSelected ? '700' : '500' },
              ]}
            >
              {option.textHindi || option.text}
            </Text>
          </View>
          <Text style={[styles.percentageText, { color: isSelected ? theme.primary : theme.text, fontWeight: '700' }]}>
            {percentage}%
          </Text>
        </View>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.optionButton,
        {
          backgroundColor: theme.bgCard,
          borderColor: theme.border,
        },
        pressed && { transform: [{ scale: 0.98 }], backgroundColor: theme.bgSurface },
      ]}
    >
      <Text style={[styles.optionText, { color: theme.text }]}>
        {option.textHindi || option.text}
      </Text>
      <Ionicons name="chevron-forward" size={16} color={theme.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: spacing[4],
    marginBottom: spacing[4],
    padding: spacing[4],
    borderRadius: radius.lg,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
  },
  pollHeader: {
    marginBottom: spacing[3],
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  headingHindi: {
    fontSize: fontSize.bodySm,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  coinRewardBadge: {
    paddingHorizontal: 10,
    paddingVertical: spacing[1],
    borderRadius: radius.full,
  },
  coinRewardText: {
    fontSize: fontSize.caption,
    fontWeight: '800',
  },
  question: {
    fontSize: fontSize.bodyLg,
    fontWeight: '800',
    lineHeight: 22,
  },
  questionSub: {
    fontSize: fontSize.bodySm,
    marginTop: spacing[1],
    fontStyle: 'italic',
  },
  optionsList: {
    gap: 10,
    marginBottom: spacing[1],
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderRadius: radius.md,
    borderWidth: 1.5,
  },
  optionVotedContainer: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  fillBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
  },
  votedContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[4],
    zIndex: 2,
  },
  votedTextWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing[2],
  },
  optionText: {
    fontSize: fontSize.body,
    fontWeight: '600',
  },
  percentageText: {
    fontSize: fontSize.body,
  },
  pollFooter: {
    marginTop: spacing[3],
    paddingTop: spacing[2],
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  footerText: {
    fontSize: fontSize.caption,
    fontWeight: '500',
    textAlign: 'center',
  },
});
