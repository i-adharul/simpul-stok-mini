import { useState } from "react";
import { Link, useNavigate } from "react-router";
import http from "../helpers/http";
import { showError, showSuccess } from "../helpers/alert";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      await http.post("/register", { email, password });

      await showSuccess("Akun berhasil dibuat", "Silakan masuk dengan email dan password Anda.");
      navigate("/login");
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h2 className="text-2xl font-bold tracking-tight">Daftar akun Staff</h2>
      <p className="text-base-content/70 mt-1.5 mb-7">Staff bisa melihat produk dan mencatat stok masuk dan keluar.</p>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold">Email</span>
          <input
            type="email"
            className="input w-full"
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-semibold">Password</span>
          <input
            type="password"
            className="input w-full"
            placeholder="Minimal 5 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Memproses..." : "Daftar"}
        </button>
      </form>

      <p className="mt-8 pt-6 border-t border-base-300 text-center text-sm text-base-content/70">
        Sudah punya akun?
        <Link to="/login" className="link link-primary ml-1 no-underline font-medium">
          Masuk
        </Link>
      </p>
    </>
  );
}
