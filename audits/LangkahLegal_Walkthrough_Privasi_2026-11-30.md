# Walkthrough perbaikan privasi LangkahLegal

**Tanggal:** 30 November 2026  
**Baseline:** `audits/LangkahLegal_Referensi_Hukum_dan_Audit.md`  
**Scope:** prototipe mata kuliah, data sintetis, akses terbatas, Midtrans sandbox.

## Perubahan

### Notice privasi

`frontend/src/app/(info)/privacy/page.js`

- Menjelaskan status prototipe akademik dan larangan memasukkan data/perkara nyata.
- Menyebut kategori data demo, tujuan demonstrasi, penyedia cloud/AI, dan kemungkinan pemrosesan lintas wilayah.
- Menghapus klaim enkripsi ujung-ke-ujung karena server dan penyedia AI memproses isi.
- Menjelaskan keluaran AI bukan nasihat hukum.
- Menetapkan target operasional penghapusan database, storage, dan log maksimal 30 hari setelah nilai final atau saat tidak diperlukan.
- Menambahkan kanal permintaan akses, koreksi, pembatasan, dan penghapusan melalui `halo@langkahlegal.id`.
- Tidak menjanjikan hard-delete otomatis yang belum tersedia.

### Koreksi klaim kepatuhan

`frontend/src/app/(info)/compliance/page.js`

- Menghapus klaim kepatuhan penuh, pencegahan kebocoran, KYC/izin semua konsultan, AML production, dan audit independen berkala.
- Mengganti klaim dengan fakta scope: profil dummy, pembayaran sandbox, pengujian source code, dan belum ada audit/pentest produksi.

### Disclaimer global dan akses privasi

- `frontend/src/components/layout/Footer.js`: menampilkan disclaimer prototipe, data sintetis, dan bukan layanan/nasihat hukum.
- `frontend/src/app/setting/page.js`: menambahkan menu `Privasi & Data Saya` menuju notice dan kanal permintaan.

### Test integrasi

- `qa/features/halaman-informasi/halaman-informasi.feature`
- `qa/specs/halaman-informasi/halaman-informasi.spec.js`
- `qa/test_data/pengaturan.data.js`

Coverage baru:

1. notice privasi menampilkan batas prototipe akademik;
2. tautan kontak privasi memakai `mailto:halo@langkahlegal.id`;
3. menu pengaturan privasi tampil dan membuka halaman kebijakan.

## Batas implementasi

Workflow hard-delete akun, export lengkap, portability, DPIA formal, petugas PDP, DPA vendor, refund produksi, dan scheduler retensi tidak dibuat. Kontrol tersebut tidak proporsional untuk demo tanpa data/pengguna/transaksi nyata. Target retensi 30 hari tetap perlu dijalankan manual oleh tim.

PP 33/2026 tetap berstatus **BELUM TERVERIFIKASI** dan tidak dipakai sebagai dasar perubahan.

## Trigger audit ulang

Audit penuh dan kontrol produksi wajib dinilai sebelum akses publik, pengguna nyata, data/perkara nyata, profesional nyata, pembayaran production, atau penggunaan komersial.

## Validasi

- `npm run lint` dari `frontend/`: lulus, 0 error dan 6 warning existing terkait font serta elemen `<img>`.
- `npm run build` dari `frontend/`: lulus; 35 halaman statis berhasil dibuat.
- `git diff --check`: lulus.
- `npm run sit -- --grep "PUB-014|SET-001|SET-007"` dari `qa/`: belum berjalan karena backend gagal start dengan `ModuleNotFoundError: No module named 'limits'`. Dependency QA berhasil dipasang; dependency Python environment belum lengkap.
