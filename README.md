![Loka Eksplora, pratinjau Kabinet HIMAKOM FMIPA ULM periode 2027, belum situs resmi dan belum pengumuman resmi, 49 program dan tanggung jawab, 13 entri agenda rencana (10 terjadwal rencana, 3 opsi MUKER untuk satu kegiatan), 7 departemen, snapshot kode v112, data diperiksa 30 Desember 2026](docs/readme/readme-banner.svg)

# Loka Eksplora

Pratinjau perencanaan Kabinet Himpunan Mahasiswa Ilmu Komputer (HIMAKOM), Fakultas Matematika dan Ilmu Pengetahuan Alam (FMIPA), Universitas Lambung Mangkurat periode 2027. Rencana kalender kegiatan, direktori 49 program dan tanggung jawab, dan struktur organisasi rencana.

**Demo pratinjau:** [https://lokaeksplora-v3.vercel.app](https://lokaeksplora-v3.vercel.app) (versi Jono, pratinjau; snapshot ini belum tentu sama dengan deployment sampai diverifikasi sesudah push). Ini pratinjau perencanaan, belum situs resmi dan belum pengumuman resmi.

> Status pratinjau, belum situs resmi dan diarahkan `noindex` melalui meta dan header. `noindex` bukan privat dan bukan kata sandi: siapa pun yang tahu tautan demo dapat membuka dan membagikannya, jadi data internal jangan dimasukkan. Konten 2027 adalah rencana: tanggal Opsi belum ditetapkan, nama dan foto pengurus belum ditampilkan, kontak resmi tidak ditampilkan di pratinjau ini. Mekanisme iuran, donasi, pemesanan, dan penyewaan belum ditentukan dan kanal resminya tidak diumumkan di pratinjau ini; tidak ada transaksi, donasi, dan pendataan melalui pratinjau ini, dan mekanisme pendataan belum ditentukan. Formulir OPREC (rekrutmen terbuka) dan aspirasi adalah simulasi lokal yang tidak dikirim ke server dan tidak disimpan permanen, isian hanya tampil di dialog sampai dialog ditutup. Gambar latar hero adalah ilustrasi generik, bukan foto pengurus dan bukan dokumentasi kegiatan. Ruang lingkup lisensi menunggu keputusan pemilik, baca bagian Lisensi di bawah sebelum menganggap nama, logo, data, dokumen, dan aset bebas dipakai.

## Visualisasi

Snapshot kode v112. Screenshot di bawah ini v112, diambil 31 Desember 2026 dari server lokal. Data diperiksa 30 Desember 2026. Kata saat ini di README berarti keadaan snapshot kode v112, bukan deployment live.

![Screenshot v112 pratinjau Loka Eksplora, belum situs resmi dan belum pengumuman resmi, halaman Agenda pada viewport desktop](docs/readme/desktop-v112.svg)

Pada screenshot v112 itu, halaman Agenda pada viewport desktop 1440x1000. Strip tahun dua nada tampil 12 sel bulan dan kalender Januari 2027 tampil utuh.

![Screenshot v112 pratinjau Loka Eksplora, belum situs resmi dan belum pengumuman resmi, halaman Beranda pada viewport mobile](docs/readme/mobile-v112.svg)

Pada screenshot v112 itu, halaman Beranda pada viewport mobile 390x844. Ini bukti viewport emulasi, bukan perangkat HP nyata. Screenshot versi lama lain di folder docs/readme adalah arsip versi, bukan tampilan kini dan bukan pengumuman resmi. Koreksi provenance: file berlabel v100 di arsip adalah byte lama dan bukan bukti visual v100; desktop v95, v96, v97, dan v100 byte-identik satu sama lain (hash 88f4f93a); desktop v101, v102, v104, v105, v106, v107, dan v108 byte-identik satu sama lain (hash 39b7b526); mobile v95, v96, v97, v100, v101, v102, v104, v105, v106, v107, dan v108 byte-identik satu sama lain (hash b3d7e7ab); v103 unik di kedua viewport (desktop 411dd968, mobile e94b351c); screenshot v109 diambil segar dari server lokal v109 pada 31 Desember 2026, hash desktop v109 c2e8a6cd tidak byte-identik dengan versi arsip mana pun dan hash mobile v109 cbe86ee2 byte-identik dengan v91, v93, v94, dan v98. Screenshot v110 diambil segar dari server lokal v110 pada 31 Desember 2026 sesudah patch fan-in; hash desktop v110 92a9e77e tidak byte-identik dengan versi arsip mana pun dan hash mobile v110 cbe86ee2 byte-identik dengan v91, v93, v94, v98, dan v109 karena perubahan v110 tidak menyentuh tampilan mobile Beranda itu, jadi kesamaan byte ini diungkapkan apa adanya dan bukan salinan file. Screenshot v111 diambil segar dari server lokal v111 pada 31 Desember 2026 sesudah patch fan-in; hash desktop v111 c2e8a6cd byte-identik dengan v109 dan hash mobile v111 cbe86ee2 byte-identik dengan v91, v93, v94, v98, v109, dan v110 karena perubahan v111 tidak menyentuh tampilan Agenda desktop dan Beranda mobile itu, jadi kesamaan byte ini diungkapkan apa adanya dan bukan salinan file. Screenshot v112 diambil segar dari server lokal v112 pada 31 Desember 2026 sesudah patch fan-in; hash desktop v112 c2e8a6cd byte-identik dengan v109 dan v111 dan hash mobile v112 cbe86ee2 byte-identik dengan v91, v93, v94, v98, v109, v110, dan v111 karena perubahan v112 tidak menyentuh tampilan Agenda desktop dan Beranda mobile itu, jadi kesamaan byte ini diungkapkan apa adanya dan bukan salinan file.

## Fitur pada snapshot ini

1. **Beranda** judul satu warna, satu tombol kotak utama, agenda rencana terdekat, panel cara membaca tanggal, dan contoh program dari tiga departemen. Kalender bulan hanya ada di halaman Agenda.
2. **Agenda** pada data yang diperiksa 30 Desember 2026, 13 entri agenda rencana Kalender HIMAKOM 2027 untuk 4 program (5 entri OPREC, 3 opsi untuk 1 MUKER, 1 Training Organization, 4 sesi LKMM Pra Dasar): 10 entri bertanggal terjadwal (rencana) dan 3 opsi untuk satu Musyawarah Kerja (MUKER). Filter bulan dan kepastian tanggal, strip tahun 12 bulan dua nada (batang kiri terjadwal rencana, batang kanan bergaris opsi) yang dapat diklik sebagai filter, kalender per bulan dengan dua nada status yang tampil saat ini (terjadwal rencana dan opsi bergaris; pada data yang diperiksa 30 Desember 2026 belum ada entri Ditunda di halaman ini), garis kiri menandai hari mulai dan garis kanan hari selesai, tombol unduh berkas kalender rencana (.ics), pemeriksaan bentrok tanggal di detail, dan unduh .ics hanya untuk tanggal terjadwal yang belum berakhir dan tidak ditunda. Bila nanti ada kegiatan berlabel Ditunda, pada daftar dan kalender Agenda ia tampil hanya pada filter Semua dan Ditunda, permukaan lain seperti pencarian global dan rangkaian program tetap menampilkannya berlabel Ditunda, dan ia tidak masuk agenda rencana terdekat, berkas kalender, dan pemeriksaan bentrok.
3. **Program** direktori 49 program dan tanggung jawab sebagai indeks baris berkelompok per unit, 37 program departemen dan 12 program atau tanggung jawab pengurus inti, dengan pencarian kata utuh dan awalan kata minimal tiga huruf, kata tari, info, dan visi dicocokkan sebagai kata utuh (mencari tari tidak menemukan sekretariat, sinonim e-sport dikenali, kata daftar dan gabung menemukan OPREC), bar status dengan bilah kasar yang dapat diklik sebagai filter, bilah kecil diberi lebar minimum sehingga tidak proporsional persis, filter unit dan status jadwal, detail, dan simpan program di browser ini bila penyimpanan lokal diizinkan, atau sementara selama halaman terbuka bila penyimpanan ditolak. Label status tampil di daftar. Hasil saring dan pencarian tetap berkelompok per unit.
4. **Organisasi** rencana empat pengurus inti termasuk Wakil Ketua pengelola Internal Connections and Resource Control (ICRC), dan tujuh departemen rencana HR, PSDM, ORSE, SOSMA, KOMINFO, HARMONI, PADI. HARMONI dan PADI berpenanda kepanjangan nama menunggu pengesahan. Nama pengurus serta visi dan misi belum ditampilkan.
5. **Kabar, galeri, arsip, transparansi** saat ini tidak ditampilkan di navigasi utama. Rutenya tetap bisa dibuka sebagai pratinjau dan isinya dinyatakan apa adanya: kabar tidak ditampilkan di pratinjau ini, dokumentasi kegiatan belum tersedia di pratinjau ini, arsip publik 2027 belum ditampilkan di pratinjau ini, dan laporan keuangan tidak ditampilkan di pratinjau ini. Galeri hanya memuat aset identitas kabinet.
6. **Bantuan** pertanyaan umum soal OPREC, status tanggal, aspirasi, kontak, sumber data, dan penyimpanan lokal di browser.
7. **Simulasi OPREC dan aspirasi** latihan pengisian di browser. Tidak dikirim ke server, tidak disimpan permanen, bukan bukti pendaftaran dan bukan aspirasi terkirim.

## Cara memakai snapshot ini

1. Buka demo sesudah deployment snapshot kode v112 terverifikasi; sebelum itu langkah ini menggambarkan snapshot kode v112, bukan deployment live. Lihat agenda rencana terdekat di beranda. Tanggal bertanda Opsi belum ditetapkan.
2. Masuk Agenda, saring bulan dan kepastian tanggal, buka detail untuk tanggal, jam, lokasi, petugas, dan hasil pemeriksaan bentrok tanggal. Yang belum dikunci tampil Belum ditentukan.
3. Unduh berkas kalender (.ics) hanya tersedia untuk tanggal terjadwal (rencana) yang belum berakhir dan tidak ditunda. Tiga opsi MUKER adalah alternatif satu kegiatan, tunggu penetapan forum. Berkas .ics statis dari data yang diperiksa 30 Desember 2026 dan tidak memperbarui diri bila tanggal berubah; unduh ulang sesudah penetapan forum dan hapus entri lama di kalender sebelum impor ulang agar tidak dobel atau basi.
4. Masuk Program, cari kata minat seperti lomba, tari, atau teknologi, atau saring per unit dan status jadwal.
5. Masuk Organisasi untuk melihat tanggung jawab pengurus inti dan program tiap departemen.
6. Formulir OPREC dan aspirasi hanya simulasi. Mengisinya tidak mendaftarkan dan tidak mengirim pesan ke pengurus.

## Data dan logic

- Sumber data: Kalender HIMAKOM 2027, Organigram, dan Pendataan Program Kerja 2027, tiga spreadsheet terpisah yang tidak digabung. Salinan di repo diperiksa 30 Desember 2026. Bila berbeda, dokumen yang disahkan forum yang berlaku.
- `programs.js` 49 program, id 1 sampai 49. Pada data yang diperiksa 30 Desember 2026, statusnya 3 terjadwal (rencana), 1 opsi tanggal MUKER, 1 direncanakan sepanjang 2027, 44 belum dijadwalkan. Belum dijadwalkan berarti tanggal belum dikunci, pelaksanaannya belum dipastikan. Istilah utama diglosakan pada kemunculan penting: OPREC (rekrutmen terbuka), Musyawarah Kerja (MUKER), Internal Connections and Resource Control (ICRC), dan Latihan Kepemimpinan Manajemen Mahasiswa (LKMM) Pra Dasar.
- `events.js` 13 entri agenda rencana, tiap agenda terhubung ke program lewat `pid`. Agenda tersembunyi, batal, contoh, atau bertanggal tidak valid tidak dirender di antarmuka. Karena data klien tetap dapat dibaca, agenda internal tidak boleh dimasukkan ke `events.js`.
- Logic bentrok dipakai di detail agenda: kegiatan rutin sampingan yang bersamaan dengan kegiatan utama ditandai Rutin sampingan, tetap cek jam, dua kegiatan rutin ditandai Dua kegiatan rutin, cek jam, dua kegiatan utama pada tanggal yang sama ditandai Tanggal tumpang tindih, cek jam, atau Tinjau alternatif bila salah satunya opsi tanggal. Tiga opsi MUKER adalah satu kegiatan, jadi tidak saling ditandai bentrok. Kegiatan Ditunda dikecualikan dari pemeriksaan bentrok, agenda rencana terdekat, dan berkas kalender, tetapi tetap tampil berlabel di daftar dan kalender Agenda hanya pada filter Semua dan Ditunda, dan tetap dapat ditemukan lewat pencarian global serta rangkaian program. Jam belum ditentukan, jadi pemeriksaan saat ini berdasarkan tanggal. Pada data yang diperiksa 30 Desember 2026, belum ada entri Ditunda pada snapshot ini.
- Tautan dalam yang tidak valid membuka modal Tautan tidak tersedia dan alamat diarahkan ke halaman terdekat yang tersedia. Fokus keyboard kembali ke elemen pembuka sesudah dialog ditutup, dan Ctrl+K tidak mengganti dialog formulir yang sedang terbuka.
- `departments.js` tujuh departemen dan bidangnya. Kepanjangan nama HARMONI dan PADI menunggu pengesahan, jadi di situs hanya singkatan HARMONI dan PADI yang tampil, dengan penanda kepanjangan nama menunggu pengesahan.
- Pencarian memakai kata utuh dan awalan kata minimal tiga huruf, kata tari, info, dan visi dicocokkan sebagai kata utuh, jadi di direktori, mencari tari hanya menemukan program tari, bukan kata sekretariat atau inventaris; pencarian global juga dapat menemukan unit atau bantuan yang menyebut tari. Sinonim contohnya e-sport, ig, kunjungan, jualan, dan sewa dikenali. Kata daftar, mendaftar, gabung, dan bergabung menemukan OPREC. Di pencarian global dan direktori, proker dan program telanjang berperilaku sama sebagai maksud daftar: global menampilkan tautan halaman Program, bukan baris program, dan direktori menampilkan 49 program yang lolos filter lain. Kepanjangan HARMONI dan PADI yang belum disahkan tidak dipakai sebagai kata kunci tersembunyi. Pencarian tanggal murni seperti 15 Januari, 05/01/2027, 05-01-2027, atau 2027-01-15 di direktori hanya menyaring program yang satu entri agendanya mencakup tanggal itu; di pencarian global, tanggal yang sama menampilkan program dan entri agenda yang mencakupnya, tanpa grup Halaman, Bantuan, dan Penanggung jawab. Kata kunci yang digabung tanggal, misalnya oprec 10 januari, menyaring program dan agenda yang mencakup tanggal itu dan cocok dengan kata sisanya. Tanggal juga dapat ditulis dengan kata bilangan, misalnya lima belas Januari, dan dua tanggal dapat digabung dengan dan, atau, atau koma, misalnya 5 dan 15 Januari, untuk menampilkan gabungan hasil keduanya. Jam di luar 00.00 sampai 23.59, misalnya jam 24 atau jam dua puluh empat, ditolak sebagai tidak valid, dan frasa relatif seperti besok atau minggu depan tidak diterjemahkan menjadi tanggal. Di pencarian global, kecocokan nama program tampil sebelum kecocokan deskripsi saja.
- Nama terkunci: Imagine Week of HIMAKOM dan HIMAKOM Tech Club.
- Jam, lokasi, dan petugas yang belum dikunci tampil Belum ditentukan, tidak dikarang.

## Referensi periode sebelumnya

Ringkasan referensi periode sebelumnya belum tersedia di pratinjau ini.

## Privasi

Tidak ada backend aplikasi dan formulir tidak dikirim ke server. Hosting tetap menerima permintaan halaman dan aset seperti situs statis pada umumnya. Penyimpanan lokal aplikasi dapat menyimpan dua hal yang bertahan bila browser mengizinkan sampai pengguna menghapus simpanan atau membersihkan data browser: pilihan tema dan daftar program yang disimpan pengguna. Kunci probe penyimpanan ditulis sesaat lalu langsung dihapus untuk menguji browser. Isian formulir simulasi tidak disimpan permanen dan tidak tampil lagi sesudah dialog ditutup; tetap gunakan data contoh.

## Menjalankan lokal

Tidak ada dependensi dan tidak ada langkah build.

```bash
python3 -m http.server 8080
```

Buka http://localhost:8080. Server HTTP diperlukan karena kode memakai modul ES, membuka `index.html` langsung dari berkas tidak akan jalan. Untuk Vercel gunakan preset Other, direktori akar berisi `index.html`, tanpa langkah build. Header keamanan, CSP, dan noindex pratinjau diatur di `vercel.json`.

## Memelihara data

Data diubah dari spreadsheet sumbernya dulu. Pengecualian tercatat v27: redaksi deskripsi finansial, transaksi, dan OPREC dilunakkan di situs menjadi bentuk rencana dan menunggu sinkron balik ke spreadsheet sumber, lalu disalin ke `programs.js`, `events.js`, atau `departments.js`. Sesudah mengubah data, periksa:

- [ ] Judul, deskripsi, URL, dan gambar pratinjau tautan.
- [ ] Screenshot visualisasi beserta label versi dan tanggal ambilnya.
- [ ] Tanggal snapshot kode terpisah dari tanggal periksa data; tanggal sumber data dan tanggal periksa di FAQ, footer, catatan cetak dan fallback `index.html`, modal program, serta README.
- [ ] Angka pada meta, banner, hero, direktori, dan agenda; status jadwal di bagian Data dan logic; nama program dan jumlah unit yang ditulis manual di `app.js`.
- [ ] Daftar sederhana tanpa JavaScript di `index.html`.
- [ ] Badge dan snippet Kabar bila `posts()` berubah dari kosong.
- [ ] 404, document.title, modal, snippet pencarian, nama berkas serta SUMMARY/DESCRIPTION .ics, dan klaim bukti screenshot di DESIGN.md.
- [ ] Jalankan `node scripts/check-data.mjs`. Jangan mengedit angka di README tanpa mengubah datanya, dan jangan mengubah data tanpa memperbarui README.

## Struktur

```text
index.html 404.html 404.css main.css vercel.json .vercelignore LICENSE
app.js base.js icons.js rules.js work.js
programs.js events.js departments.js
assets/ logo dan ilustrasi SVG berisi gambar WebP, serta lisensi font dan ikon
docs/readme/ banner dan screenshot README
scripts/check-data.mjs pemeriksaan data terkunci
docs/ README.md DESIGN.md scripts/ (tidak ikut deployment, sesuai .vercelignore)
```

Font Plus Jakarta Sans dan DM Sans tertanam sebagai data URI di `main.css`; lisensinya di `assets/`.

## Batasan

Di snapshot pratinjau ini belum ada backend, login pengurus, dan sinkronisasi Drive; kabar, arsip publik 2027, dan laporan transparansi tidak ditampilkan di snapshot ini, dan dokumentasi kegiatan pada galeri belum tersedia, galeri hanya memuat aset identitas kabinet. Kontak resmi serta nama dan foto pengurus belum ditampilkan di pratinjau ini. Visi misi kabinet dan kepanjangan nama HARMONI dan PADI menunggu pengesahan. Situs tetap `noindex` sampai keputusan publik resmi dikunci. Bukti visual terakhir screenshot v112, viewport emulasi. Mode gelap, viewport sentuh 980px, HP nyata, dan screen reader nyata belum terbukti. Header keamanan dan CSP diatur di vercel.json dan perlu diperiksa ulang pada deployment yang memuat versi ini.

## Lisensi

Ruang lingkup lisensi menunggu keputusan pemilik. File [LICENSE](LICENSE) saat ini berbentuk MIT standar dan belum memuat pengecualian tertulis untuk nama, logo, data, dan aset; jangan menganggap kode, data, atau aset bebas dipakai hanya berdasarkan file itu. Font Plus Jakarta Sans dan DM Sans berlisensi OFL, ikon Lucide berlisensi ISC dan sebagian turunan Feather berlisensi MIT, lisensinya di `assets/`. Nama dan logo Loka Eksplora dan HIMAKOM, data program kerja termasuk yang berbentuk file .js, dokumen organisasi, ilustrasi hero, aset SVG identitas, banner, dan screenshot belum dinyatakan ikut atau tidak ikut dilisensikan MIT dalam file LICENSE; ruang lingkupnya menunggu keputusan pemilik, jadi jangan menganggap aset itu bebas dipakai hanya berdasarkan file LICENSE.
