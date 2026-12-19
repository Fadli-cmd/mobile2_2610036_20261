import { Stack } from "expo-router";
import { appColors } from "@/styles/theme";

export default function RootLayout() {
  return (
    <Stack>
      {/* Layar pembuka & autentikasi menggunakan tampilan full-screen modern */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />

      {/* Grup Bottom Navigation (5 Tab) setelah berhasil login */}
      <Stack.Screen
        name="(tabs)"
        options={{
          headerShown: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="produk-form" options={{ title: "Form Data Produk", headerStyle: { backgroundColor: appColors.background }, headerTintColor: appColors.text }} />
      <Stack.Screen name="pelanggan" options={{ title: "Data Pelanggan" }} />
      <Stack.Screen name="pelanggan-form" options={{ title: "Form Pelanggan" }} />
      <Stack.Screen name="supplier" options={{ title: "Data Supplier" }} />
      <Stack.Screen name="supplier-form" options={{ title: "Form Supplier" }} />
    </Stack>
  );
}
