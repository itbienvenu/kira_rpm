import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuthStore } from "../store/auth-store";
import { ConsentScreen } from "../screens/ConsentScreen";
import { HomeScreen } from "../screens/HomeScreen";
import { LoginScreen } from "../screens/LoginScreen";
import { SessionScreen } from "../screens/SessionScreen";
import type { AssignmentPublic } from "../types/api";

export type RootStackParamList = {
  Consent: undefined;
  Login: undefined;
  Home: undefined;
  Session: { assignment: AssignmentPublic };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const [hydrated, setHydrated] = useState(useAuthStore.persist.hasHydrated());
  const accessToken = useAuthStore((s) => s.accessToken);
  const consentAccepted = useAuthStore((s) => s.consentAccepted);
  const role = useAuthStore((s) => s.role);

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useAuthStore.persist.hasHydrated());
    return unsub;
  }, []);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#eef3f5" }}>
        <ActivityIndicator color="#0b6b6b" size="large" />
      </View>
    );
  }

  const initial =
    !consentAccepted ? "Consent" : accessToken && role === "PATIENT" ? "Home" : "Login";

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={initial} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Consent" component={ConsentScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Session" component={SessionScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
