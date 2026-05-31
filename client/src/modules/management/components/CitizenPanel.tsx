import React, { useState } from "react";
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Modal, ScrollView, Image, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/lib/theme";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { mStyles } from "../styles/management.styles";
import { useCitizenPending, useReviewCitizenSubmission, useCitizenDetail } from "../hooks/management.hooks";
import EmptyList from "./EmptyList";

function formatDate(dateStr: string) {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  reviewing: "#3b82f6",
  approved: "#22c55e",
  rejected: "#ef4444",
  published: "#8b5cf6",
};

export default function CitizenPanel() {
  const theme = useTheme();
  const { data: citizenPending, isLoading, isRefetching, refetch } = useCitizenPending();
  const reviewCitizen = useReviewCitizenSubmission();

  const [confirmState, setConfirmState] = useState<{
    id: string;
    action: "approve" | "reject";
  } | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: detailItem, isLoading: isDetailLoading } = useCitizenDetail(selectedId || "");

  const openDetail = (item: any) => setSelectedId(item?._id);
  const closeDetail = () => setSelectedId(null);

  const renderItem = ({ item }: { item: any }) => {
    if (!item) return null;
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => openDetail(item)}
        style={[mStyles.card, { backgroundColor: theme.bgCard, borderColor: theme.border }]}
      >
        <Text style={[mStyles.cardTitle, { color: theme.text }]}>{item.title}</Text>
        <Text style={[mStyles.cardDesc, { color: theme.textSecondary }]} numberOfLines={3}>
          {item.description}
        </Text>
        <Text style={{ fontSize: 11, color: theme.neutral500, marginTop: 4 }}>
            📍 {item?.location?.area || item?.location?.district || "Local"} | 👤 {item?.userId?.name || "Unknown"}
            {item?.images?.length ? ` | 📷 ${item.images.length} photo(s)` : ""}
        </Text>
        <View style={[mStyles.actionsRow, { marginTop: 12, gap: 12 }]}>
          <TouchableOpacity
            onPress={() => setConfirmState({ id: item._id, action: "approve" })}
            style={[mStyles.actionBtnIcon, { backgroundColor: theme.success + "1A" }]}
          >
            <Ionicons name="checkmark-circle" color={theme.success} size={18} />
            <Text style={{ color: theme.success, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Approve</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setConfirmState({ id: item._id, action: "reject" })}
            style={[mStyles.actionBtnIcon, { backgroundColor: theme.error + "1A" }]}
          >
            <Ionicons name="close-circle" color={theme.error} size={18} />
            <Text style={{ color: theme.error, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>Reject</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 40 }} />;
  }

  return (
    <>
      <View style={[mStyles.refreshHeader, { borderColor: theme.border }]}>
        <Text style={[mStyles.refreshCount, { color: theme.textSecondary }]}>
          {citizenPending?.length ?? 0} pending
        </Text>
        <TouchableOpacity
          onPress={() => refetch()}
          disabled={isRefetching}
          style={[mStyles.refreshBtn, { backgroundColor: theme.primary + "1A" }]}
        >
          <Ionicons
            name="refresh"
            color={theme.primary}
            size={16}
            style={isRefetching ? { transform: [{ rotate: "45deg" }] } : undefined}
          />
          <Text style={{ color: theme.primary, fontWeight: "600", fontSize: 12, marginLeft: 4 }}>
            {isRefetching ? "Refreshing..." : "Refresh"}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={citizenPending}
        renderItem={renderItem}
        keyExtractor={(item) => item?._id}
        contentContainerStyle={mStyles.listContent}
        ListEmptyComponent={<EmptyList text="No pending citizen submissions." theme={theme} />}
      />

      {/* Detail Modal */}
      <Modal visible={!!selectedId} transparent animationType="slide" onRequestClose={closeDetail}>
        <View style={mStyles.detailOverlay}>
          {isDetailLoading ? (
            <View style={[mStyles.detailContainer, { backgroundColor: theme.bgCard, padding: 24, justifyContent: "center", alignItems: "center", minHeight: 200 }]}>
              <ActivityIndicator size="large" color={theme.primary} />
              <Text style={{ marginTop: 12, color: theme.textSecondary, fontWeight: "600" }}>Loading details...</Text>
            </View>
          ) : (
            detailItem && (
              <View style={[mStyles.detailContainer, { backgroundColor: theme.bgCard }]}>
            <View style={[mStyles.detailHeader, { borderBottomColor: theme.border }]}>
              <Text style={[mStyles.detailTitle, { color: theme.text }]}>Submission Details</Text>
              <TouchableOpacity onPress={closeDetail}>
                <Ionicons name="close" color={theme.text} size={24} />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={mStyles.detailScroll}>
              {/* Title */}
              <Text style={[mStyles.detailLabel, { color: theme.textSecondary }]}>Title</Text>
              <Text style={[mStyles.detailValue, { color: theme.text }]}>{detailItem?.title}</Text>

              {/* Description */}
              <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>Description</Text>
              <Text style={[mStyles.detailValue, { color: theme.text }]}>{detailItem?.description}</Text>

              {/* Status */}
              <View style={mStyles.detailRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[mStyles.detailLabel, { color: theme.textSecondary }]}>Status</Text>
                  <Text style={[mStyles.detailValue, { color: STATUS_COLORS[detailItem?.status] || theme.text, fontWeight: "700", textTransform: "capitalize" }]}>
                    {detailItem?.status || "N/A"}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[mStyles.detailLabel, { color: theme.textSecondary }]}>Category</Text>
                  <Text style={[mStyles.detailValue, { color: theme.text, textTransform: "capitalize" }]}>
                    {detailItem?.category || "N/A"}
                  </Text>
                </View>
              </View>

              {/* Submitter Info */}
              <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>Submitted By</Text>
              <View style={mStyles.detailSubRow}>
                <View style={mStyles.detailAvatar}>
                  <Ionicons name="person" size={18} color={theme.neutral500} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[mStyles.detailValue, { color: theme.text }]}>
                    {detailItem?.userId?.name || "Unknown"}
                  </Text>
                  {detailItem?.userId?.email ? (
                    <Text style={{ fontSize: 12, color: theme.neutral500, marginTop: 2 }}>
                      {detailItem?.userId?.email}
                    </Text>
                  ) : null}
                </View>
              </View>

              {/* Location */}
              <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>Location</Text>
              <Text style={[mStyles.detailValue, { color: theme.text }]}>
                {detailItem?.location?.area || detailItem?.location?.district || "Buxar"}
              </Text>

              {/* Date */}
              <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>Submitted On</Text>
              <Text style={[mStyles.detailValue, { color: theme.text }]}>
                {formatDate(detailItem?.createdAt)}
              </Text>

              {/* Images */}
              {detailItem?.images && detailItem.images.length > 0 && (
                <>
                  <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>
                    Photos ({detailItem?.images?.length || 0})
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                    {detailItem?.images?.map((url: string, idx: number) => (
                      <TouchableOpacity key={idx} onPress={() => Linking.openURL(url)}>
                        <Image
                          source={{ uri: url }}
                          style={mStyles.detailImage}
                          resizeMode="cover"
                        />
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </>
              )}

              {/* Video */}
              {detailItem?.video && (
                <>
                  <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>Video</Text>
                  <TouchableOpacity
                    onPress={() => detailItem?.video && Linking.openURL(detailItem.video)}
                    style={[mStyles.detailVideoBtn, { backgroundColor: theme.primary + "1A" }]}
                  >
                    <Ionicons name="videocam" color={theme.primary} size={18} />
                    <Text style={{ color: theme.primary, fontWeight: "600", marginLeft: 8 }}>Open Video Link</Text>
                  </TouchableOpacity>
                </>
              )}

              {/* Coins */}
              <View style={mStyles.detailRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>Coins Awarded</Text>
                  <Text style={[mStyles.detailValue, { color: theme.text }]}>🪙 {detailItem?.coinsAwarded ?? 0}</Text>
                </View>
                {detailItem?.reviewNote && (
                  <View style={{ flex: 1 }}>
                    <Text style={[mStyles.detailLabel, { color: theme.textSecondary, marginTop: 16 }]}>Review Note</Text>
                    <Text style={[mStyles.detailValue, { color: theme.text }]}>{detailItem?.reviewNote}</Text>
                  </View>
                )}
              </View>
            </ScrollView>

            {/* Detail Actions */}
            <View style={[mStyles.detailActions, { borderTopColor: theme.border }]}>
              <TouchableOpacity
                onPress={() => {
                  const id = detailItem?._id;
                  closeDetail();
                  if (id) setConfirmState({ id, action: "approve" });
                }}
                style={[mStyles.detailActionBtn, { backgroundColor: theme.success + "1A", flex: 1 }]}
              >
                <Ionicons name="checkmark-circle" color={theme.success} size={18} />
                <Text style={{ color: theme.success, fontWeight: "700", fontSize: 13, marginLeft: 6 }}>Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const id = detailItem?._id;
                  closeDetail();
                  if (id) setConfirmState({ id, action: "reject" });
                }}
                style={[mStyles.detailActionBtn, { backgroundColor: theme.error + "1A", flex: 1 }]}
              >
                <Ionicons name="close-circle" color={theme.error} size={18} />
                <Text style={{ color: theme.error, fontWeight: "700", fontSize: 13, marginLeft: 6 }}>Reject</Text>
              </TouchableOpacity>
            </View>
          </View>
          )
          )}
        </View>
      </Modal>

      <ConfirmDialog
        visible={confirmState?.action === "approve"}
        title="Approve Citizen Submission"
        message="Do you want to verify and publish this citizen tip? The submitter will be rewarded."
        confirmLabel="Approve & Reward"
        onConfirm={() => {
          if (confirmState) reviewCitizen.mutate({ id: confirmState.id, status: "approved" });
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />

      <ConfirmDialog
        visible={confirmState?.action === "reject"}
        title="Reject Citizen Submission"
        message="Are you sure you want to reject this citizen tip? This action cannot be undone."
        confirmLabel="Reject"
        destructive
        onConfirm={() => {
          if (confirmState) reviewCitizen.mutate({ id: confirmState.id, status: "rejected" });
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />
    </>
  );
}
