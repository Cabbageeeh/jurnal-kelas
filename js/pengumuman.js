/* =============================================
   JURNAL KELAS — pengumuman.js
   ============================================= */

let filterAktif = "semua";
let hapusPengumumanId = null;

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = initPage("pengumuman");
  if (!user) return;

  // Isi data contoh jika kosong
  if (getDataKelas("pengumuman", []).length === 0) isiDataContoh();

  // Set tanggal default form = hari ini
  document.getElementById("inputTanggal").value = getTodayStr();

  renderPengumuman();
});

// ── DATA CONTOH ───────────────────────────────

function isiDataContoh() {
  const user = getSession();
  const contoh = [
    {
      id: generateId(),
      judul: "Ujian Tengah Semester akan Segera Dilaksanakan",
      isi: "Diberitahukan kepada seluruh siswa kelas X-A bahwa Ujian Tengah Semester (UTS) akan dilaksanakan mulai tanggal 20 Mei 2026. Harap mempersiapkan diri dengan belajar materi yang telah diajarkan. Jadwal lengkap UTS akan segera dibagikan.",
      kategori: "penting",
      tanggal: getTodayStr(),
      penulis: user?.nama || "Guru",
      pinned: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      judul: "Pengumpulan Tugas Prakarya",
      isi: "Mengingatkan kepada seluruh siswa untuk mengumpulkan tugas prakarya paling lambat hari Jumat minggu ini. Tugas dikumpulkan dalam bentuk fisik ke meja guru.",
      kategori: "pengingat",
      tanggal: getTodayStr(),
      penulis: user?.nama || "Guru",
      pinned: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      judul: "Kegiatan Studi Wisata Kelas X",
      isi: "Sekolah akan mengadakan kegiatan studi wisata untuk kelas X ke Museum Geologi Bandung pada tanggal 15 Juni 2026. Biaya kegiatan sebesar Rp 150.000 dikumpulkan paling lambat tanggal 1 Juni 2026.",
      kategori: "kegiatan",
      tanggal: getTodayStr(),
      penulis: user?.nama || "Guru",
      pinned: false,
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      judul: "Perubahan Jadwal Pelajaran Olahraga",
      isi: "Diberitahukan bahwa jadwal pelajaran Olahraga untuk minggu depan dipindahkan dari hari Jumat ke hari Kamis pukul 10.00 WIB. Harap membawa perlengkapan olahraga pada hari tersebut.",
      kategori: "info",
      tanggal: getTodayStr(),
      penulis: user?.nama || "Guru",
      pinned: false,
      createdAt: new Date().toISOString(),
    },
  ];
  saveDataKelas("pengumuman", contoh);
}

// ── FILTER ────────────────────────────────────

function setFilter(filter) {
  filterAktif = filter;

  // Update tampilan tab
  document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.filter === filter);
  });

  renderPengumuman();
}

// ── RENDER PENGUMUMAN ─────────────────────────

function renderPengumuman() {
  const semua = getDataKelas("pengumuman", []);
  const user = getSession();
  const isGuru = user && user.role === "guru";

  // Filter berdasarkan kategori
  let data =
    filterAktif === "semua"
      ? semua
      : semua.filter((p) => p.kategori === filterAktif);

  // Urutkan: pinned dulu, lalu terbaru
  data.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  const grid = document.getElementById("pengumumanGrid");

  if (data.length === 0) {
    grid.innerHTML = `
      <div class="pengumuman-empty">
        <div class="empty-state">
          <div class="empty-icon">📢</div>
          <p>Belum ada pengumuman${filterAktif !== "semua" ? " dalam kategori ini" : ""}</p>
          ${
            isGuru
              ? `<button class="btn btn-primary" style="margin-top:16px;"
            onclick="bukaModalTambah()">➕ Buat Pengumuman</button>`
              : ""
          }
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = data.map((p) => buatKartu(p, isGuru)).join("");
}

// ── BUAT KARTU HTML ───────────────────────────

function buatKartu(p, isGuru) {
  const badgeMap = {
    penting: { label: "🔴 Penting", class: "badge-danger" },
    info: { label: "🔵 Informasi", class: "badge-info" },
    kegiatan: { label: "🟢 Kegiatan", class: "badge-success" },
    pengingat: { label: "🟡 Pengingat", class: "badge-warning" },
  };

  const badge = badgeMap[p.kategori] || {
    label: p.kategori,
    class: "badge-gray",
  };
  const pinnedBanner = p.pinned
    ? `<div class="pin-banner">📌 Disematkan</div>`
    : "";

  // Escape tanda kutip untuk onclick
  const judulEsc = p.judul.replace(/'/g, "\\'");

  return `
    <div class="pengumuman-card ${p.kategori}">
      ${pinnedBanner}
      <div class="pc-header">
        <div class="pc-judul">${p.judul}</div>
        <span class="badge ${badge.class}" style="flex-shrink:0;">
          ${badge.label}
        </span>
      </div>
      <div class="pc-body">
        <div class="pc-isi" id="isi-${p.id}">${p.isi}</div>
        <button class="btn-selengkapnya"
          onclick="toggleIsi('${p.id}', this)">
          Selengkapnya ▼
        </button>
      </div>
      <div class="pc-footer">
        <div class="pc-meta">
          <span class="pc-tanggal">📅 ${formatTanggal(p.tanggal, true)}</span>
          <span class="pc-penulis">✍️ ${p.penulis}</span>
        </div>
        ${
          isGuru
            ? `
          <div class="pc-actions">
            <button class="btn-icon"
              onclick="bukaModalEdit('${p.id}')"
              title="Edit">✏️</button>
            <button class="btn-icon danger"
              onclick="bukaModalHapus('${p.id}','${judulEsc}')"
              title="Hapus">🗑️</button>
          </div>`
            : ""
        }
      </div>
    </div>`;
}

// ── TOGGLE ISI (Selengkapnya) ─────────────────

function toggleIsi(id, btn) {
  const el = document.getElementById("isi-" + id);
  if (el.classList.contains("expanded")) {
    el.classList.remove("expanded");
    btn.textContent = "Selengkapnya ▼";
  } else {
    el.classList.add("expanded");
    btn.textContent = "Sembunyikan ▲";
  }
}

// ── MODAL TAMBAH / EDIT ───────────────────────

function bukaModalTambah() {
  resetForm();
  document.getElementById("modalPengumumanTitle").textContent =
    "Buat Pengumuman";
  document.getElementById("inputTanggal").value = getTodayStr();
  openModal("modalPengumuman");
}

function bukaModalEdit(id) {
  const semua = getDataKelas("pengumuman", []);
  const item = semua.find((p) => p.id === id);
  if (!item) return;

  document.getElementById("modalPengumumanTitle").textContent =
    "Edit Pengumuman";
  document.getElementById("editPengumumanId").value = item.id;
  document.getElementById("inputJudul").value = item.judul;
  document.getElementById("inputKategori").value = item.kategori;
  document.getElementById("inputTanggal").value = item.tanggal;
  document.getElementById("inputIsi").value = item.isi;
  document.getElementById("inputPinned").checked = item.pinned || false;

  openModal("modalPengumuman");
}

function resetForm() {
  document.getElementById("editPengumumanId").value = "";
  document.getElementById("inputJudul").value = "";
  document.getElementById("inputKategori").value = "";
  document.getElementById("inputTanggal").value = getTodayStr();
  document.getElementById("inputIsi").value = "";
  document.getElementById("inputPinned").checked = false;
}

// ── SIMPAN (Create & Update) ──────────────────

function simpanPengumuman() {
  const id = document.getElementById("editPengumumanId").value;
  const judul = document.getElementById("inputJudul").value.trim();
  const kategori = document.getElementById("inputKategori").value;
  const tanggal = document.getElementById("inputTanggal").value;
  const isi = document.getElementById("inputIsi").value.trim();
  const pinned = document.getElementById("inputPinned").checked;
  const user = getSession();

  // Validasi
  if (!judul || !kategori || !tanggal || !isi) {
    showToast("Gagal", "Semua field wajib diisi.", "danger");
    return;
  }

  const semua = getDataKelas("pengumuman", []);

  if (id) {
    // UPDATE
    const idx = semua.findIndex((p) => p.id === id);
    if (idx !== -1) {
      semua[idx] = {
        ...semua[idx],
        judul,
        kategori,
        tanggal,
        isi,
        pinned,
      };
      showToast("Berhasil", "Pengumuman berhasil diperbarui.", "success");
      addLog(`Pengumuman diperbarui: ${judul}`, "📢", "blue");
    }
  } else {
    // CREATE
    semua.push({
      id: generateId(),
      judul,
      kategori,
      tanggal,
      isi,
      pinned,
      penulis: user?.nama || "Guru",
      createdAt: new Date().toISOString(),
    });
    showToast("Berhasil", "Pengumuman berhasil dipublikasikan.", "success");
    addLog(`Pengumuman baru: ${judul}`, "📢", "blue");
  }

  saveDataKelasWithAudit("pengumuman", semua, "Simpan Pengumuman");
  closeModal("modalPengumuman");
  renderPengumuman();
}

// ── HAPUS ─────────────────────────────────────

function bukaModalHapus(id, judul) {
  hapusPengumumanId = id;
  document.getElementById("judulHapus").textContent = judul;
  openModal("modalHapusPengumuman");
}

function konfirmasiHapusPengumuman() {
  if (!hapusPengumumanId) return;

  const semua = getDataKelas("pengumuman", []);
  const item = semua.find((p) => p.id === hapusPengumumanId);
  const updated = semua.filter((p) => p.id !== hapusPengumumanId);

  saveDataKelas("pengumuman", updated);
  addLog(`Pengumuman dihapus: ${item?.judul || ""}`, "🗑️", "red");
  showToast("Dihapus", "Pengumuman berhasil dihapus.", "warning");

  closeModal("modalHapusPengumuman");
  hapusPengumumanId = null;
  renderPengumuman();
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }
