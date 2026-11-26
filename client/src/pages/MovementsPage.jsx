import { useEffect } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchMovements } from "../features/movementSlice";

// Stored in UTC, shown in WIB (PRD section 8).
function formatTime(value) {
  const text = new Date(value).toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return `${text} WIB`;
}

// Same table on every screen: below md each row stacks into a small card.
const cell = "block md:table-cell md:px-4 md:py-3 md:align-middle";

export default function MovementsPage() {
  const { data, loading, error } = useSelector((state) => state.movement);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchMovements());
  }, [dispatch]);

  let content;
  if (loading && data.length === 0) {
    content = (
      <div className="py-16 grid place-items-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  } else if (error) {
    content = (
      <div className="bg-white border border-base-300 rounded-xl p-8 text-center">
        <p className="font-semibold">Riwayat gagal dimuat</p>
        <p className="text-sm text-base-content/70 mt-1">Periksa koneksi Anda, lalu coba lagi.</p>
        <button className="btn btn-primary btn-sm mt-4" onClick={() => dispatch(fetchMovements())}>
          Coba lagi
        </button>
      </div>
    );
  } else if (data.length === 0) {
    content = (
      <div className="bg-white border border-base-300 rounded-xl p-8 text-center">
        <p className="font-semibold">Belum ada riwayat</p>
        <p className="text-sm text-base-content/70 mt-1">
          Catat stok masuk atau keluar dari halaman Produk, lalu riwayatnya muncul di sini.
        </p>
        <Link to="/products" className="btn btn-primary btn-sm mt-4">
          Buka halaman Produk
        </Link>
      </div>
    );
  } else {
    content = (
      <div className="bg-white border border-base-300 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead className="hidden md:table-header-group bg-base-100 border-b border-base-300">
            <tr className="text-left text-xs uppercase tracking-wider text-base-content/60">
              <th className="px-4 py-3 font-semibold">Waktu</th>
              <th className="px-4 py-3 font-semibold">Jenis</th>
              <th className="px-4 py-3 font-semibold">Produk</th>
              <th className="px-4 py-3 font-semibold text-right">Jumlah</th>
              <th className="px-4 py-3 font-semibold">Catatan</th>
              <th className="px-4 py-3 font-semibold">Oleh</th>
            </tr>
          </thead>
          <tbody>
            {data.map((el) => (
              <tr key={el.id} className="block md:table-row p-4 md:p-0 border-b border-base-200 last:border-b-0 space-y-1 md:space-y-0">
                <td className={`${cell} text-xs md:text-sm text-base-content/60 whitespace-nowrap`}>
                  {formatTime(el.createdAt)}
                </td>
                <td className="inline-block md:table-cell md:px-4 md:py-3 md:align-middle mr-2">
                  <span
                    className={`badge badge-sm whitespace-nowrap ${
                      el.type === "in"
                        ? "bg-green-50 text-success border-green-200"
                        : "bg-red-50 text-error border-red-200"
                    }`}
                  >
                    {el.type === "in" ? "Masuk" : "Keluar"}
                  </span>
                </td>
                <td className="inline md:table-cell md:px-4 md:py-3 md:align-middle font-semibold md:font-medium">
                  {el.Product.name}
                </td>
                <td
                  className={`${cell} md:text-right font-bold md:font-semibold tabular-nums whitespace-nowrap ${
                    el.type === "in" ? "text-success" : "text-error"
                  }`}
                >
                  {el.type === "in" ? "+" : "−"}
                  {el.qty} {el.Product.unit}
                </td>
                <td className={`${cell} text-base-content/70`}>{el.note || "–"}</td>
                <td className={`${cell} text-base-content/70 break-all`}>
                  <span className="md:hidden">oleh </span>
                  {el.User.email}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-bold">Riwayat</h1>
          {!loading && !error && <span className="text-sm text-base-content/70">{data.length} catatan</span>}
        </div>
        <p className="text-sm text-base-content/70 mt-1">Semua stok masuk dan keluar, terbaru di atas.</p>
      </div>

      {content}

      {data.length > 0 && !error && (
        <p className="text-center text-xs text-base-content/60">Riwayat tidak dapat diubah atau dihapus.</p>
      )}
    </div>
  );
}
