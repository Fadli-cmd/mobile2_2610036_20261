// Ganti alamat IP ini dengan IPv4 laptop Anda (cek lewat perintah ipconfig di CMD)
// Pastikan HP dan laptop terhubung ke jaringan Wi-Fi yang sama.
// Di Expo Web (browser laptop) boleh memakai 127.0.0.1 sementara.
export const API_BASE_URL = "https://laravel-2610036-20261.wasmer.app/api";
export const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

export const API_ENDPOINTS = {
  HEALTH: `${API_BASE_URL}/health`,
  LOGIN: `${API_BASE_URL}/login`,
  REGISTER: `${API_BASE_URL}/register`,
  PROFILE: `${API_BASE_URL}/profile`,
  UPDATE_PROFILE: `${API_BASE_URL}/profile`,
  UPDATE_PASSWORD: `${API_BASE_URL}/profile/password`,
  UPDATE_PHOTO: `${API_BASE_URL}/profile/photo`,
  LOGOUT: `${API_BASE_URL}/logout`,
};

export function getStorageImageUrl(path?: string | null): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}/storage/${path.replace(/^\/+/, "")}`;
}
