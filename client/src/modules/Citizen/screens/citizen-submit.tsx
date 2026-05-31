import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { useAuthStore } from "@/store/authStore";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { screenStyles as s } from "../styles/citizenSubmitScreen.styles";
import { useImageUpload } from "@/lib/hooks/useImageUpload";
import { AlertModal } from "@/components/ui/Alert";
import { useMySubmissions, useSubmitCitizenNews } from "../hooks/citizen.hooks";
import CitizenForm from "../components/CitizenForm";
import CitizenSubmissionList from "../components/CitizenSubmissionList";
import GoogleSignInButton from "@/modules/auth/components/GoogleSignInButton";
import { spacing, fontSize, radius } from "@/constants/tokens";

export default function CitizenSubmitScreen() {
  const theme = useTheme();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const imageUpload = useImageUpload();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [category, setCategory] = useState("local");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [alertProps, setAlertProps] = useState<{
    title: string;
    message: string;
    type?: "success" | "error";
  } | null>(null);

  const { data: submissions, isLoading: isListLoading } = useMySubmissions();

  const submitMutation = useSubmitCitizenNews(
    () => {
      setAlertProps({
        title: "Success",
        message: "News tip submitted successfully!",
        type: "success",
      });
      setTitle("");
      setDescription("");
      setArea("");
      setAttachedImage(null);
    },
    (msg) => {
      setAlertProps({ title: "Error", message: msg, type: "error" });
    },
  );

  const handlePickImage = async () => {
    const result = await imageUpload.pickAndUpload("/citizen");
    if (result?.url) setAttachedImage(result.url);
  };

  const handleSubmit = () => {
    if (!title.trim() || title.length < 5) {
      setAlertProps({
        title: "Error",
        message: "Please enter a descriptive title (min 5 chars).",
        type: "error",
      });
      return;
    }
    if (!description.trim() || description.length < 15) {
      setAlertProps({
        title: "Error",
        message: "Please enter full details of the event (min 15 chars).",
        type: "error",
      });
      return;
    }

    submitMutation.mutate({
      title,
      description,
      category,
      location: {
        district: "Buxar",
        area: area.trim() || undefined,
      },
      images: attachedImage ? [attachedImage] : [],
    });
  };

  if (!isAuthenticated) {
    return (
      <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
        <View style={[s.header, { borderBottomColor: theme.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={s.backButton}>
            <Ionicons name="arrow-back" color={theme.text} size={24} />
          </TouchableOpacity>
          <Text style={[s.headerTitle, { color: theme.text }]}>
            Khabar Bhejo (Citizen Journalism)
          </Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={[styles.guestContainer, { backgroundColor: theme.bg }]}>
          <View style={styles.guestContent}>
            <View style={styles.iconWrap}>
              <Text style={styles.lockIcon}>🔒</Text>
            </View>
            <Text style={[styles.guestTitle, { color: theme.text }]}>
              Login Required
            </Text>
            <Text
              style={[styles.guestSubtitle, { color: theme.textSecondary }]}
            >
              Please login to submit citizen news and earn rewards
            </Text>
            <View style={styles.guestButtonWrapper}>
              <GoogleSignInButton />
            </View>
          </View>
        </View>
      </SafeScreen>
    );
  }

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[s.header, { borderBottomColor: theme.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={s.backButton}>
          <Ionicons name="arrow-back" color={theme.text} size={24} />
        </TouchableOpacity>
        <Text style={[s.headerTitle, { color: theme.text }]}>
          Khabar Bhejo (Citizen Journalism)
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            s.infoBanner,
            {
              backgroundColor: theme.primary + "1A",
              borderColor: theme.primary,
            },
          ]}
        >
          <Text style={[s.infoTitle, { color: theme.primary }]}>
            Apni Awaaz Uthayein! 📣
          </Text>
          <Text style={[s.infoText, { color: theme.textSecondary }]}>
            Buxar ke kisi incident, development ya issue ki details bhejein.
            Admin team verification ke baad ise platform par publish karegi.
            Approved khabar par milenge **🪙 75 coins (₹7.5)**!
          </Text>
        </View>

        <CitizenForm
          title={title}
          setTitle={setTitle}
          description={description}
          setDescription={setDescription}
          area={area}
          setArea={setArea}
          category={category}
          setCategory={setCategory}
          attachedImage={attachedImage}
          onPickImage={handlePickImage}
          onRemoveImage={() => setAttachedImage(null)}
          onSubmit={handleSubmit}
          isSubmitting={submitMutation.isPending}
        />

        <CitizenSubmissionList
          submissions={submissions}
          isLoading={isListLoading}
        />
      </ScrollView>

      <AlertModal
        visible={!!alertProps}
        title={alertProps?.title || ""}
        message={alertProps?.message || ""}
        type={alertProps?.type}
        onDismiss={() => setAlertProps(null)}
      />
    </SafeScreen>
  );
}

const styles = StyleSheet.create({
  guestContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  guestContent: {
    alignItems: "center",
    paddingHorizontal: spacing[8],
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(0,0,0,0.05)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing[4],
  },
  lockIcon: {
    fontSize: 32,
  },
  guestTitle: {
    fontSize: fontSize.h3,
    fontWeight: "bold",
    marginBottom: spacing[2],
  },
  guestSubtitle: {
    fontSize: fontSize.body,
    textAlign: "center",
    marginBottom: spacing[6],
    lineHeight: 20,
  },
  guestButtonWrapper: {
    width: "100%",
  },
});
