import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import SafeScreen from "@/components/common/SafeScreen";
import { screenStyles as s } from "../styles/citizenSubmitScreen.styles";
import { useImageUpload } from "@/lib/hooks/useImageUpload";
import { AlertModal } from "@/components/ui/Alert";
import { useMySubmissions, useSubmitCitizenNews } from "../hooks/citizen.hooks";
import CitizenForm from "../components/CitizenForm";
import CitizenSubmissionList from "../components/CitizenSubmissionList";

export default function CitizenSubmitScreen() {
  const theme = useTheme();
  const router = useRouter();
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
    }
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
          style={[s.infoBanner, { backgroundColor: theme.primary + "1A", borderColor: theme.primary }]}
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


