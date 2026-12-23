"use strict";

/**
 * Logika murni kalkulator harga jasa freelance.
 * Tanpa DOM, tanpa dependensi. Bisa dipakai di browser (global
 * `KalkulatorHarga`) dan di Node (module.exports) untuk dites.
 *
 * Rumus:
 *   biayaTenaga   = jam * tarifPerJam
 *   subtotal      = biayaTenaga + biayaOperasional
 *   margin        = subtotal * marginPersen / 100
 *   totalAwal     = subtotal + margin
 *   diskon        = totalAwal * diskonPersen / 100
 *   totalAkhir    = totalAwal - diskon        (yang ingin diterima bersih)
 *   totalDitagih  = totalAkhir / (1 - potonganPersen / 100),
 *                   lalu dibulatkan ke atas ke kelipatan pembulatanKe
 *                   bila diisi (0 = tanpa pembulatan kelipatan)
 *   diterimaBersih = totalDitagih * (1 - potonganPersen / 100)
 *   potongan      = totalDitagih - diterimaBersih
 *   uangMuka      = totalDitagih * uangMukaPersen / 100
 *   pelunasan     = totalDitagih - uangMuka
 *
 * Potongan (fee platform, pajak, dan sejenisnya) dihitung gross-up:
 * harga yang ditagihkan dinaikkan supaya setelah dipotong persen itu,
 * yang diterima bersih tetap totalAkhir. Tanpa potongan, totalDitagih
 * sama dengan totalAkhir. Pembulatan kelipatan selalu ke atas, jadi
 * diterima bersih tidak pernah kurang dari totalAkhir gara-gara
 * pembulatan; selisihnya dilaporkan sebagai selisihPembulatan.
 *
 * Semua nilai uang dibulatkan ke rupiah terdekat.
 * Input negatif, bukan angka, diskon di atas 100%, uang muka di atas
 * 100%, atau potongan 100% ke atas ditolak dengan error, bukan
 * diam-diam diubah.
 */

function angkaValid(nilai, nama) {
  if (typeof nilai !== "number" || !Number.isFinite(nilai)) {
    throw new TypeError(nama + " harus berupa angka.");
  }
  if (nilai < 0) {
    throw new RangeError(nama + " tidak boleh negatif.");
  }
  return nilai;
}

function persenValid(nilai, nama, maks) {
  angkaValid(nilai, nama);
  if (maks !== undefined && nilai > maks) {
    throw new RangeError(nama + " tidak boleh lebih dari " + maks + "%.");
  }
  return nilai;
}

function bulatkan(nilai) {
  return Math.round(nilai);
}

/**
 * @param {object} input
 * @param {string} [input.namaProyek]
 * @param {number} input.jam             Estimasi jam kerja.
 * @param {number} input.tarifPerJam     Tarif per jam dalam rupiah.
 * @param {number} [input.biayaOperasional] Biaya operasional dalam rupiah.
 * @param {number} [input.marginPersen]  Margin keuntungan dalam persen.
 * @param {number} [input.diskonPersen]  Diskon dalam persen, 0-100.
 * @param {number} [input.potonganPersen] Potongan platform/pajak dalam
 *   persen, 0 sampai di bawah 100. Dihitung gross-up ke totalDitagih.
 * @param {number} [input.uangMukaPersen] Uang muka dalam persen, 0-100,
 *   dihitung dari totalDitagih.
 * @param {number} [input.pembulatanKe] Kelipatan rupiah untuk membulatkan
 *   totalDitagih ke atas, misalnya 5000. Bilangan bulat >= 0; 0 atau
 *   tidak diisi berarti tanpa pembulatan kelipatan.
 */
function hitungHarga(input) {
  if (input === null || typeof input !== "object") {
    throw new TypeError("Input harus berupa objek.");
  }

  var namaProyek =
    typeof input.namaProyek === "string" ? input.namaProyek.trim() : "";
  var jam = angkaValid(input.jam, "Estimasi jam");
  var tarifPerJam = angkaValid(input.tarifPerJam, "Tarif per jam");
  var biayaOperasional = angkaValid(
    input.biayaOperasional === undefined ? 0 : input.biayaOperasional,
    "Biaya operasional"
  );
  var marginPersen = persenValid(
    input.marginPersen === undefined ? 0 : input.marginPersen,
    "Margin"
  );
  var diskonPersen = persenValid(
    input.diskonPersen === undefined ? 0 : input.diskonPersen,
    "Diskon",
    100
  );
  var potonganPersen = persenValid(
    input.potonganPersen === undefined ? 0 : input.potonganPersen,
    "Potongan"
  );
  if (potonganPersen >= 100) {
    throw new RangeError(
      "Potongan tidak boleh 100% atau lebih, karena harga gross-up-nya tidak terhingga."
    );
  }
  var uangMukaPersen = persenValid(
    input.uangMukaPersen === undefined ? 0 : input.uangMukaPersen,
    "Uang muka",
    100
  );
  var pembulatanKe = angkaValid(
    input.pembulatanKe === undefined ? 0 : input.pembulatanKe,
    "Pembulatan"
  );
  if (!Number.isInteger(pembulatanKe)) {
    throw new RangeError("Pembulatan harus bilangan bulat rupiah.");
  }

  var biayaTenaga = jam * tarifPerJam;
  var subtotal = biayaTenaga + biayaOperasional;
  var margin = (subtotal * marginPersen) / 100;
  var totalSebelumDiskon = subtotal + margin;
  var diskon = (totalSebelumDiskon * diskonPersen) / 100;
  var totalAkhir = bulatkan(totalSebelumDiskon - diskon);
  var totalDitagihSebelumPembulatan =
    potonganPersen === 0
      ? totalAkhir
      : bulatkan(totalAkhir / (1 - potonganPersen / 100));
  var totalDitagih =
    pembulatanKe > 0
      ? Math.ceil(totalDitagihSebelumPembulatan / pembulatanKe) *
        pembulatanKe
      : totalDitagihSebelumPembulatan;
  var selisihPembulatan = totalDitagih - totalDitagihSebelumPembulatan;
  var diterimaBersih =
    potonganPersen === 0
      ? totalDitagih
      : bulatkan(totalDitagih * (1 - potonganPersen / 100));
  var potongan = totalDitagih - diterimaBersih;
  var uangMuka = bulatkan((totalDitagih * uangMukaPersen) / 100);
  var pelunasan = totalDitagih - uangMuka;

  return {
    namaProyek: namaProyek,
    jam: jam,
    tarifPerJam: tarifPerJam,
    biayaTenaga: bulatkan(biayaTenaga),
    biayaOperasional: bulatkan(biayaOperasional),
    subtotal: bulatkan(subtotal),
    marginPersen: marginPersen,
    margin: bulatkan(margin),
    totalSebelumDiskon: bulatkan(totalSebelumDiskon),
    diskonPersen: diskonPersen,
    diskon: bulatkan(diskon),
    totalAkhir: totalAkhir,
    potonganPersen: potonganPersen,
    potongan: potongan,
    pembulatanKe: pembulatanKe,
    totalDitagihSebelumPembulatan: totalDitagihSebelumPembulatan,
    selisihPembulatan: selisihPembulatan,
    totalDitagih: totalDitagih,
    diterimaBersih: diterimaBersih,
    uangMukaPersen: uangMukaPersen,
    uangMuka: uangMuka,
    pelunasan: pelunasan,
  };
}

/**
 * Baca angka yang diketik dengan format Indonesia:
 * "50000", "50.000", "Rp1.500.000", "1,5" (desimal koma),
 * "50.000,50", dan "2.5" (titik desimal, bukan grup ribuan).
 * Titik yang membentuk grup tiga digit selalu pemisah ribuan,
 * jadi "1.500" dibaca 1500, bukan 1,5. Teks yang tidak dikenali
 * menghasilkan NaN, supaya hitungHarga menolaknya dengan pesan
 * nama kolom, bukan diam-diam jadi nol.
 */
function parseAngka(teks) {
  if (typeof teks !== "string") return NaN;
  var bersih = teks.trim().replace(/^rp\s*/i, "").replace(/\s+/g, "");
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(bersih)) {
    return Number(bersih.replace(/\./g, "").replace(",", "."));
  }
  if (/^-?\d+(,\d+)?$/.test(bersih)) {
    return Number(bersih.replace(",", "."));
  }
  if (/^-?\d+\.\d+$/.test(bersih)) {
    return Number(bersih);
  }
  return NaN;
}

var formatterRupiah = null;
function formatRupiah(nilai) {
  if (typeof nilai !== "number" || !Number.isFinite(nilai)) {
    throw new TypeError("Nilai rupiah harus berupa angka.");
  }
  if (!formatterRupiah) {
    formatterRupiah = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });
  }
  // Intl id-ID menghasilkan "Rp 1.500.000"; spasi setelah Rp dibuang
  // supaya konsisten "Rp1.500.000" di semua browser dan Node.
  return formatterRupiah
    .format(Math.round(nilai))
    .replace(/^Rp\s+/, "Rp")
    .replace(/ /g, " ");
}

/** Ringkasan teks penawaran, siap ditempel ke WhatsApp. */
function buatRingkasan(hasil) {
  var baris = [];
  baris.push("Penawaran harga" + (hasil.namaProyek ? ": " + hasil.namaProyek : ""));
  baris.push("");
  baris.push(
    "Estimasi kerja: " +
      hasil.jam +
      " jam x " +
      formatRupiah(hasil.tarifPerJam) +
      " = " +
      formatRupiah(hasil.biayaTenaga)
  );
  if (hasil.biayaOperasional > 0) {
    baris.push("Biaya operasional: " + formatRupiah(hasil.biayaOperasional));
  }
  baris.push("Subtotal: " + formatRupiah(hasil.subtotal));
  if (hasil.margin > 0) {
    baris.push(
      "Margin " + hasil.marginPersen + "%: " + formatRupiah(hasil.margin)
    );
  }
  if (hasil.diskon > 0) {
    baris.push(
      "Total sebelum diskon: " + formatRupiah(hasil.totalSebelumDiskon)
    );
    baris.push(
      "Diskon " + hasil.diskonPersen + "%: -" + formatRupiah(hasil.diskon)
    );
  }
  baris.push("Total: " + formatRupiah(hasil.totalAkhir));
  if (hasil.potongan > 0) {
    baris.push(
      "Potongan platform/pajak " +
        hasil.potonganPersen +
        "%: " +
        formatRupiah(hasil.potongan)
    );
  }
  if (hasil.selisihPembulatan > 0) {
    baris.push(
      "Pembulatan ke atas kelipatan " +
        formatRupiah(hasil.pembulatanKe) +
        ": +" +
        formatRupiah(hasil.selisihPembulatan)
    );
  }
  if (hasil.potongan > 0 || hasil.selisihPembulatan > 0) {
    baris.push("Total ditagih: " + formatRupiah(hasil.totalDitagih));
  }
  if (hasil.uangMukaPersen > 0) {
    baris.push(
      "Uang muka " +
        hasil.uangMukaPersen +
        "%: " +
        formatRupiah(hasil.uangMuka)
    );
    baris.push("Pelunasan: " + formatRupiah(hasil.pelunasan));
  }
  return baris.join("\n");
}

var api = {
  hitungHarga: hitungHarga,
  parseAngka: parseAngka,
  formatRupiah: formatRupiah,
  buatRingkasan: buatRingkasan,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}
if (typeof window !== "undefined") {
  window.KalkulatorHarga = api;
}
