import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts, updateStock } from "../features/productSlice";
import ProductCard from "../components/ProductCard";
import AddProductModal from "../components/AddProductModal";
import MovementModal from "../components/MovementModal";
import TryThisCard from "../components/TryThisCard";

export default function ProductsPage() {
  const { data, loading, error } = useSelector((state) => state.product);
  const dispatch = useDispatch();
  const { role } = useOutletContext();
  const [search, setSearch] = useState("");
  const addModalRef = useRef(null);
  const movementModalRef = useRef(null);
  const [movement, setMovement] = useState({ product: null, type: "in" });

  function openMovement(product, type) {
    setMovement({ product, type });
    movementModalRef.current.showModal();
  }

  // Wait until typing stops before asking the server. Also reloads after a role switch.
  useEffect(() => {
    const timer = setTimeout(() => dispatch(fetchProducts(search.trim())), 300);
    return () => clearTimeout(timer);
  }, [search, role, dispatch]);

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
        <p className="font-semibold">Produk gagal dimuat</p>
        <p className="text-sm text-base-content/70 mt-1">Periksa koneksi Anda, lalu coba lagi.</p>
        <button className="btn btn-primary btn-sm mt-4" onClick={() => dispatch(fetchProducts(search.trim()))}>
          Coba lagi
        </button>
      </div>
    );
  } else if (data.length === 0) {
    content = (
      <div className="bg-white border border-base-300 rounded-xl p-8 text-center">
        {search.trim() ? (
          <>
            <p className="font-semibold">Tidak ada produk dengan nama "{search.trim()}"</p>
            <p className="text-sm text-base-content/70 mt-1">Coba kata lain, atau kosongkan pencarian.</p>
          </>
        ) : (
          <>
            <p className="font-semibold">Belum ada produk</p>
            <p className="text-sm text-base-content/70 mt-1">Produk yang ditambahkan Admin akan muncul di sini.</p>
          </>
        )}
      </div>
    );
  } else {
    content = (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {data.map((el) => (
          <ProductCard key={el.id} product={el} onMove={openMovement} />
        ))}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-bold">Produk</h1>
          {!loading && !error && <span className="text-sm text-base-content/70">{data.length} produk</span>}
        </div>
        {/* Hidden for staff; the server still answers 403 if staff calls the API. */}
        {role === "admin" && (
          <button className="btn btn-primary" onClick={() => addModalRef.current.showModal()}>
            + Tambah produk
          </button>
        )}
      </div>

      <AddProductModal modalRef={addModalRef} onAdded={() => dispatch(fetchProducts(search.trim()))} />
      <MovementModal
        modalRef={movementModalRef}
        product={movement.product}
        type={movement.type}
        onTypeChange={(type) => setMovement({ ...movement, type })}
        onSaved={(product) => dispatch(updateStock(product))}
      />

      <TryThisCard />

      <div className="bg-white border border-base-300 rounded-xl p-3">
        <input
          type="search"
          className="input w-full sm:w-80"
          placeholder="Cari nama produk..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {content}
    </div>
  );
}
