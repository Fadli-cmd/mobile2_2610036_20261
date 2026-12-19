import { getAuthSession } from "@/services/authService";
import { deletePelangganApi, fetchPelangganApi, PelangganData } from "@/services/masterDataService";
import { tabStyles } from "@/styles/tabStyles";
import { appColors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function PelangganScreen() {
  const [items, setItems] = useState<PelangganData[]>([]);
  const [search, setSearch] = useState("");

  const load = useCallback(async (q = "") => {
    try {
      const session = await getAuthSession();
      if (!session) return router.replace("/login");
      setItems((await fetchPelangganApi(session.token, q)).data);
    } catch (error) { Alert.alert("Gagal", error instanceof Error ? error.message : "Gagal memuat pelanggan."); }
  }, []);
  useFocusEffect(useCallback(() => { load(search); }, [load, search]));

  const hapus = (item: PelangganData) => Alert.alert("Hapus Pelanggan", `Hapus ${item.nama_pelanggan}?`, [
    { text: "Batal", style: "cancel" },
    { text: "Hapus", style: "destructive", onPress: async () => {
      const session = await getAuthSession();
      if (session) { await deletePelangganApi(session.token, item.id); load(search); }
    } },
  ]);

  return <View style={tabStyles.screenContainer}>
    <View style={{ backgroundColor: appColors.surface, padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: appColors.border }}>
      <View style={tabStyles.inputWrapper}><Ionicons name="search" size={18} color={appColors.textSecondary} /><TextInput style={tabStyles.textInput} placeholder="Cari kode atau nama pelanggan..." value={search} onChangeText={setSearch} /></View>
    </View>
    <FlatList data={items} keyExtractor={(item) => String(item.id)} contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 90 }} renderItem={({ item }) => <View style={tabStyles.listItemCard}>
      <View style={tabStyles.listItemLeft}><View style={tabStyles.iconBox}><Ionicons name="person-outline" size={20} color={appColors.accentText} /></View><View style={{ flex: 1 }}><Text style={tabStyles.listItemTitle}>{item.nama_pelanggan}</Text><Text style={tabStyles.listItemMeta}>{item.kode_pelanggan} • {item.no_hp || "-"}</Text></View></View>
      <View style={{ flexDirection: "row", gap: 8 }}><TouchableOpacity onPress={() => router.push({ pathname: "/pelanggan-form", params: { id: String(item.id) } } as never)}><Ionicons name="create-outline" size={21} color={appColors.accentText} /></TouchableOpacity><TouchableOpacity onPress={() => hapus(item)}><Ionicons name="trash-outline" size={21} color={appColors.danger} /></TouchableOpacity></View>
    </View>} ListEmptyComponent={<View style={{ alignItems: "center", paddingTop: 50 }}><Text>Belum ada pelanggan</Text></View>} />
    <TouchableOpacity style={{ position: "absolute", right: 20, bottom: 20, height: 50, borderRadius: 999, backgroundColor: appColors.primary, paddingHorizontal: 18, flexDirection: "row", alignItems: "center", gap: 6 }} onPress={() => router.push("/pelanggan-form" as never)}><Ionicons name="add" size={22} color="#FFFFFF" /><Text style={{ color: "#FFFFFF", fontWeight: "800" }}>Tambah</Text></TouchableOpacity>
  </View>;
}
