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
 *   totalDitagih  = totalAkhir / (1 - potonganPersen / 100)
 *   potongan      = totalDitagih - totalAkhir
 *   uangMuka      = totalDitagih * uangMukaPersen / 100
 *   pelunasan     = totalDitagih - uangMuka
 *
 * Potongan (fee platform, pajak, dan sejenisnya) dihitung gross-up:
 * harga yang ditagihkan dinaikkan supaya setelah dipotong persen itu,
 * yang diterima bersih tetap totalAkhir. Tanpa potongan, totalDitagih
 * sama dengan totalAkhir.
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

  var biayaTenaga = jam * tarifPerJam;
  var subtotal = biayaTenaga + biayaOperasional;
  var margin = (subtotal * marginPersen) / 100;
  var totalSebelumDiskon = subtotal + margin;
  var diskon = (totalSebelumDiskon * diskonPersen) / 100;
  var totalAkhir = bulatkan(totalSebelumDiskon - diskon);
  var totalDitagih =
    potonganPersen === 0
      ? totalAkhir
      : bulatkan(totalAkhir / (1 - potonganPersen / 100));
  var potongan = totalDitagih - totalAkhir;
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
    totalDitagih: totalDitagih,
    diterimaBersih: totalAkhir,
    uangMukaPersen: uangMukaPersen,
    uangMuka: uangMuka,
    pelunasan: pelunasan,
  };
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
  formatRupiah: formatRupiah,
  buatRingkasan: buatRingkasan,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = api;
}
if (typeof window !== "undefined") {
  window.KalkulatorHarga = api;
}
