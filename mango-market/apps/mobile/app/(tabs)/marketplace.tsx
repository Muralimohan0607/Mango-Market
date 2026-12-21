import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { matchesMobileSearch } from "../../lib/data";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

const VARIETIES = ["All", "Alphonso", "Kesar", "Banganapalli", "Dashehari", "Totapuri"];

export default function MarketplaceScreen() {
  const router = useRouter();
  const { listings, addToCart, refreshHealthAndListings, cartCount } = useMobileStore();
  const [query, setQuery] = useState("");
  const [variety, setVariety] = useState("All");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(
    () =>
      listings
        .filter((l) => l.status === "active")
        .filter((l) => variety === "All" || l.variety === variety)
        .filter((l) => matchesMobileSearch(query, l)),
    [listings, query, variety]
  );

  async function onRefresh() {
    setRefreshing(true);
    await refreshHealthAndListings();
    setRefreshing(false);
  }

  return (
    <View style={styles.page}>
      <View style={styles.searchWrap}>
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={COLORS.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search (English, हिन्दी, తెలుగు, ಕನ್ನಡ...)"
            value={query}
            onChangeText={setQuery}
          />
          <Pressable style={styles.cartPill} onPress={() => router.push("/cart")}>
            <Ionicons name="cart" size={16} color={COLORS.orchard900} />
            <Text style={styles.cartText}>{cartCount}</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {VARIETIES.map((v) => (
            <Pressable
              key={v}
              onPress={() => setVariety(v)}
              style={[styles.chip, variety === v && styles.chipActive]}
            >
              <Text style={[styles.chipText, variety === v && styles.chipTextActive]}>{v}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.orchard700} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No mango lots found</Text>
            <Text style={styles.emptyText}>Try clearing your search or selecting All varieties.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(`/listings/${item.id}` as never)}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.variety}>{item.variety} · {item.grade}</Text>
              <Text style={styles.rating}>★ {item.rating > 0 ? item.rating.toFixed(1) : "New"}</Text>
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.meta}>
              {item.district}, {item.state} · Min {item.minOrderKg} kg
            </Text>
            <View style={styles.footer}>
              <View>
                <Text style={styles.price}>{formatINR(item.pricePerKg)} / kg</Text>
                <Text style={styles.stock}>{item.availableKg.toLocaleString("en-IN")} kg available</Text>
              </View>
              <Pressable
                style={styles.addBtn}
                onPress={() => addToCart(item.id, item.minOrderKg)}
              >
                <Ionicons name="add" size={16} color={COLORS.white} />
                <Text style={styles.addText}>Add</Text>
              </Pressable>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  searchWrap: { backgroundColor: COLORS.white, padding: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.orchard50,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 13, color: COLORS.orchard900 },
  cartPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.mango400,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 99,
  },
  cartText: { fontWeight: "800", fontSize: 12, color: COLORS.orchard950 },
  chips: { gap: 8, paddingTop: 12 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  chipActive: { backgroundColor: COLORS.orchard700, borderColor: COLORS.orchard700 },
  chipText: { fontSize: 12, fontWeight: "700", color: COLORS.orchard800 },
  chipTextActive: { color: COLORS.white },
  list: { padding: 14, paddingBottom: 24 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  variety: { fontSize: 11, fontWeight: "800", color: COLORS.orchard700, textTransform: "uppercase" },
  rating: { fontSize: 12, fontWeight: "700", color: COLORS.mango600 },
  title: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900, marginTop: 6 },
  meta: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.orchard50,
  },
  price: { fontSize: 19, fontWeight: "800", color: COLORS.orchard900 },
  stock: { fontSize: 11, color: COLORS.orchard700, fontWeight: "600" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: COLORS.orchard700,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
  },
  addText: { color: COLORS.white, fontWeight: "700", fontSize: 13 },
  empty: { padding: 40, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900 },
  emptyText: { fontSize: 13, color: COLORS.muted, marginTop: 6, textAlign: "center" },
});
