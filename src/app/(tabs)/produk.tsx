import { getStorageImageUrl } from "@/config/api";
import { getAuthSession } from "@/services/authService";
import { deleteProdukApi, fetchProdukApi, fetchReferensiProdukApi, formatRupiah, KategoriData, ProdukData } from "@/services/produkService";
import { produkStyles } from "@/styles/produkStyles";
import { appColors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, FlatList, RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function ProdukScreen() {
  const [items, setItems] = useState<ProdukData[]>([]);
  const [kategori, setKategori] = useState<KategoriData[]>([]);
  const [ringkasan, setRingkasan] = useState({ total_produk: 0, stok_menipis: 0 });
  const [search, setSearch] = useState("");
  const [kategoriId, setKategoriId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (q: string, filter: number | null, refresh = false) => {
    if (refresh) setRefreshing(true);
    try {
      const session = await getAuthSession();
      if (!session) return router.replace("/login");
      const [produk, ref] = await Promise.all([
        fetchProdukApi(session.token, q, filter),
        fetchReferensiProdukApi(session.token),
      ]);
      setItems(produk.data); setRingkasan(produk.ringkasan); setKategori(ref.kategori);
    } catch (error) {
      Alert.alert("Gagal Memuat", error instanceof Error ? error.message : "Gagal memuat katalog.");
    } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useFocusEffect(useCallback(() => { loadData(search, kategoriId); }, [loadData, search, kategoriId]));

  const hapus = (item: ProdukData) => {
    Alert.alert("Hapus Produk", `Yakin ingin menghapus "${item.nama_produk}"?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: async () => {
        try { const session = await getAuthSession(); if (session) { await deleteProdukApi(session.token, item.id); loadData(search, kategoriId); } }
        catch (error) { Alert.alert("Gagal", error instanceof Error ? error.message : "Gagal menghapus produk."); }
      } },
    ]);
  };

  const renderItem = ({ item }: { item: ProdukData }) => {
    const stok = item.stok_produk?.stok_sekarang ?? 0;
    const min = item.stok_produk?.stok_minimum ?? 5;
    const habis = stok <= 0;
    const menipis = !habis && stok <= min;
    return (
      <View style={produkStyles.card}>
        <View style={produkStyles.thumb}>
          {getStorageImageUrl(item.gambar_produk) ? (
            <Image source={{ uri: getStorageImageUrl(item.gambar_produk)! }} style={produkStyles.thumbImage} contentFit="cover" />
          ) : <Ionicons name="cube-outline" size={30} color={appColors.accentText} />}
        </View>
        <View style={produkStyles.body}>
          <View style={produkStyles.meta}>
            <View style={produkStyles.code}><Text style={produkStyles.codeText}>{item.kode_produk}</Text></View>
            <View style={[produkStyles.stockBadge, { backgroundColor: habis ? "#FEF2F2" : menipis ? "#FFFBEB" : "#ECFDF5" }]}>
              <Text style={[produkStyles.stockText, { color: habis ? "#DC2626" : menipis ? "#D97706" : "#059669" }]}>{habis ? "Stok Habis" : `Stok: ${stok}`}</Text>
            </View>
          </View>
          <Text style={produkStyles.title} numberOfLines={1}>{item.nama_produk}</Text>
          <Text style={produkStyles.category}>{item.kategori?.nama_kategori || "-"} • Stok Awal: {item.stok_produk?.stok_awal ?? 0}</Text>
          <View style={produkStyles.bottom}>
            <View><Text style={produkStyles.sell}>{formatRupiah(item.harga_jual)}</Text><Text style={produkStyles.buy}>Modal: {formatRupiah(item.harga_beli)}</Text></View>
            <View style={produkStyles.actions}>
              <TouchableOpacity style={[produkStyles.action, { backgroundColor: appColors.surfaceAccent, borderColor: appColors.borderAccent }]} onPress={() => router.push({ pathname: "/produk-form", params: { id: String(item.id) } } as never)}><Ionicons name="create-outline" size={17} color={appColors.accentText} /></TouchableOpacity>
              <TouchableOpacity style={[produkStyles.action, { backgroundColor: "#FEF2F2", borderColor: "#FECACA" }]} onPress={() => hapus(item)}><Ionicons name="trash-outline" size={17} color="#DC2626" /></TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={produkStyles.container}>
      <View style={produkStyles.header}>
        <View style={produkStyles.kpiRow}>
          <View style={produkStyles.kpiAccent}><Text style={produkStyles.kpiLabel}>Total Produk</Text><Text style={[produkStyles.kpiValue, { color: appColors.accentText }]}>{ringkasan.total_produk} Item</Text></View>
          <View style={produkStyles.kpiAmber}><Text style={produkStyles.kpiLabel}>Stok Menipis</Text><Text style={[produkStyles.kpiValue, { color: "#B45309" }]}>{ringkasan.stok_menipis} Item</Text></View>
        </View>
        <View style={produkStyles.search}><Ionicons name="search" size={18} color={appColors.textSecondary} /><TextInput style={produkStyles.searchInput} placeholder="Cari nama atau kode produk..." value={search} onChangeText={setSearch} /></View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={produkStyles.chipScroll}>
          <TouchableOpacity style={[produkStyles.chip, kategoriId === null && produkStyles.chipActive]} onPress={() => setKategoriId(null)}><Text style={[produkStyles.chipText, kategoriId === null && produkStyles.chipTextActive]}>Semua</Text></TouchableOpacity>
          {kategori.map((kat) => <TouchableOpacity key={kat.id} style={[produkStyles.chip, kategoriId === kat.id && produkStyles.chipActive]} onPress={() => setKategoriId(kat.id)}><Text style={[produkStyles.chipText, kategoriId === kat.id && produkStyles.chipTextActive]}>{kat.nama_kategori}</Text></TouchableOpacity>)}
        </ScrollView>
      </View>
      {loading ? <ActivityIndicator style={{ marginTop: 40 }} size="large" color={appColors.accentText} /> : (
        <FlatList data={items} keyExtractor={(item) => String(item.id)} renderItem={renderItem} contentContainerStyle={produkStyles.list} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadData(search, kategoriId, true)} />} ListEmptyComponent={<View style={produkStyles.empty}><Ionicons name="cube-outline" size={44} color={appColors.textMuted} /><Text style={{ fontWeight: "700", color: appColors.text }}>Belum ada produk</Text><Text style={produkStyles.emptyText}>Tekan Tambah untuk menambahkan barang.</Text></View>} />
      )}
      <TouchableOpacity style={produkStyles.fab} onPress={() => router.push("/produk-form" as never)}><Ionicons name="add" size={22} color="#FFFFFF" /><Text style={produkStyles.fabText}>Tambah</Text></TouchableOpacity>
    </View>
  );
}
