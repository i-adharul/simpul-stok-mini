# Screens: Simpul Stok Mini

UI text is Indonesian. Designs come from the Simpul Stok Stitch set (recoloured); the Stitch files live in `notes/stitch/` (local, not committed).

## Theme

| Token | Value | Note |
| ----- | ----- | ---- |
| Primary | `#D32F2F` (red) | Buttons, links, active menu |
| Primary hover | `#B71C1C` | |
| Primary soft | `#FDECEC` | Badges, selected rows |
| Surface | `#FFF8F6` | Page background (warm, like Simpul Stok) |
| Text | `#1E1B19` | |
| Success / Danger | `#16A34A` / `#DC2626` | Stock in / stock out badges |
| Font | Plus Jakarta Sans | Same as Simpul Stok |

The client reads `VITE_THEME` (`express` = red, `dotnet` = .NET purple), so the same build can be themed for `simpul-stok-dotnet`.

## Screen list

| ID | Screen | Route | From the Simpul Stok Stitch set |
| -- | ------ | ----- | ------------------------------- |
| S00 | Landing page | `/` (logged in → `/products`) | `landing_page` |
| S01 | Login (with demo buttons) | `/login` | `S01 Login - masuk_simpul` + demo states |
| S02 | Register | `/register` | `S01` layout, simpler form |
| S03 | Products (home) with "Coba ini" card | `/products` | `S07 Daftar produk - katalog_produk_simpul` |
| S04 | Movement history | `/movements` | `S10 Riwayat pergerakan stok` |
| P01 | Add product (modal, admin) | from S03 | `P02 Form produk` |
| P02 | Stock in / stock out (modal) | from S03 | `P04 Penerimaan stok` + `P05 Penyesuaian stok` |

Every screen also needs: loading, empty, and error states, and a 375 px phone layout.

## S00 Landing page sections

Taken from the Simpul Stok landing page, cut down:

1. **Navbar**: logo, "Fitur", "Cara kerja", "Di balik layar", button "Coba demo"
2. **Hero**: headline ("Stok gudang yang angkanya bisa dipercaya"), one-line pitch, buttons "Masuk sebagai Admin" and "Masuk sebagai Staff", one real screenshot of S03
3. **Masalah yang dicegah**: 3 cards (stok minus, angka salah, tidak tahu siapa yang mengubah)
4. **Fitur**: 4 cards (stok masuk/keluar, riwayat, peran Admin/Staff, pencarian)
5. **Cara kerja**: 3 steps (tambah produk → catat masuk/keluar → lihat riwayat)
6. **Di balik layar** (dark section, for technical reviewers): stack badges, the transaction diagram (lock → check → insert movement → update stock → commit), links to GitHub and `api_doc.md`, "Lihat juga versi .NET"
7. **FAQ**: 4 questions (data demo direset tiap hari, apakah perlu daftar, dll.)
8. **Footer**: GitHub link, "Proyek portofolio"

No pricing section.
