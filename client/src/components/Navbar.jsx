import { NavLink, useNavigate } from "react-router";

export default function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.clear();
    navigate("/login");
  }

  const linkClass = ({ isActive }) =>
    isActive ? "btn btn-ghost btn-sm text-primary" : "btn btn-ghost btn-sm";

  return (
    <nav className="bg-base-100 border-b border-base-300">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
        <NavLink to="/products" className="flex items-center gap-2 font-extrabold text-lg">
          <span className="w-8 h-8 rounded-lg bg-primary text-primary-content grid place-items-center">
            S
          </span>
          <span className="hidden sm:inline">Simpul Stok Mini</span>
        </NavLink>
        <div className="flex items-center gap-1">
          <NavLink to="/products" className={linkClass}>
            Produk
          </NavLink>
          <NavLink to="/movements" className={linkClass}>
            Riwayat
          </NavLink>
          <button className="btn btn-outline btn-primary btn-sm" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </div>
    </nav>
  );
}
