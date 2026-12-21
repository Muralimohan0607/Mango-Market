import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useMobileStore } from "../lib/store";
import { COLORS, RADIUS, formatINR } from "../lib/theme";

export default function CartScreen() {
  const router = useRouter();
  const { cart, listings, updateCartQty, removeFromCart } = useMobileStore();

  const items = cart
    .map((c) => {
      const listing = listings.find((l) => l.id === c.listingId);
      return listing ? { ...c, listing } : null;
    })
    .filter(Boolean) as { listingId: string; quantityKg: number; listing: (typeof listings)[number] }[];

  const subtotal = items.reduce((s, i) => s + i.listing.pricePerKg * i.quantityKg, 0);
  const shipping = subtotal === 0 || subtotal >= 10000 ? 0 : 350;
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="cart-outline" size={54} color={COLORS.muted} />
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Pressable style={styles.btn} onPress={() => router.replace("/(tabs)/marketplace")}>
          <Text style={styles.btnText}>Browse Mangoes</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {items.map(({ listing, quantityKg }) => (
        <View key={listing.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.title}>{listing.title}</Text>
            <Pressable onPress={() => removeFromCart(listing.id)}>
              <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
            </Pressable>
          </View>
          <Text style={styles.sub}>
            {listing.sellerName} · {formatINR(listing.pricePerKg)} / kg
          </Text>
          <View style={styles.footer}>
            <View style={styles.stepper}>
              <Pressable style={styles.step} onPress={() => updateCartQty(listing.id, quantityKg - 5)}>
                <Ionicons name="remove" size={16} color={COLORS.orchard900} />
              </Pressable>
              <Text style={styles.qty}>{quantityKg} kg</Text>
              <Pressable style={styles.step} onPress={() => updateCartQty(listing.id, quantityKg + 5)}>
                <Ionicons name="add" size={16} color={COLORS.orchard900} />
              </Pressable>
            </View>
            <Text style={styles.lineTotal}>{formatINR(listing.pricePerKg * quantityKg)}</Text>
          </View>
        </View>
      ))}

      <View style={styles.summary}>
        <View style={styles.rowBetween}>
          <Text style={styles.sumLabel}>Subtotal</Text>
          <Text style={styles.sumVal}>{formatINR(subtotal)}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.sumLabel}>Shipping (free ≥ ₹10,000)</Text>
          <Text style={styles.sumVal}>{shipping === 0 ? "Free" : formatINR(shipping)}</Text>
        </View>
        <View style={[styles.rowBetween, { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border }]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalVal}>{formatINR(total)}</Text>
        </View>
      </View>

      <Pressable style={styles.checkoutBtn} onPress={() => router.push("/checkout")}>
        <Text style={styles.checkoutText}>Proceed to Checkout →</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 36 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32, backgroundColor: COLORS.cream },
  emptyTitle: { fontSize: 18, fontWeight: "800", color: COLORS.orchard900, marginTop: 12 },
  btn: { backgroundColor: COLORS.orchard700, paddingHorizontal: 22, paddingVertical: 12, borderRadius: RADIUS.md, marginTop: 16 },
  btnText: { color: COLORS.white, fontWeight: "700" },
  card: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, padding: 14, marginBottom: 12 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  title: { flex: 1, fontSize: 15, fontWeight: "800", color: COLORS.orchard900 },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 12 },
  stepper: { flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: COLORS.border, borderRadius: 8 },
  step: { padding: 8 },
  qty: { paddingHorizontal: 10, fontWeight: "800", color: COLORS.orchard900 },
  lineTotal: { fontSize: 17, fontWeight: "800", color: COLORS.orchard900 },
  summary: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, padding: 16, marginTop: 8, gap: 6 },
  sumLabel: { fontSize: 13, color: COLORS.muted },
  sumVal: { fontSize: 13, fontWeight: "700", color: COLORS.orchard900 },
  totalLabel: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900 },
  totalVal: { fontSize: 20, fontWeight: "800", color: COLORS.orchard700 },
  checkoutBtn: { backgroundColor: COLORS.mango400, borderRadius: RADIUS.md, paddingVertical: 15, alignItems: "center", marginTop: 16 },
  checkoutText: { color: COLORS.orchard950, fontWeight: "800", fontSize: 15 },
});
