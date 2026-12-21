import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

export default function BuyerDashboardScreen() {
  const router = useRouter();
  const { orders, bids, respondBid } = useMobileStore();
  const totalSpend = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.totalAmount, 0);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.kpiRow}>
        <View style={styles.kpi}>
          <Text style={styles.kpiLabel}>DEMO SPEND</Text>
          <Text style={styles.kpiVal}>{formatINR(totalSpend)}</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={styles.kpiLabel}>ACTIVE BIDS</Text>
          <Text style={styles.kpiVal}>{bids.filter((b) => b.status === "pending" || b.status === "countered").length}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent Orders</Text>
      {orders.map((o) => (
        <Pressable
          key={o.id}
          style={styles.card}
          onPress={() => router.push(`/orders/${o.id}` as never)}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.bold}>{o.orderNumber}</Text>
            <Text style={styles.badge}>{o.status.replace("_", " ")}</Text>
          </View>
          <Text style={styles.sub}>{o.sellerName} · {o.quantityKg} kg {o.variety}</Text>
          <Text style={styles.amount}>{formatINR(o.totalAmount)}</Text>
        </Pressable>
      ))}

      <Text style={styles.sectionTitle}>My Bids & Counteroffers</Text>
      {bids.map((b) => (
        <View key={b.id} style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.bold}>{b.listingTitle}</Text>
            <Text style={styles.badgeYellow}>{b.status}</Text>
          </View>
          <Text style={styles.sub}>
            {b.quantityKg} kg · Offered {formatINR(b.offeredPricePerKg)}/kg
            {b.counterPricePerKg ? ` · Counter ${formatINR(b.counterPricePerKg)}/kg` : ""}
          </Text>
          {b.status === "countered" && (
            <Pressable style={styles.acceptBtn} onPress={() => respondBid(b.id, "accepted")}>
              <Text style={styles.acceptText}>Accept Counteroffer</Text>
            </Pressable>
          )}
          {b.status === "pending" && (
            <Pressable style={styles.withdrawBtn} onPress={() => respondBid(b.id, "withdrawn")}>
              <Text style={styles.withdrawText}>Withdraw Bid</Text>
            </Pressable>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 32 },
  kpiRow: { flexDirection: "row", gap: 10, marginBottom: 18 },
  kpi: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
  },
  kpiLabel: { fontSize: 10, fontWeight: "800", color: COLORS.muted, letterSpacing: 1 },
  kpiVal: { fontSize: 22, fontWeight: "800", color: COLORS.orchard900, marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900, marginBottom: 10, marginTop: 6 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 },
  bold: { fontSize: 14, fontWeight: "800", color: COLORS.orchard900, flex: 1 },
  badge: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.orchard800,
    backgroundColor: COLORS.orchard100,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    textTransform: "uppercase",
    overflow: "hidden",
  },
  badgeYellow: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.orchard950,
    backgroundColor: COLORS.mango200,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
    textTransform: "uppercase",
    overflow: "hidden",
  },
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  amount: { fontSize: 16, fontWeight: "800", color: COLORS.orchard700, marginTop: 8 },
  acceptBtn: { backgroundColor: COLORS.orchard700, padding: 10, borderRadius: 8, alignItems: "center", marginTop: 10 },
  acceptText: { color: COLORS.white, fontWeight: "700", fontSize: 12 },
  withdrawBtn: { borderWidth: 1, borderColor: COLORS.danger, padding: 9, borderRadius: 8, alignItems: "center", marginTop: 10 },
  withdrawText: { color: COLORS.danger, fontWeight: "700", fontSize: 12 },
});
