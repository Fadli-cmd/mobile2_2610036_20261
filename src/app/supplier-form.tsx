import { getAuthSession } from "@/services/authService";
import { fetchSupplierDetailApi, saveSupplierApi } from "@/services/masterDataService";
import { tabStyles } from "@/styles/tabStyles";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function SupplierForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [kode, setKode] = useState(""); const [nama, setNama] = useState(""); const [kontak, setKontak] = useState(""); const [noHp, setNoHp] = useState(""); const [email, setEmail] = useState(""); const [alamat, setAlamat] = useState(""); const [saving, setSaving] = useState(false);
  useEffect(() => { if (!id) return; (async () => { const session = await getAuthSession(); if (session) { const p = (await fetchSupplierDetailApi(session.token, Number(id))).data; setKode(p.kode_supplier); setNama(p.nama_supplier); setKontak(p.nama_kontak || ""); setNoHp(p.no_hp); setEmail(p.email || ""); setAlamat(p.alamat || ""); } })(); }, [id]);
  const simpan = async () => {
    if (!kode.trim() || !nama.trim() || !noHp.trim()) return Alert.alert("Lengkapi", "Kode, nama supplier, dan nomor HP wajib diisi.");
    setSaving(true);
    try { const session = await getAuthSession(); if (!session) return router.replace("/login"); const res = await saveSupplierApi(session.token, { kode_supplier: kode, nama_supplier: nama, nama_kontak: kontak || null, no_hp: noHp, email: email || null, alamat: alamat || null }, id ? Number(id) : undefined); Alert.alert("Berhasil", res.message, [{ text: "OK", onPress: () => router.back() }]); }
    catch (error) { Alert.alert("Gagal", error instanceof Error ? error.message : "Gagal menyimpan supplier."); } finally { setSaving(false); }
  };
  return <View style={tabStyles.screenContainer}><Stack.Screen options={{ title: id ? "Edit Supplier" : "Tambah Supplier" }} /><ScrollView contentContainerStyle={tabStyles.scrollContent}>
    {([["Kode Supplier *", kode, setKode], ["Nama Supplier *", nama, setNama], ["Nama Kontak/PIC", kontak, setKontak], ["Nomor HP *", noHp, setNoHp], ["Email", email, setEmail]] as [string, string, (v: string) => void][]).map(([label, value, setter]) => <View key={label}><Text style={tabStyles.formLabel}>{label}</Text><TextInput style={[tabStyles.textInput, tabStyles.inputWrapper]} value={value} onChangeText={setter} /></View>)}
    <View><Text style={tabStyles.formLabel}>Alamat</Text><TextInput style={[tabStyles.textInput, tabStyles.inputWrapper, { height: 90, textAlignVertical: "top" }]} value={alamat} onChangeText={setAlamat} multiline /></View>
    <TouchableOpacity style={[tabStyles.saveButton, saving && tabStyles.saveButtonDisabled]} disabled={saving} onPress={simpan}><Text style={tabStyles.saveButtonText}>Simpan Supplier</Text></TouchableOpacity>
  </ScrollView></View>;
}
