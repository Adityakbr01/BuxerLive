import React from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { fontSize, radius, spacing } from "@/constants/tokens";
import UserLevelBadge from "./UserLevelBadge";
import type { ThreadComment } from "../api/types";

interface ThreadItemProps {
  comment: ThreadComment;
  isReply?: boolean;
  depth?: number;
  currentUserId?: string;
  onReply?: (id: string) => void;
  onEdit?: (comment: ThreadComment) => void;
  onDelete?: (id: string) => void;
  onLike?: (id: string) => void;
}

export default function ThreadItem({
  comment,
  isReply,
  depth,
  currentUserId,
  onReply,
  onEdit,
  onDelete,
  onLike,
}: ThreadItemProps) {
  const theme = useTheme();
  const level = depth ?? (isReply ? 1 : comment.depth || 0);
  const canReply = !!onReply && level < 2;
  const isOwner = currentUserId === comment.author?._id;
  const authorName = comment.author?.name || "Citizen";
  const isPending = !!(comment as ThreadComment & { isOptimistic?: boolean }).isOptimistic;
  const time = comment.createdAt ? new Date(comment.createdAt) : new Date();

  return (
    <View
      style={{
        flexDirection: "row",
        paddingHorizontal: spacing[4],
        paddingTop: spacing[3],
        marginLeft: Math.min(level, 2) * 18,
      }}
    >
      {level > 0 && (
        <View
          style={{
            position: "absolute",
            left: spacing[4] + Math.min(level, 2) * 18 - 10,
            top: 0,
            bottom: 0,
            width: 2,
            borderRadius: 1,
            backgroundColor: theme.border,
          }}
        />
      )}

      <View style={{ alignItems: "center", marginRight: spacing[2] }}>
        {comment.author?.avatar ? (
          <Image source={{ uri: comment.author.avatar }} style={{ width: 32, height: 32, borderRadius: 16 }} />
        ) : (
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: theme.neutral200,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="person" size={16} color={theme.textSecondary} />
          </View>
        )}

        <TouchableOpacity
          style={{ marginTop: spacing[2], alignItems: "center" }}
          onPress={() => onLike?.(comment._id)}
          disabled={isPending}
        >
          <Ionicons
            name={comment.isLiked ? "arrow-up-circle" : "arrow-up-circle-outline"}
            size={20}
            color={comment.isLiked ? theme.primary : theme.textSecondary}
          />
          <Text style={{ fontSize: fontSize.tiny, fontWeight: "800", color: comment.isLiked ? theme.primary : theme.textSecondary }}>
            {comment.likeCount || 0}
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          flex: 1,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.bgCard,
          padding: spacing[3],
          opacity: isPending ? 0.72 : 1,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 5 }}>
          <Text style={{ color: theme.text, fontSize: fontSize.bodySm, fontWeight: "800" }}>
            {authorName}
          </Text>
          {comment.author?.reportReputation?.level != null && (
            <UserLevelBadge level={comment.author.reportReputation.level} />
          )}
          <Text style={{ color: theme.textSecondary, fontSize: fontSize.tiny }}>
            {time.toLocaleDateString()} {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </Text>
          {comment.isEdited && (
            <Text style={{ color: theme.textSecondary, fontSize: fontSize.tiny }}>(edited)</Text>
          )}
          {isPending && (
            <Text style={{ color: theme.primary, fontSize: fontSize.tiny, fontWeight: "700" }}>sending</Text>
          )}
        </View>

        <Text style={{ color: theme.text, fontSize: fontSize.body, lineHeight: 21, marginTop: spacing[2] }}>
          {comment.text}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: spacing[3], marginTop: spacing[2] }}>
          {canReply && (
            <TouchableOpacity onPress={() => onReply?.(comment._id)} disabled={isPending}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                <Ionicons name="chatbubble-outline" size={14} color={theme.primary} />
                <Text style={{ color: theme.primary, fontSize: fontSize.caption, fontWeight: "800" }}>Reply</Text>
              </View>
            </TouchableOpacity>
          )}
          {isOwner && onEdit && (
            <TouchableOpacity onPress={() => onEdit(comment)} disabled={isPending}>
              <Text style={{ color: theme.primary, fontSize: fontSize.caption, fontWeight: "700" }}>Edit</Text>
            </TouchableOpacity>
          )}
          {isOwner && onDelete && (
            <TouchableOpacity onPress={() => onDelete(comment._id)} disabled={isPending}>
              <Text style={{ color: theme.error, fontSize: fontSize.caption, fontWeight: "700" }}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}
