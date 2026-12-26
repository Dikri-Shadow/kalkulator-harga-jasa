<p align="center"><img src="assets/logo.svg" width="96" alt="Logo Kalkulator Harga Jasa"></p>

# Kalkulator Harga Jasa Freelance

Kalkulator harga jasa berbasis web, tanpa build step dan tanpa dependensi.
Isi estimasi jam, tarif, biaya operasional, margin, diskon, potongan
platform/pajak, pembulatan total ditagih, dan uang muka,
lalu salin ringkasan penawarannya sebagai teks siap kirim ke WhatsApp.

Dibuat untuk freelancer yang sering menghitung harga penawaran manual dan
ingin rinciannya transparan, baik untuk diri sendiri maupun untuk klien.

## Cara pakai

Tidak perlu instal apa pun. Buka `index.html` langsung di browser:

```bash
# pilihan 1: buka file-nya
xdg-open index.html        # Linux
open index.html            # macOS

# pilihan 2: server statis sederhana
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

Isian:

| Kolom | Arti |
|---|---|
| Nama proyek | Judul penawaran, boleh kosong |
| Estimasi jam | Perkiraan jam kerja |
| Tarif per jam (Rp) | Harga satu jam kerja kamu |
| Biaya operasional (Rp) | Biaya di luar tenaga: domain, hosting, transport, dan sejenisnya |
| Margin (%) | Keuntungan di atas subtotal |
| Diskon (%) | Potongan dari total sebelum diskon, 0-100 |
| Potongan platform/pajak (%) | Opsional, 0 sampai di bawah 100. Harga ditagih dinaikkan (gross-up) supaya yang diterima bersih tetap total akhir |
| Uang muka (%) | Persentase yang dibayar di awal, 0-100 |
| Bulatkan total ditagih ke atas | Opsional: kelipatan Rp1.000–Rp50.000 supaya angka penawaran rapi. Selalu ke atas, diterima bersih tidak berkurang |

Angka boleh ditulis format Indonesia: `50.000`, `Rp1.500.000`, atau
`1,5` untuk satu setengah jam. Titik grup ribuan dibaca sebagai
pemisah ribuan (`1.500` = 1500), koma sebagai desimal. Teks yang
bukan angka ditolak dengan pesan nama kolomnya.

Hasilnya terhitung otomatis setiap kolom diubah. Tombol
**Salin ringkasan untuk WhatsApp** menyalin teks penawaran seperti ini:

```text
Penawaran harga: Landing page UMKM

Estimasi kerja: 10 jam x Rp50.000 = Rp500.000
Biaya operasional: Rp100.000
Subtotal: Rp600.000
Margin 20%: Rp120.000
Total: Rp720.000
Uang muka 50%: Rp360.000
Pelunasan: Rp360.000
```

## Rumus yang dipakai

Ditulis terbuka supaya bisa diperiksa:

```text
biaya tenaga        = estimasi jam x tarif per jam
subtotal            = biaya tenaga + biaya operasional
margin              = subtotal x margin% / 100
total sebelum diskon = subtotal + margin
diskon              = total sebelum diskon x diskon% / 100
total akhir         = total sebelum diskon - diskon  (diterima bersih)
total ditagih       = total akhir / (1 - potongan% / 100), lalu
                      dibulatkan ke atas ke kelipatan yang dipilih
                      (bila diisi; selisihnya ditampilkan terpisah)
diterima bersih     = total ditagih x (1 - potongan% / 100)
potongan            = total ditagih - diterima bersih
uang muka           = total ditagih x uang muka% / 100
pelunasan           = total ditagih - uang muka
```

Semua nilai uang dibulatkan ke rupiah terdekat. Input negatif, diskon di
atas 100%, uang muka di atas 100%, atau potongan 100% ke atas ditolak
dengan pesan error, bukan diam-diam diubah jadi nol. Contoh gross-up:
ingin terima bersih Rp900.000 dan platform memotong 10%, maka yang
ditagihkan Rp1.000.000, potongannya Rp100.000. Contoh pembulatan:
total ditagih Rp594.000 dengan kelipatan Rp5.000 menjadi Rp595.000,
selisih pembulatan Rp1.000 ditampilkan di rincian dan ringkasan.

## Struktur file

| File | Isi |
|---|---|
| `index.html` | Halaman dan formulir |
| `styles.css` | Tampilan, mobile-first |
| `calc.js` | Logika hitung murni, tanpa DOM, bisa dites |
| `app.js` | Penghubung formulir ke `calc.js` dan tombol salin |
| `test/calc.test.js` | Tes logika memakai test runner bawaan Node |

## Tes

Butuh Node.js (tanpa `npm install`, tidak ada dependensi):

```bash
node --test
```

Tes mencakup hitungan dasar, margin/diskon/uang muka, gross-up potongan
platform/pajak, kasus nol, diskon 100%, uang muka 100%, pembulatan,
penolakan input negatif, potongan 100%, pembulatan kelipatan
(termasuk sesudah gross-up dan penolakan nilai negatif/desimal),
dan bukan angka, format Rupiah, pembacaan angka format
Indonesia (`50.000`, `Rp1.500.000`, `1,5`, penolakan teks bukan angka),
dan isi ringkasan penawaran.

## Batasan

- Alat bantu hitung sederhana, **bukan nasihat pajak, akuntansi, atau
  keuangan**. Potongan platform/pajak hanya dihitung sebagai persen tetap
  dari harga ditagih (gross-up); tarif pajak yang sebenarnya, potongan
  berjenjang, dan biaya transfer tetap tanggung jawab kamu memeriksa.
- Estimasi jam dan tarif sepenuhnya dari kamu. Kalkulator ini tidak tahu
  harga pasar dan tidak menjanjikan harga yang "benar".
- Tidak ada data yang dikirim ke mana pun. Semua hitungan terjadi di
  browser kamu.

## Lisensi

MIT, lihat [LICENSE](LICENSE).
