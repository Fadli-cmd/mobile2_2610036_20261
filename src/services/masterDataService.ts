import { API_ENDPOINTS } from "@/config/api";

export interface PelangganData { id: number; kode_pelanggan: string; nama_pelanggan: string; no_hp: string | null; email: string | null; alamat: string | null }
export interface SupplierData { id: number; kode_supplier: string; nama_supplier: string; nama_kontak: string | null; no_hp: string; email: string | null; alamat: string | null }

async function handle<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (data?.errors) {
      const msg = data.errors[Object.keys(data.errors)[0]]?.[0];
      if (msg) throw new Error(msg);
    }
    throw new Error(data?.message || `Permintaan gagal (HTTP ${response.status}).`);
  }
  return data as T;
}

function headers(token: string) {
  return { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${token}` };
}

export async function fetchPelangganApi(token: string, search = "") {
  const url = search.trim() ? `${API_ENDPOINTS.PELANGGAN}?search=${encodeURIComponent(search.trim())}` : API_ENDPOINTS.PELANGGAN;
  return handle<{ success: boolean; data: PelangganData[] }>(await fetch(url, { headers: headers(token) }));
}
export async function fetchPelangganDetailApi(token: string, id: number) {
  return handle<{ success: boolean; data: PelangganData }>(await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, { headers: headers(token) }));
}
export async function savePelangganApi(token: string, payload: Omit<PelangganData, "id">, id?: number) {
  return handle<{ success: boolean; message: string; data: PelangganData }>(await fetch(id ? `${API_ENDPOINTS.PELANGGAN}/${id}` : API_ENDPOINTS.PELANGGAN, { method: id ? "PUT" : "POST", headers: headers(token), body: JSON.stringify(payload) }));
}
export async function deletePelangganApi(token: string, id: number) {
  return handle<{ success: boolean; message: string }>(await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, { method: "DELETE", headers: headers(token) }));
}

export async function fetchSupplierApi(token: string, search = "") {
  const url = search.trim() ? `${API_ENDPOINTS.SUPPLIER}?search=${encodeURIComponent(search.trim())}` : API_ENDPOINTS.SUPPLIER;
  return handle<{ success: boolean; data: SupplierData[] }>(await fetch(url, { headers: headers(token) }));
}
export async function fetchSupplierDetailApi(token: string, id: number) {
  return handle<{ success: boolean; data: SupplierData }>(await fetch(`${API_ENDPOINTS.SUPPLIER}/${id}`, { headers: headers(token) }));
}
export async function saveSupplierApi(token: string, payload: Omit<SupplierData, "id">, id?: number) {
  return handle<{ success: boolean; message: string; data: SupplierData }>(await fetch(id ? `${API_ENDPOINTS.SUPPLIER}/${id}` : API_ENDPOINTS.SUPPLIER, { method: id ? "PUT" : "POST", headers: headers(token), body: JSON.stringify(payload) }));
}
export async function deleteSupplierApi(token: string, id: number) {
  return handle<{ success: boolean; message: string }>(await fetch(`${API_ENDPOINTS.SUPPLIER}/${id}`, { method: "DELETE", headers: headers(token) }));
}
