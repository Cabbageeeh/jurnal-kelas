/* =============================================
   JURNAL KELAS — jadwal.js
   ============================================= */

const HARI_LIST = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const HARI_MAP = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

// ID jadwal yang akan dihapus
let hapusJadwalId = null;

// View aktif: 'grid' atau 'list'
let viewAktif = "grid";

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = initPage("jadwal");
  if (!user) return;

  // Isi data contoh jika masih kosong
  if (getDataKelas("jadwal", []).length === 0) isiDataContoh();

  renderGridView();
});

// ── DATA CONTOH ───────────────────────────────

function isiDataContoh() {
  const contoh = [
    {
      id: generateId(),
      hari: "Senin",
      mapel: "Matematika",
      jamMulai: "07:00",
      jamSelesai: "08:30",
      guru: "Budi Santoso, S.Pd",
      ruangan: "Ruang 10",
    },
    {
      id: generateId(),
      hari: "Senin",
      mapel: "Bahasa Indonesia",
      jamMulai: "08:30",
      jamSelesai: "10:00",
      guru: "Sari Dewi, S.Pd",
      ruangan: "Ruang 10",
    },
    {
      id: generateId(),
      hari: "Selasa",
      mapel: "Fisika",
      jamMulai: "07:00",
      jamSelesai: "08:30",
      guru: "Hendra, S.Si",
      ruangan: "Lab IPA",
    },
    {
      id: generateId(),
      hari: "Selasa",
      mapel: "Kimia",
      jamMulai: "08:30",
      jamSelesai: "10:00",
      guru: "Rina Wati, S.Si",
      ruangan: "Lab IPA",
    },
    {
      id: generateId(),
      hari: "Rabu",
      mapel: "Bahasa Inggris",
      jamMulai: "07:00",
      jamSelesai: "08:30",
      guru: "Dewi Anggraini, S.Pd",
      ruangan: "Ruang 10",
    },
    {
      id: generateId(),
      hari: "Rabu",
      mapel: "Sejarah",
      jamMulai: "08:30",
      jamSelesai: "10:00",
      guru: "Agus Salim, S.Pd",
      ruangan: "Ruang 10",
    },
    {
      id: generateId(),
      hari: "Kamis",
      mapel: "Biologi",
      jamMulai: "07:00",
      jamSelesai: "08:30",
      guru: "Rina Wati, S.Si",
      ruangan: "Lab IPA",
    },
    {
      id: generateId(),
      hari: "Kamis",
      mapel: "Ekonomi",
      jamMulai: "08:30",
      jamSelesai: "10:00",
      guru: "Tono Susanto, S.E",
      ruangan: "Ruang 10",
    },
    {
      id: generateId(),
      hari: "Jumat",
      mapel: "Pendidikan Agama",
      jamMulai: "07:00",
      jamSelesai: "08:00",
      guru: "Ustadz Malik",
      ruangan: "Ruang 10",
    },
    {
      id: generateId(),
      hari: "Jumat",
      mapel: "Olahraga",
      jamMulai: "08:00",
      jamSelesai: "09:30",
      guru: "Pak Joko, S.Pd",
      ruangan: "Lapangan",
    },
    {
      id: generateId(),
      hari: "Sabtu",
      mapel: "Seni Budaya",
      jamMulai: "07:00",
      jamSelesai: "08:30",
      guru: "Ibu Maya, S.Sn",
      ruangan: "Ruang 10",
    },
    {
      id: generateId(),
      hari: "Sabtu",
      mapel: "Prakarya",
      jamMulai: "08:30",
      jamSelesai: "10:00",
      guru: "Ibu Maya, S.Sn",
      ruangan: "Ruang 10",
    },
  ];
  saveDataKelas("jadwal", contoh);
}

// ── SWITCH VIEW ───────────────────────────────

function switchView(view) {
  viewAktif = view;
  document.getElementById("viewGrid").style.display =
    view === "grid" ? "block" : "none";
  document.getElementById("viewList").style.display =
    view === "list" ? "block" : "none";
  document
    .getElementById("btnGrid")
    .classList.toggle("active", view === "grid");
  document
    .getElementById("btnList")
    .classList.toggle("active", view === "list");

  if (view === "list") renderListView();
  else renderGridView();
}

// ── RENDER GRID MINGGUAN ──────────────────────

function renderGridView() {
  const jadwal = getDataKelas("jadwal", []);
  const user = getSession();
  const isGuru = user && user.role === "guru";
  const hariIni = HARI_MAP[new Date().getDay()];

  // Jam sekarang untuk highlight
  const now = new Date();
  const jamNow = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  const grid = document.getElementById("jadwalGrid");
  grid.innerHTML = HARI_LIST.map((hari) => {
    const jadwalHari = jadwal
      .filter((j) => j.hari === hari)
      .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));

    const isToday = hari === hariIni;

    const kartuList = jadwalHari
      .map((j) => {
        const isNow = isToday && j.jamMulai <= jamNow && jamNow <= j.jamSelesai;

        return `
        <div class="jadwal-card ${isNow ? "now" : ""}">
          <div class="jc-mapel">${j.mapel}</div>
          <div class="jc-jam">⏰ ${j.jamMulai} – ${j.jamSelesai}</div>
          ${j.guru ? `<div class="jc-guru">👤 ${j.guru}</div>` : ""}
          ${j.ruangan ? `<div class="jc-guru">🚪 ${j.ruangan}</div>` : ""}
          ${isNow ? '<span class="badge badge-success" style="margin-top:4px;font-size:0.7rem;">Sedang Berlangsung</span>' : ""}
          ${
            isGuru
              ? `
            <div class="jc-actions">
              <button class="jc-btn" onclick="bukaModalEdit('${j.id}')">✏️ Edit</button>
              <button class="jc-btn del" onclick="bukaModalHapus('${j.id}', '${j.mapel}')">🗑</button>
            </div>`
              : ""
          }
        </div>`;
      })
      .join("");

    return `
      <div class="hari-col">
        <div class="hari-header ${isToday ? "today" : ""}">
          ${hari}${isToday ? " 📍" : ""}
        </div>
        <div class="hari-body">
          ${kartuList}
          ${
            isGuru
              ? `
            <button class="btn-add-jadwal"
              onclick="bukaModalTambahHari('${hari}')">
              + Tambah
            </button>`
              : ""
          }
          ${
            jadwalHari.length === 0 && !isGuru
              ? '<p class="text-xs text-muted text-center" style="padding:10px;">Tidak ada jadwal</p>'
              : ""
          }
        </div>
      </div>`;
  }).join("");
}

// ── RENDER LIST VIEW ──────────────────────────

function renderListView() {
  const jadwal = getDataKelas("jadwal", []);
  const user = getSession();
  const isGuru = user && user.role === "guru";
  const q = (
    document.getElementById("searchJadwal")?.value || ""
  ).toLowerCase();

  const filtered = jadwal
    .filter(
      (j) =>
        !q ||
        j.mapel.toLowerCase().includes(q) ||
        (j.guru || "").toLowerCase().includes(q),
    )
    .sort((a, b) => {
      const hi = HARI_LIST.indexOf(a.hari) - HARI_LIST.indexOf(b.hari);
      return hi !== 0 ? hi : a.jamMulai.localeCompare(b.jamMulai);
    });

  const tbody = document.getElementById("tabelJadwal");
  if (!tbody) return;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="8">
        <div class="empty-state">
          <div class="empty-icon">📅</div>
          <p>Tidak ada jadwal ditemukan</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (j, i) => `
    <tr>
      <td class="text-center text-muted">${i + 1}</td>
      <td><span class="badge badge-info">${j.hari}</span></td>
      <td class="fw-500">${j.mapel}</td>
      <td>${j.jamMulai}</td>
      <td>${j.jamSelesai}</td>
      <td class="text-sm">${j.guru || "-"}</td>
      <td class="text-sm">${j.ruangan || "-"}</td>
      ${
        isGuru
          ? `
        <td>
          <div style="display:flex; gap:6px;">
            <button class="btn-icon" onclick="bukaModalEdit('${j.id}')"
              title="Edit">✏️</button>
            <button class="btn-icon danger"
              onclick="bukaModalHapus('${j.id}','${j.mapel}')"
              title="Hapus">🗑️</button>
          </div>
        </td>`
          : "<td>-</td>"
      }
    </tr>
  `,
    )
    .join("");
}

// ── MODAL TAMBAH / EDIT ───────────────────────

function bukaModalTambah() {
  resetFormJadwal();
  document.getElementById("modalJadwalTitle").textContent = "Tambah Jadwal";
  openModal("modalJadwal");
}

function bukaModalTambahHari(hari) {
  resetFormJadwal();
  document.getElementById("inputHari").value = hari;
  document.getElementById("modalJadwalTitle").textContent =
    `Tambah Jadwal — ${hari}`;
  openModal("modalJadwal");
}

function bukaModalEdit(id) {
  const jadwal = getDataKelas("jadwal", []);
  const item = jadwal.find((j) => j.id === id);
  if (!item) return;

  document.getElementById("modalJadwalTitle").textContent = "Edit Jadwal";
  document.getElementById("editJadwalId").value = item.id;
  document.getElementById("inputHari").value = item.hari;
  document.getElementById("inputMapel").value = item.mapel;
  document.getElementById("inputJamMulai").value = item.jamMulai;
  document.getElementById("inputJamSelesai").value = item.jamSelesai;
  document.getElementById("inputGuru").value = item.guru || "";
  document.getElementById("inputRuangan").value = item.ruangan || "";

  openModal("modalJadwal");
}

function resetFormJadwal() {
  document.getElementById("editJadwalId").value = "";
  document.getElementById("inputHari").value = "";
  document.getElementById("inputMapel").value = "";
  document.getElementById("inputJamMulai").value = "";
  document.getElementById("inputJamSelesai").value = "";
  document.getElementById("inputGuru").value = "";
  document.getElementById("inputRuangan").value = "";
}

// ── SIMPAN JADWAL (Create & Update) ──────────

function simpanJadwal() {
  const id = document.getElementById("editJadwalId").value;
  const hari = document.getElementById("inputHari").value.trim();
  const mapel = document.getElementById("inputMapel").value.trim();
  const jamMulai = document.getElementById("inputJamMulai").value;
  const jamSelesai = document.getElementById("inputJamSelesai").value;
  const guru = document.getElementById("inputGuru").value.trim();
  const ruangan = document.getElementById("inputRuangan").value.trim();

  // Validasi
  if (!hari || !mapel || !jamMulai || !jamSelesai) {
    showToast("Gagal", "Hari, mata pelajaran, dan jam wajib diisi.", "danger");
    return;
  }

  if (jamMulai >= jamSelesai) {
    showToast(
      "Gagal",
      "Jam mulai harus lebih awal dari jam selesai.",
      "danger",
    );
    return;
  }

  const jadwal = getDataKelas("jadwal", []);

  if (id) {
    // UPDATE
    const idx = jadwal.findIndex((j) => j.id === id);
    if (idx !== -1) {
      jadwal[idx] = { id, hari, mapel, jamMulai, jamSelesai, guru, ruangan };
      showToast("Berhasil", `Jadwal ${mapel} berhasil diperbarui.`, "success");
      addLog(`Jadwal diperbarui: ${mapel} — ${hari}`, "📅", "blue");
    }
  } else {
    // CREATE
    jadwal.push({
      id: generateId(),
      hari,
      mapel,
      jamMulai,
      jamSelesai,
      guru,
      ruangan,
    });
    showToast("Berhasil", `Jadwal ${mapel} berhasil ditambahkan.`, "success");
    addLog(`Jadwal baru: ${mapel} — ${hari} ${jamMulai}`, "📅", "blue");
  }

  saveDataKelas("jadwal", jadwal);
  closeModal("modalJadwal");

  // Re-render view yang aktif
  if (viewAktif === "grid") renderGridView();
  else renderListView();
}

// ── HAPUS JADWAL ──────────────────────────────

function bukaModalHapus(id, namaMapel) {
  hapusJadwalId = id;
  document.getElementById("namaJadwalHapus").textContent = namaMapel;
  openModal("modalHapusJadwal");
}

function konfirmasiHapus() {
  if (!hapusJadwalId) return;

  const jadwal = getDataKelas("jadwal", []);
  const item = jadwal.find((j) => j.id === hapusJadwalId);
  const updated = jadwal.filter((j) => j.id !== hapusJadwalId);

  saveDataKelas("jadwal", updated);
  addLog(`Jadwal dihapus: ${item?.mapel || ""}`, "🗑️", "red");
  showToast("Dihapus", `Jadwal berhasil dihapus.`, "warning");

  closeModal("modalHapusJadwal");
  hapusJadwalId = null;

  if (viewAktif === "grid") renderGridView();
  else renderListView();
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }
