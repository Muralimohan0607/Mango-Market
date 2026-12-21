import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useMobileStore } from "../lib/store";
import { COLORS, RADIUS } from "../lib/theme";

const PAYMENTS = ["UPI (Demo)", "Bank Transfer (Demo)", "Cash on Pickup (Demo)"];

export default function CheckoutScreen() {
  const router = useRouter();
  const { placeOrder } = useMobileStore();
  const [address, setAddress] = useState("APMC Market Road, Yeshwanthpur, Bengaluru 560022");
  const [payment, setPayment] = useState(PAYMENTS[0]);

  function handlePlaceOrder() {
    if (!address.trim()) {
      Alert.alert("Address Required", "Enter a delivery address.");
      return;
    }
    const res = placeOrder(address.trim(), payment);
    if (!res.ok) {
      Alert.alert("Checkout Error", res.error ?? "Unable to place order.");
      return;
    }
    Alert.alert("Order Placed!", "Tracking timeline created in demo mode.", [
      { text: "Track Order", onPress: () => router.replace(`/orders/${res.orderId}` as never) },
    ]);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.notice}>
        <Text style={styles.noticeText}>
          Payment & legal policy: Binding checkout/payment terms remain in reviewed English. No real payment is charged in demo mode.
        </Text>
      </View>

      <Text style={styles.label}>Delivery Address</Text>
      <TextInput
        style={[styles.input, { minHeight: 80, textAlignVertical: "top" }]}
        multiline
        value={address}
        onChangeText={setAddress}
      />

      <Text style={styles.label}>Payment Method</Text>
      {PAYMENTS.map((p) => (
        <Pressable
          key={p}
          style={[styles.method, payment === p && styles.methodActive]}
          onPress={() => setPayment(p)}
        >
          <Text style={[styles.methodText, payment === p && { color: COLORS.orchard900, fontWeight: "800" }]}>
            {payment === p ? "● " : "○ "}
            {p}
          </Text>
        </Pressable>
      ))}

      <Pressable style={styles.btn} onPress={handlePlaceOrder}>
        <Text style={styles.btnText}>Place Demo Order</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: COLORS.cream },
  content: { padding: 18, paddingBottom: 36 },
  notice: {
    backgroundColor: COLORS.mango100,
    borderWidth: 1,
    borderColor: COLORS.mango400,
    borderRadius: RADIUS.sm,
    padding: 12,
    marginBottom: 18,
  },
  noticeText: { fontSize: 12, color: COLORS.orchard900, lineHeight: 18 },
  label: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.orchard800,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 12,
    fontSize: 14,
  },
  method: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    padding: 14,
    marginBottom: 8,
  },
  methodActive: { borderColor: COLORS.orchard700, backgroundColor: COLORS.orchard50 },
  methodText: { fontSize: 14, color: COLORS.muted },
  btn: {
    backgroundColor: COLORS.orchard700,
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 22,
  },
  btnText: { color: COLORS.white, fontWeight: "800", fontSize: 15 },
});
