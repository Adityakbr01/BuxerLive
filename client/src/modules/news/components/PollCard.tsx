import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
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

interface PollOption {
  key: string;
  text: string;
  textHindi?: string;
  votes: number;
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
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [hasVoted, setHasVoted] = useState(false);
  const [selectedOptionKey, setSelectedOptionKey] = useState<string | null>(null);
  const [options, setOptions] = useState<PollOption[]>(poll.options);
  const [totalVotes, setTotalVotes] = useState(poll.totalVotes);

  const handleVote = (optionKey: string) => {
    if (hasVoted) return;

    setSelectedOptionKey(optionKey);
    setHasVoted(true);

    // Update vote count locally
    const updatedOptions = options.map((opt) => {
      if (opt.key === optionKey) {
        return { ...opt, votes: opt.votes + 1 };
      }
      return opt;
    });

    setOptions(updatedOptions);
    setTotalVotes(totalVotes + 1);

    // Award coin to user in store
    if (user && user.wallet) {
      setUser({
        ...user,
        wallet: {
          ...user.wallet,
          coins: user.wallet.coins + poll.coinsReward,
        },
      });
      
      // Let the user know via a native-like alert or subtle indicator
      Alert.alert(
        '🏆 धन्यवाद / Thank You!',
        `आपके मत के लिए धन्यवाद! आपको 🪙 +${poll.coinsReward} कॉइन मिला।\nThanks for voting! You earned 🪙 +${poll.coinsReward} coin.`,
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <View style={[styles.cardContainer, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      {/* Poll Header */}
      <View style={styles.pollHeader}>
        <View style={styles.labelRow}>
          <Text style={[styles.headingHindi, { color: theme.textSecondary }]}>📊 आपका क्या मानना है?</Text>
          {!hasVoted && (
            <View style={[styles.coinRewardBadge, { backgroundColor: colors.coinGold + '20' }]}>
              <Text style={[styles.coinRewardText, { color: colors.coinText }]}>🪙 +{poll.coinsReward} Coin</Text>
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
        {options.map((opt) => {
          const isSelected = selectedOptionKey === opt.key;
          const votePercentage = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;

          return (
            <PollOptionRow
              key={opt.key}
              option={opt}
              percentage={votePercentage}
              hasVoted={hasVoted}
              isSelected={isSelected}
              onPress={() => handleVote(opt.key)}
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
