import Swal from "sweetalert2";

// The API answers in English (api_doc.md); the UI shows Indonesian.
const messages = {
  "Email is required": "Email wajib diisi",
  "Invalid email format": "Format email tidak valid",
  "Email must be unique": "Email sudah terdaftar",
  "Password is required": "Password wajib diisi",
  "Password must be at least 5 characters": "Password minimal 5 karakter",
  "Invalid email/password": "Email atau password salah",
  "Role must be admin or staff": "Peran harus Admin atau Staff",
  "Not found": "Data tidak ditemukan",
  "Name is required": "Nama produk wajib diisi",
  "Name must be unique": "Nama produk sudah ada",
  "Unit is required": "Satuan wajib diisi",
  "You are not authorized": "Anda tidak punya akses untuk tindakan ini",
  "Type must be in or out": "Jenis harus stok masuk atau stok keluar",
  "Qty must be at least 1": "Jumlah minimal 1",
  "Insufficient stock": "Stok tidak cukup",
  "Product not found": "Produk tidak ditemukan",
  "Invalid token": "Sesi Anda berakhir, silakan masuk lagi",
  "Internal server error": "Terjadi kesalahan di server. Coba lagi sebentar.",
};

// Button colour follows the active theme (express red or dotnet purple).
function primaryColor() {
  return getComputedStyle(document.documentElement).getPropertyValue("--color-primary");
}

// An open <dialog> makes the rest of the page inert, so the alert goes inside it to stay clickable.
function alertTarget() {
  return document.querySelector("dialog[open]") || "body";
}

export function showError(err) {
  const message = err.response?.data?.message;
  return Swal.fire({
    icon: "error",
    title: "Gagal",
    text: message ? messages[message] || message : "Tidak bisa terhubung ke server. Coba lagi sebentar.",
    confirmButtonColor: primaryColor(),
    target: alertTarget(),
  });
}

export function showSuccess(title, text) {
  return Swal.fire({ icon: "success", title, text, confirmButtonColor: primaryColor(), target: alertTarget() });
}
