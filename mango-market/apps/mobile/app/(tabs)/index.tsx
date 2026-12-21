import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS, formatINR } from "../../lib/theme";

const QUICK_ACTIONS = [
  { label: "Buyer", icon: "bag-handle" as const, href: "/dashboard/buyer" },
  { label: "Farmer", icon: "leaf" as const, href: "/dashboard/farmer" },
  { label: "Seller", icon: "storefront" as const, href: "/dashboard/seller" },
  { label: "Alerts", icon: "notifications" as const, href: "/notifications" },
];

export default function HomeMarketplaceScreen() {
  const router = useRouter();
  const { listings, cartCount, apiBanner, apiStatus, unreadCount, locale } = useMobileStore();
  const featured = listings.filter((l) => l.status === "active").slice(0, 4);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {/* Offline / API Status Banner */}
      <View
        style={[
          styles.statusBar,
          apiStatus === "online" ? styles.statusOnline : styles.statusDemo,
        ]}
      >
        <Ionicons
          name={apiStatus === "online" ? "checkmark-circle" : "cloud-offline"}
          size={15}
          color={apiStatus === "online" ? COLORS.orchard700 : "#92400e"}
        />
        <Text style={styles.statusText}>{apiBanner ?? "Interactive Demo Mode"}</Text>
      </View>

      {/* Hero Banner */}
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>INDIA-WIDE MANGO TRADE</Text>
        <Text style={styles.heroTitle}>Fresh from Indian orchards to your doorstep.</Text>
        <Text style={styles.heroDesc}>
          Direct pricing from verified farmers, wholesalers, and export packhouses.
        </Text>
        <View style={styles.heroButtons}>
          <Pressable style={styles.heroPrimary} onPress={() => router.push("/(tabs)/marketplace")}>
            <Text style={styles.heroPrimaryText}>Browse Mangoes</Text>
          </Pressable>
          <Pressable style={styles.heroSecondary} onPress={() => router.push("/cart")}>
            <Ionicons name="cart" size={16} color={COLORS.white} />
            <Text style={styles.heroSecondaryText}>Cart ({cartCount})</Text>
          </Pressable>
        </View>
      </View>

      {/* Quick Role & Utility Shortcuts */}
      <View style={styles.quickRow}>
        {QUICK_ACTIONS.map((a) => (
          <Pressable
            key={a.label}
            style={styles.quickCard}
            onPress={() => router.push(a.href as never)}
          >
            <View style={styles.quickIcon}>
              <Ionicons name={a.icon} size={20} color={COLORS.orchard700} />
              {a.label === "Alerts" && unreadCount > 0 && <View style={styles.unreadDot} />}
            </View>
            <Text style={styles.quickLabel}>{a.label}</Text>
          </Pressable>
        ))}
      </View>

      {/* Language shortcut pill */}
      <Pressable style={styles.langPill} onPress={() => router.push("/language")}>
        <Ionicons name="language" size={18} color={COLORS.orchard700} />
        <Text style={styles.langText}>
          Language: <Text style={{ fontWeight: "800" }}>{locale.toUpperCase()}</Text> · Tap to pick from 23 Indian languages
        </Text>
        <Ionicons name="chevron-forward" size={16} color={COLORS.muted} />
      </Pressable>

      {/* Featured Lots */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Harvest Lots</Text>
        <Link href="/(tabs)/marketplace" style={styles.seeAll}>
          See all →
        </Link>
      </View>

      {featured.map((item) => (
        <Pressable
          key={item.id}
          style={styles.card}
          onPress={() => router.push(`/listings/${item.id}` as never)}
        >
          <View style={styles.cardTop}>
            <View style={styles.gradeBadge}>
              <Text style={styles.gradeText}>{item.grade}</Text>
            </View>
            {item.giTagged && (
              <View style={[styles.gradeBadge, { backgroundColor: COLORS.mango100 }]}>
                <Text style={[styles.gradeText, { color: COLORS.mango600 }]}>GI Tagged</Text>
              </View>
            )}
            {item.isOrganic && (
              <View style={[styles.gradeBadge, { backgroundColor: COLORS.orchard100 }]}>
                <Text style={[styles.gradeText, { color: COLORS.orchard800 }]}>Organic</Text>
              </View>
            )}
          </View>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSub}>
            {item.district}, {item.state} · {item.sellerName}
          </Text>
          <View style={styles.cardBottom}>
            <Text style={styles.price}>
              {formatINR(item.pricePerKg)}
              <Text style={styles.unit}> / kg</Text>
            </Text>
            <Text style={styles.stock}>{item.availableKg.toLocaleString("en-IN")} kg left</Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 28 },
  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.sm,
    marginBottom: 14,
  },
  statusOnline: { backgroundColor: COLORS.orchard100 },
  statusDemo: { backgroundColor: COLORS.mango100, borderWidth: 1, borderColor: COLORS.mango400 },
  statusText: { fontSize: 11, fontWeight: "700", color: COLORS.orchard900, flex: 1 },
  hero: {
    backgroundColor: COLORS.orchard900,
    borderRadius: RADIUS.xl,
    padding: 22,
    marginBottom: 16,
  },
  eyebrow: { color: COLORS.mango400, fontSize: 10, fontWeight: "800", letterSpacing: 1.5 },
  heroTitle: { color: COLORS.white, fontSize: 25, fontWeight: "800", marginTop: 8, lineHeight: 31 },
  heroDesc: { color: "#d1fae5", fontSize: 13, lineHeight: 19, marginTop: 8 },
  heroButtons: { flexDirection: "row", gap: 10, marginTop: 18 },
  heroPrimary: {
    backgroundColor: COLORS.mango400,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  heroPrimaryText: { color: COLORS.orchard950, fontWeight: "800", fontSize: 13 },
  heroSecondary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  heroSecondaryText: { color: COLORS.white, fontWeight: "700", fontSize: 13 },
  quickRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  quickCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.orchard50,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadDot: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.danger,
  },
  quickLabel: { fontSize: 11, fontWeight: "700", color: COLORS.orchard900, marginTop: 6 },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 18,
  },
  langText: { flex: 1, fontSize: 12, color: COLORS.orchard800 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: COLORS.orchard900 },
  seeAll: { color: COLORS.orchard700, fontWeight: "700", fontSize: 13 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: { flexDirection: "row", gap: 6, flexWrap: "wrap", marginBottom: 8 },
  gradeBadge: {
    backgroundColor: COLORS.orchard50,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  gradeText: { fontSize: 10, fontWeight: "800", color: COLORS.orchard800 },
  cardTitle: { fontSize: 16, fontWeight: "800", color: COLORS.orchard900 },
  cardSub: { fontSize: 12, color: COLORS.muted, marginTop: 4 },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.orchard50,
  },
  price: { fontSize: 20, fontWeight: "800", color: COLORS.orchard900 },
  unit: { fontSize: 12, fontWeight: "500", color: COLORS.muted },
  stock: { fontSize: 12, fontWeight: "700", color: COLORS.orchard700 },
});
