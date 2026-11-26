import { useState } from "react";
import { Link } from "react-router";

const KEY = "try_this_closed";

export default function TryThisCard() {
  const [closed, setClosed] = useState(localStorage.getItem(KEY) === "true");

  function handleClose() {
    localStorage.setItem(KEY, "true");
    setClosed(true);
  }

  if (closed) return null;

  return (
    <div className="bg-base-200 border border-base-300 rounded-xl p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-bold">Coba ini</h2>
          <p className="text-sm text-base-content/70">3 langkah, kurang dari 1 menit.</p>
        </div>
        <button className="btn btn-ghost btn-sm btn-square" aria-label="Tutup panduan" onClick={handleClose}>
          ✕
        </button>
      </div>

      <ol className="mt-3 space-y-2 text-sm">
        <li className="flex gap-3">
          <span className="w-6 h-6 shrink-0 rounded-full bg-primary text-primary-content grid place-items-center text-xs font-bold">1</span>
          <span>
            Klik <b>− Keluar</b> di <b>Gula Aren</b>, isi <b>999</b>. Ditolak "Stok tidak cukup", tidak ada yang tersimpan.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="w-6 h-6 shrink-0 rounded-full bg-primary text-primary-content grid place-items-center text-xs font-bold">2</span>
          <span>
            Ulangi dengan <b>2</b>. Angka stoknya langsung turun.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="w-6 h-6 shrink-0 rounded-full bg-primary text-primary-content grid place-items-center text-xs font-bold">3</span>
          <span>
            Buka Riwayat dan lihat siapa yang mencatatnya.{" "}
            <Link to="/movements" className="link link-primary font-semibold">
              Buka Riwayat
            </Link>
          </span>
        </li>
      </ol>
    </div>
  );
}
