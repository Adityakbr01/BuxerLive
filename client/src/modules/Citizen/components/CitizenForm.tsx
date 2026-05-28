import React from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from "react-native";
import { useTheme } from "@/lib/theme";
import { Ionicons } from "@expo/vector-icons";
import { citizenFormStyles as s } from "../styles/citizenForm.styles";

interface CitizenFormProps {
  title: string;
  setTitle: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  area: string;
  setArea: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  attachedImage: string | null;
  onPickImage: () => void;
  onRemoveImage: () => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}

const CATEGORIES = [
  "local", "crime", "politics", "education", "sports", "health",
  "employment", "weather", "accident", "development", "religion", "entertainment",
];

export default function CitizenForm({
  title, setTitle, description, setDescription, area, setArea,
  category, setCategory, attachedImage, onPickImage, onRemoveImage,
  onSubmit, isSubmitting,
}: CitizenFormProps) {
  const theme = useTheme();

  return (
    <View style={[s.formCard, { backgroundColor: theme.bgCard, borderColor: theme.border }]}>
      <View style={s.inputField}>
        <Text style={[s.label, { color: theme.text }]}>Khabar ki Title / Headline *</Text>
        <TextInput
          style={[s.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={title}
          onChangeText={setTitle}
          placeholder="Headline likhein (max 100 chars)"
          placeholderTextColor={theme.neutral500}
          maxLength={100}
        />
      </View>

      <View style={s.inputField}>
        <Text style={[s.label, { color: theme.text }]}>Khabar ki Details *</Text>
        <TextInput
          style={[s.input, s.textArea, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={description}
          onChangeText={setDescription}
          placeholder="Khabar ki puri jaankari likhein (kya, kab aur kahan hua?)"
          placeholderTextColor={theme.neutral500}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />
      </View>

      <View style={s.inputField}>
        <Text style={[s.label, { color: theme.text }]}>Locality / Area Name</Text>
        <TextInput
          style={[s.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.bgSurface }]}
          value={area}
          onChangeText={setArea}
          placeholder="e.g. Chausa, Dumraon, Sadar"
          placeholderTextColor={theme.neutral500}
        />
      </View>

      <View style={s.inputField}>
        <Text style={[s.label, { color: theme.text }]}>Category</Text>
        <View style={s.categoryRow}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[s.catChip, category === cat && { backgroundColor: theme.primary }, { borderColor: theme.border }]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[s.catChipText, category === cat ? { color: "#FFF" } : { color: theme.textSecondary }]}>
                {cat.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={s.inputField}>
        <Text style={[s.label, { color: theme.text }]}>Photo Attach Karein</Text>
        <View style={s.mediaRow}>
          <TouchableOpacity
            style={[s.cameraBtn, { borderColor: theme.border, backgroundColor: theme.bgSurface }]}
            onPress={onPickImage}
          >
            <Ionicons name="camera" color={theme.textSecondary} size={24} />
            <Text style={[s.cameraText, { color: theme.textSecondary }]}>Add Photo</Text>
          </TouchableOpacity>

          {attachedImage && (
            <View style={s.attachedImageContainer}>
              <Image source={{ uri: attachedImage }} style={s.attachedImage} />
              <TouchableOpacity style={s.removeImageBtn} onPress={onRemoveImage}>
                <Text style={{ color: "#FFF", fontWeight: "bold" }}>×</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[s.submitBtn, { backgroundColor: theme.primary }]}
        onPress={onSubmit}
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={s.submitBtnText}>Submit Khabar</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}
