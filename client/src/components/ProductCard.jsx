export default function ProductCard({ product, onMove }) {
  const isLow = product.stock <= 5;

  return (
    <div className="bg-white border border-base-300 rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold leading-snug">{product.name}</h3>
        {isLow && (
          <span className="badge badge-sm bg-amber-50 text-amber-800 border-amber-200 whitespace-nowrap">
            Stok menipis
          </span>
        )}
      </div>
      <div>
        <p className="text-xs uppercase tracking-wider text-base-content/60">Stok</p>
        <p className={`text-2xl font-bold tabular-nums ${isLow ? "text-error" : ""}`}>
          {product.stock} <span className="text-sm font-medium text-base-content/60">{product.unit}</span>
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-auto">
        <button className="btn btn-sm btn-outline border-base-300 text-success" onClick={() => onMove(product, "in")}>
          + Masuk
        </button>
        <button className="btn btn-sm btn-outline border-base-300 text-error" onClick={() => onMove(product, "out")}>
          − Keluar
        </button>
      </div>
    </div>
  );
}
