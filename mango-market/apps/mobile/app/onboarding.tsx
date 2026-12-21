import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { setOnboardingDone } from "../lib/storage";
import { COLORS, RADIUS } from "../lib/theme";

const SLIDES = [
  {
    emoji: "🌳",
    badge: "DIRECT FROM ORCHARDS",
    title: "Buy fresh mangoes straight from verified farmers",
    desc: "Compare Ratnagiri Alphonso, Gir Kesar, Nuzvid Banganapalli, and Malihabad Dashehari with transparent grading and Brix reports.",
  },
  {
    emoji: "🤝",
    badge: "SMART BIDDING & TRUST",
    title: "Negotiate bulk rates and track every shipment",
    desc: "Submit bulk bids, review seller counteroffers, chat privately, and follow milestone events from farm gate to delivery.",
  },
  {
    emoji: "🌐",
    badge: "BUILT FOR ALL OF INDIA",
    title: "Trade in 23 Indian languages with camera uploads",
    desc: "Farmers can snap harvest photos right from their orchard and publish lots in seconds — even in low-network areas.",
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const slide = SLIDES[step];

  async function finish(target: "/(tabs)" | "/auth") {
    await setOnboardingDone();
    router.replace(target);
  }

  return (
    <View style={styles.container}>
      <Pressable onPress={() => finish("/(tabs)")} style={styles.skipBtn}>
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>

      <View style={styles.heroBox}>
        <Text style={styles.emoji}>{slide.emoji}</Text>
      </View>

      <Text style={styles.badge}>{slide.badge}</Text>
      <Text style={styles.title}>{slide.title}</Text>
      <Text style={styles.desc}>{slide.desc}</Text>

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
        ))}
      </View>

      <View style={styles.actions}>
        {step < SLIDES.length - 1 ? (
          <Pressable style={styles.primaryBtn} onPress={() => setStep((s) => s + 1)}>
            <Text style={styles.primaryText}>Next</Text>
          </Pressable>
        ) : (
          <>
            <Pressable style={styles.primaryBtn} onPress={() => finish("/(tabs)")}>
              <Text style={styles.primaryText}>Explore Marketplace</Text>
            </Pressable>
            <Pressable style={styles.secondaryBtn} onPress={() => finish("/auth")}>
              <Text style={styles.secondaryText}>Sign In / Create Account</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.cream, padding: 26, justifyContent: "center" },
  skipBtn: { position: "absolute", top: 56, right: 24, padding: 8 },
  skipText: { color: COLORS.orchard700, fontWeight: "700", fontSize: 14 },
  heroBox: {
    width: 112,
    height: 112,
    borderRadius: 32,
    backgroundColor: COLORS.mango100,
    borderWidth: 2,
    borderColor: COLORS.mango400,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  emoji: { fontSize: 52 },
  badge: { color: COLORS.orchard700, fontSize: 11, fontWeight: "800", letterSpacing: 1.5 },
  title: { color: COLORS.orchard900, fontSize: 28, fontWeight: "800", marginTop: 10, lineHeight: 35 },
  desc: { color: COLORS.muted, fontSize: 15, lineHeight: 23, marginTop: 12 },
  dots: { flexDirection: "row", gap: 8, marginTop: 28 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 24, backgroundColor: COLORS.orchard700 },
  actions: { marginTop: 32, gap: 12 },
  primaryBtn: {
    backgroundColor: COLORS.orchard700,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: "center",
  },
  primaryText: { color: COLORS.white, fontWeight: "800", fontSize: 15 },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.orchard700,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    alignItems: "center",
    backgroundColor: COLORS.white,
  },
  secondaryText: { color: COLORS.orchard800, fontWeight: "700", fontSize: 14 },
});
