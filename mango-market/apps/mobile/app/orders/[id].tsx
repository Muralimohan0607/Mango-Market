import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

export default function OrderTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders } = useMobileStore();
  const order = orders.find((o) => o.id === id);

  if (!order) {
    return (
      <View style={styles.center}>
        <Text style={styles.num}>Order not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.num}>{order.orderNumber}</Text>
        <Text style={styles.status}>Status: {order.status.replace("_", " ").toUpperCase()}</Text>
        <Text style={styles.meta}>
          {order.sellerName} · {order.quantityKg} kg {order.variety}
        </Text>
        <Text style={styles.total}>{formatINR(order.totalAmount)}</Text>
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          Manual shipment milestones shown. Live GPS requires a contracted fleet-tracking provider.
        </Text>
      </View>

      <Text style={styles.heading}>Tracking Timeline</Text>
      {[...order.events].reverse().map((ev, idx) => (
        <View key={idx} style={styles.eventRow}>
          <View style={[styles.dot, idx === 0 && styles.dotActive]} />
          <View style={styles.eventBody}>
            <Text style={styles.eventTitle}>{ev.title}</Text>
            <Text style={styles.eventLoc}>
              {ev.location} · {ev.timestamp}
            </Text>
            <Text style={styles.eventNote}>{ev.note}</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 32 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: {
    backgroundColor: COLORS.orchard900,
    borderRadius: RADIUS.lg,
    padding: 18,
    marginBottom: 14,
  },
  num: { fontSize: 20, fontWeight: "800", color: COLORS.white },
  status: { fontSize: 12, fontWeight: "800", color: COLORS.mango400, marginTop: 6 },
  meta: { fontSize: 13, color: "#d1fae5", marginTop: 6 },
  total: { fontSize: 22, fontWeight: "800", color: COLORS.white, marginTop: 10 },
  notice: {
    backgroundColor: COLORS.mango100,
    borderRadius: RADIUS.sm,
    padding: 12,
    marginBottom: 18,
  },
  noticeText: { fontSize: 12, color: COLORS.orchard900 },
  heading: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900, marginBottom: 12 },
  eventRow: { flexDirection: "row", gap: 12, marginBottom: 14 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.orchard600, marginTop: 4 },
  dotActive: { backgroundColor: COLORS.mango500, width: 14, height: 14, borderRadius: 7 },
  eventBody: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  eventTitle: { fontSize: 14, fontWeight: "800", color: COLORS.orchard900 },
  eventLoc: { fontSize: 11, color: COLORS.orchard700, fontWeight: "600", marginTop: 2 },
  eventNote: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
});
