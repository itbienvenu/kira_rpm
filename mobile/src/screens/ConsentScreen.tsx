import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../store/auth-store";

export function ConsentScreen({ navigation }: { navigation: { replace: (n: string) => void } }) {
  const { t } = useTranslation();
  const acceptConsent = useAuthStore((s) => s.acceptConsent);

  return (
    <View style={styles.wrap}>
      <Text style={styles.brand}>{t("app.name")}</Text>
      <Text style={styles.title}>{t("consent.title")}</Text>
      <Text style={styles.body}>{t("consent.body")}</Text>
      <Text style={styles.law}>{t("consent.law")}</Text>
      <Pressable
        style={styles.btn}
        onPress={() => {
          acceptConsent();
          navigation.replace("Login");
        }}
      >
        <Text style={styles.btnText}>{t("consent.accept")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#eef3f5", padding: 24, justifyContent: "center" },
  brand: { fontSize: 28, fontWeight: "700", color: "#074f4f", marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  body: { fontSize: 16, lineHeight: 24, color: "#0b171d", marginBottom: 16 },
  law: { fontSize: 12, color: "#5a6a74", marginBottom: 24 },
  btn: {
    backgroundColor: "#0b6b6b",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
