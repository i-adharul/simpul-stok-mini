import Swal from "sweetalert2";

// Button colour follows the active theme (express red or dotnet purple).
function primaryColor() {
  return getComputedStyle(document.documentElement).getPropertyValue("--color-primary");
}

export function showError(err) {
  return Swal.fire({
    icon: "error",
    title: "Gagal",
    text: err.response?.data?.message || "Tidak bisa terhubung ke server. Coba lagi sebentar.",
    confirmButtonColor: primaryColor(),
  });
}

export function showSuccess(title, text) {
  return Swal.fire({ icon: "success", title, text, confirmButtonColor: primaryColor() });
}
