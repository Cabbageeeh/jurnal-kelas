/* =============================================
   JURNAL KELAS — laporan.js
   ============================================= */

let tabLaporanAktif = "absensi";

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = requireGuru();
  if (!user) return;

  initPage("laporan");

  isiFilterBulanTahun();
  isiFilterSiswa();
  isiFilterMapelTugas();

  renderLaporanAbsensi();
});

// ── SWITCH TAB ────────────────────────────────

function switchLaporanTab(tab) {
  tabLaporanAktif = tab;

  ["absensi", "tugas", "perilaku"].forEach((t) => {
    document.getElementById(`lview-${t}`).style.display =
      t === tab ? "block" : "none";
    document.getElementById(`ltab-${t}`).classList.toggle("active", t === tab);
  });

  if (tab === "absensi") renderLaporanAbsensi();
  if (tab === "tugas") renderLaporanTugas();
  if (tab === "perilaku") renderLaporanPerilaku();
}

// ── ISI FILTER ────────────────────────────────

function isiFilterBulanTahun() {
  const bulanList = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  const selBulan = document.getElementById("filterBulanAbsensi");
  const selTahun = document.getElementById("filterTahunAbsensi");

  // Bulan
  const bulanSekarang = new Date().getMonth();
  selBulan.innerHTML = bulanList
    .map(
      (b, i) =>
        `<option value="${String(i + 1).padStart(2, "0")}"
      ${i === bulanSekarang ? "selected" : ""}>${b}</option>`,
    )
    .join("");

  // Tahun (3 tahun ke belakang)
  const tahunSekarang = new Date().getFullYear();
  selTahun.innerHTML = [0, 1, 2]
    .map((i) => {
      const t = tahunSekarang - i;
      return `<option value="${t}"
      ${i === 0 ? "selected" : ""}>${t}</option>`;
    })
    .join("");
}

function isiFilterSiswa() {
  const siswa = getDataSiswaAktif();
  const opts =
    '<option value="">Semua Siswa</option>' +
    siswa.map((s) => `<option value="${s.id}">${s.nama}</option>`).join("");

  const selAbsensi = document.getElementById("filterSiswaAbsensi");
  const selPerilaku = document.getElementById("filterSiswaPerilaku");
  if (selAbsensi) selAbsensi.innerHTML = opts;
  if (selPerilaku) selPerilaku.innerHTML = opts;
}

function isiFilterMapelTugas() {
  const tugas = getDataKelas("tugas", []);
  const mapels = [...new Set(tugas.map((t) => t.mapel))].sort();
  const sel = document.getElementById("filterMapelTugas");
  if (!sel) return;
  sel.innerHTML =
    '<option value="">Semua Mapel</option>' +
    mapels.map((m) => `<option value="${m}">${m}</option>`).join("");
}

function resetFilterAbsensi() {
  isiFilterBulanTahun();
  document.getElementById("filterSiswaAbsensi").value = "";
  renderLaporanAbsensi();
}

// ══════════════════════════════════════════════
//   LAPORAN ABSENSI
// ══════════════════════════════════════════════

function renderLaporanAbsensi() {
  const bulan = document.getElementById("filterBulanAbsensi")?.value;
  const tahun = document.getElementById("filterTahunAbsensi")?.value;
  const filterSiswa = document.getElementById("filterSiswaAbsensi")?.value;

  const semuaAbsensi = getDataKelas("absensi", {});
  const siswaList = getDataSiswaAktif();
  const infoKelas = getInfoKelasAktif();

  // Filter tanggal berdasarkan bulan & tahun
  const prefix = `${tahun}-${bulan}`;
  const tanggalList = Object.keys(semuaAbsensi)
    .filter((tgl) => tgl.startsWith(prefix))
    .sort();

  const totalHariAktif = tanggalList.length;

  // Filter siswa
  const siswaFiltered = filterSiswa
    ? siswaList.filter((s) => s.id === filterSiswa)
    : siswaList;

  // Hitung rekap per siswa
  const rekapSiswa = siswaFiltered.map((s) => {
    let hadir = 0,
      sakit = 0,
      izin = 0,
      alpha = 0;

    tanggalList.forEach((tgl) => {
      const dataHari = semuaAbsensi[tgl];
      if (!dataHari || !dataHari[s.id]) return;
      const status = dataHari[s.id].status;
      if (status === "hadir") hadir++;
      else if (status === "sakit") sakit++;
      else if (status === "izin") izin++;
      else if (status === "alpha") alpha++;
    });

    const total = hadir + sakit + izin + alpha;
    const persen = total > 0 ? Math.round((hadir / total) * 100) : 0;

    return { ...s, hadir, sakit, izin, alpha, total, persen };
  });

  // Hitung total keseluruhan
  const totalHadir = rekapSiswa.reduce((a, s) => a + s.hadir, 0);
  const totalAlpha = rekapSiswa.reduce((a, s) => a + s.alpha, 0);
  const totalSakit = rekapSiswa.reduce((a, s) => a + s.sakit, 0);
  const totalIzin = rekapSiswa.reduce((a, s) => a + s.izin, 0);
  const rataHadir =
    rekapSiswa.length > 0
      ? Math.round(
          rekapSiswa.reduce((a, s) => a + s.persen, 0) / rekapSiswa.length,
        )
      : 0;

  // Render rekap cards
  const bulanNama =
    document.getElementById("filterBulanAbsensi")?.options[
      document.getElementById("filterBulanAbsensi").selectedIndex
    ]?.text;

  document.getElementById("rekapAbsensi").innerHTML = `
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--success)">${totalHariAktif}</div>
      <div class="ri-label">📅 Hari Diabsen</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--success)">${totalHadir}</div>
      <div class="ri-label">✅ Total Hadir</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--info)">${totalSakit}</div>
      <div class="ri-label">🤒 Total Sakit</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--warning)">${totalIzin}</div>
      <div class="ri-label">📋 Total Izin</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--danger)">${totalAlpha}</div>
      <div class="ri-label">❌ Total Alpha</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--primary)">${rataHadir}%</div>
      <div class="ri-label">📊 Rata-rata Hadir</div>
    </div>`;

  // Render header laporan
  document.getElementById("headerLaporanAbsensi").innerHTML = `
    <h3>Laporan Absensi — ${bulanNama} ${tahun}</h3>
    <p>${infoKelas.nama} · ${infoKelas.sekolah}</p>
    <div class="laporan-meta">
      <div class="laporan-meta-item">
        Wali Kelas: <strong>${infoKelas.waliKelas}</strong>
      </div>
      <div class="laporan-meta-item">
        Tahun Ajaran: <strong>${infoKelas.tahunAjaran}</strong>
      </div>
      <div class="laporan-meta-item">
        Jumlah Siswa: <strong>${siswaFiltered.length} siswa</strong>
      </div>
      <div class="laporan-meta-item">
        Hari Efektif: <strong>${totalHariAktif} hari</strong>
      </div>
    </div>`;

  // Render tabel
  const tbody = document.getElementById("tabelLaporanAbsensi");

  if (rekapSiswa.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="9">
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <p>Tidak ada data absensi untuk periode ini</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = rekapSiswa
    .map((s, i) => {
      const persenClass =
        s.persen >= 80 ? "high" : s.persen >= 60 ? "medium" : "low";
      const persenColor =
        s.persen >= 80
          ? "var(--success)"
          : s.persen >= 60
            ? "var(--warning)"
            : "var(--danger)";
      return `
      <tr>
        <td class="text-center text-muted">${i + 1}</td>
        <td class="fw-500">${s.nama}</td>
        <td class="text-sm text-muted">${s.nis || "-"}</td>
        <td class="text-center">
          <span class="fw-600 text-success">${s.hadir}</span>
        </td>
        <td class="text-center">
          <span class="fw-600" style="color:var(--info)">${s.sakit}</span>
        </td>
        <td class="text-center">
          <span class="fw-600 text-warning">${s.izin}</span>
        </td>
        <td class="text-center">
          <span class="fw-600 text-danger">${s.alpha}</span>
        </td>
        <td class="text-center fw-600">${s.total}</td>
        <td>
          <div class="mini-progress">
            <div class="mini-bar">
              <div class="mini-fill ${persenClass}"
                style="width:${s.persen}%"></div>
            </div>
            <span class="fw-600 text-sm"
              style="color:${persenColor}; min-width:38px;">
              ${s.persen}%
            </span>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

// ══════════════════════════════════════════════
//   LAPORAN TUGAS
// ══════════════════════════════════════════════

function renderLaporanTugas() {
  const filterMapel = document.getElementById("filterMapelTugas")?.value || "";
  const filterStatus =
    document.getElementById("filterStatusTugas")?.value || "";
  const today = getTodayStr();

  let tugasData = getDataKelas("tugas", []);
  if (filterMapel) tugasData = tugasData.filter((t) => t.mapel === filterMapel);
  if (filterStatus === "aktif")
    tugasData = tugasData.filter((t) => t.deadline >= today);
  if (filterStatus === "lewat")
    tugasData = tugasData.filter((t) => t.deadline < today);

  const pengumpulan = getDataKelas("pengumpulan", {});
  const siswaList = getDataSiswaAktif();
  const infoKelas = getInfoKelasAktif();

  // Hitung rekap per siswa
  const rekapSiswa = siswaList.map((s) => {
    let terkumpul = 0,
      terlambat = 0,
      belum = 0;

    tugasData.forEach((t) => {
      const p = pengumpulan[t.id]?.[s.id];
      if (!p || p.status === "belum") belum++;
      else if (p.status === "terkumpul") terkumpul++;
      else if (p.status === "terlambat") terlambat++;
    });

    const total = tugasData.length;
    const persen = total > 0 ? Math.round((terkumpul / total) * 100) : 0;

    return { ...s, terkumpul, terlambat, belum, total, persen };
  });

  // Rekap keseluruhan
  const ttlTerkumpul = rekapSiswa.reduce((a, s) => a + s.terkumpul, 0);
  const ttlTerlambat = rekapSiswa.reduce((a, s) => a + s.terlambat, 0);
  const ttlBelum = rekapSiswa.reduce((a, s) => a + s.belum, 0);
  const rataKumpul =
    rekapSiswa.length > 0
      ? Math.round(
          rekapSiswa.reduce((a, s) => a + s.persen, 0) / rekapSiswa.length,
        )
      : 0;

  // Rekap cards
  document.getElementById("rekapTugas").innerHTML = `
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--primary)">${tugasData.length}</div>
      <div class="ri-label">📝 Total Tugas</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--success)">${ttlTerkumpul}</div>
      <div class="ri-label">✅ Terkumpul</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--warning)">${ttlTerlambat}</div>
      <div class="ri-label">⌛ Terlambat</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--gray-400)">${ttlBelum}</div>
      <div class="ri-label">— Belum Kumpul</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--primary)">${rataKumpul}%</div>
      <div class="ri-label">📊 Rata-rata Kumpul</div>
    </div>`;

  // Header
  document.getElementById("headerLaporanTugas").innerHTML = `
    <h3>Laporan Tugas${filterMapel ? " — " + filterMapel : ""}</h3>
    <p>${infoKelas.nama} · ${infoKelas.sekolah}</p>
    <div class="laporan-meta">
      <div class="laporan-meta-item">
        Total Tugas: <strong>${tugasData.length} tugas</strong>
      </div>
      <div class="laporan-meta-item">
        Tahun Ajaran: <strong>${infoKelas.tahunAjaran}</strong>
      </div>
    </div>`;

  // Tabel
  const tbody = document.getElementById("tabelLaporanTugas");

  if (rekapSiswa.length === 0 || tugasData.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state">
          <div class="empty-icon">📝</div>
          <p>Belum ada data tugas</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = rekapSiswa
    .map((s, i) => {
      const persenClass =
        s.persen >= 80 ? "high" : s.persen >= 60 ? "medium" : "low";
      const persenColor =
        s.persen >= 80
          ? "var(--success)"
          : s.persen >= 60
            ? "var(--warning)"
            : "var(--danger)";
      return `
      <tr>
        <td class="text-center text-muted">${i + 1}</td>
        <td class="fw-500">${s.nama}</td>
        <td class="text-center">
          <span class="fw-600 text-success">${s.terkumpul}</span>
        </td>
        <td class="text-center">
          <span class="fw-600 text-warning">${s.terlambat}</span>
        </td>
        <td class="text-center">
          <span class="fw-600 text-muted">${s.belum}</span>
        </td>
        <td class="text-center fw-600">${s.total}</td>
        <td>
          <div class="mini-progress">
            <div class="mini-bar">
              <div class="mini-fill ${persenClass}"
                style="width:${s.persen}%"></div>
            </div>
            <span class="fw-600 text-sm"
              style="color:${persenColor}; min-width:38px;">
              ${s.persen}%
            </span>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

// ══════════════════════════════════════════════
//   LAPORAN PERILAKU
// ══════════════════════════════════════════════

function renderLaporanPerilaku() {
  const filterSiswa =
    document.getElementById("filterSiswaPerilaku")?.value || "";
  const filterTipe = document.getElementById("filterTipePerilaku")?.value || "";

  let catatanData = getDataKelas("perilaku", []);
  if (filterTipe)
    catatanData = catatanData.filter((c) => c.tipe === filterTipe);

  const siswaList = getDataSiswaAktif();
  const infoKelas = getInfoKelasAktif();

  // Filter siswa
  const siswaFiltered = filterSiswa
    ? siswaList.filter((s) => s.id === filterSiswa)
    : siswaList;

  // Hitung rekap per siswa
  const rekapSiswa = siswaFiltered.map((s) => {
    const catatanSiswa = catatanData.filter((c) => c.siswaId === s.id);
    const positif = catatanSiswa.filter((c) => c.tipe === "positif").length;
    const negatif = catatanSiswa.filter((c) => c.tipe === "negatif").length;
    const prestasi = catatanSiswa.filter((c) => c.tipe === "prestasi").length;
    const netral = catatanSiswa.filter((c) => c.tipe === "netral").length;
    const total = catatanSiswa.length;

    // Catatan terbaru
    const terbaru = catatanSiswa.sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    )[0];

    return { ...s, positif, negatif, prestasi, netral, total, terbaru };
  });

  // Rekap keseluruhan
  const ttlPositif = rekapSiswa.reduce((a, s) => a + s.positif, 0);
  const ttlNegatif = rekapSiswa.reduce((a, s) => a + s.negatif, 0);
  const ttlPrestasi = rekapSiswa.reduce((a, s) => a + s.prestasi, 0);
  const ttlNetral = rekapSiswa.reduce((a, s) => a + s.netral, 0);

  // Rekap cards
  document.getElementById("rekapPerilaku").innerHTML = `
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--success)">${ttlPositif}</div>
      <div class="ri-label">😊 Positif</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--danger)">${ttlNegatif}</div>
      <div class="ri-label">😟 Negatif</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--warning)">${ttlPrestasi}</div>
      <div class="ri-label">🏆 Prestasi</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--info)">${ttlNetral}</div>
      <div class="ri-label">😐 Netral</div>
    </div>
    <div class="rekap-item">
      <div class="ri-val" style="color:var(--primary)">
        ${ttlPositif + ttlNegatif + ttlPrestasi + ttlNetral}
      </div>
      <div class="ri-label">📋 Total Catatan</div>
    </div>`;

  // Header
  document.getElementById("headerLaporanPerilaku").innerHTML = `
    <h3>Laporan Catatan Perilaku</h3>
    <p>${infoKelas.nama} · ${infoKelas.sekolah}</p>
    <div class="laporan-meta">
      <div class="laporan-meta-item">
        Tahun Ajaran: <strong>${infoKelas.tahunAjaran}</strong>
      </div>
      <div class="laporan-meta-item">
        Total Catatan: <strong>${catatanData.length} catatan</strong>
      </div>
    </div>`;

  // Tabel
  const tbody = document.getElementById("tabelLaporanPerilaku");

  if (rekapSiswa.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="8">
        <div class="empty-state">
          <div class="empty-icon">⭐</div>
          <p>Belum ada catatan perilaku</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = rekapSiswa
    .map((s, i) => {
      const terbaruLabel = s.terbaru
        ? `<span class="badge ${
            s.terbaru.tipe === "positif"
              ? "badge-success"
              : s.terbaru.tipe === "negatif"
                ? "badge-danger"
                : s.terbaru.tipe === "prestasi"
                  ? "badge-warning"
                  : "badge-info"
          }" style="font-size:0.72rem;">
          ${s.terbaru.catatan.slice(0, 40)}${s.terbaru.catatan.length > 40 ? "..." : ""}
        </span>`
        : '<span class="text-muted text-sm">-</span>';

      return `
      <tr>
        <td class="text-center text-muted">${i + 1}</td>
        <td class="fw-500">${s.nama}</td>
        <td class="text-center">
          <span class="fw-600 text-success">${s.positif}</span>
        </td>
        <td class="text-center">
          <span class="fw-600 text-danger">${s.negatif}</span>
        </td>
        <td class="text-center">
          <span class="fw-600 text-warning">${s.prestasi}</span>
        </td>
        <td class="text-center">
          <span class="fw-600" style="color:var(--info)">${s.netral}</span>
        </td>
        <td class="text-center fw-600">${s.total}</td>
        <td>${terbaruLabel}</td>
      </tr>`;
    })
    .join("");
}

// ══════════════════════════════════════════════
//   EXPORT EXCEL
// ══════════════════════════════════════════════

function exportLaporanExcel() {
  if (typeof XLSX === "undefined") {
    showToast("Gagal", "Library Excel tidak tersedia.", "danger");
    return;
  }

  const wb = XLSX.utils.book_new();
  const infoKelas = getInfoKelasAktif();

  if (tabLaporanAktif === "absensi") {
    exportAbsensiExcel(wb, infoKelas);
  } else if (tabLaporanAktif === "tugas") {
    exportTugasExcel(wb, infoKelas);
  } else if (tabLaporanAktif === "perilaku") {
    exportPerilakuExcel(wb, infoKelas);
  }

  const filename = `laporan-${tabLaporanAktif}-${infoKelas.nama}-${getTodayStr()}.xlsx`;
  XLSX.writeFile(wb, filename);
  showToast("Export Berhasil", `File ${filename} berhasil diunduh.`, "success");
}

function exportAbsensiExcel(wb, infoKelas) {
  const bulan = document.getElementById("filterBulanAbsensi")?.value;
  const tahun = document.getElementById("filterTahunAbsensi")?.value;
  const bulanNama =
    document.getElementById("filterBulanAbsensi")?.options[
      document.getElementById("filterBulanAbsensi").selectedIndex
    ]?.text;

  const semuaAbsensi = getDataKelas("absensi", {});
  const siswaList = getDataSiswaAktif();
  const prefix = `${tahun}-${bulan}`;
  const tanggalList = Object.keys(semuaAbsensi)
    .filter((tgl) => tgl.startsWith(prefix))
    .sort();

  // Header info
  const rows = [
    [`LAPORAN ABSENSI — ${bulanNama} ${tahun}`],
    [`Kelas: ${infoKelas.nama}`, "", `Sekolah: ${infoKelas.sekolah}`],
    [
      `Wali Kelas: ${infoKelas.waliKelas}`,
      "",
      `Tahun Ajaran: ${infoKelas.tahunAjaran}`,
    ],
    [],
    [
      "No",
      "Nama Siswa",
      "NIS",
      "Hadir",
      "Sakit",
      "Izin",
      "Alpha",
      "Total",
      "% Hadir",
    ],
  ];

  siswaList.forEach((s, i) => {
    let hadir = 0,
      sakit = 0,
      izin = 0,
      alpha = 0;
    tanggalList.forEach((tgl) => {
      const st = semuaAbsensi[tgl]?.[s.id]?.status;
      if (st === "hadir") hadir++;
      else if (st === "sakit") sakit++;
      else if (st === "izin") izin++;
      else if (st === "alpha") alpha++;
    });
    const total = hadir + sakit + izin + alpha;
    const persen = total > 0 ? Math.round((hadir / total) * 100) + "%" : "0%";
    rows.push([
      i + 1,
      s.nama,
      s.nis || "-",
      hadir,
      sakit,
      izin,
      alpha,
      total,
      persen,
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [
    { wch: 5 },
    { wch: 25 },
    { wch: 12 },
    { wch: 8 },
    { wch: 8 },
    { wch: 8 },
    { wch: 8 },
    { wch: 10 },
    { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Absensi");
}

function exportTugasExcel(wb, infoKelas) {
  const tugasData = getDataKelas("tugas", []);
  const pengumpulan = getDataKelas("pengumpulan", {});
  const siswaList = getDataSiswaAktif();

  const rows = [
    ["LAPORAN TUGAS"],
    [`Kelas: ${infoKelas.nama}`, "", `Sekolah: ${infoKelas.sekolah}`],
    [],
    [
      "No",
      "Nama Siswa",
      "Terkumpul",
      "Terlambat",
      "Belum",
      "Total",
      "% Kumpul",
    ],
  ];

  siswaList.forEach((s, i) => {
    let terkumpul = 0,
      terlambat = 0,
      belum = 0;
    tugasData.forEach((t) => {
      const p = pengumpulan[t.id]?.[s.id];
      if (!p || p.status === "belum") belum++;
      else if (p.status === "terkumpul") terkumpul++;
      else if (p.status === "terlambat") terlambat++;
    });
    const total = tugasData.length;
    const persen =
      total > 0 ? Math.round((terkumpul / total) * 100) + "%" : "0%";
    rows.push([i + 1, s.nama, terkumpul, terlambat, belum, total, persen]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [
    { wch: 5 },
    { wch: 25 },
    { wch: 12 },
    { wch: 12 },
    { wch: 10 },
    { wch: 10 },
    { wch: 12 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Tugas");
}

function exportPerilakuExcel(wb, infoKelas) {
  const catatanData = getDataKelas("perilaku", []);
  const siswaList = getDataSiswaAktif();

  const rows = [
    ["LAPORAN CATATAN PERILAKU"],
    [`Kelas: ${infoKelas.nama}`, "", `Sekolah: ${infoKelas.sekolah}`],
    [],
    ["No", "Nama Siswa", "Positif", "Negatif", "Prestasi", "Netral", "Total"],
  ];

  siswaList.forEach((s, i) => {
    const cs = catatanData.filter((c) => c.siswaId === s.id);
    rows.push([
      i + 1,
      s.nama,
      cs.filter((c) => c.tipe === "positif").length,
      cs.filter((c) => c.tipe === "negatif").length,
      cs.filter((c) => c.tipe === "prestasi").length,
      cs.filter((c) => c.tipe === "netral").length,
      cs.length,
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws["!cols"] = [
    { wch: 5 },
    { wch: 25 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
  ];
  XLSX.utils.book_append_sheet(wb, ws, "Perilaku");
}

// ── CETAK ─────────────────────────────────────

function cetakLaporan() {
  window.print();
}

// ── LOGOUT ────────────────────────────────────

function handleLogout() {
  if (confirm("Yakin ingin keluar?")) {
    clearSession();
    window.location.href = "index.html";
  }
}
