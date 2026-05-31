import React, { useState, useCallback, useMemo } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { useAuthStore } from "@/store/authStore";
import SafeScreen from "@/components/common/SafeScreen";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { spacing } from "@/constants/tokens";
import { rStyles } from "../styles/report.styles";
import {
  useAddComment,
  useDeleteComment,
  useDownvoteReport,
  useFollowReport,
  useLikeComment,
  useReportDetail,
  useReportThread,
  useTimeline,
  useUpdateStatus,
  useUpvoteReport,
  useVerifyReport,
} from "../hooks/report.hooks";
import StatusBadge from "../components/StatusBadge";
import VerificationBadge from "../components/VerificationBadge";
import UserLevelBadge from "../components/UserLevelBadge";
import LeafletMap from "../components/LeafletMap";
import ThreadItem from "../components/ThreadItem";
import ThreadComposer from "../components/ThreadComposer";
import TimelineItem from "../components/TimelineItem";
import type { ReportStatus, ThreadComment, TimelineEntry } from "../api/types";

const STATUS_OPTIONS: ReportStatus[] = ["open", "under_review", "in_progress", "resolved", "closed", "rejected"];

type ThreadNode = ThreadComment & { replies?: ThreadNode[] };
type PendingStatusChange = {
  status: ReportStatus;
  note?: string;
  source: "admin" | "owner_resolve" | "owner_open";
};

function readId(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && "$oid" in value) return String((value as { $oid?: unknown }).$oid || "");
  if (typeof value === "object" && "_id" in value) return readId((value as { _id?: unknown })._id);
  return String(value);
}

function buildThreadTree(comments: ThreadComment[]): ThreadNode[] {
  const byId = new Map<string, ThreadNode>();
  const roots: ThreadNode[] = [];

  comments.forEach((comment) => {
    byId.set(comment._id, { ...comment, replies: [] });
  });

  byId.forEach((comment) => {
    if (comment.parentId && byId.has(comment.parentId)) {
      byId.get(comment.parentId)?.replies?.push(comment);
      return;
    }

    roots.push(comment);
  });

  return roots;
}

function statusLabel(status: ReportStatus) {
  return status.replace(/_/g, " ");
}

export default function ReportDetailScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const user = useAuthStore((s) => s.user);

  const { data: report, isLoading } = useReportDetail(id);
  const { data: timeline } = useTimeline(id) as { data: TimelineEntry[] | undefined };
  const { data: threadData } = useReportThread(id);
  const upvoteMut = useUpvoteReport();
  const downvoteMut = useDownvoteReport();
  const verifyMut = useVerifyReport();
  const followMut = useFollowReport();
  const statusMut = useUpdateStatus();
  const addCommentMut = useAddComment(id, () => {});
  const likeMut = useLikeComment(id);
  const deleteMut = useDeleteComment(id, () => {});

  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [showAdminStatus, setShowAdminStatus] = useState(false);
  const [isMapInteracting, setIsMapInteracting] = useState(false);
  const [pendingStatusChange, setPendingStatusChange] = useState<PendingStatusChange | null>(null);

  const isAdmin = user?.role === "admin" || user?.role === "moderator";
  const comments: ThreadComment[] = useMemo(
    () => threadData?.pages.flatMap((p) => p.data) || [],
    [threadData],
  );
  const commentTree = useMemo(() => buildThreadTree(comments), [comments]);
  const replyTarget = useMemo(
    () => comments.find((comment) => comment._id === replyToId) || null,
    [comments, replyToId],
  );

  const handleReply = useCallback((parentId: string) => {
    setReplyToId(parentId);
  }, []);

  const handleCommentSubmit = useCallback((text: string) => {
    addCommentMut.mutate({ text, parentId: replyToId || undefined });
    setReplyToId(null);
  }, [replyToId, addCommentMut]);

  const handleStatusChange = useCallback((status: ReportStatus) => {
    setPendingStatusChange({ status, source: "admin" });
  }, []);

  const handleResolveOwnReport = useCallback(() => {
    setPendingStatusChange({
      status: "resolved",
      note: "Marked resolved by report author",
      source: "owner_resolve",
    });
  }, []);

  const handleOpenOwnReport = useCallback(() => {
    setPendingStatusChange({
      status: "open",
      note: "Reopened by report author",
      source: "owner_open",
    });
  }, []);

  if (isLoading) {
    return (
      <SafeScreen style={{ flex: 1, backgroundColor: theme.bg, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeScreen>
    );
  }

  if (!report) {
    return (
      <SafeScreen style={{ flex: 1, backgroundColor: theme.bg, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: theme.textSecondary }}>Report not found</Text>
      </SafeScreen>
    );
  }

  const coordinates = report.location?.coordinates;
  const isReportOwner = !!user?._id && (readId(report.author?._id) === user._id || readId(report.userId) === user._id);
  const canOwnerResolve = isReportOwner && ["open", "under_review", "in_progress"].includes(report.status);
  const canOwnerOpen = isReportOwner && ["under_review", "resolved", "closed", "rejected"].includes(report.status);
  const pendingStatusMeta = pendingStatusChange?.source === "owner_resolve"
    ? {
        title: "Resolve Report",
        message: "Mark this report as resolved?",
        confirmLabel: "Mark Resolved",
      }
    : pendingStatusChange?.source === "owner_open"
      ? {
          title: "Reopen Report",
          message: "Change this report status back to open?",
          confirmLabel: "Reopen",
        }
      : {
          title: "Change Status",
          message: pendingStatusChange ? `Set status to ${statusLabel(pendingStatusChange.status)}?` : "",
          confirmLabel: "Confirm",
        };
  const renderComment = (comment: ThreadNode, depth = 0): React.ReactNode => (
    <React.Fragment key={comment._id}>
      <ThreadItem
        comment={comment}
        depth={depth}
        currentUserId={user?._id}
        onReply={handleReply}
        onDelete={(cid) => deleteMut.mutate(cid)}
        onLike={(cid) => likeMut.mutate(cid)}
      />
      {comment.replies?.map((reply) => renderComment(reply, depth + 1))}
    </React.Fragment>
  );

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[rStyles.header, { backgroundColor: theme.bg }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[rStyles.title, { color: theme.text }]} numberOfLines={1}>Report Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView scrollEnabled={!isMapInteracting}>
        {report.photos?.[0] && (
          <Image source={{ uri: report.photos[0] }} style={{ width: "100%", height: 220 }} resizeMode="cover" />
        )}

        <View style={rStyles.detailSection}>
          <Text style={[rStyles.detailTitle, { color: theme.text }]}>{report.title}</Text>
          {report.description && (
            <Text style={[rStyles.detailDescription, { color: theme.textSecondary }]}>{report.description}</Text>
          )}

          <View style={[rStyles.detailRow, { flexWrap: "wrap", gap: spacing[2] }]}>
            <StatusBadge status={report.status} />
            <VerificationBadge level={report.verificationLevel} />
          </View>

          <View style={[rStyles.detailRow, { marginTop: spacing[2] }]}>
            <Ionicons name="person-outline" size={16} color={theme.textSecondary} />
            <Text style={[rStyles.detailRowText, { color: theme.textSecondary }]}>
              {report.isAnonymous ? "Anonymous" : report.author?.name || "Unknown"}
            </Text>
            {report.author?.reportReputation?.level != null && (
              <UserLevelBadge level={report.author.reportReputation.level} xp={report.author.reportReputation.xp} />
            )}
          </View>

          <View style={rStyles.detailRow}>
            <Ionicons name="calendar-outline" size={16} color={theme.textSecondary} />
            <Text style={[rStyles.detailRowText, { color: theme.textSecondary }]}>
              {new Date(report.createdAt).toLocaleDateString()}
            </Text>
          </View>

          {report.location?.placeName && (
            <View style={rStyles.detailRow}>
              <Ionicons name="location-outline" size={16} color={theme.textSecondary} />
              <Text style={[rStyles.detailRowText, { color: theme.textSecondary }]}>{report.location.placeName}</Text>
            </View>
          )}

          {report.tags && report.tags.length > 0 && (
            <View style={[rStyles.row, { flexWrap: "wrap", marginTop: spacing[2] }]}>
              {(report.tags as string[]).map((tag, i) => (
                <View key={i} style={[rStyles.tagChip, { backgroundColor: theme.primaryLight }]}>
                  <Text style={[rStyles.tagChipText, { color: theme.primary }]}>#{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={[rStyles.actionBar, { backgroundColor: theme.bg, borderTopColor: theme.border }]}>
          <TouchableOpacity style={rStyles.voteButton} onPress={() => upvoteMut.mutate(id)}>
            <Ionicons name={report.isUpvoted ? "arrow-up-circle" : "arrow-up-circle-outline"} size={22} color={report.isUpvoted ? theme.primary : theme.textSecondary} />
            <Text style={[rStyles.voteCount, { color: report.isUpvoted ? theme.primary : theme.textSecondary }]}>{report.upvoteCount || 0}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={rStyles.voteButton} onPress={() => downvoteMut.mutate(id)}>
            <Ionicons name={report.isDownvoted ? "arrow-down-circle" : "arrow-down-circle-outline"} size={22} color={report.isDownvoted ? theme.error : theme.textSecondary} />
            <Text style={[rStyles.voteCount, { color: report.isDownvoted ? theme.error : theme.textSecondary }]}>{report.downvoteCount || 0}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={rStyles.voteButton} onPress={() => verifyMut.mutate(id)}>
            <Ionicons name={report.isVerified ? "checkmark-circle" : "checkmark-circle-outline"} size={22} color={report.isVerified ? theme.success : theme.textSecondary} />
            <Text style={[rStyles.voteCount, { color: report.isVerified ? theme.success : theme.textSecondary }]}>Verify</Text>
          </TouchableOpacity>
          <TouchableOpacity style={rStyles.voteButton} onPress={() => followMut.mutate(id)}>
            <Ionicons name={report.isFollowing ? "bookmark" : "bookmark-outline"} size={22} color={report.isFollowing ? theme.primary : theme.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={rStyles.voteButton} onPress={() => Alert.alert("Share", "Share functionality coming soon")}>
            <Ionicons name="share-outline" size={22} color={theme.textSecondary} />
          </TouchableOpacity>
        </View>

        {canOwnerResolve && (
          <View style={[rStyles.ph4, { paddingBottom: spacing[3] }]}>
            <TouchableOpacity
              disabled={statusMut.isPending}
              onPress={handleResolveOwnReport}
              style={{
                backgroundColor: theme.success,
                borderRadius: 8,
                paddingVertical: spacing[3],
                paddingHorizontal: spacing[4],
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing[2],
                opacity: statusMut.isPending ? 0.72 : 1,
              }}
            >
              {statusMut.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="checkmark-done-circle-outline" size={20} color="#fff" />
              )}
              <Text style={{ color: "#fff", fontWeight: "700" }}>Mark Resolved</Text>
            </TouchableOpacity>
          </View>
        )}

        {canOwnerOpen && (
          <View style={[rStyles.ph4, { paddingBottom: spacing[3] }]}>
            <TouchableOpacity
              disabled={statusMut.isPending}
              onPress={handleOpenOwnReport}
              style={{
                backgroundColor: theme.primary,
                borderRadius: 8,
                paddingVertical: spacing[3],
                paddingHorizontal: spacing[4],
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: spacing[2],
                opacity: statusMut.isPending ? 0.72 : 1,
              }}
            >
              {statusMut.isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="refresh-circle-outline" size={20} color="#fff" />
              )}
              <Text style={{ color: "#fff", fontWeight: "700" }}>Reopen Report</Text>
            </TouchableOpacity>
          </View>
        )}

        {coordinates && (
          <View style={rStyles.ph4}>
            <LeafletMap
              markers={[{ id: report._id, lat: coordinates[1], lng: coordinates[0], title: report.title, color: "#E53935" }]}
              center={{ lat: coordinates[1], lng: coordinates[0] }}
              zoom={17}
              height={200}
              onInteractionStart={() => setIsMapInteracting(true)}
              onInteractionEnd={() => setIsMapInteracting(false)}
            />
          </View>
        )}

        {timeline && timeline.length > 0 && (
          <>
            <Text style={[rStyles.sectionHeader, { color: theme.text }]}>Status History</Text>
            <View style={rStyles.timeline}>
              {timeline.map((entry, i) => (
                <TimelineItem key={i} entry={entry} isLast={i === timeline.length - 1} />
              ))}
            </View>
          </>
        )}

        {isAdmin && (
          <>
            <TouchableOpacity
              style={[rStyles.ph4, rStyles.mb2]}
              onPress={() => setShowAdminStatus(!showAdminStatus)}
            >
              <Text style={{ color: theme.primary, fontWeight: "600" }}>Admin: Change Status v</Text>
            </TouchableOpacity>
            {showAdminStatus && (
              <View style={[rStyles.statusPicker, rStyles.ph4]}>
                {STATUS_OPTIONS.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[rStyles.statusOption, { borderColor: s === report.status ? theme.primary : theme.border, backgroundColor: s === report.status ? theme.primary + "20" : theme.bgSurface }]}
                    onPress={() => handleStatusChange(s)}
                  >
                    <Text style={[rStyles.statusOptionText, { color: s === report.status ? theme.primary : theme.text }]}>{s.replace(/_/g, " ")}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        <View style={[rStyles.ph4, { paddingTop: spacing[4], paddingBottom: spacing[1] }]}>
          <View style={[rStyles.spaceBetween, { marginBottom: 4 }]}>
            <Text style={[rStyles.sectionHeader, { color: theme.text, paddingHorizontal: 0, paddingTop: 0, paddingBottom: 0 }]}>
              Discussion
            </Text>
            <View style={[rStyles.statusBadge, { backgroundColor: theme.primaryLight }]}>
              <Text style={[rStyles.statusBadgeText, { color: theme.primary }]}>
                {report.commentCount || comments.length} comments
              </Text>
            </View>
          </View>
          <Text style={{ color: theme.textSecondary, fontSize: 12 }}>
            Vote useful replies up. Threads are nested like a community discussion.
          </Text>
        </View>

        {commentTree.map((comment) => renderComment(comment))}
        {comments.length === 0 && (
          <Text style={[{ color: theme.textSecondary, textAlign: "center", padding: spacing[6] }]}>
            No comments yet. Start the discussion.
          </Text>
        )}
      </ScrollView>

      <ThreadComposer
        onSubmit={handleCommentSubmit}
        onCancelReply={() => setReplyToId(null)}
        replyToLabel={replyTarget?.author?.name}
        placeholder={replyToId ? "Write a reply..." : "Add a comment..."}
        isPending={addCommentMut.isPending}
      />

      <ConfirmDialog
        visible={!!pendingStatusChange}
        title={pendingStatusMeta.title}
        message={pendingStatusMeta.message}
        confirmLabel={pendingStatusMeta.confirmLabel}
        onConfirm={() => {
          if (pendingStatusChange) {
            statusMut.mutate({
              id,
              status: pendingStatusChange.status,
              note: pendingStatusChange.note,
            });
          }
          setPendingStatusChange(null);
        }}
        onCancel={() => setPendingStatusChange(null)}
      />
    </SafeScreen>
  );
}
