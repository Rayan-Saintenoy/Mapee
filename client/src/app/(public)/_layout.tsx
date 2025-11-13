import { Stack } from "expo-router";
import { useAuth } from "@/src/context/auth_context";

export default function PublicLayout() {
  const auth = useAuth();

  return (
    <Stack>
      <Stack.Protected guard={!auth.isAuthenticated}>
        <Stack.Screen
          name="SignUp"
          options={{
            headerShown: true,
            title: "Inscription",
            headerStyle: { backgroundColor: "#fff" },
            headerTitleStyle: {
              color: "#000",
              fontSize: 30,
              fontWeight: "bold",
              fontFamily: "SpaceMono",
            },
            headerTintColor: "#000",
          }}
        />
      </Stack.Protected>

      <Stack.Protected guard={!auth.isAuthenticated}>
        <Stack.Screen
          name="SignIn"
          options={{
            headerShown: true,
            title: "Connexion",
            headerStyle: { backgroundColor: "#fff" },
            headerTitleStyle: {
              color: "#000",
              fontSize: 30,
              fontWeight: "bold",
              fontFamily: "SpaceMono",
            },
            headerTintColor: "#000",
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}
