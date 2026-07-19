import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../api/client";
import { fetchMe, login } from "../services/auth-service";
import { useAuthStore } from "../store/auth-store";

export function LoginScreen({ navigation }: { navigation: { replace: (n: string) => void } }) {
  const { t } = useTranslation();
  const setSession = useAuthStore((s) => s.setSession);
  const setProfile = useAuthStore((s) => s.setProfile);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      const tokens = await login(email.trim(), password);
      if (tokens.role !== "PATIENT") {
        clearSession();
        setError(t("login.patientOnly"));
        return;
      }
      setSession({
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        role: tokens.role,
        userId: tokens.user_id,
      });
      const me = await fetchMe();
      setProfile(me.full_name);
      navigation.replace("Home");
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.brand}>{t("app.name")}</Text>
      <Text style={styles.tag}>{t("app.tagline")}</Text>
      <Text style={styles.title}>{t("login.title")}</Text>

      <Text style={styles.label}>{t("login.email")}</Text>
      <TextInput
        style={styles.input}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Text style={styles.label}>{t("login.password")}</Text>
      <TextInput
        style={styles.input}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Pressable style={styles.btn} onPress={() => void onSubmit()} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.btnText}>{t("login.submit")}</Text>
        )}
      </Pressable>
      <Text style={styles.hint}>{t("login.hint")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#eef3f5", padding: 24, justifyContent: "center" },
  brand: { fontSize: 32, fontWeight: "700", color: "#074f4f" },
  tag: { marginTop: 6, color: "#5a6a74", marginBottom: 28 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 16, color: "#0b171d" },
  label: { marginBottom: 6, fontWeight: "600", color: "#0b171d" },
  input: {
    borderWidth: 1,
    borderColor: "#d4dee4",
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },
  btn: {
    backgroundColor: "#0b6b6b",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  btnText: { color: "#fff", fontWeight: "700" },
  hint: { marginTop: 12, color: "#5a6a74", fontSize: 12 },
  error: { color: "#b42318", marginBottom: 8 },
});
