![Loka Eksplora](docs/readme/readme-banner.svg)

# Loka Eksplora

Pratinjau portal perencanaan Kabinet Himpunan Mahasiswa Ilmu Komputer (HIMAKOM), Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA), Universitas Lambung Mangkurat periode 2027. Kalender kegiatan, direktori 49 program dan tanggung jawab, dan struktur organisasi.

**Demo pratinjau:** https://lokaeksplora-v3.vercel.app (versi Jono, pratinjau; snapshot ini belum tentu sama dengan deployment sampai diverifikasi sesudah push). Ini pratinjau perencanaan, belum situs resmi.

> Status pratinjau, belum situs resmi dan diarahkan `noindex` melalui meta dan header. Konten 2027 adalah rencana: tanggal Opsi belum ditetapkan, nama dan foto pengurus belum ditampilkan, kontak resmi belum ditentukan. Formulir OPREC (rekrutmen terbuka) dan aspirasi adalah simulasi lokal yang tidak dikirim ke server dan tidak disimpan permanen, isian hanya tampil di dialog sampai dialog ditutup. Ilustrasi hero adalah ilustrasi, bukan dokumentasi kegiatan.

## Visualisasi

![Halaman Agenda Loka Eksplora pada viewport desktop](docs/readme/desktop-v29.png)

Halaman Agenda pada viewport desktop 1440x1000, diambil 30 Desember 2026 dari server lokal. Strip tahun dua nada tampil 12 sel bulan.

![Halaman Program Loka Eksplora pada viewport mobile](docs/readme/mobile-v29.png)

Halaman Program pada viewport mobile 390x844, diambil 30 Desember 2026 dari server lokal. Ini bukti viewport emulasi, bukan perangkat HP nyata.

## Fitur

1. **Beranda** judul satu warna, satu tombol kotak utama, agenda terdekat, panel cara membaca tanggal, dan contoh program dari tiga departemen. Kalender bulan hanya ada di halaman Agenda.
2. **Agenda** 13 entri agenda Kalender HIMAKOM 2027 untuk 4 program (5 entri OPREC, 3 opsi untuk 1 MUKER, 1 Training Organization, 4 sesi LKMM Pra Dasar): 10 entri bertanggal terjadwal (rencana) dan 3 opsi untuk satu Musyawarah Kerja (MUKER). Filter bulan dan kepastian tanggal, strip tahun 12 bulan dua nada (hijau terjadwal rencana, kuning tua opsi) yang dapat diklik sebagai filter, kalender per bulan dengan dua warna status yang tampil saat ini (hijau terjadwal rencana, kuning tua opsi; belum ada kegiatan ditunda), tombol unduh berkas kalender rencana (.ics), pemeriksaan bentrok tanggal di detail, dan unduh .ics hanya untuk tanggal terjadwal yang belum lewat dan tidak ditunda. Bila nanti ada kegiatan berlabel Ditunda, ia tampil hanya pada filter Semua dan Ditunda, dan tidak masuk agenda terdekat, berkas kalender, dan pemeriksaan bentrok.
3. **Program** direktori 49 program dan tanggung jawab sebagai indeks baris berkelompok per unit, 37 program departemen dan 12 program atau tanggung jawab pengurus inti, dengan pencarian kata utuh dan awalan kata minimal empat huruf (mencari tari tidak menemukan sekretariat, sinonim proker dan e-sport dikenali), bar status dengan track proporsi yang dapat diklik sebagai filter, filter unit dan status jadwal, detail, dan simpan program di browser ini. Label status tampil di daftar. Hasil saring dan pencarian tetap berkelompok per unit.
4. **Organisasi** empat pengurus inti termasuk Wakil Ketua pengelola Internal Connections and Resource Control (ICRC), dan tujuh departemen HR, PSDM, ORSE, SOSMA, KOMINFO, HARMONI, PADI. HARMONI dan PADI berpenanda kepanjangan nama menunggu pengesahan. Nama pengurus serta visi dan misi belum ditampilkan.
5. **Kabar, galeri, arsip, transparansi** saat ini tidak ditampilkan di navigasi utama. Rutenya tetap bisa dibuka sebagai pratinjau dan isinya dinyatakan apa adanya: belum ada kabar yang disahkan, dokumentasi kegiatan belum tersedia, laporan keuangan belum terbit. Galeri hanya memuat aset identitas kabinet.
6. **Bantuan** pertanyaan umum soal OPREC, status tanggal, aspirasi, kontak, dan sumber data.
7. **Simulasi OPREC dan aspirasi** latihan pengisian di browser. Tidak dikirim ke server, tidak disimpan permanen, bukan bukti pendaftaran dan bukan aspirasi terkirim.

## Cara memakai

1. Buka demo, lihat agenda terdekat di beranda. Tanggal bertanda Opsi belum ditetapkan.
2. Masuk Agenda, saring bulan dan kepastian tanggal, buka detail untuk tanggal, jam, lokasi, dan hasil pemeriksaan bentrok tanggal. Yang belum dikunci tampil Belum ditentukan.
3. Unduh berkas kalender (.ics) hanya tersedia untuk tanggal terjadwal (rencana) yang belum lewat dan tidak ditunda. Tiga opsi MUKER adalah alternatif satu kegiatan, tunggu penetapan forum.
4. Masuk Program, cari kata minat seperti lomba, tari, atau teknologi, atau saring per unit dan status jadwal.
5. Masuk Organisasi untuk melihat tanggung jawab pengurus inti dan program tiap departemen.
6. Formulir OPREC dan aspirasi hanya simulasi. Mengisinya tidak mendaftarkan dan tidak mengirim pesan ke pengurus.

## Data dan logic

- Sumber data: Kalender HIMAKOM 2027, Organigram, dan Pendataan Program Kerja 2027, tiga spreadsheet terpisah yang tidak digabung. Salinan di repo diperiksa 30 Desember 2026. Bila berbeda, dokumen yang disahkan forum yang berlaku.
- `programs.js` 49 program, id 1 sampai 49. Statusnya 3 terjadwal (rencana), 1 opsi tanggal MUKER, 1 direncanakan sepanjang 2027, 44 belum dijadwalkan. Belum dijadwalkan berarti tanggal belum dikunci, pelaksanaannya belum dipastikan. Istilah utama diglosakan pada kemunculan penting: OPREC (rekrutmen terbuka), Musyawarah Kerja (MUKER), Internal Connections and Resource Control (ICRC), dan Latihan Kepemimpinan Manajemen Mahasiswa (LKMM) Pra Dasar.
- `events.js` 13 agenda, tiap agenda terhubung ke program lewat `pid`. Agenda tersembunyi, batal, contoh, atau bertanggal tidak valid tidak dirender di antarmuka. Karena data klien tetap dapat dibaca, agenda internal tidak boleh dimasukkan ke `events.js`.
- Logic bentrok dipakai di detail agenda: kegiatan rutin sampingan yang bersamaan dengan kegiatan utama ditandai tetap cek jam, dua kegiatan utama pada tanggal yang sama ditandai perlu cek jam. Tiga opsi MUKER adalah satu kegiatan, jadi tidak saling ditandai bentrok. Kegiatan Ditunda dikecualikan dari pemeriksaan bentrok, agenda terdekat, dan berkas kalender, tetapi tetap tampil berlabel di daftar dan kalender hanya pada filter Semua dan Ditunda. Jam belum ditentukan, jadi pemeriksaan saat ini berdasarkan tanggal. Belum ada kegiatan ditunda saat ini.
- Tautan dalam yang tidak valid membuka modal Tautan tidak tersedia dan alamat diarahkan ke halaman terdekat yang tersedia. Fokus keyboard kembali ke elemen pembuka sesudah dialog ditutup, dan Ctrl+K tidak mengganti dialog formulir yang sedang terbuka.
- `departments.js` tujuh departemen dan bidangnya. Kepanjangan nama HARMONI dan PADI menunggu pengesahan, jadi di situs hanya singkatan HARMONI dan PADI yang tampil, dengan penanda kepanjangan nama menunggu pengesahan.
- Pencarian memakai kata utuh dan awalan kata minimal empat huruf, jadi mencari tari hanya menemukan program tari, bukan kata sekretariat atau inventaris. Sinonim proker dan e-sport dikenali. Kepanjangan HARMONI dan PADI yang belum disahkan tidak dipakai sebagai kata kunci tersembunyi.
- Nama terkunci: Imagine Week of HIMAKOM dan HIMAKOM Tech Club.
- Jam, lokasi, dan penanggung jawab yang belum dikunci tampil Belum ditentukan, tidak dikarang.

## Referensi periode sebelumnya

Ringkasan referensi periode sebelumnya belum tersedia di halaman publik ini.

## Privasi

Tidak ada backend aplikasi dan formulir tidak dikirim ke server. Hosting tetap menerima permintaan halaman dan aset seperti situs statis pada umumnya. Browser menyimpan dua hal secara lokal sampai pengguna menghapus simpanan atau membersihkan data browser: pilihan tema dan daftar program yang disimpan pengguna. Isian formulir simulasi hilang saat dialog ditutup.

## Menjalankan lokal

Tidak ada dependensi dan tidak ada langkah build.

```bash
python3 -m http.server 8080
```

Buka http://localhost:8080. Server HTTP diperlukan karena kode memakai modul ES, membuka `index.html` langsung dari berkas tidak akan jalan. Untuk Vercel gunakan preset Other, direktori akar berisi `index.html`, tanpa langkah build. Header keamanan, CSP, dan noindex pratinjau diatur di `vercel.json`.

## Memelihara data

Data diubah dari spreadsheet sumbernya dulu. Pengecualian tercatat v27: redaksi deskripsi finansial, transaksi, dan OPREC dilunakkan di situs menjadi bentuk rencana dan menunggu sinkron balik ke spreadsheet sumber, lalu disalin ke `programs.js`, `events.js`, atau `departments.js`. Sesudah mengubah data, periksa: judul, deskripsi, URL, dan gambar pratinjau tautan, screenshot visualisasi, tanggal sumber data dan tanggal periksa di FAQ dan footer, angka hero, direktori, dan agenda, status jadwal di bagian Data dan logic, dan daftar sederhana tanpa JavaScript di `index.html`. Jalankan `node scripts/check-data.mjs`. Jangan mengedit angka di README tanpa mengubah datanya, dan jangan mengubah data tanpa memperbarui README.

## Struktur

```text
index.html 404.html main.css vercel.json
app.js base.js icons.js rules.js work.js
programs.js events.js departments.js
assets/ logo dan ilustrasi SVG berisi gambar WebP, serta lisensi font dan ikon
docs/readme/ banner dan screenshot README
scripts/check-data.mjs pemeriksaan data terkunci
README.md DESIGN.md LICENSE .vercelignore (tidak ikut deployment)
```

Font Plus Jakarta Sans dan DM Sans tertanam sebagai data URI di `main.css`; lisensinya di `assets/`.

## Batasan

Belum ada backend, login pengurus, sinkronisasi Drive, kabar terbit, dokumentasi galeri, laporan transparansi, kontak resmi, serta nama dan foto pengurus. Visi misi kabinet dan kepanjangan nama HARMONI dan PADI menunggu pengesahan. Situs tetap `noindex` sampai keputusan publik resmi dikunci. Header keamanan dan CSP diatur di vercel.json dan perlu diperiksa ulang pada deployment yang memuat versi ini.

## Lisensi

Kode berlisensi MIT, lihat [LICENSE](LICENSE). Font Plus Jakarta Sans dan DM Sans berlisensi OFL, ikon Lucide berlisensi ISC, lisensinya di `assets/`. Nama dan logo Loka Eksplora dan HIMAKOM, data program kerja, dokumen organisasi, ilustrasi hero, banner, dan screenshot tidak ikut dilisensikan MIT.
