// app/_layout.tsx
import { Stack } from "expo-router";
import { StudentsProvider } from "../context/students-context";

export default function RootLayout() {
  return (
    <StudentsProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="add-student"
          options={{
            headerShown: true,
            headerTitle: "Join the Directory",
            headerStyle: { backgroundColor: "#0D1F4E" },
            headerTintColor: "#FFFFFF",
          }}
        />
      </Stack>
    </StudentsProvider>
  );
}
