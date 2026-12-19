import { getAuthSession } from "@/services/authService";
import { fetchPelangganDetailApi, savePelangganApi } from "@/services/masterDataService";
import { tabStyles } from "@/styles/tabStyles";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function PelangganForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [kode, setKode] = useState(""); const [nama, setNama] = useState(""); const [noHp, setNoHp] = useState(""); const [email, setEmail] = useState(""); const [alamat, setAlamat] = useState(""); const [saving, setSaving] = useState(false);
  useEffect(() => { if (!id) return; (async () => { const session = await getAuthSession(); if (session) { const p = (await fetchPelangganDetailApi(session.token, Number(id))).data; setKode(p.kode_pelanggan); setNama(p.nama_pelanggan); setNoHp(p.no_hp || ""); setEmail(p.email || ""); setAlamat(p.alamat || ""); } })(); }, [id]);
  const simpan = async () => {
    if (!kode.trim() || !nama.trim()) return Alert.alert("Lengkapi", "Kode dan nama pelanggan wajib diisi.");
    setSaving(true);
    try { const session = await getAuthSession(); if (!session) return router.replace("/login"); const res = await savePelangganApi(session.token, { kode_pelanggan: kode, nama_pelanggan: nama, no_hp: noHp || null, email: email || null, alamat: alamat || null }, id ? Number(id) : undefined); Alert.alert("Berhasil", res.message, [{ text: "OK", onPress: () => router.back() }]); }
    catch (error) { Alert.alert("Gagal", error instanceof Error ? error.message : "Gagal menyimpan pelanggan."); } finally { setSaving(false); }
  };
  return <View style={tabStyles.screenContainer}><Stack.Screen options={{ title: id ? "Edit Pelanggan" : "Tambah Pelanggan" }} /><ScrollView contentContainerStyle={tabStyles.scrollContent}>
    {([["Kode Pelanggan *", kode, setKode], ["Nama Pelanggan *", nama, setNama], ["Nomor HP", noHp, setNoHp], ["Email", email, setEmail]] as [string, string, (v: string) => void][]).map(([label, value, setter]) => <View key={label}><Text style={tabStyles.formLabel}>{label}</Text><TextInput style={[tabStyles.textInput, tabStyles.inputWrapper]} value={value} onChangeText={setter} /></View>)}
    <View><Text style={tabStyles.formLabel}>Alamat</Text><TextInput style={[tabStyles.textInput, tabStyles.inputWrapper, { height: 90, textAlignVertical: "top" }]} value={alamat} onChangeText={setAlamat} multiline /></View>
    <TouchableOpacity style={[tabStyles.saveButton, saving && tabStyles.saveButtonDisabled]} disabled={saving} onPress={simpan}><Text style={tabStyles.saveButtonText}>Simpan Pelanggan</Text></TouchableOpacity>
  </ScrollView></View>;
}
