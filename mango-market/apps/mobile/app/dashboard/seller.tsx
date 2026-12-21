import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { MobileOrder } from "../../lib/data";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

const NEXT_STATUS: Partial<Record<MobileOrder["status"], MobileOrder["status"]>> = {
  pending: "confirmed",
  confirmed: "packed",
  packed: "dispatched",
  dispatched: "in_transit",
  in_transit: "delivered",
};

export default function SellerDashboardScreen() {
  const { orders, bids, updateOrderStatus, respondBid } = useMobileStore();
  const gmv = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.totalAmount, 0);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.kpiRow}>
        <View style={styles.kpi}>
          <Text style={styles.kpiLabel}>ORDER VALUE</Text>
          <Text style={styles.kpiVal}>{formatINR(gmv)}</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={styles.kpiLabel}>OPEN ORDERS</Text>
          <Text style={styles.kpiVal}>
            {orders.filter((o) => !["delivered", "cancelled"].includes(o.status)).length}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Fulfilment Queue</Text>
      {orders.map((o) => {
        const next = NEXT_STATUS[o.status];
        return (
          <View key={o.id} style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.bold}>{o.orderNumber}</Text>
              <Text style={styles.badge}>{o.status.replace("_", " ")}</Text>
            </View>
            <Text style={styles.sub}>
              {o.quantityKg} kg {o.variety} · {formatINR(o.totalAmount)}
            </Text>
            {next && (
              <Pressable style={styles.actionBtn} onPress={() => updateOrderStatus(o.id, next)}>
                <Text style={styles.actionText}>Mark as {next.replace("_", " ")}</Text>
              </Pressable>
            )}
          </View>
        );
      })}

      <Text style={styles.sectionTitle}>Wholesale Bids</Text>
      {bids.map((b) => (
        <View key={b.id} style={styles.card}>
          <Text style={styles.bold}>{b.listingTitle}</Text>
          <Text style={styles.sub}>
            {b.quantityKg} kg @ {formatINR(b.offeredPricePerKg)}/kg · Status: {b.status}
          </Text>
          {b.status === "pending" && (
            <View style={{ flexDirection: "row", gap: 8, marginTop: 10 }}>
              <Pressable style={[styles.actionBtn, { flex: 1, marginTop: 0 }]} onPress={() => respondBid(b.id, "accepted")}>
                <Text style={styles.actionText}>Accept</Text>
              </Pressable>
              <Pressable style={[styles.rejectBtn, { flex: 1 }]} onPress={() => respondBid(b.id, "rejected")}>
                <Text style={styles.rejectText}>Reject</Text>
              </Pressable>
            </View>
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
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  bold: { fontSize: 14, fontWeight: "800", color: COLORS.orchard900 },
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
  sub: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  actionBtn: { backgroundColor: COLORS.orchard700, borderRadius: 8, paddingVertical: 10, alignItems: "center", marginTop: 10 },
  actionText: { color: COLORS.white, fontWeight: "700", fontSize: 12, textTransform: "capitalize" },
  rejectBtn: { borderWidth: 1, borderColor: COLORS.danger, borderRadius: 8, paddingVertical: 10, alignItems: "center" },
  rejectText: { color: COLORS.danger, fontWeight: "700", fontSize: 12 },
});
