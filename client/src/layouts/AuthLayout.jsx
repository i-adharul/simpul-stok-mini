import { Link, Navigate, Outlet } from "react-router";

const points = [
  {
    title: "Stok tidak bisa minus",
    text: "Stok keluar yang melebihi sisa stok ditolak, dan tidak ada yang tersimpan.",
    icon: "M12 9v4m0 4h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z",
  },
  {
    title: "Riwayat lengkap",
    text: "Setiap stok masuk dan keluar tercatat: siapa, berapa, dan kapan.",
    icon: "M12 8v4l3 3m6-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  },
  {
    title: "Akses sesuai peran",
    text: "Admin menambah produk, Staff mencatat stok masuk dan keluar.",
    icon: "M12 3 4 6v6c0 5 3.4 8.5 8 9 4.6-.5 8-4 8-9V6l-8-3Z",
  },
];

export default function AuthLayout() {
  if (localStorage.getItem("access_token")) {
    return <Navigate to="/products" />;
  }

  return (
    <main className="min-h-screen bg-base-100 flex flex-col lg:flex-row">
      <section className="lg:w-[45%] bg-base-200 border-b lg:border-b-0 lg:border-r border-base-300 p-6 lg:p-14">
        {/* The logo is the way back to the landing page. */}
        <Link to="/" className="flex items-center gap-2 mb-6 lg:mb-12 w-fit">
          <span className="w-9 h-9 rounded-lg bg-primary text-primary-content grid place-items-center font-bold">
            S
          </span>
          <span className="text-xl font-bold">Simpul</span>
          <span className="badge badge-sm bg-base-100 border-base-300 text-primary font-semibold">Stok Mini</span>
        </Link>

        <h1 className="text-2xl lg:text-4xl font-extrabold tracking-tight max-w-lg">
          Stok gudang yang angkanya bisa dipercaya.
        </h1>
        <p className="mt-3 text-base-content/70 max-w-lg">
          Catat stok masuk dan keluar untuk satu gudang, lihat riwayatnya, tanpa takut angkanya minus.
        </p>

        <div className="hidden lg:block space-y-4 max-w-lg mt-12">
          {points.map((el) => (
            <div key={el.title} className="bg-base-100/80 border border-base-300 rounded-xl p-4 flex gap-3">
              <span className="w-9 h-9 shrink-0 rounded-lg bg-base-200 text-primary grid place-items-center">
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={el.icon} />
                </svg>
              </span>
              <div>
                <h2 className="font-semibold">{el.title}</h2>
                <p className="text-sm text-base-content/70">{el.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="lg:w-[55%] flex-1 grid place-items-center p-4 py-8 lg:p-14">
        <div className="w-full max-w-[460px] bg-white border border-base-300 rounded-xl p-6 lg:p-10">
          <Outlet />
        </div>
      </section>
    </main>
  );
}
