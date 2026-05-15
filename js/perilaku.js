/* =============================================
   JURNAL KELAS — perilaku.js
   ============================================= */

let tipeAktif = "";
let hapusCatatanId = null;

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = requireGuru();
  if (!user) return;

  // Set tanggal default
  document.getElementById("inputTanggalCatatan").value = getTodayStr();

  // Isi dropdown siswa
  isiDropdownSiswa();

  // Isi data contoh jika kosong
  if (getDataKelas("perilaku", []).length === 0) isiDataContoh();

  renderCatatan();
  updateStat();
});

// ── ISI DROPDOWN SISWA ────────────────────────

function isiDropdownSiswa() {
  const optHtml = getDataSiswaAktif()
    .map((s) => `<option value="${s.id}">${s.nama}</option>`)
    .join("");

  // Dropdown form tambah
  const selSiswa = document.getElementById("inputSiswa");
  if (selSiswa)
    selSiswa.innerHTML =
      '<option value="">-- Pilih Siswa --</option>' + optHtml;

  // Dropdown filter
  const selFilter = document.getElementById("filterSiswa");
  if (selFilter)
    selFilter.innerHTML = '<option value="">👥 Semua Siswa</option>' + optHtml;
}

// ── DATA CONTOH ───────────────────────────────

function isiDataContoh() {
  const contoh = [
    {
      id: generateId(),
      siswaId: "s1",
      namaSiswa: "Andi Pratama",
      tipe: "positif",
      catatan:
        "Aktif bertanya dan menjawab pertanyaan guru selama pelajaran Matematika.",
      tindakLanjut: "Diberikan pujian di depan kelas.",
      tanggal: getTodayStr(),
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      siswaId: "s3",
      namaSiswa: "Budi Kurniawan",
      tipe: "negatif",
      catatan: "Terlambat masuk kelas 15 menit tanpa keterangan yang jelas.",
      tindakLanjut: "Diberikan teguran lisan dan dicatat di buku piket.",
      tanggal: getTodayStr(),
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      siswaId: "s2",
      namaSiswa: "Siti Rahayu",
      tipe: "prestasi",
      catatan: "Meraih juara 1 lomba olimpiade Matematika tingkat kabupaten.",
      tindakLanjut: "Diberikan sertifikat penghargaan dari sekolah.",
      tanggal: getTodayStr(),
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      siswaId: "s5",
      namaSiswa: "Eko Prasetyo",
      tipe: "negatif",
      catatan:
        "Tidak mengumpulkan tugas Bahasa Indonesia selama 2 minggu berturut-turut.",
      tindakLanjut: "Orang tua dihubungi via telepon untuk koordinasi.",
      tanggal: getTodayStr(),
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      siswaId: "s4",
      namaSiswa: "Dewi Lestari",
      tipe: "positif",
      catatan:
        "Membantu teman yang kesulitan memahami materi pelajaran Fisika.",
      tindakLanjut: "",
      tanggal: getTodayStr(),
      createdAt: new Date().toISOString(),
    },
  ];
  saveDataKelas("perilaku", contoh);
}

// ── PILIH TIPE ────────────────────────────────

function pilihTipe(tipe) {
  tipeAktif = tipe;
  document.getElementById("inputTipe").value = tipe;

  document.querySelectorAll(".tipe-btn").forEach((btn) => {
    btn.classList.remove("active");
    if (btn.dataset.tipe === tipe) btn.classList.add("active");
  });
}

// ── RENDER CATATAN ────────────────────────────

function renderCatatan() {
  const semua = getDataKelas("perilaku", []);
  const filterSiswa = document.getElementById("filterSiswa")?.value || "";
  const filterTipe = document.getElementById("filterTipe")?.value || "";
  const filterTgl = document.getElementById("filterTanggal")?.value || "";

  let data = semua
    .filter((c) => !filterSiswa || c.siswaId === filterSiswa)
    .filter((c) => !filterTipe || c.tipe === filterTipe)
    .filter((c) => !filterTgl || c.tanggal === filterTgl)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const el = document.getElementById("catatanList");
  const isGuru = getSession()?.role === "guru";

  if (data.length === 0) {
    el.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <p>Belum ada catatan perilaku</p>
      </div>`;
    return;
  }

  el.innerHTML = data.map((c) => buatKartuCatatan(c, isGuru)).join("");
}

// ── BUAT KARTU CATATAN ────────────────────────

function buatKartuCatatan(c, isGuru) {
  const tipeMap = {
    positif: { icon: "😊", label: "Positif", badgeClass: "badge-success" },
    negatif: { icon: "😟", label: "Negatif", badgeClass: "badge-danger" },
    netral: { icon: "😐", label: "Netral", badgeClass: "badge-info" },
    prestasi: { icon: "🏆", label: "Prestasi", badgeClass: "badge-warning" },
  };

  const tipe = tipeMap[c.tipe] || {
    icon: "📋",
    label: c.tipe,
    badgeClass: "badge-gray",
  };
  const inisial = c.namaSiswa
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return `
    <div class="catatan-card ${c.tipe}">
      <div class="cc-header">
        <div class="cc-siswa">
          <div class="cc-avatar">${inisial}</div>
          <div>
            <div class="cc-nama">${c.namaSiswa}</div>
            <div class="cc-nis">
              ${getDataSiswaAktif().find((s) => s.id === c.siswaId)?.nis || ""}
            </div>
          </div>
        </div>
        <span class="badge ${tipe.badgeClass}">
          ${tipe.icon} ${tipe.label}
        </span>
      </div>
      <div class="cc-body">
        <p class="cc-catatan">${c.catatan}</p>
        ${
          c.tindakLanjut
            ? `
          <div style="margin-top:8px; padding:8px 12px;
            background:var(--gray-50); border-radius:6px;
            font-size:0.8rem; color:var(--gray-600);">
            <strong>Tindak lanjut:</strong> ${c.tindakLanjut}
          </div>`
            : ""
        }
      </div>
      <div class="cc-footer">
        <div class="cc-meta">
          <span>📅 ${formatTanggal(c.tanggal, true)}</span>
        </div>
        ${
          isGuru
            ? `
          <div style="display:flex; gap:6px;">
            <button class="btn-icon"
              onclick="bukaEdit('${c.id}')"
              title="Edit">✏️</button>
            <button class="btn-icon danger"
              onclick="bukaHapus('${c.id}')"
              title="Hapus">🗑️</button>
          </div>`
            : ""
        }
      </div>
    </div>`;
}

// ── UPDATE STATISTIK ──────────────────────────

function updateStat() {
  const semua = getDataKelas("perilaku", []);
  document.getElementById("statPositif").textContent = semua.filter(
    (c) => c.tipe === "positif",
  ).length;
  document.getElementById("statNegatif").textContent = semua.filter(
    (c) => c.tipe === "negatif",
  ).length;
  document.getElementById("statPrestasi").textContent = semua.filter(
    (c) => c.tipe === "prestasi",
  ).length;
  document.getElementById("statNetral").textContent = semua.filter(
    (c) => c.tipe === "netral",
  ).length;
}

// ── SIMPAN CATATAN ────────────────────────────

function simpanCatatan() {
  const id = document.getElementById("editCatatanId").value;
  const siswaId = document.getElementById("inputSiswa").value;
  const tanggal = document.getElementById("inputTanggalCatatan").value;
  const tipe = document.getElementById("inputTipe").value;
  const catatan = document.getElementById("inputCatatan").value.trim();
  const tindakLanjut = document
    .getElementById("inputTindakLanjut")
    .value.trim();

  // Validasi
  if (!siswaId || !tanggal || !tipe || !catatan) {
    showToast(
      "Gagal",
      "Siswa, tanggal, tipe, dan catatan wajib diisi.",
      "danger",
    );
    return;
  }

  const siswa = getDataSiswaAktif().find((s) => s.id === siswaId);
  const namaSiswa = siswa?.nama || "";
  const semua = getDataKelas("perilaku", []);

  if (id) {
    // UPDATE
    const idx = semua.findIndex((c) => c.id === id);
    if (idx !== -1) {
      semua[idx] = {
        ...semua[idx],
        siswaId,
        namaSiswa,
        tipe,
        catatan,
        tindakLanjut,
        tanggal,
      };
      showToast("Berhasil", "Catatan berhasil diperbarui.", "success");
      addLog(`Catatan perilaku diperbarui: ${namaSiswa}`, "⭐", "blue");
    }
  } else {
    // CREATE
    semua.push({
      id: generateId(),
      siswaId,
      namaSiswa,
      tipe,
      catatan,
      tindakLanjut,
      tanggal,
      createdAt: new Date().toISOString(),
    });
    showToast("Berhasil", `Catatan perilaku ${namaSiswa} disimpan.`, "success");
    addLog(`Catatan perilaku baru: ${namaSiswa} (${tipe})`, "⭐", "yellow");
  }

  saveDataKelasWithAudit("perilaku", semua, "Simpan Catatan Perilaku");
  resetFormCatatan();
  renderCatatan();
  updateStat();
}

// ── EDIT ──────────────────────────────────────

function bukaEdit(id) {
  const semua = getDataKelas("perilaku", []);
  const item = semua.find((c) => c.id === id);
  if (!item) return;

  document.getElementById("editCatatanId").value = item.id;
  document.getElementById("inputSiswa").value = item.siswaId;
  document.getElementById("inputTanggalCatatan").value = item.tanggal;
  document.getElementById("inputCatatan").value = item.catatan;
  document.getElementById("inputTindakLanjut").value = item.tindakLanjut || "";
  pilihTipe(item.tipe);

  // Tampilkan tombol batal
  document.getElementById("btnBatalEdit").style.display = "inline-flex";

  // Scroll ke form
  document
    .querySelector(".form-panel")
    .scrollIntoView({ behavior: "smooth", block: "start" });
}

function batalEdit() {
  resetFormCatatan();
}

function resetFormCatatan() {
  document.getElementById("editCatatanId").value = "";
  document.getElementById("inputSiswa").value = "";
  document.getElementById("inputTanggalCatatan").value = getTodayStr();
  document.getElementById("inputCatatan").value = "";
  document.getElementById("inputTindakLanjut").value = "";
  document.getElementById("inputTipe").value = "";
  document.getElementById("btnBatalEdit").style.display = "none";

  // Reset tipe selector
  tipeAktif = "";
  document
    .querySelectorAll(".tipe-btn")
    .forEach((b) => b.classList.remove("active"));
}

// ── HAPUS ─────────────────────────────────────

function bukaHapus(id) {
  hapusCatatanId = id;
  openModal("modalHapusCatatan");
}

function konfirmasiHapusCatatan() {
  if (!hapusCatatanId) return;

  const semua = getDataKelas("perilaku", []);
  const item = semua.find((c) => c.id === hapusCatatanId);
  const updated = semua.filter((c) => c.id !== hapusCatatanId);

  saveDataKelas("perilaku", updated);
  addLog(`Catatan perilaku dihapus: ${item?.namaSiswa || ""}`, "🗑️", "red");
  showToast("Dihapus", "Catatan berhasil dihapus.", "warning");

  closeModal("modalHapusCatatan");
  hapusCatatanId = null;
  renderCatatan();
  updateStat();
}

// ── RESET FILTER ──────────────────────────────

function resetFilter() {
  document.getElementById("filterSiswa").value = "";
  document.getElementById("filterTipe").value = "";
  document.getElementById("filterTanggal").value = "";
  renderCatatan();
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }
