import { API_ENDPOINTS } from "@/config/api";
import { File } from "expo-file-system";
import { Platform } from "react-native";

export interface KategoriData { id: number; nama_kategori: string }
export interface SatuanData { id: number; nama_satuan: string }
export interface StokProdukData { stok_awal: number; stok_sekarang: number; stok_minimum: number }
export interface ProdukData {
  id: number; kode_produk: string; nama_produk: string; kategori_id: number; satuan_id: number;
  harga_beli: number; harga_jual: number; gambar_produk: string | null; deskripsi: string | null;
  kategori?: KategoriData; satuan?: SatuanData; stok_produk?: StokProdukData;
}
export interface ProdukFormPayload {
  kode_produk: string; nama_produk: string; kategori_id: number; satuan_id: number;
  harga_beli: string; harga_jual: string; stok_awal?: string; stok_minimum?: string;
  deskripsi?: string; gambar?: { uri: string; fileName?: string | null; mimeType?: string | null } | null;
}

export function formatRupiah(nominal: number): string {
  return "Rp " + Number(nominal || 0).toLocaleString("id-ID");
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (data?.errors) {
      const firstMsg = data.errors[Object.keys(data.errors)[0]]?.[0];
      if (firstMsg) throw new Error(firstMsg);
    }
    throw new Error(data?.message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return data as T;
}

async function appendImage(formData: FormData, asset: NonNullable<ProdukFormPayload["gambar"]>) {
  if (Platform.OS === "web") {
    const ext = asset.mimeType === "image/png" ? "png" : asset.mimeType === "image/webp" ? "webp" : "jpg";
    const res = await fetch(asset.uri);
    formData.append("gambar_produk", await res.blob(), asset.fileName || `produk_${Date.now()}.${ext}`);
  } else {
    formData.append("gambar_produk", new File(asset.uri));
  }
}

export async function fetchReferensiProdukApi(token: string): Promise<{ success: boolean; kategori: KategoriData[]; satuan: SatuanData[] }> {
  return handleResponse(await fetch(API_ENDPOINTS.PRODUK_REFERENSI, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } }));
}

export async function createKategoriApi(token: string, nama_kategori: string) {
  return handleResponse<{ success: boolean; message: string; kategori: KategoriData }>(await fetch(API_ENDPOINTS.KATEGORI, {
    method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ nama_kategori }),
  }));
}

export async function createSatuanApi(token: string, nama_satuan: string) {
  return handleResponse<{ success: boolean; message: string; satuan: SatuanData }>(await fetch(API_ENDPOINTS.SATUAN, {
    method: "POST", headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ nama_satuan }),
  }));
}

export async function fetchProdukApi(token: string, search = "", kategoriId?: number | null): Promise<{ success: boolean; data: ProdukData[]; ringkasan: { total_produk: number; stok_menipis: number } }> {
  const params = new URLSearchParams();
  if (search.trim()) params.set("search", search.trim());
  if (kategoriId) params.set("kategori_id", String(kategoriId));
  const query = params.toString();
  const url = query ? `${API_ENDPOINTS.PRODUK}?${query}` : API_ENDPOINTS.PRODUK;
  return handleResponse(await fetch(url, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } }));
}

export async function fetchDetailProdukApi(token: string, id: number): Promise<{ success: boolean; data: ProdukData }> {
  return handleResponse(await fetch(`${API_ENDPOINTS.PRODUK}/${id}`, { headers: { Accept: "application/json", Authorization: `Bearer ${token}` } }));
}

export async function createProdukApi(token: string, payload: ProdukFormPayload) {
  const formData = new FormData();
  formData.append("kode_produk", payload.kode_produk);
  formData.append("nama_produk", payload.nama_produk);
  formData.append("kategori_id", String(payload.kategori_id));
  formData.append("satuan_id", String(payload.satuan_id));
  formData.append("harga_beli", payload.harga_beli);
  formData.append("harga_jual", payload.harga_jual);
  formData.append("stok_awal", payload.stok_awal || "0");
  formData.append("stok_minimum", payload.stok_minimum || "5");
  if (payload.deskripsi?.trim()) formData.append("deskripsi", payload.deskripsi.trim());
  if (payload.gambar) await appendImage(formData, payload.gambar);
  return handleResponse<{ success: boolean; message: string; data: ProdukData }>(await fetch(API_ENDPOINTS.PRODUK, {
    method: "POST", headers: { Accept: "application/json", Authorization: `Bearer ${token}` }, body: formData,
  }));
}

export async function updateProdukApi(token: string, id: number, payload: ProdukFormPayload) {
  const formData = new FormData();
  formData.append("_method", "PUT");
  formData.append("kode_produk", payload.kode_produk);
  formData.append("nama_produk", payload.nama_produk);
  formData.append("kategori_id", String(payload.kategori_id));
  formData.append("satuan_id", String(payload.satuan_id));
  formData.append("harga_beli", payload.harga_beli);
  formData.append("harga_jual", payload.harga_jual);
  formData.append("stok_minimum", payload.stok_minimum || "5");
  if (payload.deskripsi?.trim()) formData.append("deskripsi", payload.deskripsi.trim());
  if (payload.gambar) await appendImage(formData, payload.gambar);
  return handleResponse<{ success: boolean; message: string; data: ProdukData }>(await fetch(`${API_ENDPOINTS.PRODUK}/${id}`, {
    method: "POST", headers: { Accept: "application/json", Authorization: `Bearer ${token}` }, body: formData,
  }));
}

export async function deleteProdukApi(token: string, id: number) {
  return handleResponse<{ success: boolean; message: string }>(await fetch(`${API_ENDPOINTS.PRODUK}/${id}`, {
    method: "DELETE", headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  }));
}
