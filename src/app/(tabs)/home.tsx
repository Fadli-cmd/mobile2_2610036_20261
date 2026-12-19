import {
  checkServerConnection,
  fetchProfileApi,
  getAuthSession,
  updateStoredUser,
  UserData,
} from "@/services/authService";
import { homeStyles } from "@/styles/homeStyles";
import { appColors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const dashboardLinks = [
  {
    title: "Pelanggan",
    detail: "Kelola data pelanggan",
    icon: "people-outline" as const,
    color: "#389B75",
    background: "#E5F6EC",
    route: "/pelanggan",
  },
  {
    title: "Supplier",
    detail: "Kelola pemasok barang",
    icon: "business-outline" as const,
    color: appColors.accentText,
    background: appColors.surfaceAccent,
    route: "/supplier",
  },
  {
    title: "Produk",
    detail: "Jelajahi dan kelola katalog",
    icon: "cube-outline" as const,
    color: appColors.accentText,
    background: appColors.surfaceAccent,
    route: "/produk",
  },
  {
    title: "Transaksi",
    detail: "Buka aktivitas penjualan",
    icon: "cart-outline" as const,
    color: "#E59A3A",
    background: "#FFF2DF",
    route: "/transaksi",
  },
  {
    title: "Laporan",
    detail: "Lihat ringkasan laporan",
    icon: "stats-chart-outline" as const,
    color: "#9B63C8",
    background: "#F5EAFE",
    route: "/report",
  },
  {
    title: "Profil",
    detail: "Perbarui informasi akun",
    icon: "person-outline" as const,
    color: "#389B75",
    background: "#E5F6EC",
    route: "/profil",
  },
];

export default function HomeScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const [serverStatus, setServerStatus] = useState<
    "checking" | "connected" | "disconnected"
  >("checking");

  useEffect(() => {
    let active = true;
    checkServerConnection()
      .then((connected) => {
        if (active) {
          setServerStatus(connected ? "connected" : "disconnected");
        }
      })
      .catch(() => {
        if (active) setServerStatus("disconnected");
      });

    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      const syncProfile = async () => {
        const session = await getAuthSession();
        if (!active) return;
        setUser(session?.user ?? null);
        if (!session) return;

        try {
          const fresh = await fetchProfileApi(session.token);
          if (active && fresh.user) {
            setUser(fresh.user);
            await updateStoredUser(fresh.user);
          }
        } catch {
          // Keep the cached profile visible when the server is temporarily offline.
        }
      };

      void syncProfile();
      return () => {
        active = false;
      };
    }, []),
  );

  return (
    <SafeAreaView style={homeStyles.safeArea} edges={["top"]}>
      <ScrollView
        style={homeStyles.scrollContainer}
        contentContainerStyle={homeStyles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={homeStyles.welcomeCard}>
          <View style={homeStyles.heroGlow} />
          <View style={homeStyles.heroTopRow}>
            <View style={homeStyles.brandMark}>
              <Image
                source={require("../../../assets/images/mf-logo.png")}
                style={homeStyles.brandLogo}
                resizeMode="contain"
              />
            </View>
            <View style={homeStyles.statusBadge}>
              <View
                style={[
                  homeStyles.statusDot,
                  serverStatus === "disconnected" &&
                    homeStyles.statusDotDisconnected,
                  serverStatus === "checking" && homeStyles.statusDotChecking,
                ]}
              />
              <Text style={homeStyles.statusBadgeText}>
                {serverStatus === "connected"
                  ? "Server aktif"
                  : serverStatus === "disconnected"
                    ? "Server offline"
                    : "Memeriksa server"}
              </Text>
            </View>
          </View>
          <View>
            <Text style={homeStyles.greetingEyebrow}>DASHBOARD</Text>
            <Text style={homeStyles.greetingTitle}>
              Halo, {user?.name?.split(" ")[0] || "Selamat datang"}
            </Text>
            <Text style={homeStyles.greetingEmail}>
              {user?.email || "Ringkasan aktivitas aplikasi Anda"}
            </Text>
          </View>
        </View>

        <View>
          <View style={homeStyles.sectionHeading}>
            <View>
              <Text style={homeStyles.sectionTitle}>Ringkasan</Text>
              <Text style={homeStyles.sectionSubtitle}>
                Akses cepat ke fitur utama
              </Text>
            </View>
          </View>
          <View style={homeStyles.metricGrid}>
            {dashboardLinks.map((item) => (
              <TouchableOpacity
                key={item.title}
                style={homeStyles.metricCard}
                activeOpacity={0.78}
                onPress={() => router.push(item.route as never)}
              >
                <View style={homeStyles.metricTopRow}>
                  <View
                    style={[
                      homeStyles.metricIcon,
                      { backgroundColor: item.background },
                    ]}
                  >
                    <Ionicons name={item.icon} size={21} color={item.color} />
                  </View>
                  <Ionicons
                    name="arrow-up-outline"
                    size={17}
                    style={homeStyles.metricArrow}
                  />
                </View>
                <View>
                  <Text style={homeStyles.metricLabel}>{item.detail}</Text>
                  <Text style={homeStyles.metricValue}>{item.title}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={homeStyles.quickCard}>
          <View style={homeStyles.quickHeader}>
            <View>
              <Text style={homeStyles.sectionTitle}>Akses cepat</Text>
              <Text style={homeStyles.sectionSubtitle}>
                Lanjutkan ke bagian yang Anda perlukan
              </Text>
            </View>
            <View style={homeStyles.quickHeaderIcon}>
              <Ionicons name="flash-outline" size={18} color="#63733A" />
            </View>
          </View>
          {dashboardLinks.map((item, index) => (
            <TouchableOpacity
              key={item.title}
              style={[
                homeStyles.quickAction,
                index === dashboardLinks.length - 1 &&
                  homeStyles.quickActionLast,
              ]}
              activeOpacity={0.75}
              onPress={() => router.push(item.route as never)}
            >
              <View
                style={[
                  homeStyles.quickActionIcon,
                  { backgroundColor: item.background },
                ]}
              >
                <Ionicons name={item.icon} size={20} color={item.color} />
              </View>
              <View style={homeStyles.quickActionCopy}>
                <Text style={homeStyles.quickActionTitle}>{item.title}</Text>
                <Text style={homeStyles.quickActionSubtitle}>
                  {item.detail}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={17}
                style={homeStyles.quickActionArrow}
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
