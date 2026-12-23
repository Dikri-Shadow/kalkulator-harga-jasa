"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { hitungHarga, formatRupiah, buatRingkasan, parseAngka } = require("../calc.js");

test("hitung dasar: jam x tarif + operasional", () => {
  const h = hitungHarga({
    namaProyek: "Landing page UMKM",
    jam: 10,
    tarifPerJam: 50000,
    biayaOperasional: 100000,
  });
  assert.equal(h.biayaTenaga, 500000);
  assert.equal(h.subtotal, 600000);
  assert.equal(h.margin, 0);
  assert.equal(h.totalSebelumDiskon, 600000);
  assert.equal(h.totalAkhir, 600000);
  assert.equal(h.uangMuka, 0);
  assert.equal(h.pelunasan, 600000);
});

test("margin, diskon, dan uang muka", () => {
  // subtotal 1.000.000, margin 20% = 200.000, total awal 1.200.000,
  // diskon 10% = 120.000, total akhir 1.080.000,
  // uang muka 50% = 540.000, pelunasan 540.000.
  const h = hitungHarga({
    jam: 20,
    tarifPerJam: 50000,
    biayaOperasional: 0,
    marginPersen: 20,
    diskonPersen: 10,
    uangMukaPersen: 50,
  });
  assert.equal(h.subtotal, 1000000);
  assert.equal(h.margin, 200000);
  assert.equal(h.totalSebelumDiskon, 1200000);
  assert.equal(h.diskon, 120000);
  assert.equal(h.totalAkhir, 1080000);
  assert.equal(h.uangMuka, 540000);
  assert.equal(h.pelunasan, 540000);
});

test("semua nol menghasilkan total nol", () => {
  const h = hitungHarga({ jam: 0, tarifPerJam: 0 });
  assert.equal(h.subtotal, 0);
  assert.equal(h.totalAkhir, 0);
  assert.equal(h.uangMuka, 0);
  assert.equal(h.pelunasan, 0);
});

test("diskon 100% membuat total akhir nol", () => {
  const h = hitungHarga({
    jam: 5,
    tarifPerJam: 100000,
    marginPersen: 25,
    diskonPersen: 100,
    uangMukaPersen: 50,
  });
  assert.equal(h.totalSebelumDiskon, 625000);
  assert.equal(h.diskon, 625000);
  assert.equal(h.totalAkhir, 0);
  assert.equal(h.uangMuka, 0);
  assert.equal(h.pelunasan, 0);
});

test("uang muka 100% membuat pelunasan nol", () => {
  const h = hitungHarga({
    jam: 2,
    tarifPerJam: 75000,
    uangMukaPersen: 100,
  });
  assert.equal(h.totalAkhir, 150000);
  assert.equal(h.uangMuka, 150000);
  assert.equal(h.pelunasan, 0);
});

test("pembulatan ke rupiah terdekat, uang muka + pelunasan = total", () => {
  const h = hitungHarga({
    jam: 3,
    tarifPerJam: 33333,
    marginPersen: 15,
    diskonPersen: 7,
    uangMukaPersen: 33,
  });
  assert.equal(h.uangMuka + h.pelunasan, h.totalAkhir);
  assert.ok(Number.isInteger(h.totalAkhir));
  assert.ok(Number.isInteger(h.uangMuka));
});

test("input negatif ditolak secara eksplisit", () => {
  assert.throws(
    () => hitungHarga({ jam: -1, tarifPerJam: 50000 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: -50000 }),
    RangeError
  );
  assert.throws(
    () =>
      hitungHarga({ jam: 1, tarifPerJam: 50000, biayaOperasional: -1000 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, marginPersen: -5 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, diskonPersen: -5 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, uangMukaPersen: -5 }),
    RangeError
  );
});

test("diskon dan uang muka di atas 100% ditolak", () => {
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, diskonPersen: 101 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, uangMukaPersen: 150 }),
    RangeError
  );
});

test("input bukan angka ditolak", () => {
  assert.throws(() => hitungHarga({ jam: "10", tarifPerJam: 50000 }), TypeError);
  assert.throws(() => hitungHarga({ jam: NaN, tarifPerJam: 50000 }), TypeError);
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: Infinity }),
    TypeError
  );
  assert.throws(() => hitungHarga(null), TypeError);
});

test("margin di atas 100% diperbolehkan", () => {
  const h = hitungHarga({ jam: 1, tarifPerJam: 100000, marginPersen: 150 });
  assert.equal(h.margin, 150000);
  assert.equal(h.totalAkhir, 250000);
});

test("formatRupiah memakai pemisah ribuan Indonesia", () => {
  assert.equal(formatRupiah(1500000), "Rp1.500.000");
  assert.equal(formatRupiah(0), "Rp0");
  assert.throws(() => formatRupiah("1000"), TypeError);
});

test("ringkasan penawaran memuat total dan uang muka", () => {
  const h = hitungHarga({
    namaProyek: "Undangan digital",
    jam: 10,
    tarifPerJam: 50000,
    biayaOperasional: 50000,
    marginPersen: 20,
    diskonPersen: 10,
    uangMukaPersen: 50,
  });
  const teks = buatRingkasan(h);
  assert.match(teks, /Penawaran harga: Undangan digital/);
  assert.match(teks, /Total: Rp594\.000/);
  assert.match(teks, /Uang muka 50%: Rp297\.000/);
  assert.match(teks, /Pelunasan: Rp297\.000/);
});

test("ringkasan tanpa nama proyek dan tanpa diskon tetap rapi", () => {
  const h = hitungHarga({ jam: 4, tarifPerJam: 50000 });
  const teks = buatRingkasan(h);
  assert.match(teks, /^Penawaran harga\n/);
  assert.doesNotMatch(teks, /Diskon/);
  assert.match(teks, /Total: Rp200\.000/);
});

test("potongan platform di-gross-up, diterima bersih tetap total akhir", () => {
  // total akhir 900.000, potongan 10% dari harga ditagih:
  // ditagih 1.000.000, potongan 100.000, bersih 900.000.
  // uang muka 50% dihitung dari yang ditagih.
  const h = hitungHarga({
    jam: 18,
    tarifPerJam: 50000,
    potonganPersen: 10,
    uangMukaPersen: 50,
  });
  assert.equal(h.totalAkhir, 900000);
  assert.equal(h.totalDitagih, 1000000);
  assert.equal(h.potongan, 100000);
  assert.equal(h.diterimaBersih, 900000);
  assert.equal(h.uangMuka, 500000);
  assert.equal(h.pelunasan, 500000);
});

test("tanpa potongan, total ditagih sama dengan total akhir", () => {
  const h = hitungHarga({ jam: 4, tarifPerJam: 50000, uangMukaPersen: 50 });
  assert.equal(h.potongan, 0);
  assert.equal(h.totalDitagih, h.totalAkhir);
  assert.equal(h.uangMuka + h.pelunasan, h.totalDitagih);
});

test("potongan 100% ke atas dan negatif ditolak", () => {
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, potonganPersen: 100 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, potonganPersen: -5 }),
    RangeError
  );
});

test("ringkasan memuat potongan dan total ditagih bila ada", () => {
  const h = hitungHarga({
    jam: 18,
    tarifPerJam: 50000,
    potonganPersen: 10,
    uangMukaPersen: 50,
  });
  const teks = buatRingkasan(h);
  assert.match(teks, /Potongan platform\/pajak 10%: Rp100\.000/);
  assert.match(teks, /Total ditagih: Rp1\.000\.000/);
  assert.match(teks, /Uang muka 50%: Rp500\.000/);
});

test("pembulatan kelipatan membulatkan total ditagih ke atas", () => {
  // total akhir 594.000 dibulatkan ke kelipatan 5.000 jadi 595.000.
  const h = hitungHarga({
    jam: 10,
    tarifPerJam: 50000,
    biayaOperasional: 50000,
    marginPersen: 20,
    diskonPersen: 10,
    uangMukaPersen: 50,
    pembulatanKe: 5000,
  });
  assert.equal(h.totalAkhir, 594000);
  assert.equal(h.totalDitagihSebelumPembulatan, 594000);
  assert.equal(h.selisihPembulatan, 1000);
  assert.equal(h.totalDitagih, 595000);
  assert.equal(h.diterimaBersih, 595000);
  assert.equal(h.uangMuka + h.pelunasan, 595000);
});

test("pembulatan kelipatan sesudah gross-up, bersih tidak kurang", () => {
  // bersih target 901.000, potongan 10% -> ditagih 1.001.111,
  // dibulatkan ke kelipatan 10.000 jadi 1.010.000,
  // potongan 101.000, diterima bersih 909.000 (>= target).
  const h = hitungHarga({
    jam: 1,
    tarifPerJam: 901000,
    potonganPersen: 10,
    pembulatanKe: 10000,
  });
  assert.equal(h.totalDitagih, 1010000);
  assert.equal(h.potongan, 101000);
  assert.equal(h.diterimaBersih, 909000);
  assert.ok(h.diterimaBersih >= h.totalAkhir);
});

test("total yang sudah kelipatan tidak berubah, tanpa pembulatan selisih nol", () => {
  const pas = hitungHarga({ jam: 4, tarifPerJam: 50000, pembulatanKe: 5000 });
  assert.equal(pas.totalDitagih, 200000);
  assert.equal(pas.selisihPembulatan, 0);
  const mati = hitungHarga({ jam: 1, tarifPerJam: 123456 });
  assert.equal(mati.pembulatanKe, 0);
  assert.equal(mati.selisihPembulatan, 0);
  assert.equal(mati.totalDitagih, 123456);
});

test("pembulatan negatif, desimal, dan bukan angka ditolak", () => {
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, pembulatanKe: -5000 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, pembulatanKe: 2500.5 }),
    RangeError
  );
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: 50000, pembulatanKe: "5000" }),
    TypeError
  );
});

test("ringkasan memuat pembulatan dan total ditagih", () => {
  const h = hitungHarga({
    jam: 10,
    tarifPerJam: 50000,
    biayaOperasional: 50000,
    marginPersen: 20,
    diskonPersen: 10,
    uangMukaPersen: 50,
    pembulatanKe: 5000,
  });
  const teks = buatRingkasan(h);
  assert.match(teks, /Pembulatan ke atas kelipatan Rp5\.000: \+Rp1\.000/);
  assert.match(teks, /Total ditagih: Rp595\.000/);
});

test("parseAngka menerima format Indonesia", () => {
  assert.equal(parseAngka("50000"), 50000);
  assert.equal(parseAngka("50.000"), 50000);
  assert.equal(parseAngka("Rp1.500.000"), 1500000);
  assert.equal(parseAngka("rp 75.000"), 75000);
  assert.equal(parseAngka("1,5"), 1.5);
  assert.equal(parseAngka("50.000,50"), 50000.5);
  assert.equal(parseAngka("2.5"), 2.5);
  assert.equal(parseAngka("-5"), -5);
});

test("parseAngka: titik grup ribuan bukan desimal", () => {
  // "1.500" dalam format Indonesia adalah seribu lima ratus.
  assert.equal(parseAngka("1.500"), 1500);
});

test("parseAngka menolak teks bukan angka dengan NaN", () => {
  for (const teks of ["", "abc", "50rb", "1.2.3", "1,2,3", "Rp", 50000, null]) {
    assert.ok(Number.isNaN(parseAngka(teks)), JSON.stringify(teks));
  }
  // NaN dari parseAngka ditolak hitungHarga dengan nama kolom.
  assert.throws(
    () => hitungHarga({ jam: 1, tarifPerJam: parseAngka("lima puluh ribu") }),
    TypeError
  );
});
