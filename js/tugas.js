/* =============================================
   JURNAL KELAS — tugas.js
   ============================================= */

let tabAktif = "daftar";
let hapusTugasId = null;

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = initPage("tugas");
  if (!user) return;

  // Set tanggal default
  const today = getTodayStr();
  document.getElementById("inputTugasTglDibuat").value = today;

  // Batas deadline minimal besok
  const besok = new Date();
  besok.setDate(besok.getDate() + 1);
  document.getElementById("inputTugasDeadline").value = besok
    .toISOString()
    .split("T")[0];

  // Isi data contoh jika kosong
  if (getDataKelas("tugas", []).length === 0) isiDataContoh();

  isiFilterMapel();
  renderDaftarTugas();
});

// ── DATA CONTOH ───────────────────────────────

function isiDataContoh() {
  const today = getTodayStr();
  const d1 = new Date();
  d1.setDate(d1.getDate() + 3);
  const d2 = new Date();
  d2.setDate(d2.getDate() + 7);
  const d3 = new Date();
  d3.setDate(d3.getDate() - 2);

  const contoh = [
    {
      id: generateId(),
      mapel: "Matematika",
      judul: "Latihan Soal Persamaan Kuadrat",
      deskripsi:
        "Kerjakan soal latihan halaman 45–47 pada buku paket. Tulis langkah penyelesaian secara lengkap.",
      jenis: "individu",
      tglDibuat: today,
      deadline: d1.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      mapel: "Bahasa Indonesia",
      judul: "Menulis Teks Eksposisi",
      deskripsi:
        "Buatlah teks eksposisi dengan tema bebas minimal 3 paragraf. Perhatikan struktur teks: tesis, argumen, dan penegasan ulang.",
      jenis: "individu",
      tglDibuat: today,
      deadline: d2.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      mapel: "Fisika",
      judul: "Laporan Praktikum Gerak Lurus",
      deskripsi:
        "Buat laporan hasil praktikum gerak lurus beraturan dan gerak lurus berubah beraturan secara kelompok.",
      jenis: "kelompok",
      tglDibuat: today,
      deadline: d3.toISOString().split("T")[0],
      createdAt: new Date().toISOString(),
    },
  ];

  // Buat data pengumpulan awal
  const pengumpulan = {};
  contoh.forEach((t) => {
    pengumpulan[t.id] = {};
    getDataSiswaAktif().forEach((s) => {
      pengumpulan[t.id][s.id] = {
        status: "belum",
        waktu: null,
      };
    });
    // Simulasikan beberapa sudah terkumpul
    const siswaIds = getDataSiswaAktif().map((s) => s.id);
    [siswaIds[0], siswaIds[1], siswaIds[2]].forEach((sid) => {
      pengumpulan[t.id][sid] = {
        status: "terkumpul",
        waktu: new Date().toISOString(),
      };
    });
  });

  saveDataKelas("tugas", contoh);
  saveDataKelas("pengumpulan", pengumpulan);
}

// ── FILTER MAPEL ──────────────────────────────

function isiFilterMapel() {
  const tugas = getDataKelas("tugas", []);
  const mapels = [...new Set(tugas.map((t) => t.mapel))].sort();

  const sel = document.getElementById("filterMapel");
  if (!sel) return;
  sel.innerHTML =
    '<option value="">📚 Semua Mapel</option>' +
    mapels.map((m) => `<option value="${m}">${m}</option>`).join("");

  // Isi juga datalist untuk input mapel di form
  const dl = document.getElementById("listMapel");
  if (dl) dl.innerHTML = mapels.map((m) => `<option value="${m}">`).join("");
}

// ── SWITCH TAB ────────────────────────────────

function switchTab(tab) {
  tabAktif = tab;
  document.getElementById("view-daftar").style.display =
    tab === "daftar" ? "block" : "none";
  document.getElementById("view-pengumpulan").style.display =
    tab === "pengumpulan" ? "block" : "none";
  document
    .getElementById("tab-daftar")
    .classList.toggle("active", tab === "daftar");
  document
    .getElementById("tab-pengumpulan")
    .classList.toggle("active", tab === "pengumpulan");

  if (tab === "pengumpulan") isiSelectTugas();
}

// ── RENDER DAFTAR TUGAS ───────────────────────

function renderDaftarTugas() {
  const tugas = getDataKelas("tugas", []);
  const pengumpulan = getDataKelas("pengumpulan", {});
  const today = getTodayStr();
  const user = getSession();
  const isGuru = user?.role === "guru";

  const filterMapel = document.getElementById("filterMapel")?.value || "";
  const filterStatus = document.getElementById("filterStatus")?.value || "";

  let data = tugas
    .filter((t) => !filterMapel || t.mapel === filterMapel)
    .filter((t) => {
      if (!filterStatus) return true;
      if (filterStatus === "aktif") return t.deadline >= today;
      if (filterStatus === "lewat") return t.deadline < today;
      return true;
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const grid = document.getElementById("tugasGrid");

  if (data.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;">
        <div class="empty-state">
          <div class="empty-icon">📝</div>
          <p>Belum ada tugas</p>
          ${
            isGuru
              ? `<button class="btn btn-primary"
            style="margin-top:16px;"
            onclick="bukaModalTambahTugas()">➕ Buat Tugas</button>`
              : ""
          }
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = data
    .map((t) => {
      const sisaHari = Math.ceil(
        (new Date(t.deadline) - new Date(today)) / 86400000,
      );
      const cardClass =
        sisaHari < 0 ? "lewat" : sisaHari <= 3 ? "dekat" : "normal";

      // Hitung progress pengumpulan
      const pData = pengumpulan[t.id] || {};
      const terkumpul = Object.values(pData).filter(
        (p) => p.status === "terkumpul",
      ).length;
      const total = getDataSiswaAktif().length;
      const persen = total > 0 ? Math.round((terkumpul / total) * 100) : 0;

      const deadlineLabel =
        sisaHari < 0
          ? `<span class="text-danger">⌛ Lewat ${Math.abs(sisaHari)} hari</span>`
          : sisaHari === 0
            ? `<span class="text-danger">⚠️ Hari ini!</span>`
            : sisaHari === 1
              ? `<span class="text-warning">⚠️ Besok</span>`
              : `<span>${sisaHari} hari lagi</span>`;

      return `
      <div class="tugas-card ${cardClass}">
        <div class="tc-header">
          <div class="tc-mapel">${t.mapel}</div>
          <div class="tc-judul">${t.judul}</div>
        </div>
        <div class="tc-body">
          <div class="tc-deskripsi">${t.deskripsi || "Tidak ada deskripsi."}</div>
          <div class="tc-meta">
            <div class="tc-meta-item">
              📅 <span>Deadline: ${formatTanggal(t.deadline, true)}</span>
            </div>
            <div class="tc-meta-item">
              ⏰ ${deadlineLabel}
            </div>
            <div class="tc-meta-item">
              ${t.jenis === "kelompok" ? "👥 Kelompok" : "👤 Individu"}
            </div>
          </div>
          <!-- Progress bar (hanya guru) -->
          ${
            isGuru
              ? `
            <div style="margin-top:12px;">
              <div class="flex-between" style="margin-bottom:4px;">
                <span class="text-xs text-muted">Pengumpulan</span>
                <span class="text-xs fw-600">${terkumpul}/${total}</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" style="width:${persen}%"></div>
              </div>
            </div>`
              : ""
          }
        </div>
        <div class="tc-footer">
          <button class="btn btn-ghost btn-sm"
            onclick="lihatDetail('${t.id}')">
            🔍 Detail
          </button>
          ${
            isGuru
              ? `
  <div style="display:flex; gap:6px;">
    <button class="btn btn-outline btn-sm"
      onclick="bukaModalEditTugas('${t.id}')">✏️ Edit</button>
    <button class="btn-icon danger"
      onclick="bukaHapusTugas('${t.id}','${t.judul.replace(/'/g, "\\'")}')">
      🗑️</button>
  </div>`
              : buatTombolSiswa(t, user)
          }
        </div>
      </div>`;
    })
    .join("");
}

// ── TOMBOL KUMPULKAN (untuk siswa) ───────────

function buatTombolSiswa(t, user) {
  const today = getTodayStr();
  const siswaId = getSiswaIdByUser(user);
  if (!siswaId) return "";

  const pengumpulan = getDataKelas("pengumpulan", {});
  const pData = pengumpulan[t.id] || {};
  const statusSaya = pData[siswaId]?.status || "belum";
  const lewat = t.deadline < today;

  if (statusSaya === "terkumpul") {
    return `
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="badge badge-success">✅ Sudah Dikonfirmasi</span>
        <button class="btn btn-ghost btn-sm"
          onclick="batalKumpulkan('${t.id}')">Batal</button>
      </div>`;
  }

  if (statusSaya === "terlambat") {
    return `
      <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
        <span class="badge badge-warning">⌛ Konfirmasi Terlambat</span>
        <button class="btn btn-ghost btn-sm"
          onclick="batalKumpulkan('${t.id}')">Batal</button>
      </div>`;
  }

  return `
    <button class="btn ${lewat ? "btn-warning" : "btn-primary"} btn-sm"
      onclick="kumpulkanTugas('${t.id}')">
      ${lewat ? "⌛ Konfirmasi (Terlambat)" : "📤 Konfirmasi Selesai"}
    </button>`;
}

// ── KUMPULKAN TUGAS (oleh siswa) ──────────────

function kumpulkanTugas(tugasId) {
  const user = getSession();
  const siswaId = getSiswaIdByUser(user);
  if (!siswaId) {
    showToast("Gagal", "Data siswa tidak ditemukan.", "danger");
    return;
  }

  const today = getTodayStr();
  const tugas = getDataKelas("tugas", []).find((t) => t.id === tugasId);
  const lewat = tugas?.deadline < today;
  const status = lewat ? "terlambat" : "terkumpul";

  const pengumpulan = getDataKelas("pengumpulan", {});
  if (!pengumpulan[tugasId]) pengumpulan[tugasId] = {};
  pengumpulan[tugasId][siswaId] = {
    status,
    waktu: new Date().toISOString(),
  };

  saveDataKelas("pengumpulan", pengumpulan);
  addLog(`${user.nama} mengumpulkan: ${tugas?.judul}`, "📤", "green");
  showToast(
    lewat ? "Dikumpulkan (Terlambat)" : "Berhasil Dikumpulkan",
    lewat
      ? "Tugas dikumpulkan melewati deadline."
      : "Tugas berhasil dikumpulkan tepat waktu.",
    lewat ? "warning" : "success",
  );

  renderDaftarTugas();
}

function batalKumpulkan(tugasId) {
  if (!confirm("Batalkan pengumpulan tugas ini?")) return;

  const user = getSession();
  const siswaId = getSiswaIdByUser(user);
  if (!siswaId) return;

  const pengumpulan = getDataKelas("pengumpulan", {});
  if (pengumpulan[tugasId]?.[siswaId]) {
    pengumpulan[tugasId][siswaId] = { status: "belum", waktu: null };
  }

  saveDataKelas("pengumpulan", pengumpulan);
  showToast("Dibatalkan", "Pengumpulan tugas dibatalkan.", "warning");
  renderDaftarTugas();
}

// ── HELPER: Cari siswaId berdasarkan user login ──

function getSiswaIdByUser(user) {
  if (!user || user.role !== "siswa") return null;
  const siswa = getDataSiswaAktif().find((s) => s.username === user.username);
  return siswa?.id || null;
}

// ── DETAIL TUGAS ──────────────────────────────

function lihatDetail(id) {
  const tugas = getDataKelas("tugas", []);
  const t = tugas.find((t) => t.id === id);
  if (!t) return;

  const pengumpulan = getDataKelas("pengumpulan", {});
  const pData = pengumpulan[id] || {};
  const terkumpul = Object.values(pData).filter(
    (p) => p.status === "terkumpul",
  ).length;

  document.getElementById("detailTugasJudul").textContent = t.judul;
  document.getElementById("detailTugasBody").innerHTML = `
    <div style="display:flex; flex-direction:column; gap:14px;">
      <div class="flex-between">
        <span class="text-muted text-sm">Mata Pelajaran</span>
        <span class="fw-600">${t.mapel}</span>
      </div>
      <div class="flex-between">
        <span class="text-muted text-sm">Jenis</span>
        <span>${t.jenis === "kelompok" ? "👥 Kelompok" : "👤 Individu"}</span>
      </div>
      <div class="flex-between">
        <span class="text-muted text-sm">Dibuat</span>
        <span>${formatTanggal(t.tglDibuat, true)}</span>
      </div>
      <div class="flex-between">
        <span class="text-muted text-sm">Deadline</span>
        <span class="fw-600">${formatTanggal(t.deadline, true)}</span>
      </div>
      <hr class="divider" />
      <div>
        <div class="text-sm fw-600 mb-1">📋 Deskripsi / Instruksi</div>
        <p class="text-sm">${t.deskripsi || "Tidak ada deskripsi."}</p>
      </div>
      <div>
        <div class="text-sm fw-600 mb-1">
          📥 Pengumpulan: ${terkumpul}/${getDataSiswaAktif().length} siswa
        </div>
        <div class="progress-bar" style="height:8px;">
          <div class="progress-fill"
            style="width:${Math.round((terkumpul / getDataSiswaAktif().length) * 100)}%">
          </div>
        </div>
      </div>
    </div>`;

  openModal("modalDetailTugas");
}

// ── PENGUMPULAN TAB ───────────────────────────

function isiSelectTugas() {
  const tugas = getDataKelas("tugas", []);
  const sel = document.getElementById("selectTugasPengumpulan");
  if (!sel) return;

  sel.innerHTML =
    '<option value="">-- Pilih Tugas --</option>' +
    tugas
      .map((t) => `<option value="${t.id}">${t.mapel} — ${t.judul}</option>`)
      .join("");
}

function renderPengumpulan() {
  const tugasId = document.getElementById("selectTugasPengumpulan").value;
  const body = document.getElementById("bodyPengumpulan");
  const isGuru = getSession()?.role === "guru";

  if (!tugasId) {
    body.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📥</div>
        <p>Pilih tugas untuk melihat status pengumpulan</p>
      </div>`;
    return;
  }

  const pengumpulan = getDataKelas("pengumpulan", {});
  const pData = pengumpulan[tugasId] || {};
  const tugas = getDataKelas("tugas", []).find((t) => t.id === tugasId);
  const today = getTodayStr();

  // Statistik
  const terkumpul = Object.values(pData).filter(
    (p) => p.status === "terkumpul",
  ).length;
  const terlambat = Object.values(pData).filter(
    (p) => p.status === "terlambat",
  ).length;
  const belum = getDataSiswaAktif().length - terkumpul - terlambat;

  body.innerHTML = `
    <div style="display:flex; gap:10px; margin-bottom:18px; flex-wrap:wrap;">
      <div class="rekap-card" style="flex:1; min-width:80px; text-align:center;
        background:#D1FAE5; border-radius:8px; padding:12px;">
        <div style="font-size:1.4rem; font-weight:700;
          color:var(--success);">${terkumpul}</div>
        <div class="text-xs text-muted">Terkumpul</div>
      </div>
      <div class="rekap-card" style="flex:1; min-width:80px; text-align:center;
        background:#FEF3C7; border-radius:8px; padding:12px;">
        <div style="font-size:1.4rem; font-weight:700;
          color:var(--warning);">${terlambat}</div>
        <div class="text-xs text-muted">Terlambat</div>
      </div>
      <div class="rekap-card" style="flex:1; min-width:80px; text-align:center;
        background:#F3F4F6; border-radius:8px; padding:12px;">
        <div style="font-size:1.4rem; font-weight:700;
          color:var(--gray-500);">${belum}</div>
        <div class="text-xs text-muted">Belum</div>
      </div>
    </div>
    <div class="pengumpulan-list">
      ${getDataSiswaAktif()
        .map((s) => {
          const p = pData[s.id] || { status: "belum", waktu: null };
          const inisial = s.nama
            .split(" ")
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
          const waktuLabel = p.waktu
            ? `<div class="pi-waktu">${timeAgo(p.waktu)}</div>`
            : "";

          return `
          <div class="pengumpulan-item">
            <div class="pi-siswa">
              <div class="pi-avatar">${inisial}</div>
              <div>
                <div class="pi-nama">${s.nama}</div>
                ${waktuLabel}
              </div>
            </div>
            ${
              isGuru
                ? `
              <div class="status-toggle">
                ${buatStatusTglBtn(tugasId, s.id, "terkumpul", "✅ Terkumpul", p.status)}
                ${buatStatusTglBtn(tugasId, s.id, "terlambat", "⌛ Terlambat", p.status)}
                ${buatStatusTglBtn(tugasId, s.id, "belum", "— Belum", p.status)}
              </div>`
                : `
              <span class="badge ${
                p.status === "terkumpul"
                  ? "badge-success"
                  : p.status === "terlambat"
                    ? "badge-warning"
                    : "badge-gray"
              }">
                ${
                  p.status === "terkumpul"
                    ? "✅ Terkumpul"
                    : p.status === "terlambat"
                      ? "⌛ Terlambat"
                      : "— Belum"
                }
              </span>`
            }
          </div>`;
        })
        .join("")}
    </div>`;
}

function buatStatusTglBtn(tugasId, siswaId, status, label, statusAktif) {
  const isActive = statusAktif === status ? "active" : "";
  return `
    <button class="st-btn ${status} ${isActive}"
      onclick="setStatusPengumpulan('${tugasId}','${siswaId}','${status}')">
      ${label}
    </button>`;
}

function setStatusPengumpulan(tugasId, siswaId, status) {
  const pengumpulan = getDataKelas("pengumpulan", {});
  if (!pengumpulan[tugasId]) pengumpulan[tugasId] = {};
  pengumpulan[tugasId][siswaId] = {
    status,
    waktu: status !== "belum" ? new Date().toISOString() : null,
  };
  saveDataKelas("pengumpulan", pengumpulan);

  const siswa = getDataSiswaAktif().find((s) => s.id === siswaId);
  addLog(`Pengumpulan ${siswa?.nama}: ${status}`, "📥", "green");

  renderPengumpulan();
  renderDaftarTugas();
}

// ── MODAL TAMBAH / EDIT TUGAS ─────────────────

function bukaModalTambahTugas() {
  resetFormTugas();
  document.getElementById("modalTugasTitle").textContent = "Buat Tugas Baru";
  const besok = new Date();
  besok.setDate(besok.getDate() + 1);
  document.getElementById("inputTugasDeadline").value = besok
    .toISOString()
    .split("T")[0];
  document.getElementById("inputTugasTglDibuat").value = getTodayStr();
  openModal("modalTugas");
}

function bukaModalEditTugas(id) {
  const tugas = getDataKelas("tugas", []);
  const t = tugas.find((t) => t.id === id);
  if (!t) return;

  document.getElementById("modalTugasTitle").textContent = "Edit Tugas";
  document.getElementById("editTugasId").value = t.id;
  document.getElementById("inputTugasMapel").value = t.mapel;
  document.getElementById("inputTugasJudul").value = t.judul;
  document.getElementById("inputTugasDeskripsi").value = t.deskripsi || "";
  document.getElementById("inputJenisTugas").value = t.jenis;
  document.getElementById("inputTugasTglDibuat").value = t.tglDibuat;
  document.getElementById("inputTugasDeadline").value = t.deadline;

  openModal("modalTugas");
}

function resetFormTugas() {
  document.getElementById("editTugasId").value = "";
  document.getElementById("inputTugasMapel").value = "";
  document.getElementById("inputTugasJudul").value = "";
  document.getElementById("inputTugasDeskripsi").value = "";
  document.getElementById("inputJenisTugas").value = "individu";
}

// ── SIMPAN TUGAS ──────────────────────────────

function simpanTugas() {
  const id = document.getElementById("editTugasId").value;
  const mapel = document.getElementById("inputTugasMapel").value.trim();
  const judul = document.getElementById("inputTugasJudul").value.trim();
  const deskripsi = document.getElementById("inputTugasDeskripsi").value.trim();
  const jenis = document.getElementById("inputJenisTugas").value;
  const tglDibuat = document.getElementById("inputTugasTglDibuat").value;
  const deadline = document.getElementById("inputTugasDeadline").value;

  if (!mapel || !judul || !deadline) {
    showToast(
      "Gagal",
      "Mata pelajaran, judul, dan deadline wajib diisi.",
      "danger",
    );
    return;
  }

  const tugas = getDataKelas("tugas", []);

  if (id) {
    const idx = tugas.findIndex((t) => t.id === id);
    if (idx !== -1) {
      tugas[idx] = {
        ...tugas[idx],
        mapel,
        judul,
        deskripsi,
        jenis,
        tglDibuat,
        deadline,
      };
      showToast("Berhasil", "Tugas berhasil diperbarui.", "success");
      addLog(`Tugas diperbarui: ${judul}`, "📝", "blue");
    }
  } else {
    const newId = generateId();
    tugas.push({
      id: newId,
      mapel,
      judul,
      deskripsi,
      jenis,
      tglDibuat,
      deadline,
      createdAt: new Date().toISOString(),
    });

    // Inisialisasi data pengumpulan untuk tugas baru
    const pengumpulan = getDataKelas("pengumpulan", {});
    pengumpulan[newId] = {};
    getDataSiswaAktif().forEach((s) => {
      pengumpulan[newId][s.id] = { status: "belum", waktu: null };
    });
    saveDataKelas("pengumpulan", pengumpulan);

    showToast("Berhasil", "Tugas baru berhasil dibuat.", "success");
    addLog(`Tugas baru: ${judul} — ${mapel}`, "📝", "yellow");
  }

  saveDataKelasWithAudit("tugas", tugas, "Simpan Tugas");
  isiFilterMapel();
  closeModal("modalTugas");
  renderDaftarTugas();
}

// ── HAPUS TUGAS ───────────────────────────────

function bukaHapusTugas(id, judul) {
  hapusTugasId = id;
  document.getElementById("judulHapusTugas").textContent = judul;
  openModal("modalHapusTugas");
}

function konfirmasiHapusTugas() {
  if (!hapusTugasId) return;

  const tugas = getDataKelas("tugas", []);
  const item = tugas.find((t) => t.id === hapusTugasId);
  const updated = tugas.filter((t) => t.id !== hapusTugasId);

  // Hapus juga data pengumpulan
  const pengumpulan = getDataKelas("pengumpulan", {});
  delete pengumpulan[hapusTugasId];

  saveDataKelas("tugas", updated);
  saveDataKelas("pengumpulan", pengumpulan);
  addLog(`Tugas dihapus: ${item?.judul || ""}`, "🗑️", "red");
  showToast("Dihapus", "Tugas berhasil dihapus.", "warning");

  closeModal("modalHapusTugas");
  hapusTugasId = null;
  isiFilterMapel();
  renderDaftarTugas();
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }
