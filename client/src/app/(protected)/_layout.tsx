import { Stack } from "expo-router";

export default function ProtectedLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="AccountInfo"
        options={{
          title: "Mes informations de compte",
          headerBackVisible: true,
        }}
      />
      <Stack.Screen
        name="MyComments"
        options={{ title: "Mes commentaires", headerBackVisible: true }}
      />
      <Stack.Screen
        name="MyToilets"
        options={{ title: "Mes toilettes", headerBackVisible: true }}
      />
    </Stack>
  );
}
