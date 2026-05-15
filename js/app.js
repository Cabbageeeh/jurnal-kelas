/* =============================================
   JURNAL KELAS — app.js
   Data global & fungsi utilitas
   ============================================= */

// ── DATA AWAL (Seed Data) ──────────────────────

// Data akun pengguna
// ── DATA KELAS ─────────────────────────────────
const DATA_KELAS = [
  {
    id: "k1",
    nama: "Kelas X-A",
    tingkat: "X",
    tahunAjaran: "2025/2026",
    waliKelasId: "u1",
  },
  {
    id: "k2",
    nama: "Kelas X-B",
    tingkat: "X",
    tahunAjaran: "2025/2026",
    waliKelasId: "u2",
  },
  {
    id: "k3",
    nama: "Kelas XI-A",
    tingkat: "XI",
    tahunAjaran: "2025/2026",
    waliKelasId: "u1",
  },
  {
    id: "k4",
    nama: "Kelas XI-B",
    tingkat: "XI",
    tahunAjaran: "2025/2026",
    waliKelasId: "u2",
  },
];

// ── DATA AKUN PENGGUNA ─────────────────────────
const USERS = [
  // Admin
  {
    id: "a1",
    username: "admin",
    password: "admin123",
    role: "admin",
    nama: "Administrator",
    inisial: "AD",
    kelasIds: [],
  },
  // Guru
  {
    id: "u1",
    username: "guru1",
    password: "guru123",
    role: "guru",
    nama: "Budi Santoso, S.Pd",
    inisial: "BS",
    kelasIds: ["k1", "k3"],
  },
  {
    id: "u2",
    username: "guru2",
    password: "guru123",
    role: "guru",
    nama: "Sari Dewi, S.Pd",
    inisial: "SD",
    kelasIds: ["k2", "k4"],
  },
  // Siswa Kelas X-A (k1)
  {
    id: "u3",
    username: "siswa1",
    password: "siswa123",
    role: "siswa",
    nama: "Andi Pratama",
    inisial: "AP",
    nis: "2024001",
    kelasId: "k1",
  },
  {
    id: "u4",
    username: "siswa2",
    password: "siswa123",
    role: "siswa",
    nama: "Siti Rahayu",
    inisial: "SR",
    nis: "2024002",
    kelasId: "k1",
  },
  {
    id: "u5",
    username: "siswa3",
    password: "siswa123",
    role: "siswa",
    nama: "Budi Kurniawan",
    inisial: "BK",
    nis: "2024003",
    kelasId: "k1",
  },
  {
    id: "u6",
    username: "siswa4",
    password: "siswa123",
    role: "siswa",
    nama: "Dewi Lestari",
    inisial: "DL",
    nis: "2024004",
    kelasId: "k1",
  },
  // Siswa Kelas X-B (k2)
  {
    id: "u7",
    username: "siswa5",
    password: "siswa123",
    role: "siswa",
    nama: "Eko Prasetyo",
    inisial: "EP",
    nis: "2024005",
    kelasId: "k2",
  },
  {
    id: "u8",
    username: "siswa6",
    password: "siswa123",
    role: "siswa",
    nama: "Fitri Handayani",
    inisial: "FH",
    nis: "2024006",
    kelasId: "k2",
  },
  {
    id: "u9",
    username: "siswa7",
    password: "siswa123",
    role: "siswa",
    nama: "Gilang Ramadan",
    inisial: "GR",
    nis: "2024007",
    kelasId: "k2",
  },
  {
    id: "u10",
    username: "siswa8",
    password: "siswa123",
    role: "siswa",
    nama: "Hana Safitri",
    inisial: "HS",
    nis: "2024008",
    kelasId: "k2",
  },
  // Siswa Kelas XI-A (k3)
  {
    id: "u11",
    username: "siswa9",
    password: "siswa123",
    role: "siswa",
    nama: "Irfan Maulana",
    inisial: "IM",
    nis: "2025001",
    kelasId: "k3",
  },
  {
    id: "u12",
    username: "siswa10",
    password: "siswa123",
    role: "siswa",
    nama: "Jeni Rahayu",
    inisial: "JR",
    nis: "2025002",
    kelasId: "k3",
  },
  // Siswa Kelas XI-B (k4)
  {
    id: "u13",
    username: "siswa11",
    password: "siswa123",
    role: "siswa",
    nama: "Kevin Pratama",
    inisial: "KP",
    nis: "2025003",
    kelasId: "k4",
  },
  {
    id: "u14",
    username: "siswa12",
    password: "siswa123",
    role: "siswa",
    nama: "Linda Sari",
    inisial: "LS",
    nis: "2025004",
    kelasId: "k4",
  },
];

// ── INISIALISASI DATA KE LOCALSTORAGE ──────────

function initDataMaster() {
  // Ambil data yang sudah ada di localStorage
  const existingUsers = getData("master_users");
  const existingKelas = getData("master_kelas");

  if (!existingKelas) {
    saveData("master_kelas", DATA_KELAS);
  }

  if (!existingUsers) {
    // Pertama kali — simpan semua USERS termasuk admin
    saveData("master_users", USERS);
  } else {
    // Cek apakah admin sudah ada di localStorage
    const adminAda = existingUsers.find((u) => u.role === "admin");
    if (!adminAda) {
      // Tambahkan admin ke data yang sudah ada
      const adminData = USERS.filter((u) => u.role === "admin");
      saveData("master_users", [...adminData, ...existingUsers]);
    }
  }
}

// Ambil data master dari localStorage
function getMasterKelas() {
  return getData("master_kelas", DATA_KELAS);
}

function getMasterUsers() {
  return getData("master_users", USERS);
}

// Ambil siswa berdasarkan kelas (dari master)
function getSiswaByKelas(kelasId) {
  return getMasterUsers()
    .filter((u) => u.role === "siswa" && u.kelasId === kelasId)
    .map((u) => ({
      id: u.id,
      nama: u.nama,
      nis: u.nis,
      username: u.username,
      inisial: u.inisial,
    }));
}

// Ambil siswa kelas aktif (dari master)
function getDataSiswaAktif() {
  const kelasId = getKelasAktif();
  if (!kelasId) return [];
  return getSiswaByKelas(kelasId);
}

// Ambil info kelas aktif (dari master)
function getInfoKelasAktif() {
  const kelasId = getKelasAktif();
  const kelas = getMasterKelas().find((k) => k.id === kelasId);
  const wali = getMasterUsers().find((u) => u.id === kelas?.waliKelasId);
  return {
    nama: kelas?.nama || "-",
    tingkat: kelas?.tingkat || "-",
    tahunAjaran: kelas?.tahunAjaran || "-",
    waliKelas: wali?.nama || "-",
    sekolah: "SMA Negeri 15 Surabaya",
  };
}

// Ambil kelas milik guru (dari master)
function getKelasByGuru(userId) {
  const user = getMasterUsers().find((u) => u.id === userId);
  if (!user || user.role !== "guru") return [];
  return getMasterKelas().filter((k) => user.kelasIds?.includes(k.id));
}

// Ambil kelas milik siswa (dari master)
function getKelasSiswa(userId) {
  const user = getMasterUsers().find((u) => u.id === userId);
  if (!user || user.role !== "siswa") return null;
  return getMasterKelas().find((k) => k.id === user.kelasId) || null;
}

// Cek akses guru ke kelas (dari master)
function guruPunyaAkses(kelasId) {
  const user = getSession();
  if (!user || user.role !== "guru") return false;
  const guruData = getMasterUsers().find((u) => u.id === user.id);
  return guruData?.kelasIds?.includes(kelasId) || false;
}

// ── HELPER DATA SISWA ──────────────────────────

// Ambil siswa berdasarkan kelas
function getSiswaByKelas(kelasId) {
  return USERS.filter((u) => u.role === "siswa" && u.kelasId === kelasId).map(
    (u) => ({
      id: u.id,
      nama: u.nama,
      nis: u.nis,
      username: u.username,
      inisial: u.inisial,
    }),
  );
}

// Ambil siswa kelas yang sedang aktif
function getDataSiswaAktif() {
  const kelasId = getKelasAktif();
  if (!kelasId) return [];
  return getSiswaByKelas(kelasId);
}

// Ambil info kelas yang sedang aktif
function getInfoKelasAktif() {
  const kelasId = getKelasAktif();
  const kelas = getMasterKelas().find((k) => k.id === kelasId);
  const wali = getMasterUsers().find((u) => u.id === kelas?.waliKelasId);
  return {
    nama: kelas?.nama || "-",
    tingkat: kelas?.tingkat || "-",
    tahunAjaran: kelas?.tahunAjaran || "-",
    waliKelas: wali?.nama || "-",
    sekolah: "SMA Negeri 15 Surabaya",
  };
}

// Info kelas
// const INFO_KELAS = {
//   nama: "Kelas X-A",
//   sekolah: "SMA Negeri 15 Surabaya",
//   tahunAjaran: "2025/2026",
//   waliKelas: "Budi Santoso, S.Pd",
// };

// ── LOCALSTORAGE HELPERS ───────────────────────

// Simpan data ke localStorage
function saveData(key, value) {
  localStorage.setItem("jk_" + key, JSON.stringify(value));
}

// Ambil data dari localStorage
function getData(key, defaultValue = null) {
  const raw = localStorage.getItem("jk_" + key);
  if (raw === null) return defaultValue;
  try {
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

// Hapus data dari localStorage
function removeData(key) {
  localStorage.removeItem("jk_" + key);
}

// Generate ID unik sederhana
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ── SESSION HELPERS ────────────────────────────

// Simpan session login
function setSession(user) {
  sessionStorage.setItem("jk_user", JSON.stringify(user));
}

// ── KELAS AKTIF ────────────────────────────────

// Simpan kelas yang sedang aktif
function setKelasAktif(kelasId) {
  sessionStorage.setItem("jk_kelasAktif", kelasId);
}

// Ambil kelas yang sedang aktif
function getKelasAktif() {
  return sessionStorage.getItem("jk_kelasAktif");
}

// Hapus kelas aktif (saat logout)
function clearKelasAktif() {
  sessionStorage.removeItem("jk_kelasAktif");
}

// Ambil daftar kelas milik guru yang login
function getKelasByGuru(userId) {
  const user = USERS.find((u) => u.id === userId);
  if (!user || user.role !== "guru") return [];
  return DATA_KELAS.filter((k) => user.kelasIds?.includes(k.id));
}

// Ambil kelas milik siswa yang login
function getKelasSiswa(userId) {
  const user = getMasterUsers().find((u) => u.id === userId);
  if (!user || user.role !== "siswa") return null;
  return getMasterKelas().find((k) => k.id === user.kelasId) || null;
}

// Cek apakah guru punya akses ke kelas tertentu
function guruPunyaAkses(kelasId) {
  const user = getSession();
  if (!user || user.role !== "guru") return false;
  const guruData = USERS.find((u) => u.id === user.id);
  return guruData?.kelasIds?.includes(kelasId) || false;
}

// Ambil session login
function getSession() {
  const raw = sessionStorage.getItem("jk_user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

// Hapus session (logout)
function clearSession() {
  sessionStorage.removeItem("jk_user");
  clearKelasAktif();
}

// Cek apakah sudah login — redirect jika belum
function requireLogin() {
  // Inisialisasi data master ke localStorage jika belum ada
  initDataMaster();

  const user = getSession();
  if (!user) {
    window.location.href = "index.html";
    return null;
  }
  return user;
}

// Cek akses halaman — redirect jika bukan guru
function requireGuru() {
  const user = requireLogin();
  if (!user) return null;
  if (user.role !== "guru") {
    window.location.href = "dashboard.html";
    return null;
  }
  return user;
}

// Cek apakah role adalah guru
function isGuru() {
  const user = getSession();
  return user && user.role === "guru";
}

// ── FORMAT HELPERS ─────────────────────────────

// Format tanggal ke bahasa Indonesia
// Input: '2025-01-15' → Output: 'Rabu, 15 Januari 2025'
function formatTanggal(dateStr, short = false) {
  if (!dateStr) return "-";
  const date = new Date(dateStr + "T00:00:00");
  const hari = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const bulan = [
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
  if (short) {
    return `${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`;
  }
  return `${hari[date.getDay()]}, ${date.getDate()} ${bulan[date.getMonth()]} ${date.getFullYear()}`;
}

// Ambil tanggal hari ini format YYYY-MM-DD
function getTodayStr() {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, "0");
  const d = String(today.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Format waktu relatif (misal: "2 jam lalu")
function timeAgo(dateStr) {
  const now = new Date();
  const past = new Date(dateStr);
  const diff = Math.floor((now - past) / 1000);

  if (diff < 60) return "Baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`;
  return formatTanggal(dateStr.split("T")[0], true);
}

// ── TOAST NOTIFICATION ─────────────────────────

// Tampilkan notifikasi toast
// type: 'success' | 'warning' | 'danger' | 'info'
function showToast(title, message = "", type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const icons = {
    success: "✅",
    warning: "⚠️",
    danger: "❌",
    info: "ℹ️",
  };

  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || "ℹ️"}</span>
    <div>
      <div class="toast-title">${title}</div>
      ${message ? `<div class="toast-msg">${message}</div>` : ""}
    </div>
  `;

  container.appendChild(toast);

  // Auto hapus setelah 3 detik
  setTimeout(() => {
    toast.style.animation = "toastIn 0.3s ease reverse";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ── MODAL HELPERS ──────────────────────────────

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("active");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("active");
}

// Tutup modal saat klik overlay
document.addEventListener("click", function (e) {
  if (e.target.classList.contains("modal-overlay")) {
    e.target.classList.remove("active");
  }
});

// ── SIDEBAR HELPERS ────────────────────────────

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  if (sidebar) sidebar.classList.toggle("open");
  if (overlay) overlay.classList.toggle("active");
}

function closeSidebar() {
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebarOverlay");
  if (sidebar) sidebar.classList.remove("open");
  if (overlay) overlay.classList.remove("active");
}

// ── INISIALISASI HALAMAN ───────────────────────

// Dipanggil saat setiap halaman (selain login) dimuat
function initPage(activeMenu) {
  const user = requireLogin();
  if (!user) return;

  // Pastikan kelas aktif sudah dipilih
  const kelasAktif = getKelasAktif();
  if (!kelasAktif) {
    window.location.href = "pilih-kelas.html";
    return;
  }

  // Update badge notifikasi sidebar
  updateSidebarBadges();

  // Isi nama & inisial user di sidebar
  const elNama = document.getElementById("profileNama");
  const elRole = document.getElementById("profileRole");
  const elInisial = document.getElementById("profileInisial");
  if (elNama) elNama.textContent = user.nama;
  if (elRole)
    elRole.textContent = user.role === "guru" ? "👨‍🏫 Guru" : "👨‍🎓 Siswa";
  if (elInisial) elInisial.textContent = user.inisial || user.nama.charAt(0);

  // Update nama kelas di sidebar
  const infoKelas = getInfoKelasAktif();
  const elKelas = document.getElementById("sidebarNamaKelas");
  if (elKelas)
    elKelas.textContent = `${infoKelas.nama} · ${infoKelas.tahunAjaran}`;

  // Tandai menu aktif
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.remove("active");
    if (item.dataset.menu === activeMenu) item.classList.add("active");
  });

  // Tampilkan tanggal di header
  const elDate = document.getElementById("headerDate");
  if (elDate) elDate.textContent = formatTanggal(getTodayStr(), true);

  // Sembunyikan fitur guru jika siswa
  if (user.role === "siswa") {
    document.querySelectorAll(".guru-only").forEach((el) => {
      el.style.display = "none";
    });
  }

  return user;
}

// ── SIDEBAR BADGES ─────────────────────────────
function updateSidebarBadges() {
  const today = getTodayStr();
  const tugas = getData("tugas", []);
  const pengumuman = getData("pengumuman", []);

  // Badge tugas: tugas aktif yang belum lewat deadline
  const tugasAktif = tugas.filter((t) => t.deadline >= today).length;
  const badgeTugas = document.getElementById("badgeTugas");
  if (badgeTugas) {
    if (tugasAktif > 0) {
      badgeTugas.textContent = tugasAktif;
      badgeTugas.style.display = "inline-block";
    } else {
      badgeTugas.style.display = "none";
    }
  }

  // Badge pengumuman: pengumuman minggu ini
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const pengumBaru = pengumuman.filter(
    (p) => new Date(p.createdAt) >= sevenDaysAgo,
  ).length;
  const badgePengumuman = document.getElementById("badgePengumuman");
  if (badgePengumuman) {
    if (pengumBaru > 0) {
      badgePengumuman.textContent = pengumBaru;
      badgePengumuman.style.display = "inline-block";
    } else {
      badgePengumuman.style.display = "none";
    }
  }
}

// ── LOG AKTIVITAS ──────────────────────────────
// Dipanggil dari semua halaman untuk mencatat aktivitas

function addLog(pesan, icon = "📋", color = "blue") {
  const log = getData("logAktivitas", []);
  const user = getSession();
  log.push({
    id: generateId(),
    pesan,
    icon,
    color,
    user: user?.nama || "Unknown",
    role: user?.role || "Unknown",
    waktu: new Date().toISOString(),
  });
  if (log.length > 200) log.splice(0, log.length - 200);
  saveData("logAktivitas", log);
}

// ── LOGOUT GLOBAL ─────────────────────────────
function handleLogout() {
  if (confirm("Yakin ingin keluar?")) {
    clearSession();
    window.location.href = "index.html";
  }
}

// ── SCROLL TO TOP ──────────────────────────────
document.addEventListener("DOMContentLoaded", function () {
  // Buat tombol scroll to top
  const btn = document.createElement("button");
  btn.className = "scroll-top";
  btn.innerHTML = "↑";
  btn.title = "Kembali ke atas";
  btn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(btn);

  // Tampilkan saat scroll ke bawah
  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 300);
  });
});

// Tambahkan di fungsi saveData — catat waktu terakhir edit
function saveDataWithAudit(key, value, aksi = "") {
  // Simpan data utama
  saveData(key, value);

  // Catat audit trail
  const audit = getData("auditTrail", []);
  audit.push({
    id: generateId(),
    key,
    aksi,
    user: getSession()?.nama || "Unknown",
    role: getSession()?.role || "Unknown",
    waktu: new Date().toISOString(),
    // Hash sederhana untuk deteksi manipulasi
    hash: btoa(JSON.stringify(value)).slice(0, 16),
  });
  // Simpan max 200 audit
  if (audit.length > 200) audit.splice(0, audit.length - 200);
  saveData("auditTrail", audit);
}

// ── DATA PER KELAS ─────────────────────────────

// Simpan data dengan key per kelas
function saveDataKelas(key, value) {
  const kelasId = getKelasAktif();
  if (!kelasId) return;
  saveData(`${key}_${kelasId}`, value);
}

// Ambil data dengan key per kelas
function getDataKelas(key, defaultValue = null) {
  const kelasId = getKelasAktif();
  if (!kelasId) return defaultValue;
  return getData(`${key}_${kelasId}`, defaultValue);
}

// ── GANTI KELAS ────────────────────────────────
function gantiKelas() {
  if (
    confirm("Ganti kelas aktif?\nAnda akan diarahkan ke halaman pilih kelas.")
  ) {
    clearKelasAktif();
    window.location.href = "pilih-kelas.html";
  }
}
