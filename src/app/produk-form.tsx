import { getStorageImageUrl } from "@/config/api";
import { getAuthSession } from "@/services/authService";
import { createKategoriApi, createProdukApi, createSatuanApi, fetchDetailProdukApi, fetchReferensiProdukApi, KategoriData, SatuanData, updateProdukApi } from "@/services/produkService";
import { produkStyles } from "@/styles/produkStyles";
import { appColors } from "@/styles/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function ProdukFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const produkId = Number(id);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [kategori, setKategori] = useState<KategoriData[]>([]);
  const [satuan, setSatuan] = useState<SatuanData[]>([]);
  const [kategoriId, setKategoriId] = useState<number | null>(null);
  const [satuanId, setSatuanId] = useState<number | null>(null);
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [beli, setBeli] = useState("");
  const [jual, setJual] = useState("");
  const [stokAwal, setStokAwal] = useState("");
  const [stokSekarang, setStokSekarang] = useState(0);
  const [stokMinimum, setStokMinimum] = useState("5");
  const [deskripsi, setDeskripsi] = useState("");
  const [gambarBaru, setGambarBaru] = useState<{ uri: string; fileName?: string | null; mimeType?: string | null } | null>(null);
  const [gambarServer, setGambarServer] = useState<string | null>(null);
  const [quickModal, setQuickModal] = useState<"kategori" | "satuan" | null>(null);
  const [quickInput, setQuickInput] = useState("");
  const [savingQuick, setSavingQuick] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const session = await getAuthSession();
        if (!session) return router.replace("/login");
        const ref = await fetchReferensiProdukApi(session.token);
        setKategori(ref.kategori); setSatuan(ref.satuan);
        if (isEdit && produkId) {
          const detail = await fetchDetailProdukApi(session.token, produkId);
          const p = detail.data;
          setKode(p.kode_produk); setNama(p.nama_produk); setKategoriId(p.kategori_id); setSatuanId(p.satuan_id);
          setBeli(String(p.harga_beli)); setJual(String(p.harga_jual)); setDeskripsi(p.deskripsi || "");
          setStokAwal(String(p.stok_produk?.stok_awal ?? 0)); setStokSekarang(p.stok_produk?.stok_sekarang ?? 0);
          setStokMinimum(String(p.stok_produk?.stok_minimum ?? 5)); setGambarServer(getStorageImageUrl(p.gambar_produk));
        } else {
          if (ref.kategori[0]) setKategoriId(ref.kategori[0].id);
          if (ref.satuan[0]) setSatuanId(ref.satuan[0].id);
        }
      } catch (error) { Alert.alert("Error", error instanceof Error ? error.message : "Gagal memuat formulir."); }
      finally { setLoading(false); }
    })();
  }, [isEdit, produkId]);

  const pilihGambar = async (source: "camera" | "gallery") => {
    const permission = source === "camera" ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert("Izin Ditolak", "Aktifkan izin terlebih dahulu.");
    const res = source === "camera"
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.85 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) return Alert.alert("Ukuran Terlalu Besar", "Maksimal 5 MB.");
      setGambarBaru({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.mimeType });
    }
  };

  const quickAdd = async () => {
    if (!quickInput.trim()) return;
    setSavingQuick(true);
    try {
      const session = await getAuthSession();
      if (!session) return;
      if (quickModal === "kategori") {
        const res = await createKategoriApi(session.token, quickInput.trim());
        setKategori((prev) => [...prev, res.kategori]); setKategoriId(res.kategori.id);
      } else if (quickModal === "satuan") {
        const res = await createSatuanApi(session.token, quickInput.trim());
        setSatuan((prev) => [...prev, res.satuan]); setSatuanId(res.satuan.id);
      }
      setQuickInput(""); setQuickModal(null);
    } catch (error) { Alert.alert("Gagal", error instanceof Error ? error.message : "Gagal menambahkan data."); }
    finally { setSavingQuick(false); }
  };

  const simpan = async () => {
    if (!kode.trim() || !nama.trim() || !kategoriId || !satuanId || !beli.trim() || !jual.trim() || (!isEdit && !stokAwal.trim())) {
      return Alert.alert("Input Belum Lengkap", "Lengkapi seluruh kolom wajib.");
    }
    setSaving(true);
    try {
      const session = await getAuthSession();
      if (!session) return router.replace("/login");
      const payload = { kode_produk: kode, nama_produk: nama, kategori_id: kategoriId, satuan_id: satuanId, harga_beli: beli, harga_jual: jual, stok_awal: stokAwal, stok_minimum: stokMinimum || "5", deskripsi, gambar: gambarBaru };
      const res = isEdit ? await updateProdukApi(session.token, produkId, payload) : await createProdukApi(session.token, payload);
      Alert.alert("Berhasil", res.message, [{ text: "OK", onPress: () => router.back() }]);
    } catch (error) { Alert.alert("Simpan Gagal", error instanceof Error ? error.message : "Gagal menyimpan data."); }
    finally { setSaving(false); }
  };

  if (loading) return <View style={[produkStyles.container, { alignItems: "center", justifyContent: "center" }]}><ActivityIndicator size="large" color={appColors.accentText} /></View>;
  const preview = gambarBaru?.uri || gambarServer;
  return (
    <KeyboardAvoidingView style={produkStyles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <Stack.Screen options={{ title: isEdit ? "Edit Data Produk" : "Tambah Produk Baru" }} />
      <ScrollView contentContainerStyle={produkStyles.formScroll} keyboardShouldPersistTaps="handled">
        <View style={produkStyles.formCard}>
          <Text style={produkStyles.sectionTitle}>Gambar Produk</Text>
          <View style={produkStyles.imageBox}>{preview ? <Image source={{ uri: preview }} style={produkStyles.thumbImage} contentFit="cover" /> : <Ionicons name="image-outline" size={44} color={appColors.textMuted} />}</View>
          <View style={produkStyles.photoRow}>
            <TouchableOpacity style={produkStyles.photoBtn} onPress={() => pilihGambar("camera")}><Ionicons name="camera-outline" size={18} color={appColors.accentText} /><Text style={produkStyles.photoText}>Kamera</Text></TouchableOpacity>
            <TouchableOpacity style={produkStyles.photoBtn} onPress={() => pilihGambar("gallery")}><Ionicons name="images-outline" size={18} color={appColors.accentText} /><Text style={produkStyles.photoText}>Galeri</Text></TouchableOpacity>
          </View>
        </View>
        <View style={produkStyles.formCard}>
          <Text style={produkStyles.sectionTitle}>Informasi Produk</Text>
          <View><Text style={produkStyles.label}>Kode Produk *</Text><TextInput style={produkStyles.input} value={kode} onChangeText={setKode} autoCapitalize="characters" placeholder="PRD-001" /></View>
          <View><Text style={produkStyles.label}>Nama Produk *</Text><TextInput style={produkStyles.input} value={nama} onChangeText={setNama} placeholder="Nama barang" /></View>
          <View><Text style={produkStyles.label}>Kategori *</Text><ScrollView horizontal contentContainerStyle={produkStyles.chipScroll}>{kategori.map((kat) => <TouchableOpacity key={kat.id} style={[produkStyles.chip, kategoriId === kat.id && produkStyles.chipActive]} onPress={() => setKategoriId(kat.id)}><Text style={[produkStyles.chipText, kategoriId === kat.id && produkStyles.chipTextActive]}>{kat.nama_kategori}</Text></TouchableOpacity>)}</ScrollView><TouchableOpacity style={[produkStyles.quick, { alignSelf: "flex-start", marginTop: 8 }]} onPress={() => { setQuickInput(""); setQuickModal("kategori"); }}><Ionicons name="add" size={15} color={appColors.accentText} /><Text style={{ color: appColors.accentText, fontWeight: "700" }}>Kategori Baru</Text></TouchableOpacity></View>
          <View><Text style={produkStyles.label}>Satuan *</Text><ScrollView horizontal contentContainerStyle={produkStyles.chipScroll}>{satuan.map((sat) => <TouchableOpacity key={sat.id} style={[produkStyles.chip, satuanId === sat.id && produkStyles.chipActive]} onPress={() => setSatuanId(sat.id)}><Text style={[produkStyles.chipText, satuanId === sat.id && produkStyles.chipTextActive]}>{sat.nama_satuan}</Text></TouchableOpacity>)}</ScrollView><TouchableOpacity style={[produkStyles.quick, { alignSelf: "flex-start", marginTop: 8 }]} onPress={() => { setQuickInput(""); setQuickModal("satuan"); }}><Ionicons name="add" size={15} color={appColors.accentText} /><Text style={{ color: appColors.accentText, fontWeight: "700" }}>Satuan Baru</Text></TouchableOpacity></View>
        </View>
        <View style={produkStyles.formCard}>
          <Text style={produkStyles.sectionTitle}>Harga & Stok</Text>
          <View style={produkStyles.row}><View style={{ flex: 1 }}><Text style={produkStyles.label}>Harga Beli *</Text><TextInput style={produkStyles.input} value={beli} onChangeText={setBeli} keyboardType="number-pad" /></View><View style={{ flex: 1 }}><Text style={produkStyles.label}>Harga Jual *</Text><TextInput style={produkStyles.input} value={jual} onChangeText={setJual} keyboardType="number-pad" /></View></View>
          {isEdit && <View style={produkStyles.locked}><Text style={{ fontWeight: "700", color: appColors.text }}>🔒 Data Stok Terkunci</Text><Text style={{ fontWeight: "800", color: appColors.text }}>Stok Awal: {stokAwal} • Stok Sekarang: {stokSekarang}</Text></View>}
          <View style={produkStyles.row}>{!isEdit && <View style={{ flex: 1 }}><Text style={produkStyles.label}>Stok Awal *</Text><TextInput style={produkStyles.input} value={stokAwal} onChangeText={setStokAwal} keyboardType="number-pad" /></View>}<View style={{ flex: 1 }}><Text style={produkStyles.label}>Stok Minimum</Text><TextInput style={produkStyles.input} value={stokMinimum} onChangeText={setStokMinimum} keyboardType="number-pad" /></View></View>
          <View><Text style={produkStyles.label}>Deskripsi</Text><TextInput style={produkStyles.textarea} value={deskripsi} onChangeText={setDeskripsi} multiline /></View>
        </View>
        <TouchableOpacity style={produkStyles.submit} disabled={saving} onPress={simpan}>{saving ? <ActivityIndicator color="#FFFFFF" /> : <><Ionicons name="save-outline" size={20} color="#FFFFFF" /><Text style={produkStyles.submitText}>{isEdit ? "Simpan Perubahan" : "Simpan Produk & Stok Awal"}</Text></>}</TouchableOpacity>
      </ScrollView>
      <Modal visible={quickModal !== null} transparent animationType="fade" onRequestClose={() => setQuickModal(null)}>
        <View style={produkStyles.modalBackdrop}><View style={produkStyles.modalCard}><Text style={produkStyles.modalTitle}>{quickModal === "kategori" ? "Tambah Kategori Baru" : "Tambah Satuan Baru"}</Text><TextInput style={produkStyles.input} value={quickInput} onChangeText={setQuickInput} autoFocus /><View style={produkStyles.modalActions}><TouchableOpacity style={{ flex: 1, height: 44, alignItems: "center", justifyContent: "center", backgroundColor: appColors.surfaceSubtle, borderRadius: 12 }} onPress={() => setQuickModal(null)}><Text style={{ color: appColors.text }}>Batal</Text></TouchableOpacity><TouchableOpacity style={{ flex: 1, height: 44, alignItems: "center", justifyContent: "center", backgroundColor: appColors.primary, borderRadius: 12 }} onPress={quickAdd}>{savingQuick ? <ActivityIndicator color="#FFFFFF" /> : <Text style={{ color: "#FFFFFF", fontWeight: "700" }}>Simpan</Text>}</TouchableOpacity></View></View></View>
      </Modal>
    </KeyboardAvoidingView>
  );
}
