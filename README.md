![Loka Eksplora](docs/readme/readme-banner.svg)

# Loka Eksplora

Portal perencanaan Kabinet HIMAKOM FMIPA Universitas Lambung Mangkurat periode 2027. Kalender kegiatan, direktori 49 program kerja, dan struktur organisasi dalam satu tempat.

**Demo pratinjau:** https://lokaeksplora.vercel.app

> Status pratinjau, belum situs resmi dan belum terindeks mesin pencari (`noindex` di meta dan header). Konten 2027 adalah rencana: tanggal Opsi belum ditetapkan, nama dan foto pengurus belum ditampilkan, kontak resmi belum diumumkan. Formulir OPREC dan aspirasi adalah simulasi lokal yang tidak mengirim atau menyimpan data. Ilustrasi hero adalah ilustrasi, bukan dokumentasi kegiatan.

## Visualisasi

![Beranda desktop](docs/readme/desktop-v4.png)
Beranda pada viewport desktop 1440x1000, diambil 30 Desember 2026 dari server lokal.

![Beranda mobile](docs/readme/mobile-v4.png)
Beranda pada viewport mobile 390x844, diambil 30 Desember 2026 dari server lokal.

![Beranda mode gelap](docs/readme/dark-v4.png)
Beranda mode gelap pada viewport desktop 1440x1000, diambil 30 Desember 2026 dari server lokal dengan preferensi warna gelap.

![Beranda viewport 980](docs/readme/viewport-980-v4.png)
Beranda pada viewport sentuh 980x700, diambil 30 Desember 2026 dari server lokal. Tata letak desktop tetap terbaca tanpa gulir mendatar.

![Program berkelompok per unit](docs/readme/program-v4.png)
Direktori program berkelompok per unit pada viewport desktop 1440x1000, diambil 30 Desember 2026 dari server lokal.

## Fitur

1. **Beranda** agenda terdekat termasuk tanggal Opsi yang berlabel belum ditetapkan, kalender bulan, dan contoh program dari tiga departemen.
2. **Agenda** 13 kegiatan Kalender HIMAKOM 2027: 10 bertanggal pasti dan 3 opsi untuk satu Musyawarah Kerja. Filter bulan dan kepastian tanggal, kalender per bulan, pemeriksaan bentrok tanggal di detail, dan simpan ke kalender hanya untuk tanggal pasti yang belum lewat.
3. **Program** direktori 49 program kerja berkelompok per unit, 37 program departemen dan 12 program atau tanggung jawab pengurus inti, dengan pencarian kata utuh, filter unit dan status jadwal, detail, dan simpan program di browser. Hasil saring dan pencarian tetap berkelompok per unit.
4. **Organisasi** empat pengurus inti termasuk Wakil Ketua pengelola ICRC, dan tujuh departemen HR, PSDM, ORSE, SOSMA, KOMINFO, HARMONI, PADI. Nama pengurus menyusul persetujuan dan pelantikan. Visi dan misi ditampilkan setelah disahkan forum.
5. **Kabar, galeri, arsip, transparansi** belum ditampilkan di navigasi utama selama belum ada isi yang disahkan. Rutenya tetap bisa dibuka dan isinya dinyatakan apa adanya: belum ada kabar yang disahkan, dokumentasi kegiatan belum tersedia, laporan keuangan belum terbit. Galeri hanya memuat aset identitas kabinet.
6. **Bantuan** pertanyaan umum soal OPREC, status tanggal, aspirasi, kontak, dan sumber data.
7. **Simulasi OPREC dan aspirasi** latihan pengisian di browser. Tidak mengirim, tidak menyimpan, bukan bukti pendaftaran.

## Cara memakai

1. Buka demo, lihat agenda terdekat di beranda. Tanggal bertanda Opsi belum ditetapkan.
2. Masuk Agenda, saring bulan dan kepastian tanggal, buka detail untuk tanggal, jam, lokasi, penanggung jawab, dan hasil pemeriksaan bentrok tanggal. Yang belum dikunci tampil Belum ditentukan.
3. Simpan ke kalender hanya tersedia untuk tanggal pasti yang belum lewat. Tiga opsi MUKER adalah alternatif satu kegiatan, tunggu penetapan forum.
4. Masuk Program, cari kata minat seperti lomba, tari, teknologi, atau donasi, atau saring per unit dan status jadwal.
5. Masuk Organisasi untuk melihat tanggung jawab pengurus inti dan program tiap departemen.
6. Formulir OPREC dan aspirasi hanya simulasi. Mengisinya tidak mendaftarkan dan tidak mengirim pesan ke pengurus.

## Data dan logic

- Sumber data: Kalender HIMAKOM 2027, Organigram, dan Pendataan Program Kerja 2027, tiga spreadsheet terpisah yang tidak digabung. Salinan di repo diperiksa 30 Desember 2026. Bila berbeda, dokumen yang disahkan forum yang berlaku.
- `programs.js` 49 program, id 1 sampai 49. Statusnya 3 sudah terjadwal, 1 opsi tanggal MUKER, 1 berjalan sepanjang 2027, 44 belum dijadwalkan. Belum dijadwalkan berarti tanggal belum dikunci, bukan dibatalkan.
- `events.js` 13 agenda, tiap agenda terhubung ke program lewat `pid`. Agenda tersembunyi, batal, contoh, atau bertanggal tidak valid tidak ditampilkan di permukaan publik mana pun.
- Logic bentrok dipakai di detail agenda: kegiatan rutin sampingan boleh bersamaan dengan kegiatan utama, dua kegiatan utama pada tanggal yang sama ditandai perlu cek jam. Tiga opsi MUKER adalah satu kegiatan, jadi tidak saling ditandai bentrok. Jam belum ditentukan, jadi pemeriksaan saat ini berdasarkan tanggal.
- `departments.js` tujuh departemen dan bidangnya. Kepanjangan nama HARMONI dan PADI menunggu pengesahan, jadi di situs hanya singkatannya yang ditampilkan sebagai nama resmi.
- Pencarian memakai kata utuh, jadi mencari tari hanya menemukan program tari, bukan kata sekretariat atau inventaris. Singkatan yang belum disahkan tidak dipakai sebagai kata kunci tersembunyi.
- Nama terkunci: Imagine Week of HIMAKOM dan HIMAKOM Tech Club.
- Jam, lokasi, dan penanggung jawab yang belum dikunci tampil Belum ditentukan, tidak dikarang.

## Referensi periode sebelumnya

Perencanaan 2027 membaca LPJ MUMAKOM 2026 dari sepuluh unit sebagai referensi. Dokumen LPJ lengkap adalah arsip internal, tidak ada di repo ini dan tidak ditautkan publik. Yang diterbitkan di situs hanya ringkasan yang sudah selesai ditinjau dan diputuskan kabinet.

## Privasi

Tidak ada backend dan tidak ada data yang dikirim ke server. Browser menyimpan dua hal secara lokal: pilihan tema dan daftar program yang disimpan pengguna. Isian formulir simulasi hilang saat dialog ditutup.

## Menjalankan lokal

Tidak ada dependensi dan tidak ada langkah build.

```bash
python3 -m http.server 8080
```

Buka http://localhost:8080. Server HTTP diperlukan karena kode memakai modul ES, membuka `index.html` langsung dari berkas tidak akan jalan. Untuk Vercel gunakan preset Other, direktori akar berisi `index.html`, tanpa langkah build. Header keamanan, CSP, dan noindex pratinjau diatur di `vercel.json`.

## Memelihara data

Data diubah dari spreadsheet sumbernya dulu, lalu disalin ke `programs.js`, `events.js`, atau `departments.js`. Sesudah mengubah data, periksa: angka di banner README dan gambar Open Graph, screenshot visualisasi, tanggal periksa di FAQ dan footer, status jadwal di bagian Data dan logic, dan daftar sederhana tanpa JavaScript di `index.html`. Jangan mengedit angka di README tanpa mengubah datanya, dan jangan mengubah data tanpa memperbarui README.

## Struktur

```text
index.html 404.html main.css vercel.json
app.js base.js icons.js rules.js work.js
programs.js events.js departments.js
assets/ logo dan ilustrasi WebP, gambar Open Graph, favicon, font woff2 dan lisensinya
docs/readme/ banner dan screenshot README
```

Font Plus Jakarta Sans dan DM Sans adalah berkas woff2 lokal di `assets/`, lisensinya di berkas yang sama.

## Batasan

Belum ada backend, login pengurus, sinkronisasi Drive, kabar terbit, dokumentasi galeri, laporan transparansi, kontak resmi, serta nama dan foto pengurus. Visi misi kabinet dan kepanjangan nama HARMONI dan PADI menunggu pengesahan. Situs tetap `noindex` sampai keputusan publik resmi dikunci. Header keamanan dan CSP baru terbukti sesudah deploy, bukan dari server lokal.

## Lisensi

Kode berlisensi MIT, lihat [LICENSE](LICENSE). Nama dan logo Loka Eksplora dan HIMAKOM, data program kerja, serta dokumen organisasi adalah milik organisasi dan tidak ikut dilisensikan MIT.
