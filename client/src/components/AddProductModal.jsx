import { useState } from "react";
import http from "../helpers/http";
import { showError, showSuccess } from "../helpers/alert";

export default function AddProductModal({ modalRef, onAdded }) {
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [loading, setLoading] = useState(false);

  function handleClose() {
    modalRef.current.close();
  }

  // Runs for every way of closing (X, Batal, backdrop, Esc, after saving).
  function resetForm() {
    setName("");
    setUnit("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setLoading(true);
      const { data } = await http.post("/products", { name, unit });
      handleClose();
      await showSuccess("Produk ditambahkan", `${data.name} siap dicatat stoknya.`);
      onAdded();
    } catch (err) {
      showError(err, modalRef.current);
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog ref={modalRef} className="modal" onClose={resetForm}>
      <div className="modal-box p-0 max-w-md bg-white">
        <div className="flex items-start justify-between gap-4 p-6 border-b border-base-300">
          <div>
            <h3 className="text-lg font-bold">Tambah produk</h3>
            <p className="text-sm text-base-content/70 mt-1">Stok awal 0. Stok berubah lewat stok masuk dan keluar.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm btn-square" aria-label="Tutup" onClick={handleClose}>
            ✕
          </button>
        </div>

        <form className="p-6 space-y-5" onSubmit={handleSubmit}>
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold">Nama produk *</span>
            <input
              className="input w-full"
              placeholder="Contoh: Teh Melati"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold">Satuan *</span>
            <input
              className="input w-full"
              placeholder="Contoh: pcs, kg, box"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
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
      </div>
      <form method="dialog" className="modal-backdrop">
        <button>Tutup</button>
      </form>
    </dialog>
  );
}
