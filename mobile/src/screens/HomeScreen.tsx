import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { getApiErrorMessage } from "../api/client";
import { listMyAssignments } from "../services/clinical-service";
import { pendingCount } from "../services/offline-queue";
import { syncPendingSessions } from "../services/sync-service";
import { useAuthStore } from "../store/auth-store";
import type { AssignmentPublic } from "../types/api";

export function HomeScreen({
  navigation,
}: {
  navigation: {
    navigate: (n: string, p?: object) => void;
    replace: (n: string) => void;
  };
}) {
  const { t, i18n } = useTranslation();
  const fullName = useAuthStore((s) => s.fullName);
  const userId = useAuthStore((s) => s.userId);
  const clearSession = useAuthStore((s) => s.clearSession);

  const [items, setItems] = useState<AssignmentPublic[]>([]);
  const [pending, setPending] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);
    try {
      const [assignments, count] = await Promise.all([
        listMyAssignments(userId),
        pendingCount(),
      ]);
      setItems(assignments);
      setPending(count);
    } catch (err) {
      setError(getApiErrorMessage(err, t("common.error")));
    } finally {
      setLoading(false);
    }
  }, [userId, t]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onSync() {
    const result = await syncPendingSessions();
    setSyncMsg(t("home.synced", { synced: result.synced }));
    await load();
  }

  const lang = i18n.language.startsWith("en") ? "en" : "rw";

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View>
          <Text style={styles.hello}>{t("home.hello", { name: fullName ?? "" })}</Text>
          <Text style={styles.sub}>{t("home.assignments")}</Text>
        </View>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => void i18n.changeLanguage(lang === "rw" ? "en" : "rw")}
            style={styles.lang}
          >
            <Text style={styles.langText}>{lang === "rw" ? "EN" : "RW"}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              clearSession();
              navigation.replace("Login");
            }}
          >
            <Text style={styles.out}>{t("common.signOut")}</Text>
          </Pressable>
        </View>
      </View>

      {pending > 0 ? (
        <Pressable style={styles.syncBanner} onPress={() => void onSync()}>
          <Text style={styles.syncText}>{t("home.pending", { count: pending })}</Text>
          <Text style={styles.syncCta}>{t("home.sync")}</Text>
        </Pressable>
      ) : null}
      {syncMsg ? <Text style={styles.syncOk}>{syncMsg}</Text> : null}

      {loading ? <ActivityIndicator color="#0b6b6b" /> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {!loading && items.length === 0 ? (
        <Text style={styles.empty}>{t("home.empty")}</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {item.exercise_name?.[lang] ??
                  item.exercise_name?.rw ??
                  item.exercise_name?.en ??
                  item.exercise_code}
              </Text>
              <Text style={styles.cardMeta}>
                {item.target_reps} reps · {item.sessions_per_week}/week
              </Text>
              {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
              <Pressable
                style={styles.btn}
                onPress={() =>
                  navigation.navigate("Session", {
                    assignment: item,
                  })
                }
              >
                <Text style={styles.btnText}>{t("home.start")}</Text>
              </Pressable>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "#eef3f5", padding: 20, paddingTop: 56 },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 16 },
  headerRight: { alignItems: "flex-end", gap: 10 },
  lang: {
    borderWidth: 1,
    borderColor: "#0b6b6b",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  langText: { color: "#0b6b6b", fontWeight: "700", fontSize: 12 },
  hello: { fontSize: 22, fontWeight: "700", color: "#074f4f" },
  sub: { color: "#5a6a74", marginTop: 4 },
  out: { color: "#0b6b6b", fontWeight: "600" },
  syncBanner: {
    backgroundColor: "#d9efef",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  syncText: { color: "#074f4f", fontWeight: "600" },
  syncCta: { color: "#0b6b6b", fontWeight: "700" },
  syncOk: { color: "#067647", marginBottom: 8 },
  empty: { marginTop: 40, textAlign: "center", color: "#5a6a74" },
  error: { color: "#b42318", marginBottom: 8 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#d4dee4",
  },
  cardTitle: { fontSize: 17, fontWeight: "700", color: "#0b171d" },
  cardMeta: { marginTop: 6, color: "#5a6a74" },
  notes: { marginTop: 8, color: "#5a6a74", fontStyle: "italic" },
  btn: {
    marginTop: 14,
    backgroundColor: "#0b6b6b",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "700" },
});
