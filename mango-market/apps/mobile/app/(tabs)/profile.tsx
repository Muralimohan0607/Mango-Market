import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { MobileRole } from "../../lib/data";
import { useMobileStore } from "../../lib/store";
import { COLORS, RADIUS } from "../../lib/theme";

const ROLES: MobileRole[] = ["buyer", "farmer", "seller", "wholesaler"];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, locale, setRole, signOut } = useMobileStore();

  const LINKS = [
    { label: "Buyer Dashboard", icon: "bag-handle" as const, href: "/dashboard/buyer" },
    { label: "Farmer Dashboard & Camera", icon: "camera" as const, href: "/dashboard/farmer" },
    { label: "Seller Dashboard", icon: "storefront" as const, href: "/dashboard/seller" },
    { label: "Notifications & Push", icon: "notifications" as const, href: "/notifications" },
    { label: `Language Settings (${locale.toUpperCase()})`, icon: "language" as const, href: "/language" },
    { label: "Sign In / Register (FastAPI)", icon: "lock-closed" as const, href: "/auth" },
  ];

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.fullName
              .split(" ")
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{user.fullName}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.roleBadge}>ACTIVE ROLE: {user.role.toUpperCase()}</Text>
      </View>

      <Text style={styles.sectionTitle}>Switch Workspace Role</Text>
      <View style={styles.roleRow}>
        {ROLES.map((r) => (
          <Pressable
            key={r}
            style={[styles.rolePill, user.role === r && styles.rolePillActive]}
            onPress={() => setRole(r)}
          >
            <Text style={[styles.roleText, user.role === r && { color: COLORS.white }]}>{r}</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Account & Dashboards</Text>
      <View style={styles.menuCard}>
        {LINKS.map((item, idx) => (
          <Pressable
            key={item.label}
            style={[styles.menuRow, idx < LINKS.length - 1 && styles.menuBorder]}
            onPress={() => router.push(item.href as never)}
          >
            <Ionicons name={item.icon} size={20} color={COLORS.orchard700} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.muted} />
          </Pressable>
        ))}
      </View>

      <Pressable
        style={styles.logoutBtn}
        onPress={async () => {
          await signOut();
          router.replace("/auth");
        }}
      >
        <Text style={styles.logoutText}>Sign Out & Clear Secure Tokens</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 16, paddingBottom: 34 },
  hero: {
    backgroundColor: COLORS.orchard900,
    borderRadius: RADIUS.xl,
    padding: 22,
    alignItems: "center",
    marginBottom: 18,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: COLORS.mango400,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { fontSize: 24, fontWeight: "800", color: COLORS.orchard950 },
  name: { color: COLORS.white, fontSize: 20, fontWeight: "800" },
  email: { color: "#d1fae5", fontSize: 13, marginTop: 2 },
  roleBadge: {
    marginTop: 10,
    backgroundColor: "rgba(250,204,21,0.2)",
    color: COLORS.mango200,
    fontSize: 10,
    fontWeight: "800",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: "hidden",
  },
  sectionTitle: { fontSize: 12, fontWeight: "800", color: COLORS.muted, textTransform: "uppercase", marginBottom: 8, marginTop: 6 },
  roleRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 },
  rolePill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rolePillActive: { backgroundColor: COLORS.orchard700, borderColor: COLORS.orchard700 },
  roleText: { fontSize: 12, fontWeight: "700", color: COLORS.orchard800, textTransform: "capitalize" },
  menuCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  menuRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 15 },
  menuBorder: { borderBottomWidth: 1, borderBottomColor: COLORS.orchard50 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: "700", color: COLORS.orchard900 },
  logoutBtn: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: COLORS.danger,
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutText: { color: COLORS.danger, fontWeight: "800", fontSize: 14 },
});
