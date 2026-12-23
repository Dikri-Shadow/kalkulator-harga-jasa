"use strict";

/* Penghubung tampilan ke logika murni di calc.js. */

(function () {
  var K = window.KalkulatorHarga;

  var isian = {
    namaProyek: document.getElementById("namaProyek"),
    jam: document.getElementById("jam"),
    tarifPerJam: document.getElementById("tarifPerJam"),
    biayaOperasional: document.getElementById("biayaOperasional"),
    marginPersen: document.getElementById("marginPersen"),
    diskonPersen: document.getElementById("diskonPersen"),
    potonganPersen: document.getElementById("potonganPersen"),
    uangMukaPersen: document.getElementById("uangMukaPersen"),
    pembulatanKe: document.getElementById("pembulatanKe"),
  };

  var keluaran = {
    biayaTenaga: document.getElementById("out-biayaTenaga"),
    biayaOperasional: document.getElementById("out-biayaOperasional"),
    subtotal: document.getElementById("out-subtotal"),
    margin: document.getElementById("out-margin"),
    totalSebelumDiskon: document.getElementById("out-totalSebelumDiskon"),
    diskon: document.getElementById("out-diskon"),
    totalAkhir: document.getElementById("out-totalAkhir"),
    potongan: document.getElementById("out-potongan"),
    selisihPembulatan: document.getElementById("out-selisihPembulatan"),
    totalDitagih: document.getElementById("out-totalDitagih"),
    uangMuka: document.getElementById("out-uangMuka"),
    pelunasan: document.getElementById("out-pelunasan"),
  };

  var pesanError = document.getElementById("pesan-error");
  var pesanSalin = document.getElementById("pesan-salin");
  var tombolSalin = document.getElementById("tombol-salin");
  var hasilTerakhir = null;

  function bacaAngka(elemen) {
    // Kolom kosong dianggap 0 supaya hasil tetap tampil saat mengetik.
    // Format Indonesia diterima: "50.000", "Rp1.500.000", "1,5".
    if (elemen.value.trim() === "") return 0;
    return K.parseAngka(elemen.value);
  }

  function perbarui() {
    pesanSalin.hidden = true;
    try {
      var hasil = K.hitungHarga({
        namaProyek: isian.namaProyek.value,
        jam: bacaAngka(isian.jam),
        tarifPerJam: bacaAngka(isian.tarifPerJam),
        biayaOperasional: bacaAngka(isian.biayaOperasional),
        marginPersen: bacaAngka(isian.marginPersen),
        diskonPersen: bacaAngka(isian.diskonPersen),
        potonganPersen: bacaAngka(isian.potonganPersen),
        uangMukaPersen: bacaAngka(isian.uangMukaPersen),
        pembulatanKe: bacaAngka(isian.pembulatanKe),
      });
      hasilTerakhir = hasil;
      pesanError.hidden = true;
      Object.keys(keluaran).forEach(function (kunci) {
        keluaran[kunci].textContent = K.formatRupiah(hasil[kunci]);
      });
      tombolSalin.disabled = false;
    } catch (err) {
      hasilTerakhir = null;
      pesanError.textContent = err.message;
      pesanError.hidden = false;
      Object.keys(keluaran).forEach(function (kunci) {
        keluaran[kunci].textContent = "-";
      });
      tombolSalin.disabled = true;
    }
  }

  function salinTeks(teks) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(teks);
    }
    // Cadangan untuk browser lama / konteks non-HTTPS.
    return new Promise(function (selesai, gagal) {
      var area = document.createElement("textarea");
      area.value = teks;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        selesai();
      } catch (err) {
        gagal(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  tombolSalin.addEventListener("click", function () {
    if (!hasilTerakhir) return;
    salinTeks(K.buatRingkasan(hasilTerakhir)).then(
      function () {
        pesanSalin.hidden = false;
      },
      function () {
        pesanError.textContent =
          "Gagal menyalin otomatis. Salin manual dari rincian di atas.";
        pesanError.hidden = false;
      }
    );
  });

  Object.keys(isian).forEach(function (kunci) {
    isian[kunci].addEventListener("input", perbarui);
  });

  perbarui();
})();
