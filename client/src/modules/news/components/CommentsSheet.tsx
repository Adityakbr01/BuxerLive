import React, { useRef, useState, useMemo, forwardRef, useImperativeHandle, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Keyboard,
  Dimensions,
} from "react-native";
import BottomSheet, {
  BottomSheetFlatList,
  BottomSheetTextInput,
  BottomSheetBackdrop,
} from "@gorhom/bottom-sheet";
import { useTheme } from "@/lib/theme";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import api from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import { fontSize, spacing, radius, colors } from "@/constants/tokens";

const { height: WINDOW_HEIGHT } = Dimensions.get("window");

export interface CommentsSheetRef {
  present: () => void;
  dismiss: () => void;
}

interface CommentsSheetProps {
  newsId: string;
}

export const CommentsSheet = forwardRef<CommentsSheetRef, CommentsSheetProps>(
  ({ newsId }, ref) => {
    const theme = useTheme();
    const user = useAuthStore((s) => s.user);
    const queryClient = useQueryClient();
    const sheetRef = useRef<BottomSheet>(null);

    const [commentText, setCommentText] = useState("");
    const [replyToId, setReplyToId] = useState<string | null>(null);
    const [replyToUser, setReplyToUser] = useState<string | null>(null);

    // Bottom Sheet snap points
    const snapPoints = useMemo(() => ["50%", "85%"], []);

    // Expose control methods
    useImperativeHandle(ref, () => ({
      present: () => {
        sheetRef.current?.snapToIndex(1);
      },
      dismiss: () => {
        sheetRef.current?.close();
      },
    }));

    // Fetch comments query
    const { data: comments, isLoading, refetch } = useQuery({
      queryKey: ["comments", newsId],
      queryFn: async () => {
        const res = await api.get(`/comments/news/${newsId}`);
        return res.data.data || [];
      },
      enabled: !!newsId,
    });

    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const router = useRouter();

    const promptLogin = useCallback(() => {
      Alert.alert("Login Required", "Please login to comment", [
        { text: "Cancel", style: "cancel" },
        { text: "Login", onPress: () => router.push("/(auth)/login" as any) },
      ]);
    }, [router]);

    // Add comment mutation
    const addCommentMutation = useMutation({
      mutationFn: async (data: { text: string; parentId?: string }) => {
        const res = await api.post(`/comments/news/${newsId}`, data);
        return res.data;
      },
      onMutate: async (data) => {
        await queryClient.cancelQueries({ queryKey: ["comments", newsId] });
        const previousComments = queryClient.getQueryData(["comments", newsId]);

        const optimisticComment = {
          _id: `optimistic-${Date.now()}`,
          newsId,
          userId: { _id: user?._id, name: user?.name || "You", avatar: user?.avatar },
          parentId: data.parentId || undefined,
          text: data.text,
          likes: 0,
          likedBy: [],
          isEdited: false,
          isDeleted: false,
          isHidden: false,
          reports: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          replies: [],
        };

        queryClient.setQueryData(["comments", newsId], (old: unknown) => {
          if (!old) return [optimisticComment];
          const arr = old as any[];
          if (optimisticComment.parentId) {
            return arr.map((c: any) => {
              if (c._id === optimisticComment.parentId) {
                return { ...c, replies: [...(c.replies || []), optimisticComment] };
              }
              return c;
            });
          }
          return [optimisticComment, ...arr];
        });

        queryClient.setQueryData(["news", "slug"], (old: unknown) => {
          if (!old) return old;
          const item = old as any;
          return { ...item, comments: (item.comments || 0) + 1 };
        });

        return { previousComments };
      },
      onSuccess: (res) => {
        setCommentText("");
        setReplyToId(null);
        setReplyToUser(null);
        Keyboard.dismiss();
        if (res.message?.includes("reward")) {
          Alert.alert("🪙 Coins Earned!", "Aapko pehla comment karne par +3 Buxar Coins mile!");
        }
      },
      onError: (err: any, _data, context) => {
        if (context?.previousComments) {
          queryClient.setQueryData(["comments", newsId], context.previousComments);
        }
        const msg = err.response?.data?.message || err.message || "Failed to post comment";
        Alert.alert("Error", msg);
      },
      onSettled: () => {
        refetch();
        queryClient.invalidateQueries({ queryKey: ["news", "slug"] });
        queryClient.invalidateQueries({ queryKey: ["profile"] });
        queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      },
    });

    // Toggle comment like
    const likeMutation = useMutation({
      mutationFn: async (commentId: string) => {
        await api.post(`/comments/${commentId}/like`);
      },
      onMutate: async (commentId) => {
        await queryClient.cancelQueries({ queryKey: ["comments", newsId] });
        const previousComments = queryClient.getQueryData(["comments", newsId]);

        const userIdStr = user?._id || "";
        const toggleLikeOnComment = (comment: any): any => {
          if (!comment) return comment;
          const isLiked = Array.isArray(comment.likedBy)
            ? comment.likedBy.some((id: any) => String(id) === String(userIdStr))
            : false;
          return {
            ...comment,
            likedBy: isLiked
              ? comment.likedBy.filter((id: any) => String(id) !== String(userIdStr))
              : [...(comment.likedBy || []), userIdStr],
            likes: (comment.likes || 0) + (isLiked ? -1 : 1),
          };
        };

        queryClient.setQueryData(["comments", newsId], (old: unknown) => {
          if (!old) return old;
          const arr = old as any[];
          const updated = (c: any) => {
            if (c._id === commentId) return toggleLikeOnComment(c);
            if (c.replies) {
              return { ...c, replies: c.replies.map((r: any) => r._id === commentId ? toggleLikeOnComment(r) : r) };
            }
            return c;
          };
          return arr.map(updated);
        });

        return { previousComments };
      },
      onError: (_err, _commentId, context) => {
        if (context?.previousComments) {
          queryClient.setQueryData(["comments", newsId], context.previousComments);
        }
      },
      onSettled: () => {
        refetch();
      },
    });

    // Report comment
    const reportMutation = useMutation({
      mutationFn: async ({ commentId, reason }: { commentId: string; reason: string }) => {
        await api.post(`/comments/${commentId}/report`, { reason });
      },
      onSuccess: () => {
        Alert.alert("Reported", "Thank you. Admin team will review this comment.");
        refetch();
      },
      onError: (err: any) => {
        Alert.alert("Error", err.response?.data?.message || err.message);
      },
    });

    const handleSend = () => {
      if (!commentText.trim()) return;

      addCommentMutation.mutate({
        text: commentText.trim(),
        parentId: replyToId || undefined,
      });
    };

    const handleReportPress = (commentId: string) => {
      Alert.prompt(
        "Report Comment",
        "Please provide a reason for reporting (e.g. Abusive language, Spam):",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Report",
            onPress: (reason?: string) => {
              if (reason && reason.trim()) {
                reportMutation.mutate({ commentId, reason: reason.trim() });
              }
            },
          },
        ]
      );
    };

    const renderCommentItem = ({ item }: { item: any }) => {
      const activeUserId = user?._id || "";
      const isLiked = item.likedBy?.some((id: string) => String(id) === String(activeUserId));

      return (
        <View style={[styles.commentBlock, { borderBottomColor: theme.border }]}>
          {/* Main Root Comment */}
          <View style={styles.commentHeader}>
            <Text style={[styles.authorName, { color: theme.text }]}>
              {item.userId?.name || "User"} {item.userId?.level ? `• Lvl ${item.userId.level}` : ""}
            </Text>
            <Text style={[styles.timeText, { color: theme.neutral500 }]}>
              {new Date(item.createdAt).toLocaleDateString("en-IN")}
            </Text>
          </View>
          <Text style={[styles.commentBodyText, { color: theme.text }]}>{item.text}</Text>

          {/* Comment Actions (Like / Reply / Report) */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                if (!isAuthenticated) {
                  promptLogin();
                  return;
                }
                likeMutation.mutate(item._id);
              }}
            >
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                color={isLiked ? theme.error : theme.neutral500}
                size={14}
              />
              <Text style={[styles.actionBtnText, { color: isLiked ? theme.error : theme.neutral500 }]}>
                {item.likes || 0}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                if (!isAuthenticated) {
                  promptLogin();
                  return;
                }
                setReplyToId(item._id);
                setReplyToUser(item.userId?.name || "User");
              }}
            >
              <Ionicons name="chatbubble" color={theme.neutral500} size={14} />
              <Text style={[styles.actionBtnText, { color: theme.neutral500 }]}>Reply</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                if (!isAuthenticated) {
                  promptLogin();
                  return;
                }
                handleReportPress(item._id);
              }}
            >
              <Ionicons name="flag" color={theme.neutral500} size={14} />
            </TouchableOpacity>
          </View>

          {/* Nested Replies List (Level 1) */}
          {item.replies?.length > 0 && (
            <View style={styles.repliesList}>
              {item.replies.map((reply: any) => {
                const isReplyLiked = reply.likedBy?.some((id: string) => String(id) === String(activeUserId));
                return (
                  <View
                    key={reply._id}
                    style={[styles.replyBlock, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}
                  >
                    <View style={styles.commentHeader}>
                      <Text style={[styles.authorName, { color: theme.text }]}>
                        {reply.userId?.name || "User"} {reply.userId?.level ? `• Lvl ${reply.userId.level}` : ""}
                      </Text>
                      <Text style={[styles.timeText, { color: theme.neutral500 }]}>
                        {new Date(reply.createdAt).toLocaleDateString("en-IN")}
                      </Text>
                    </View>
                    <Text style={[styles.commentBodyText, { color: theme.text }]}>{reply.text}</Text>

                    <View style={styles.actionRow}>
                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => {
                          if (!isAuthenticated) {
                            promptLogin();
                            return;
                          }
                          likeMutation.mutate(reply._id);
                        }}
                      >
                        <Ionicons
                          name={isReplyLiked ? "heart" : "heart-outline"}
                          color={isReplyLiked ? theme.error : theme.neutral500}
                          size={12}
                        />
                        <Text style={[styles.actionBtnText, { color: isReplyLiked ? theme.error : theme.neutral500, fontSize: 10 }]}>
                          {reply.likes || 0}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.actionBtn}
                        onPress={() => {
                          if (!isAuthenticated) {
                            promptLogin();
                            return;
                          }
                          handleReportPress(reply._id);
                        }}
                      >
                        <Ionicons name="flag" color={theme.neutral500} size={12} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      );
    };

    const renderBackdrop = useCallback(
      (props: any) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.3}
        />
      ),
      []
    );

    return (
      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: theme.bgCard }}
        handleIndicatorStyle={{ backgroundColor: theme.neutral300 }}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <Text style={[styles.title, { color: theme.text }]}>टिप्पणी / Comments ({comments?.length || 0})</Text>
            <View style={[styles.coinInfo, { backgroundColor: colors.coinGold + "20" }]}>
              <Text style={[styles.coinText, { color: colors.coinText }]}>🪙 Pehle Comment Par +3</Text>
            </View>
          </View>

          {/* Replying banner indicator */}
          {replyToId && (
            <View style={[styles.replyingBar, { backgroundColor: theme.bgSurface, borderColor: theme.border }]}>
              <Text style={{ fontSize: fontSize.caption, color: theme.textSecondary }}>
                Replying to <Text style={{ fontWeight: "bold" }}>@{replyToUser}</Text>
              </Text>
              <TouchableOpacity onPress={() => { setReplyToId(null); setReplyToUser(null); }}>
                <Ionicons name="close" color={theme.textSecondary} size={16} />
              </TouchableOpacity>
            </View>
          )}

          {/* Comments List */}
          {isLoading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={theme.primary} />
            </View>
          ) : (
            <BottomSheetFlatList
              data={comments}
              renderItem={renderCommentItem}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                    Abhi koi tippani nahi hai. Pahli tippani likhein!
                  </Text>
                </View>
              }
            />
          )}

          {/* Input Box */}
          <View style={[styles.inputWrapper, { borderTopColor: theme.border, backgroundColor: theme.bgCard }]}>
            {isAuthenticated ? (
              <>
                <BottomSheetTextInput
                  style={[styles.textInput, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
                  value={commentText}
                  onChangeText={setCommentText}
                  placeholder={replyToId ? `Reply likhein...` : `Apni tippani likhein...`}
                  placeholderTextColor={theme.neutral500}
                  multiline
                />
                <TouchableOpacity
                  style={[styles.sendButton, { backgroundColor: commentText.trim() ? theme.primary : theme.neutral300 }]}
                  onPress={handleSend}
                  disabled={!commentText.trim() || addCommentMutation.isPending}
                >
                  {addCommentMutation.isPending ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Ionicons name="arrow-up" color="#FFF" size={20} />
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={[styles.loginToComment, { borderColor: theme.primary }]}
                onPress={promptLogin}
              >
                <Ionicons name="log-in" color={theme.primary} size={16} />
                <Text style={[styles.loginToCommentText, { color: theme.primary }]}>
                  Login to comment
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </BottomSheet>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    height: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: fontSize.body,
    fontWeight: "bold",
  },
  coinInfo: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  coinText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  replyingBar: {
    height: 36,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing[4],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listContent: {
    paddingHorizontal: spacing[4],
    paddingTop: spacing[2],
    paddingBottom: 80,
  },
  commentBlock: {
    paddingVertical: spacing[3],
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  commentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  authorName: {
    fontSize: fontSize.bodySm,
    fontWeight: "bold",
  },
  timeText: {
    fontSize: 10,
  },
  commentBodyText: {
    fontSize: fontSize.body,
    lineHeight: 18,
    marginBottom: 8,
  },
  actionRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionBtnText: {
    fontSize: fontSize.tiny,
    fontWeight: "500",
  },
  repliesList: {
    marginTop: spacing[3],
    paddingLeft: spacing[4],
    gap: spacing[2],
  },
  replyBlock: {
    padding: spacing[3],
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  inputWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: spacing[2],
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing[4],
    paddingVertical: 8,
    maxHeight: 80,
    fontSize: fontSize.body,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  loginToComment: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing[2],
    paddingVertical: 10,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  loginToCommentText: {
    fontSize: fontSize.body,
    fontWeight: "600",
  },
  loading: {
    marginTop: 40,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: fontSize.bodySm,
    textAlign: "center",
  },
});
