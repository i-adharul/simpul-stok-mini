import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import http from "../helpers/http";
import { showError } from "../helpers/alert";
import { saveSession, isDemoAccount } from "../helpers/session";

export default function Navbar({ role, onSwitchRole }) {
  const navigate = useNavigate();
  const [switching, setSwitching] = useState(false);
  const otherRole = role === "admin" ? "staff" : "admin";

  function handleLogout() {
    localStorage.clear();
    navigate("/login");
  }

  async function handleSwitch() {
    try {
      setSwitching(true);
      const { data } = await http.post("/demo-login", { role: otherRole });
      saveSession(data);
      onSwitchRole(data.role);
    } catch (err) {
      showError(err);
    } finally {
      setSwitching(false);
    }
  }

  const linkClass = ({ isActive }) =>
    isActive ? "btn btn-ghost btn-sm px-2 sm:px-3 text-primary" : "btn btn-ghost btn-sm px-2 sm:px-3";

  return (
    <nav className="bg-base-100 border-b border-base-300">
      <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
        <NavLink to="/products" className="flex items-center gap-2 font-extrabold text-lg">
          <span className="w-8 h-8 rounded-lg bg-primary text-primary-content grid place-items-center">S</span>
          <span className="hidden md:inline">Simpul Stok Mini</span>
        </NavLink>

        <div className="flex items-center gap-1">
          <NavLink to="/products" className={linkClass}>
            Produk
          </NavLink>
          <NavLink to="/movements" className={linkClass}>
            Riwayat
          </NavLink>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="badge badge-sm bg-base-200 border-base-300 text-primary font-semibold">
            {role === "admin" ? "Admin" : "Staff"}
          </span>
          {isDemoAccount(localStorage.getItem("email")) && (
            <button className="btn btn-ghost btn-sm text-primary" disabled={switching} onClick={handleSwitch}>
              Ganti ke {otherRole === "admin" ? "Admin" : "Staff"}
            </button>
          )}
          <button className="btn btn-outline btn-primary btn-sm" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </div>
    </nav>
  );
}
