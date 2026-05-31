import React, { useState } from "react";
import { View, Text, TextInput, ScrollView, TouchableOpacity, Image, Alert } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useTheme } from "@/lib/theme";
import SafeScreen from "@/components/common/SafeScreen";
import { rStyles } from "../styles/report.styles";
import { useCreateReport, useUpdateReport } from "../hooks/report.hooks";
import CategoryPicker from "../components/CategoryPicker";
import SubCategoryPicker from "../components/SubCategoryPicker";
import LeafletMap from "../components/LeafletMap";
import type { CreateReportData, ReportCategory } from "../api/types";
import { useLocalSearchParams } from "expo-router";

type MapMode = "none" | "display" | "picker";

export default function CreateReportScreen() {
  const theme = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ReportCategory | null>(null);
  const [subCategory, setSubCategory] = useState<string | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [anonymous, setAnonymous] = useState(false);
  const [district, setDistrict] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [mapMode, setMapMode] = useState<MapMode>("none");
  const [isMapInteracting, setIsMapInteracting] = useState(false);

  const createMut = useCreateReport(() => router.back());
  const updateMut = useUpdateReport(() => router.back());
  const mutation = isEdit ? updateMut : createMut;

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ allowsMultipleSelection: true, quality: 0.7 });
    if (!result.canceled) {
      setPhotos((prev) => [...prev, ...result.assets.map((a) => a.uri)]);
    }
  };

  const pickLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") { Alert.alert("Permission denied", "Location permission is required"); return; }
    Alert.alert("Getting location", "Please wait...");
    const loc = await Location.getCurrentPositionAsync({});
    setLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
    setMapMode("display");
  };

  const handleSubmit = () => {
    if (!title.trim()) { Alert.alert("Required", "Title is required"); return; }
    if (!description.trim()) { Alert.alert("Required", "Description is required"); return; }
    if (!category) { Alert.alert("Required", "Category is required"); return; }
    if (!district.trim()) { Alert.alert("Required", "District is required"); return; }

    const data: CreateReportData = {
      title: title.trim(),
      description: description.trim(),
      category,
      subCategory: subCategory || undefined,
      images: photos.length > 0 ? photos : undefined,
      isAnonymous: anonymous,
      location: location
        ? { type: "Point", coordinates: [location.lng, location.lat], district: district.trim(), address: location.address || `${location.lat},${location.lng}` }
        : { type: "Point", coordinates: [84.7, 25.6], district: district.trim(), address: district.trim() },
    };

    if (isEdit) {
      updateMut.mutate({ id, data });
    } else {
      createMut.mutate(data);
    }
  };

  return (
    <SafeScreen style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={[rStyles.header, { backgroundColor: theme.bg }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={theme.text} />
        </TouchableOpacity>
        <Text style={[rStyles.title, { color: theme.text }]}>{isEdit ? "Edit Report" : "New Report"}</Text>
        <TouchableOpacity onPress={handleSubmit} disabled={mutation.isPending}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: mutation.isPending ? theme.neutral300 : theme.primary }}>
            {mutation.isPending ? "Saving..." : "Submit"}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={rStyles.form}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={!isMapInteracting}
        showsVerticalScrollIndicator={false}
      >
        <View style={rStyles.formGroup}>
          <Text style={[rStyles.label, { color: theme.text }]}>Title *</Text>
          <TextInput
            style={[rStyles.input, { backgroundColor: theme.bgSurface, borderColor: theme.border, color: theme.text }]}
            placeholder="What's the issue?"
            placeholderTextColor={theme.textSecondary}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={rStyles.formGroup}>
          <Text style={[rStyles.label, { color: theme.text }]}>Description</Text>
          <TextInput
            style={[rStyles.textArea, { backgroundColor: theme.bgSurface, borderColor: theme.border, color: theme.text }]}
            placeholder="Describe the issue in detail..."
            placeholderTextColor={theme.textSecondary}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </View>

        <View style={rStyles.formGroup}>
          <Text style={[rStyles.label, { color: theme.text }]}>Category *</Text>
          <CategoryPicker selected={category} onSelect={(c) => { setCategory(c as ReportCategory); setSubCategory(null); }} />
        </View>

        {category && (
          <View style={rStyles.formGroup}>
            <Text style={[rStyles.label, { color: theme.text }]}>Sub Category</Text>
            <SubCategoryPicker category={category} selected={subCategory} onSelect={setSubCategory} />
          </View>
        )}

        <View style={rStyles.formGroup}>
          <Text style={[rStyles.label, { color: theme.text }]}>Photos</Text>
          <View style={rStyles.imagePickerArea}>
            {photos.map((uri, i) => (
              <TouchableOpacity key={i} onPress={() => setPhotos((p) => p.filter((_, idx) => idx !== i))}>
                <Image source={{ uri }} style={rStyles.imagePreview} />
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[rStyles.imagePickerButton, { borderColor: theme.border }]} onPress={pickImage}>
              <Ionicons name="camera-outline" size={24} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={rStyles.formGroup}>
          <Text style={[rStyles.label, { color: theme.text }]}>District *</Text>
          <TextInput
            style={[rStyles.input, { backgroundColor: theme.bgSurface, borderColor: theme.border, color: theme.text }]}
            placeholder="e.g. Buxar"
            placeholderTextColor={theme.textSecondary}
            value={district}
            onChangeText={setDistrict}
          />
        </View>

        <View style={rStyles.formGroup}>
          <Text style={[rStyles.label, { color: theme.text }]}>Location</Text>
          <View style={[rStyles.row, { gap: 8, marginBottom: 8 }]}>
            <TouchableOpacity
              style={[rStyles.submitButton, { backgroundColor: theme.primary, flex: 1, paddingVertical: 10, marginTop: 0 }]}
              onPress={pickLocation}
            >
              <Ionicons name="locate" size={16} color="#fff" style={{ marginRight: 4 }} />
              <Text style={rStyles.submitButtonText}>Use My Location</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[rStyles.submitButton, { backgroundColor: theme.bgSurface, flex: 1, paddingVertical: 10, marginTop: 0, borderWidth: 1, borderColor: theme.border }]}
              onPress={() => { setIsMapInteracting(false); setMapMode(mapMode === "picker" ? "none" : "picker"); }}
            >
              <Ionicons name="map-outline" size={16} color={theme.text} style={{ marginRight: 4 }} />
              <Text style={[rStyles.submitButtonText, { color: theme.text }]}>Pick on Map</Text>
            </TouchableOpacity>
          </View>

          {location && mapMode === "display" && (
            <LeafletMap
              center={{ lat: location.lat, lng: location.lng }}
              zoom={17}
              height={200}
              markers={[{ id: "selected", lat: location.lat, lng: location.lng, title: "Selected", color: "#E53935" }]}
              onInteractionStart={() => setIsMapInteracting(true)}
              onInteractionEnd={() => setIsMapInteracting(false)}
            />
          )}

          {mapMode === "picker" && (
            <View style={{ height: 300 }}>
              <LeafletMap
                height={300}
                center={location ? { lat: location.lat, lng: location.lng } : { lat: 25.6, lng: 84.7 }}
                zoom={17}
                onLocationSelect={(lat, lng) => { setLocation({ lat, lng }); setMapMode("display"); setIsMapInteracting(false); }}
                onInteractionStart={() => setIsMapInteracting(true)}
                onInteractionEnd={() => setIsMapInteracting(false)}
              />
            </View>
          )}
        </View>

        <View style={rStyles.anonymousRow}>
          <TouchableOpacity
            style={{
              width: 24, height: 24, borderRadius: 4, borderWidth: 2,
              borderColor: anonymous ? theme.primary : theme.border,
              backgroundColor: anonymous ? theme.primary : "transparent",
              alignItems: "center", justifyContent: "center",
            }}
            onPress={() => setAnonymous(!anonymous)}
          >
            {anonymous && <Ionicons name="checkmark" size={16} color="#fff" />}
          </TouchableOpacity>
          <Text style={[rStyles.label, { color: theme.text, marginBottom: 0 }]}>Post anonymously</Text>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
