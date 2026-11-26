import { useState } from "react";
import { Link, useNavigate } from "react-router";
import http from "../helpers/http";
import { showError } from "../helpers/alert";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Used by the normal form (/login) and the demo buttons (/demo-login).
  async function login(url, body) {
    try {
      setLoading(true);
      const { data } = await http.post(url, body);

      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("email", data.email);
      localStorage.setItem("role", data.role);

      navigate("/products");
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    login("/login", { email, password });
  }

  return (
    <>
      <h2 className="text-2xl font-bold tracking-tight">Masuk ke Simpul</h2>
      <p className="text-base-content/70 mt-1.5 mb-6">Kelola stok gudang Anda.</p>

      <p className="text-sm font-semibold mb-2">Coba tanpa password</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading}
          onClick={() => login("/demo-login", { role: "admin" })}
        >
          Masuk sebagai Admin
        </button>
        <button
          type="button"
          className="btn btn-outline btn-primary"
          disabled={loading}
          onClick={() => login("/demo-login", { role: "staff" })}
        >
          Masuk sebagai Staff
        </button>
      </div>

      <div className="divider text-xs text-base-content/60 my-6">atau masuk dengan email</div>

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
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button type="submit" className="btn btn-primary w-full" disabled={loading}>
          {loading ? "Memproses..." : "Masuk"}
        </button>
      </form>

      <p className="mt-8 pt-6 border-t border-base-300 text-center text-sm text-base-content/70">
        Belum punya akun?
        <Link to="/register" className="link link-primary ml-1 no-underline font-medium">
          Daftar sebagai Staff
        </Link>
      </p>
    </>
  );
}
