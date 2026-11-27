# Kerangka MVP: Peta Cerita (Tur Audio Misteri Cirebon)

## 1. Hipotesis inti

> **JIKA** kami membuat tur audio misteri berbasis QR dengan 5 titik bersejarah di Cirebon untuk pelajar dan wisatawan domestik,
> **MAKA** minimal 70% penguji menyelesaikan seluruh rute dan memecahkan misterinya, dan minimal 50% bilang mereka mau membayar Rp15.000-25.000 per orang.

Hipotesisnya punya dua sinyal. Sinyal perilaku adalah apakah orang benar-benar menyelesaikan rute. Sinyal pendapatan adalah apakah mereka mau bayar. Angka 70% dan 50% hanya usulan awal, silakan sesuaikan.

**Nilai inti:** pengguna merasakan sejarah Cirebon sebagai misteri yang dipecahkan sambil berjalan, bukan pelajaran yang dibaca.

---

## 2. Pemotongan fitur

| Fitur | Label | Alasan / cara |
|---|---|---|
| Rute 5 titik dengan satu alur misteri | 🔴 Wajib | Inilah produk intinya |
| 5 audio (2-4 menit) dengan petunjuk di tiap titik | 🔴 Wajib | Tanpa ini tidak ada pengalaman |
| 5 QR siap cetak, tiap QR membuka halaman titiknya | 🔴 Wajib | Mekanisme akses utama |
| Web ringan tanpa instal: pemutar audio, teks cerita, petunjuk | 🔴 Wajib | Tempat semuanya berjalan |
| Kode rahasia per titik untuk membuka titik berikutnya | 🔴 Wajib | Pembeda dari tur audio biasa, sekaligus mekanisme "misteri" |
| Akurasi sejarah (2 sumber, dicek guru/pengelola) | 🔴 Wajib | Kalau salah, kredibilitas hilang |
| Izin pengelola situs dan peringatan keselamatan di halaman awal | 🔴 Wajib | Risiko nyata, proses izin lama |
| Peta mini | 🟡 Dipalsukan | Gambar peta statis atau tautan Google Maps ke titik berikutnya |
| Mode pelajar (kuis dan fakta tambahan) | 🟡 Dipalsukan | Lembar kuis cetak atau satu halaman tambahan, tanpa sistem skor |
| Pembayaran / tiket digital | 🟡 Dipalsukan | Penguji ditanya "mau bayar berapa?", tanpa payment gateway |
| Bisa offline | 🟡 Nice-to-have | Cukup kompres audio agar ringan dan uji di lokasi yang sinyalnya lemah |
| Efek suara dan musik latar | 🟡 Nice-to-have | Satu musik latar bebas royalti, tanpa efek per adegan |
| Pemicu GPS | 🟢 Cut | Tahap lanjutan |
| Versi bahasa Inggris | 🟢 Cut | Tahap lanjutan |
| Rute premium / tema kuliner | 🟢 Cut | Baru setelah rute pertama terbukti |
| Sistem sponsor UMKM dan bagi hasil situs | 🟢 Cut | Cukup dijelaskan di proposal, tidak perlu dibangun |
| Akun pengguna, login, dan dasbor admin | 🟢 Cut | Tidak dibutuhkan untuk menguji hipotesis |

**Satu catatan untuk lomba:** aturan MVP biasa membuang semua "delight", tapi juri menilai produk dan pitching. Jadi pertahankan **audio pembuka 30 detik berkualitas baik** untuk panggung. Poles satu audio itu, jangan poles semuanya.

---

## 3. Dokumen lingkup MVP

```
HIPOTESIS: lihat bagian 1
NILAI INTI: pengguna memecahkan misteri sejarah Cirebon lewat 5 titik berjalan kaki

WAJIB (🔴):
  1. Rute 5 titik + alur misteri
  2. 5 audio + petunjuk
  3. 5 QR cetak
  4. Web ringan (audio, teks, petunjuk)
  5. Kode rahasia per titik
  6. Verifikasi sejarah + izin lokasi

DIPALSUKAN / MANUAL (🟡):
  1. Peta mini -> gambar statis / tautan maps
  2. Mode pelajar -> lembar kuis cetak
  3. Pembayaran -> tanya kesediaan bayar saja
  4. Offline -> audio ringan, diuji di sinyal lemah

DIPOTONG (🟢):
  GPS, bahasa Inggris, rute premium, sistem sponsor,
  akun pengguna, dasbor admin

KRITERIA SIAP "LAUNCH" (uji coba):
  - [ ] Rute lengkap bisa dijalani dari titik 1 sampai 5 tanpa bantuan tim
  - [ ] Semua 5 QR terbaca di ponsel Android dan iPhone
  - [ ] Izin dari minimal pengelola titik utama (keraton, tempat ibadah) sudah ada
  - [ ] Fakta tiap titik terverifikasi 2 sumber
  - [ ] Peringatan keselamatan tampil di halaman awal
  - [ ] Ada form umpan balik di akhir rute (durasi, bagian membingungkan, harga)
  - [ ] 3 orang asing bisa memulai rute tanpa dijelaskan

KEBERHASILAN (uji coba 10-20 orang):
  - Penyelesaian rute: target >= 70%
  - Kesediaan bayar di Rp15-25 ribu: target >= 50%
  - Durasi total rute: tercatat, dibandingkan dengan perkiraan
  - Skor kepuasan: target >= 4 dari 5
```

---

## 4. Membangun sendiri atau pakai yang sudah ada

| Komponen | Keputusan |
|---|---|
| Naskah misteri dan audio | **Bangun sendiri.** Ini pembeda utama kalian |
| Web pemutar | **Bangun ringan sendiri.** Satu halaman statis per titik sudah cukup |
| Hosting dan domain | **Pakai yang ada.** Hosting statis gratis atau murah, jangan bangun server |
| QR code | **Pakai generator gratis**, lalu cetak |
| Form umpan balik | **Pakai Google Forms** |
| Musik latar | **Pakai musik bebas royalti** |
| Pembayaran | **Tunda** sampai ada bukti orang mau bayar |

---

## 5. Urutan pengerjaan

1. **Kerjakan yang paling berisiko lebih dulu (Nov 2026):** izin lokasi dan verifikasi sejarah, karena birokrasi bisa lama dan tidak bisa dipercepat. Pilih rute, cek jarak jalan kaki, hubungi pengelola.
2. **Lalu inti pengalaman (Des 2026):** naskah 5 titik dan alur petunjuk. Uji naskah dengan membacakannya ke satu-dua orang sebelum direkam.
3. **Lalu perakitan (Jan 2027):** rekam audio, bangun web, cetak QR, uji coba pertama.
4. **Terakhir pemolesan (Feb 2027):** revisi dari uji coba, finalisasi angka keuangan, latihan pitching.

Ini sejalan dengan rencana kerja di dokumen kalian. Kalau di akhir Desember naskah belum selesai, jangan korbankan kualitas misteri. Potong jumlah titik dari 5 menjadi 3 dan tetap pertahankan satu cerita utuh.

**Pembagian peran:** riset dan naskah, audio dan visual, web dan QR. Mulai kerjakan komponen yang paling berisiko dulu, yaitu izin dan naskah, bukan web.

---

## 6. Loop belajar setelah uji coba

- **Amati langsung:** ikut atau pantau penguji. Catat di mana mereka bingung, berhenti, atau salah belok.
- **Wawancara singkat** tiap penguji setelah rute selesai, jangan hanya andalkan form.
- **Aturan keputusan:**
  - Penyelesaian tinggi tapi kesediaan bayar rendah: masalah harga atau model bisnis, coba paket sekolah.
  - Penyelesaian rendah: misteri atau petunjuknya kurang jelas, perbaiki naskah sebelum menambah fitur.
  - Keduanya tinggi: itulah bukti terkuat untuk pitching.