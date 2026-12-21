import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { listings, addToCart, submitBid } = useMobileStore();
  const listing = listings.find((l) => l.id === id);

  const [qty, setQty] = useState(listing?.minOrderKg ?? 10);
  const [bidOpen, setBidOpen] = useState(false);
  const [bidQty, setBidQty] = useState("200");
  const [bidPrice, setBidPrice] = useState(String(Math.round((listing?.pricePerKg ?? 100) * 0.9)));
  const [bidNote, setBidNote] = useState("");

  if (!listing) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Mango listing not found.</Text>
      </View>
    );
  }

  function handleAdd() {
    addToCart(listing!.id, qty);
    Alert.alert("Added to cart", `${qty} kg of ${listing!.variety} added.`, [
      { text: "Continue" },
      { text: "View Cart", onPress: () => router.push("/cart") },
    ]);
  }

  function handleBid() {
    const q = Number(bidQty);
    const p = Number(bidPrice);
    if (!q || !p) return;
    submitBid(listing!.id, q, p, bidNote || "Bulk quote enquiry from mobile app.");
    setBidOpen(false);
    Alert.alert("Bid Sent", "Track seller response in Buyer Dashboard.");
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        {listing.localImageUri ? (
          <Image source={{ uri: listing.localImageUri }} style={styles.photo} />
        ) : (
          <View style={styles.heroEmoji}>
            <Text style={{ fontSize: 64 }}>🥭</Text>
          </View>
        )}
        <View style={styles.badges}>
          <Text style={styles.badgeGreen}>{listing.grade}</Text>
          {listing.giTagged && <Text style={styles.badgeYellow}>GI Tagged</Text>}
          {listing.isOrganic && <Text style={styles.badgeGreen}>Organic</Text>}
        </View>
      </View>

      <Text style={styles.location}>
        {listing.district}, {listing.state} · {listing.variety}
      </Text>
      <Text style={styles.title}>{listing.title}</Text>
      <Text style={styles.seller}>{listing.sellerName} · ★ {listing.rating || "New"}</Text>

      <View style={styles.priceBox}>
        <Text style={styles.price}>
          {formatINR(listing.pricePerKg)}
          <Text style={{ fontSize: 14, fontWeight: "500", color: COLORS.muted }}> / kg</Text>
        </Text>
        <Text style={styles.stock}>
          {listing.availableKg.toLocaleString("en-IN")} kg available · Min {listing.minOrderKg} kg
        </Text>
      </View>

      <Text style={styles.desc}>{listing.description}</Text>

      <View style={styles.specGrid}>
        <View style={styles.specItem}>
          <Text style={styles.specLabel}>Brix Sweetness</Text>
          <Text style={styles.specVal}>{listing.brix}</Text>
        </View>
        <View style={styles.specItem}>
          <Text style={styles.specLabel}>Ripeness</Text>
          <Text style={styles.specVal}>{listing.ripeness}</Text>
        </View>
        <View style={[styles.specItem, { width: "100%" }]}>
          <Text style={styles.specLabel}>Packaging</Text>
          <Text style={styles.specVal}>{listing.packaging}</Text>
        </View>
      </View>

      {/* Quantity */}
      <View style={styles.qtyRow}>
        <Text style={styles.qtyLabel}>Order Qty (kg)</Text>
        <View style={styles.stepper}>
          <Pressable
            style={styles.stepBtn}
            onPress={() => setQty((q) => Math.max(listing.minOrderKg, q - 5))}
          >
            <Ionicons name="remove" size={18} color={COLORS.orchard900} />
          </Pressable>
          <Text style={styles.qtyVal}>{qty} kg</Text>
          <Pressable
            style={styles.stepBtn}
            onPress={() => setQty((q) => Math.min(listing.availableKg, q + 5))}
          >
            <Ionicons name="add" size={18} color={COLORS.orchard900} />
          </Pressable>
        </View>
      </View>

      <Pressable style={styles.primaryBtn} onPress={handleAdd}>
        <Text style={styles.primaryText}>Add to Cart · {formatINR(qty * listing.pricePerKg)}</Text>
      </Pressable>

      <Pressable style={styles.mangoBtn} onPress={() => setBidOpen(true)}>
        <Text style={styles.mangoText}>Request Bulk Quote / Place Bid</Text>
      </Pressable>

      {/* Bid Modal */}
      <Modal visible={bidOpen} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Submit Bulk Bid</Text>
            <Text style={styles.specLabel}>Quantity (kg)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={bidQty} onChangeText={setBidQty} />
            <Text style={styles.specLabel}>Offer Price (₹/kg)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={bidPrice} onChangeText={setBidPrice} />
            <Text style={styles.specLabel}>Note</Text>
            <TextInput
              style={styles.input}
              placeholder="Dispatch date or packaging request"
              value={bidNote}
              onChangeText={setBidNote}
            />
            <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
              <Pressable style={[styles.cancelBtn, { flex: 1 }]} onPress={() => setBidOpen(false)}>
                <Text style={{ fontWeight: "700", color: COLORS.orchard800 }}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.primaryBtn, { flex: 1, marginTop: 0 }]} onPress={handleBid}>
                <Text style={styles.primaryText}>Send Bid</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 18, paddingBottom: 40 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  errorText: { fontSize: 16, fontWeight: "700", color: COLORS.orchard900 },
  heroCard: {
    backgroundColor: COLORS.mango50,
    borderRadius: RADIUS.xl,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.mango200,
    marginBottom: 16,
  },
  photo: { width: "100%", height: 220, resizeMode: "cover" },
  heroEmoji: { height: 200, alignItems: "center", justifyContent: "center" },
  badges: { flexDirection: "row", gap: 6, padding: 12 },
  badgeGreen: {
    backgroundColor: COLORS.orchard700,
    color: COLORS.white,
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: "hidden",
  },
  badgeYellow: {
    backgroundColor: COLORS.mango400,
    color: COLORS.orchard950,
    fontSize: 11,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: "hidden",
  },
  location: { fontSize: 12, fontWeight: "700", color: COLORS.orchard700, textTransform: "uppercase" },
  title: { fontSize: 23, fontWeight: "800", color: COLORS.orchard900, marginTop: 4 },
  seller: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  priceBox: {
    backgroundColor: COLORS.mango50,
    borderWidth: 1,
    borderColor: COLORS.mango200,
    borderRadius: RADIUS.md,
    padding: 14,
    marginTop: 14,
  },
  price: { fontSize: 28, fontWeight: "800", color: COLORS.orchard900 },
  stock: { fontSize: 12, color: COLORS.orchard700, fontWeight: "600", marginTop: 2 },
  desc: { fontSize: 14, color: COLORS.text, lineHeight: 22, marginTop: 14 },
  specGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  specItem: {
    width: "48%",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 12,
  },
  specLabel: { fontSize: 10, fontWeight: "700", color: COLORS.muted, textTransform: "uppercase", marginTop: 6 },
  specVal: { fontSize: 13, fontWeight: "800", color: COLORS.orchard900, marginTop: 2 },
  qtyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
  },
  qtyLabel: { fontSize: 14, fontWeight: "800", color: COLORS.orchard900 },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
  },
  stepBtn: { padding: 10 },
  qtyVal: { fontSize: 14, fontWeight: "800", paddingHorizontal: 14, color: COLORS.orchard900 },
  primaryBtn: {
    backgroundColor: COLORS.orchard700,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 18,
  },
  primaryText: { color: COLORS.white, fontWeight: "800", fontSize: 15 },
  mangoBtn: {
    backgroundColor: COLORS.mango400,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  mangoText: { color: COLORS.orchard950, fontWeight: "800", fontSize: 14 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(10,31,22,0.6)", justifyContent: "flex-end" },
  modalCard: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 22 },
  modalTitle: { fontSize: 19, fontWeight: "800", color: COLORS.orchard900, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.orchard50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
  },
});
