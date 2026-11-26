import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import http from "../helpers/http";
import { showError } from "../helpers/alert";
import { saveSession } from "../helpers/session";

const GITHUB = "https://github.com/i-adharul/simpul-stok-mini";

const problems = [
  ["Stok minus", "Dua orang mengambil barang terakhir di saat yang sama, lalu catatannya jadi di bawah nol."],
  ["Angka salah", "Stok dicatat di buku atau spreadsheet, jadi angkanya sering tidak sama dengan isi gudang."],
  ["Tidak tahu siapa", "Angka berubah, tapi tidak ada yang bisa bilang siapa yang mengubah dan kapan."],
];
const features = [
  ["Stok masuk dan keluar", "Catat dari kartu produk. Stok keluar melebihi sisa stok ditolak."],
  ["Riwayat lengkap", "Setiap perubahan tercatat: produk, jumlah, catatan, waktu, dan siapa."],
  ["Peran Admin dan Staff", "Admin menambah produk. Staff mencatat stok. Dijaga di server, bukan hanya di tampilan."],
  ["Pencarian", "Cari produk berdasarkan nama. Stok 5 ke bawah ditandai \"Stok menipis\"."],
];
const steps = [
  ["Tambah produk", "Admin mendaftarkan nama dan satuan. Stok mulai dari 0."],
  ["Catat masuk atau keluar", "Siapa pun yang login mencatat jumlahnya, dengan catatan bila perlu."],
  ["Lihat riwayat", "Semua perubahan muncul di Riwayat, terbaru di atas."],
];
const stack = ["Express", "Sequelize", "PostgreSQL", "React", "Redux Toolkit", "Tailwind + daisyUI", "Jest + Supertest", "GitHub Actions"];
const flow = ["Lock baris produk", "Cek stok", "Simpan movement", "Update stok", "Commit"];
const faqs = [
  ["Apakah perlu daftar?", "Tidak. Klik \"Masuk sebagai Admin\" atau \"Masuk sebagai Staff\", tanpa password."],
  ["Apakah data demo direset?", "Ya, setiap hari pukul 03.00 WIB. Silakan ubah apa saja."],
  ["Apa beda Admin dan Staff?", "Admin bisa menambah produk. Staff bisa melihat produk, mencatat stok masuk dan keluar, dan melihat riwayat."],
  ["Bagaimana stok tidak bisa minus?", "Setiap stok masuk atau keluar berjalan dalam satu transaksi database yang mengunci baris produk. Kalau stok kurang, semuanya dibatalkan."],
];

function Section({ id, title, subtitle, children }) {
  return (
    <section id={id} className="max-w-6xl mx-auto px-4 py-14 sm:py-20">
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-center">{title}</h2>
      {subtitle && <p className="text-base-content/70 text-center mt-2 max-w-2xl mx-auto">{subtitle}</p>}
      <div className="mt-10">{children}</div>
    </section>
  );
}

function Cards({ items, cols }) {
  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 ${cols} gap-4`}>
      {items.map(([title, text]) => (
        <div key={title} className="bg-white border border-base-300 rounded-xl p-5">
          <h3 className="font-semibold">{title}</h3>
          <p className="text-sm text-base-content/70 mt-1">{text}</p>
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const navigate = useNavigate();
  const [backend, setBackend] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    http.get("/health").then(({ data }) => setBackend(data.backend)).catch(() => setBackend(""));
  }, []);

  if (localStorage.getItem("access_token")) return <Navigate to="/products" />;

  async function demoLogin(role) {
    try {
      setLoading(true);
      const { data } = await http.post("/demo-login", { role });
      saveSession(data);
      navigate("/products");
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }

  const demoButtons = (
    <div className="flex flex-col sm:flex-row gap-3">
      <button className="btn btn-primary" disabled={loading} onClick={() => demoLogin("admin")}>Masuk sebagai Admin</button>
      <button className="btn btn-outline btn-primary" disabled={loading} onClick={() => demoLogin("staff")}>Masuk sebagai Staff</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-base-100">
      <nav className="border-b border-base-300">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-extrabold text-lg">
            <span className="w-8 h-8 rounded-lg bg-primary text-primary-content grid place-items-center">S</span>
            Simpul Stok Mini
          </span>
          <div className="hidden md:flex gap-1">
            <a href="#fitur" className="btn btn-ghost btn-sm">Fitur</a>
            <a href="#cara-kerja" className="btn btn-ghost btn-sm">Cara kerja</a>
            <a href="#di-balik-layar" className="btn btn-ghost btn-sm">Di balik layar</a>
          </div>
          <Link to="/login" className="btn btn-primary btn-sm">Coba demo</Link>
        </div>
      </nav>

      <header className="max-w-6xl mx-auto px-4 py-12 sm:py-20 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="badge bg-base-200 border-base-300 text-primary font-semibold">Proyek portofolio</span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mt-4">Stok gudang yang angkanya bisa dipercaya</h1>
          <p className="text-lg text-base-content/70 mt-4 mb-8">
            Catat stok masuk dan keluar untuk satu gudang. Stok tidak pernah minus, dan setiap perubahan tercatat siapa yang membuatnya.
          </p>
          {demoButtons}
          <p className="text-sm text-base-content/60 mt-3">Tanpa daftar dan tanpa password. Pilih peran, langsung masuk.</p>
        </div>
        <img src="/products.jpg" alt="Halaman Produk Simpul Stok Mini" className="w-full rounded-xl border border-base-300 shadow-lg" />
      </header>

      <Section title="Masalah yang dicegah" subtitle="Tiga masalah stok yang sering terjadi di gudang kecil.">
        <Cards items={problems} cols="lg:grid-cols-3" />
      </Section>
      <Section id="fitur" title="Fitur">
        <Cards items={features} cols="lg:grid-cols-4" />
      </Section>
      <Section id="cara-kerja" title="Cara kerja">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map(([title, text], i) => (
            <div key={title} className="bg-white border border-base-300 rounded-xl p-5">
              <span className="text-primary font-extrabold text-xl">0{i + 1}</span>
              <h3 className="font-semibold mt-2">{title}</h3>
              <p className="text-sm text-base-content/70 mt-1">{text}</p>
            </div>
          ))}
        </div>
      </Section>

      <div id="di-balik-layar" className="bg-neutral-900 text-neutral-100">
        <section className="max-w-6xl mx-auto px-4 py-14 sm:py-20">
          <p className="text-xs uppercase tracking-widest text-red-400 font-semibold">Untuk reviewer teknis</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">Di balik layar</h2>
          <p className="text-neutral-400 mt-2 max-w-2xl">
            Setiap stok masuk atau keluar adalah satu transaksi database dengan row lock (<code>SELECT ... FOR UPDATE</code>). Kolom stok juga punya <code>CHECK (stock &gt;= 0)</code>.
          </p>
          <div className="flex flex-wrap items-center gap-2 mt-8">
            {flow.map((el, i) => (
              <span key={el} className="flex items-center gap-2">
                <span className="border border-neutral-700 bg-neutral-800 rounded-lg px-3 py-2 text-sm font-medium">{el}</span>
                {i < flow.length - 1 && <span className="text-red-400">→</span>}
              </span>
            ))}
          </div>
          <p className="text-sm text-neutral-400 mt-3">Kalau stok kurang atau ada error, semuanya di-rollback dan tidak ada yang tersimpan.</p>
          <div className="flex flex-wrap gap-2 mt-8">
            {stack.map((el) => (
              <span key={el} className="badge border-neutral-700 bg-neutral-800 text-neutral-200">{el}</span>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-8">
            <a href={GITHUB} target="_blank" rel="noreferrer" className="btn btn-sm bg-white text-neutral-900 border-0">Kode di GitHub</a>
            <a href={`${GITHUB}/blob/main/api_doc.md`} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline text-neutral-100 border-neutral-600">Dokumentasi API</a>
            <span className="text-sm text-neutral-400">Versi .NET (segera)</span>
          </div>
        </section>
      </div>

      <Section title="FAQ">
        <div className="max-w-2xl mx-auto space-y-2">
          {faqs.map(([q, a]) => (
            <details key={q} className="collapse collapse-arrow bg-white border border-base-300">
              <summary className="collapse-title font-semibold">{q}</summary>
              <p className="collapse-content text-sm text-base-content/70">{a}</p>
            </details>
          ))}
        </div>
        <div className="flex justify-center mt-10">{demoButtons}</div>
      </Section>

      <footer className="border-t border-base-300">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row gap-2 justify-between text-sm text-base-content/60">
          <span>Proyek portofolio · Simpul Stok Mini{backend && ` · Backend: ${backend === "express" ? "Express" : backend}`}</span>
          <a href={GITHUB} target="_blank" rel="noreferrer" className="link link-hover">GitHub</a>
        </div>
      </footer>
    </div>
  );
}
