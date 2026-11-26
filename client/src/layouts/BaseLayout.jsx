import { useState } from "react";
import { Navigate, Outlet } from "react-router";
import Navbar from "../components/Navbar";

export default function BaseLayout() {
  // Kept in state so the navbar role switch re-renders the page (button visibility, product reload).
  const [role, setRole] = useState(localStorage.getItem("role"));

  if (!localStorage.getItem("access_token")) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="min-h-screen bg-base-100">
      <Navbar role={role} onSwitchRole={setRole} />
      <main className="max-w-6xl mx-auto px-4 py-6">
        <Outlet context={{ role }} />
      </main>
    </div>
  );
}
