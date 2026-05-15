/* =============================================
   JURNAL KELAS — dashboard.js
   ============================================= */

// Inisialisasi saat halaman dimuat
window.addEventListener("load", function () {
  const user = initPage("dashboard");
  if (!user) return;

  renderStats(user);
  renderInfoKelas();
  renderJadwalHariIni();
  renderTugasDeadline(user);
  renderAktivitas();
});

// ── STAT CARDS ────────────────────────────────

function renderStats(user) {
  const absensiData = getData("absensi", {});
  const tugasData = getData("tugas", []);
  const pengumumanData = getData("pengumuman", []);
  const today = getTodayStr();

  // Hitung hadir hari ini
  const absensiHariIni = absensiData[today] || {};
  const hadirCount = Object.values(absensiHariIni).filter(
    (s) => s === "hadir",
  ).length;

  // Tugas aktif (belum lewat deadline)
  const tugasAktif = tugasData.filter((t) => t.deadline >= today).length;

  // Pengumuman bulan ini
  const bulanIni = today.slice(0, 7);
  const pengumBulanIni = pengumumanData.filter(
    (p) => p.tanggal && p.tanggal.startsWith(bulanIni),
  ).length;

  const stats =
    user.role === "guru"
      ? [
          {
            icon: "👥",
            color: "indigo",
            value: getDataSiswaAktif().length,
            label: "Total Siswa",
          },
          {
            icon: "✅",
            color: "green",
            value: hadirCount,
            label: "Hadir Hari Ini",
          },
          {
            icon: "📝",
            color: "yellow",
            value: tugasAktif,
            label: "Tugas Aktif",
          },
          {
            icon: "📢",
            color: "blue",
            value: pengumBulanIni,
            label: "Pengumuman Bulan Ini",
          },
        ]
      : [
          {
            icon: "📝",
            color: "indigo",
            value: tugasAktif,
            label: "Tugas Aktif",
          },
          {
            icon: "📢",
            color: "blue",
            value: pengumBulanIni,
            label: "Pengumuman Baru",
          },
          {
            icon: "📖",
            color: "green",
            value: getData("materi", []).length,
            label: "Materi Tersedia",
          },
          {
            icon: "✅",
            color: "yellow",
            value: hadirCount,
            label: "Hadir Hari Ini",
          },
        ];

  const grid = document.getElementById("statsGrid");
  grid.innerHTML = stats
    .map(
      (s) => `
    <div class="stat-card">
      <div class="stat-icon ${s.color}">${s.icon}</div>
      <div class="stat-info">
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
      </div>
    </div>
  `,
    )
    .join("");
}

// ── INFO KELAS ────────────────────────────────

function renderInfoKelas() {
  const info = getInfoKelasAktif();
  const kelasId = getKelasAktif();

  // Hitung jumlah siswa dari master users
  const jumlahSiswa = getMasterUsers().filter(
    (u) => u.role === "siswa" && u.kelasId === kelasId,
  ).length;

  document.getElementById("infoNamaKelas").textContent = info.nama;
  document.getElementById("infoSekolah").textContent = info.sekolah;
  document.getElementById("infoTahunAjaran").textContent = info.tahunAjaran;
  document.getElementById("infoWaliKelas").textContent = info.waliKelas;
  document.getElementById("infoJumlahSiswa").textContent =
    jumlahSiswa + " siswa";
}

// ── JADWAL HARI INI ───────────────────────────

function renderJadwalHariIni() {
  const jadwal = getData("jadwal", []);
  const hariMap = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];
  const hariIni = hariMap[new Date().getDay()];

  const jadwalHariIni = jadwal
    .filter((j) => j.hari === hariIni)
    .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));

  const el = document.getElementById("jadwalHariIni");

  if (jadwalHariIni.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📅</div>
        <p>Tidak ada jadwal hari ini</p>
      </div>`;
    return;
  }

  // Tentukan jam sekarang
  const now = new Date();
  const jamNow = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  el.innerHTML = jadwalHariIni
    .map((j) => {
      let cls = "";
      if (j.jamSelesai < jamNow) cls = "done";
      else if (j.jamMulai <= jamNow && jamNow <= j.jamSelesai) cls = "now";

      return `
      <div class="schedule-item ${cls}">
        <div class="sched-time">${j.jamMulai}–${j.jamSelesai}</div>
        <div class="sched-info">
          <div class="sched-mapel">${j.mapel}</div>
          <div class="sched-guru">${j.guru || "-"}</div>
        </div>
        ${cls === "now" ? '<span class="badge badge-success">Sekarang</span>' : ""}
      </div>`;
    })
    .join("");
}

// ── TUGAS DEADLINE ────────────────────────────

function renderTugasDeadline(user) {
  const tugasData = getData("tugas", []);
  const today = getTodayStr();

  // Ambil tugas 7 hari ke depan
  const batas = new Date();
  batas.setDate(batas.getDate() + 7);
  const batasStr = batas.toISOString().split("T")[0];

  const tugasDekat = tugasData
    .filter((t) => t.deadline >= today && t.deadline <= batasStr)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5);

  const el = document.getElementById("tugasDeadline");

  if (tugasDekat.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🎉</div>
        <p>Tidak ada tugas mendekati deadline</p>
      </div>`;
    return;
  }

  el.innerHTML = tugasDekat
    .map((t) => {
      const sisaHari = Math.ceil(
        (new Date(t.deadline) - new Date(today)) / 86400000,
      );
      const badgeClass =
        sisaHari <= 2
          ? "badge-danger"
          : sisaHari <= 4
            ? "badge-warning"
            : "badge-info";
      const sisaLabel =
        sisaHari === 0
          ? "Hari ini!"
          : sisaHari === 1
            ? "Besok"
            : `${sisaHari} hari lagi`;
      return `
      <div class="task-item">
        <div>
          <div class="task-name">${t.judul}</div>
          <div class="task-mapel">${t.mapel}</div>
        </div>
        <span class="badge ${badgeClass}">${sisaLabel}</span>
      </div>`;
    })
    .join("");
}

// ── AKTIVITAS TERBARU ─────────────────────────

function renderAktivitas() {
  const log = getData("logAktivitas", []);
  const el = document.getElementById("aktivitasList");

  if (log.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <p>Belum ada aktivitas tercatat</p>
      </div>`;
    return;
  }

  const recent = [...log].reverse().slice(0, 8);
  el.innerHTML = recent
    .map(
      (item) => `
    <div class="activity-item">
      <div class="activity-dot ${item.color}">${item.icon}</div>
      <div class="activity-info">
        <div class="act-title">${item.pesan}</div>
        <div class="act-time">${timeAgo(item.waktu)}</div>
      </div>
    </div>
  `,
    )
    .join("");
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }

// ── LOG AKTIVITAS (helper global) ─────────────
// Dipanggil dari halaman lain untuk mencatat aktivitas

// function addLog(pesan, icon = "📋", color = "blue") {
//   const log = getData("logAktivitas", []);
//   log.push({
//     id: generateId(),
//     pesan,
//     icon,
//     color,
//     waktu: new Date().toISOString(),
//   });
//   // Simpan maksimal 50 log terakhir
//   if (log.length > 50) log.splice(0, log.length - 50);
//   saveData("logAktivitas", log);
// }
