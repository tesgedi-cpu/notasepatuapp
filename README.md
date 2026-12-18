# Nota Sepatu – Versi modern dengan fitur lama dipertahankan

## Fitur
- Nomor nota otomatis bulanan, pelanggan dan nomor WhatsApp.
- Pilih kontak Android (dukungan browser bergantung pada Chrome/perangkat) dan simpan kontak VCF.
- Beberapa sepatu per nota, paket layanan dapat diatur, layanan custom, harga per sepatu.
- Pembayaran LUNAS di awal atau BAYAR SAAT JADI, diskon, metode Tunai/QRIS/Transfer, hitung kembalian.
- Pratinjau struk, kertas 58/80 mm, 1 atau 2 rangkap, cetak dialog atau kirim ke RawBT.
- Riwayat, pencarian/filter status pembayaran dan cucian, pelunasan, ubah status, cetak ulang, WhatsApp, hapus.
- Data pelanggan, pengeluaran, ringkasan keuangan dan laporan periode.
- Ekspor laporan `.xlsx` dengan dua lembar (Transaksi dan Pengeluaran) saat pustaka Excel tersedia melalui internet; jika offline, tersedia cadangan `.xls` kompatibel. Backup dan restore JSON. Backup lama `posSepatuV1` tetap dapat dipulihkan.
- PWA dan mode offline setelah pertama kali dibuka.

## Instalasi
Unggah seluruh isi ZIP ke hosting HTTPS (misalnya GitHub Pages). Buka alamatnya di Chrome Android, lalu pilih **Tambahkan ke layar utama** / **Install app**.

## Data lama
Aplikasi menggunakan kunci penyimpanan `posSepatuV1` yang sama agar data lokal pada origin lama tetap terbaca bila aplikasi diperbarui di origin yang sama. Jika alamat hosting berubah, ekspor backup JSON dari aplikasi lama lalu pulihkan dari menu Riwayat pada aplikasi baru.

## Printer RPP02N / RawBT
Pilih Pengaturan → Metode Cetak → RawBT (Android), pasangkan printer Bluetooth RPP02N di pengaturan Android, lalu cetak. Integrasi mengirim teks melalui skema RawBT. Keberhasilan cetak berulang tetap harus diuji pada perangkat dan printer fisik karena bergantung pada versi RawBT, browser/PWA, dan koneksi Bluetooth. Dialog Print tetap tersedia sebagai alternatif.

## Nota sebagai gambar (tanpa printer)
Tombol **Simpan & Kirim Gambar** (Buat Nota) atau 🖼️ (Riwayat) membuat nota berformat PNG dan membuka menu Bagikan Android; pilih WhatsApp lalu kontak pelanggan. Jika browser tidak mendukung berbagi file, gambar diunduh dan chat WhatsApp pelanggan dibuka untuk dilampiri manual.

## Kirim otomatis ke WhatsApp pelanggan (opsional)
WhatsApp tidak mengizinkan web mengirim gambar langsung ke nomor tertentu, jadi diperlukan gateway WA. Contoh memakai [Fonnte](https://docs.fonnte.com/?p=21) lewat Cloudflare Worker (`worker.js`) agar token tidak ada di aplikasi:
1. Daftar di Fonnte, hubungkan nomor WA toko, ambil token perangkat. Pengiriman gambar/file memerlukan paket yang mendukung fitur `file` (cek docs Fonnte).
2. Di Cloudflare: Workers & Pages → Create Worker → tempel isi `worker.js` → Deploy.
3. Di Settings → Variables and Secrets tambahkan `FONNTE_TOKEN` (secret), `KODE` (secret, bebas), dan `ALLOW_ORIGIN` (mis. `https://tesgedi-cpu.github.io`).
4. Di aplikasi: Pengaturan → isi **URL Pengirim Otomatis WA** (alamat worker) dan **Kode Rahasia** (sama dengan `KODE`) → Simpan.
5. Tombol **Simpan & Kirim Gambar** dan 🖼️ di Riwayat kini mengirim nota gambar langsung ke nomor pelanggan. Jika gagal/offline, gambar diunduh sebagai cadangan. Kosongkan URL untuk kembali ke menu Bagikan.

## Cetak langsung via Bluetooth (tanpa RawBT)
Pilih Pengaturan → Metode Cetak → **Bluetooth Langsung (Chrome Android)**, simpan, lalu tekan **Hubungkan & Tes Printer Bluetooth** dan pilih printer. Setelah itu tombol **Simpan & Cetak** mengirim struk langsung ke printer (ESC/POS teks). Catatan: memakai Web Bluetooth, jadi hanya jalan di Chrome Android/desktop dengan HTTPS, tidak di iOS, dan hanya untuk printer yang mendukung Bluetooth LE. Pilihan printer harus diulang setelah aplikasi ditutup. Jika printer tidak muncul atau gagal, pakai RawBT atau Dialog Print.

## APK sungguhan (simpan kontak langsung, tanpa .vcf)
Repo ini berisi pembungkus [Capacitor](https://capacitorjs.com) dan workflow GitHub Actions (`.github/workflows/build-apk.yml`):
1. Push semua file ke GitHub (termasuk `package.json`, `capacitor.config.json`, `.github/`).
2. Buka tab **Actions** → **Build APK** → **Run workflow** (atau cukup push ke `main`).
3. Setelah hijau, buka run tersebut → bagian **Artifacts** → unduh `nota-sepatu-apk` (zip berisi `app-debug.apk`).
4. Kirim APK ke HP, ketuk untuk memasang (izinkan "instal dari sumber tidak dikenal").
5. Di aplikasi, tombol **Simpan ke Kontak HP** (Buat Nota) meminta izin kontak sekali, lalu menyimpan langsung. Tombol **Simpan & Kirim ke Pelanggan** membuka menu Bagikan Android dengan gambar nota.

Catatan: data aplikasi APK terpisah dari versi web (browser). Pindahkan data lewat Backup JSON → Restore. Cetak Bluetooth langsung (Web Bluetooth) tidak tersedia di dalam APK.

## APK via PWABuilder (tanpa simpan kontak langsung)
Alternatif: PWABuilder membungkus PWA jadi APK/AAB, tetapi tidak menambah izin kontak.

## Catatan ekspor
Ekspor membuat workbook `.xlsx` dua lembar saat pustaka SheetJS dapat dimuat. Jika perangkat sedang offline dan pustaka belum tersimpan, aplikasi mengunduh cadangan `.xls` berbasis CSV yang tetap dapat dibuka di Excel/Google Sheets.
