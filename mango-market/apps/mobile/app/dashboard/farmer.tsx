import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { mobileApi, getMobileApiUrl } from "../../lib/api";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

export default function FarmerDashboardScreen() {
  const { listings, addListing, toggleListingPause } = useMobileStore();
  const [title, setTitle] = useState("");
  const [variety, setVariety] = useState("Alphonso");
  const [price, setPrice] = useState("280");
  const [qty, setQty] = useState("500");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [aiHint, setAiHint] = useState<string | null>(null);

  async function pickImage(useCamera: boolean) {
    const perm = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert("Permission required", "Allow camera/gallery access to upload mango photos.");
      return;
    }
    const result = useCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.75, allowsEditing: true })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.75, allowsEditing: true });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setPhotoUri(uri);
      setAiHint("Photo attached. Advisory AI upload connects when FastAPI is running.");

      if (getMobileApiUrl()) {
        try {
          const res = await mobileApi.assessMangoImage(uri);
          setAiHint(`AI Hint (${res.engine_mode}): ${res.predicted_grade ?? ""} · ${res.predicted_ripeness ?? ""}`);
        } catch {
          // Offline safe fallback already shown above
        }
      }
    }
  }

  function handlePublish() {
    if (!title.trim() || !Number(price) || !Number(qty)) {
      Alert.alert("Missing details", "Enter a title, price, and quantity.");
      return;
    }
    addListing({
      title: title.trim(),
      variety,
      sellerName: "My Orchard",
      state: "Maharashtra",
      district: "Ratnagiri",
      grade: "Grade A",
      pricePerKg: Number(price),
      availableKg: Number(qty),
      minOrderKg: 10,
      brix: "18.5° Bx",
      ripeness: "Raw / Shipping Stage",
      packaging: "10 kg ventilated carton",
      isOrganic: false,
      giTagged: true,
      exportReady: false,
      localImageUri: photoUri ?? undefined,
      description: `Direct farm-harvested ${variety} lot published via Mango Market Mobile.`,
    });
    setTitle("");
    setPhotoUri(null);
    setAiHint(null);
    Alert.alert("Published!", "Your mango lot is now visible in the Marketplace tab.");
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.formCard}>
        <Text style={styles.heading}>Publish Harvest Lot</Text>
        <Text style={styles.sub}>Snap a harvest photo using the camera or pick from gallery.</Text>

        <View style={styles.photoRow}>
          <Pressable style={styles.photoBtn} onPress={() => pickImage(true)}>
            <Text style={styles.photoBtnText}>📷 Camera</Text>
          </Pressable>
          <Pressable style={styles.photoBtn} onPress={() => pickImage(false)}>
            <Text style={styles.photoBtnText}>🖼️ Gallery</Text>
          </Pressable>
        </View>

        {photoUri && <Image source={{ uri: photoUri }} style={styles.preview} />}
        {aiHint && (
          <View style={styles.hintBox}>
            <Text style={styles.hintText}>{aiHint}</Text>
          </View>
        )}

        <Text style={styles.label}>Listing Title</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Fresh Devgad Alphonso Lot"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Variety</Text>
        <TextInput style={styles.input} value={variety} onChangeText={setVariety} />

        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Price (₹/kg)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={price} onChangeText={setPrice} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Quantity (kg)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={qty} onChangeText={setQty} />
          </View>
        </View>

        <Pressable style={styles.publishBtn} onPress={handlePublish}>
          <Text style={styles.publishText}>Publish to Marketplace</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Manage My Lots ({listings.length})</Text>
      {listings.slice(0, 6).map((l) => (
        <View key={l.id} style={styles.lotCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.lotTitle}>{l.title}</Text>
            <Text style={styles.sub}>
              {formatINR(l.pricePerKg)}/kg · {l.availableKg} kg · {l.status}
            </Text>
          </View>
          <Pressable style={styles.pauseBtn} onPress={() => toggleListingPause(l.id)}>
            <Text style={styles.pauseText}>{l.status === "active" ? "Pause" : "Activate"}</Text>
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 32 },
  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 20,
  },
  heading: { fontSize: 18, fontWeight: "800", color: COLORS.orchard900 },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  photoRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  photoBtn: {
    flex: 1,
    backgroundColor: COLORS.orchard50,
    borderWidth: 1,
    borderColor: COLORS.orchard700,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
  },
  photoBtnText: { fontWeight: "700", color: COLORS.orchard800, fontSize: 13 },
  preview: { width: "100%", height: 170, borderRadius: RADIUS.sm, marginTop: 12 },
  hintBox: {
    backgroundColor: COLORS.mango50,
    borderWidth: 1,
    borderColor: COLORS.mango400,
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
  },
  hintText: { fontSize: 11, color: COLORS.orchard900 },
  label: { fontSize: 11, fontWeight: "700", color: COLORS.orchard800, textTransform: "uppercase", marginTop: 12, marginBottom: 5 },
  input: {
    backgroundColor: COLORS.cream,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  publishBtn: { backgroundColor: COLORS.mango400, borderRadius: RADIUS.md, paddingVertical: 14, alignItems: "center", marginTop: 18 },
  publishText: { color: COLORS.orchard950, fontWeight: "800", fontSize: 15 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900, marginBottom: 10 },
  lotCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  lotTitle: { fontSize: 14, fontWeight: "800", color: COLORS.orchard900 },
  pauseBtn: { backgroundColor: COLORS.orchard50, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border },
  pauseText: { fontSize: 12, fontWeight: "700", color: COLORS.orchard800 },
});
