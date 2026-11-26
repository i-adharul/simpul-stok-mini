import { useState } from "react";
import http from "../helpers/http";
import { showError, showSuccess } from "../helpers/alert";

// One modal shared by all product cards. The parent decides which product and type are shown.
export default function MovementModal({ modalRef, product, type, onTypeChange, onSaved }) {
  const [qty, setQty] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  function handleClose() {
    modalRef.current.close();
  }

  // Runs for every way of closing (X, Batal, backdrop, Esc, after saving).
  function resetForm() {
    setQty("");
    setNote("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      // No max on the client: an over-sized stock-out must be rejected by the server.
      const { data } = await http.post(`/products/${product.id}/movements`, {
        type,
        qty: qty === "" ? null : Number(qty),
        note,
      });
      handleClose();
      onSaved(data.product);
      await showSuccess(
        type === "in" ? "Stok masuk dicatat" : "Stok keluar dicatat",
        `Stok ${data.product.name} sekarang ${data.product.stock} ${data.product.unit}.`
      );
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }

  const typeClass = (value) =>
    `btn btn-sm flex-1 border-0 ${type === value ? "bg-white shadow-sm text-primary" : "btn-ghost text-base-content/70"}`;

  return (
    <dialog ref={modalRef} className="modal" onClose={resetForm}>
      <div className="modal-box p-0 max-w-md bg-white">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-base-300">
          <div>
            <h3 className="text-lg font-bold">Catat stok</h3>
            <p className="text-sm text-base-content/70 mt-1">Stok masuk menambah, stok keluar mengurangi.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm btn-square" aria-label="Tutup" onClick={handleClose}>
            ✕
          </button>
        </div>

        {product && (
          <form className="p-6 space-y-5" onSubmit={handleSubmit}>
            <div className="bg-base-200 border border-base-300 rounded-lg p-3 flex items-center justify-between gap-3">
              <span className="font-semibold">{product.name}</span>
              <span className="text-sm text-base-content/70 whitespace-nowrap">
                Stok saat ini <span className="font-bold text-base-content">{product.stock} {product.unit}</span>
              </span>
            </div>

            <div className="space-y-1.5">
              <span className="text-sm font-semibold">Jenis</span>
              <div className="flex gap-1 p-1 bg-base-200 rounded-lg">
                <button type="button" className={typeClass("in")} onClick={() => onTypeChange("in")}>
                  Stok masuk
                </button>
                <button type="button" className={typeClass("out")} onClick={() => onTypeChange("out")}>
                  Stok keluar
                </button>
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold">Jumlah *</span>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  className="input w-full"
                  placeholder="Contoh: 5"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
                <span className="text-sm text-base-content/70">{product.unit}</span>
              </div>
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold">
                Catatan <span className="font-normal text-base-content/60">(opsional)</span>
              </span>
              <input
                className="input w-full"
                placeholder="Contoh: Pemakaian bar"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>

            <div className="flex justify-end gap-3 pt-5 border-t border-base-300">
              <button type="button" className="btn btn-outline" onClick={handleClose}>
                Batal
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        )}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>Tutup</button>
      </form>
    </dialog>
  );
}
