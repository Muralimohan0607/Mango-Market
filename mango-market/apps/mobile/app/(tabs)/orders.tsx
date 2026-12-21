import { useRouter } from "expo-router";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

export default function OrdersScreen() {
  const router = useRouter();
  const { orders } = useMobileStore();

  return (
    <FlatList
      style={styles.page}
      contentContainerStyle={styles.content}
      data={orders}
      keyExtractor={(o) => o.id}
      ListEmptyComponent={<Text style={styles.empty}>No orders yet.</Text>}
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() => router.push(`/orders/${item.id}` as never)}
        >
          <View style={styles.rowBetween}>
            <Text style={styles.num}>{item.orderNumber}</Text>
            <Text style={styles.badge}>{item.status.replace("_", " ")}</Text>
          </View>
          <Text style={styles.seller}>{item.sellerName}</Text>
          <Text style={styles.meta}>
            {item.quantityKg} kg {item.variety} · {item.paymentMethod}
          </Text>
          <View style={styles.footer}>
            <Text style={styles.total}>{formatINR(item.totalAmount)}</Text>
            <Text style={styles.link}>Track →</Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 28 },
  empty: { textAlign: "center", color: COLORS.muted, marginTop: 40 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  num: { fontSize: 15, fontWeight: "800", color: COLORS.orchard900 },
  badge: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.orchard800,
    backgroundColor: COLORS.orchard100,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
    textTransform: "uppercase",
    overflow: "hidden",
  },
  seller: { fontSize: 14, fontWeight: "700", color: COLORS.orchard800, marginTop: 6 },
  meta: { fontSize: 12, color: COLORS.muted, marginTop: 3 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.orchard50,
  },
  total: { fontSize: 17, fontWeight: "800", color: COLORS.orchard900 },
  link: { fontSize: 13, fontWeight: "800", color: COLORS.orchard700 },
});
