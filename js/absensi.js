/* =============================================
   JURNAL KELAS — absensi.js
   ============================================= */

// Tanggal yang sedang dipilih
let tanggalDipilih = getTodayStr();

// Status sementara (sebelum disimpan)
// Format: { siswaId: { status, keterangan } }
let absensiSementara = {};

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = initPage("absensi");
  if (!user) return;

  // Set tanggal hari ini
  pilihtanggal(getTodayStr());

  // Render rekap minggu (khusus guru)
  if (user.role === "guru") renderRiwayatMinggu();
});

// ── DATE PICKER ───────────────────────────────

// Pilih tanggal tertentu
function pilihtanggal(tgl) {
  tanggalDipilih = tgl;
  document.getElementById("inputTanggal").value = tgl;
  document.getElementById("labelTanggal").textContent = formatTanggal(tgl);

  // Muat data absensi tanggal ini
  muatAbsensi();
}

// Navigasi tanggal (mundur/maju 1 hari)
function gantiTanggal(arah) {
  const date = new Date(tanggalDipilih + "T00:00:00");
  date.setDate(date.getDate() + arah);
  const tglBaru = date.toISOString().split("T")[0];
  pilihtanggal(tglBaru);
}

// ── MUAT DATA ABSENSI ─────────────────────────

function muatAbsensi() {
  const semuaAbsensi = getDataKelas("absensi", {});
  const dataHariIni = semuaAbsensi[tanggalDipilih] || {};

  // Salin ke sementara
  absensiSementara = {};
  getDataSiswaAktif().forEach((siswa) => {
    absensiSementara[siswa.id] = dataHariIni[siswa.id]
      ? { ...dataHariIni[siswa.id] }
      : { status: "hadir", keterangan: "" };
  });

  renderTabel();
  updateRekap();
  updateStatusLabel(!!semuaAbsensi[tanggalDipilih]);
}

// ── RENDER TABEL ──────────────────────────────

function renderTabel() {
  const user = getSession();
  const isGuru = user && user.role === "guru";

  const tbody = document.getElementById("tabelAbsensi");
  tbody.innerHTML = getDataSiswaAktif()
    .map((siswa, i) => {
      const data = absensiSementara[siswa.id] || {
        status: "hadir",
        keterangan: "",
      };
      const status = data.status;

      // Baris tabel berbeda untuk guru vs siswa
      if (isGuru) {
        return `
        <tr id="row-${siswa.id}">
          <td class="text-center">${i + 1}</td>
          <td class="text-sm text-muted">${siswa.nis}</td>
          <td class="fw-500">${siswa.nama}</td>
          <td>
            <div class="status-btn-group">
              ${buatStatusBtn(siswa.id, "hadir", "✅ Hadir", status)}
              ${buatStatusBtn(siswa.id, "sakit", "🤒 Sakit", status)}
              ${buatStatusBtn(siswa.id, "izin", "📋 Izin", status)}
              ${buatStatusBtn(siswa.id, "alpha", "❌ Alpha", status)}
            </div>
          </td>
          <td>
            <input
              type="text"
              class="form-control keterangan-input"
              placeholder="Keterangan..."
              value="${data.keterangan || ""}"
              onchange="setKeterangan('${siswa.id}', this.value)"
            />
          </td>
        </tr>`;
      } else {
        // Siswa hanya bisa lihat
        return `
        <tr>
          <td class="text-center">${i + 1}</td>
          <td class="text-sm text-muted">${siswa.nis}</td>
          <td class="fw-500">${siswa.nama}</td>
          <td>
            <span class="badge ${badgeClass(status)}">
              ${labelStatus(status)}
            </span>
          </td>
          <td class="text-sm text-muted">${data.keterangan || "-"}</td>
        </tr>`;
      }
    })
    .join("");
}

// Buat tombol status individual
function buatStatusBtn(siswaId, status, label, statusAktif) {
  const isActive = statusAktif === status ? "active" : "";
  return `
    <button
      class="status-btn ${status} ${isActive}"
      onclick="setStatus('${siswaId}', '${status}')"
    >${label}</button>`;
}

// ── SET STATUS & KETERANGAN ───────────────────

function setStatus(siswaId, status) {
  if (!absensiSementara[siswaId]) absensiSementara[siswaId] = {};
  absensiSementara[siswaId].status = status;

  // Update tampilan tombol di baris ini
  const row = document.getElementById("row-" + siswaId);
  if (row) {
    row.querySelectorAll(".status-btn").forEach((btn) => {
      btn.classList.remove("active");
      if (btn.classList.contains(status)) btn.classList.add("active");
    });
  }

  updateRekap();
}

function setKeterangan(siswaId, nilai) {
  if (!absensiSementara[siswaId]) absensiSementara[siswaId] = {};
  absensiSementara[siswaId].keterangan = nilai;
}

// ── SIMPAN ABSENSI ────────────────────────────

function simpanAbsensi() {
  const today = getTodayStr();

  // Cegah isi absensi untuk tanggal lebih dari 1 hari yang lalu
  const selisihHari = Math.floor(
    (new Date(today) - new Date(tanggalDipilih)) / 86400000,
  );

  if (selisihHari > 1) {
    showToast(
      "Tidak Diizinkan",
      "Absensi hanya bisa diisi untuk hari ini atau kemarin.",
      "danger",
    );
    return;
  }

  // Cek apakah absensi sudah dikunci
  const kunci = getData("absensiKunci", {});
  if (kunci[tanggalDipilih]) {
    showToast(
      "Absensi Terkunci",
      "Absensi tanggal ini sudah dikunci dan tidak bisa diubah.",
      "danger",
    );
    return;
  }

  // Simpan absensi
  const semuaAbsensi = getDataKelas("absensi", {});
  semuaAbsensi[tanggalDipilih] = { ...absensiSementara };
  saveDataKelasWithAudit("absensi", semuaAbsensi);

  // Catat di log aktivitas
  const rekap = hitungRekap();
  addLog(
    `Absensi ${formatTanggal(tanggalDipilih, true)}: ${rekap.hadir} hadir, ${rekap.alpha} alpha`,
    "✅",
    "green",
  );

  updateStatusLabel(true);
  showToast(
    "Absensi Disimpan",
    `Data kehadiran ${formatTanggal(tanggalDipilih, true)} berhasil disimpan.`,
    "success",
  );
  renderRiwayatMinggu();
}

// ── KUNCI ABSENSI ─────────────────────────────

function kunciAbsensi() {
  if (
    !confirm("Kunci absensi hari ini?\nSetelah dikunci tidak bisa diubah lagi.")
  )
    return;

  const kunci = getDataKelas("absensiKunci", {});
  kunci[tanggalDipilih] = {
    dikunciOleh: getSession()?.nama,
    waktu: new Date().toISOString(),
  };
  saveDataKelasWithAudit("absensiKunci", kunci);

  showToast("Absensi Dikunci", "Absensi tidak bisa diubah lagi.", "success");
  addLog(`Absensi ${formatTanggal(tanggalDipilih, true)} dikunci`, "🔒", "red");

  muatAbsensi();
}

// ── UPDATE REKAP ──────────────────────────────

function updateRekap() {
  const rekap = hitungRekap();
  document.getElementById("rekapHadir").textContent = rekap.hadir;
  document.getElementById("rekapSakit").textContent = rekap.sakit;
  document.getElementById("rekapIzin").textContent = rekap.izin;
  document.getElementById("rekapAlpha").textContent = rekap.alpha;
}

function hitungRekap() {
  const rekap = { hadir: 0, sakit: 0, izin: 0, alpha: 0 };
  Object.values(absensiSementara).forEach((d) => {
    if (rekap[d.status] !== undefined) rekap[d.status]++;
  });
  return rekap;
}

function updateStatusLabel(sudahDisimpan) {
  const el = document.getElementById("labelStatusAbsensi");
  const kunci = getDataKelas("absensiKunci", {});
  const btnKunci = document.getElementById("btnKunciAbsensi");
  const btnSimpan = document.querySelector('[onclick="simpanAbsensi()"]');

  if (kunci[tanggalDipilih]) {
    // Status: Terkunci
    el.textContent = "🔒 Terkunci";
    el.className = "badge badge-danger";
    if (btnKunci) btnKunci.style.display = "none";
    if (btnSimpan) btnSimpan.disabled = true;
  } else if (sudahDisimpan) {
    // Status: Sudah diisi, belum dikunci
    el.textContent = "✅ Sudah Diabsen";
    el.className = "badge badge-success";
    if (btnKunci) btnKunci.style.display = "inline-flex";
    if (btnSimpan) btnSimpan.disabled = false;
  } else {
    // Status: Belum diisi
    el.textContent = "⚠️ Belum Diabsen";
    el.className = "badge badge-warning";
    if (btnKunci) btnKunci.style.display = "none";
    if (btnSimpan) btnSimpan.disabled = false;
  }
}

// ── HELPER BADGE ──────────────────────────────

function badgeClass(status) {
  const map = {
    hadir: "badge-success",
    sakit: "badge-info",
    izin: "badge-warning",
    alpha: "badge-danger",
  };
  return map[status] || "badge-gray";
}

function labelStatus(status) {
  const map = {
    hadir: "✅ Hadir",
    sakit: "🤒 Sakit",
    izin: "📋 Izin",
    alpha: "❌ Alpha",
  };
  return map[status] || status;
}

// ── REKAP MINGGU INI ──────────────────────────

function renderRiwayatMinggu() {
  const semuaAbsensi = getDataKelas("absensi", {});

  // Ambil 7 hari terakhir
  const tanggalList = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    tanggalList.push(d.toISOString().split("T")[0]);
  }

  const tbody = document.getElementById("tabelRiwayat");
  if (!tbody) return;

  tbody.innerHTML = getDataSiswaAktif()
    .map((siswa) => {
      let h = 0,
        s = 0,
        iz = 0,
        a = 0,
        total = 0;

      tanggalList.forEach((tgl) => {
        const dataHari = semuaAbsensi[tgl];
        if (!dataHari || !dataHari[siswa.id]) return;
        total++;
        const st = dataHari[siswa.id].status;
        if (st === "hadir") h++;
        else if (st === "sakit") s++;
        else if (st === "izin") iz++;
        else if (st === "alpha") a++;
      });

      const persen = total > 0 ? Math.round((h / total) * 100) : "-";
      const persenClass =
        typeof persen === "number"
          ? persen >= 80
            ? "text-success"
            : persen >= 60
              ? "text-warning"
              : "text-danger"
          : "";

      return `
      <tr>
        <td class="fw-500">${siswa.nama}</td>
        <td class="text-center text-success fw-600">${h}</td>
        <td class="text-center text-info fw-600">${s}</td>
        <td class="text-center text-warning fw-600">${iz}</td>
        <td class="text-center text-danger fw-600">${a}</td>
        <td class="text-center fw-600 ${persenClass}">
          ${persen !== "-" ? persen + "%" : "-"}
        </td>
      </tr>`;
    })
    .join("");
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }
