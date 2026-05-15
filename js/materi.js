/* =============================================
   JURNAL KELAS — materi.js
   ============================================= */

let filterMapelAktif = "semua";
let hapusMateriId = null;

const TIPE_CONFIG = {
  pdf: { icon: "📄", label: "PDF", warna: "pdf" },
  video: { icon: "🎬", label: "Video", warna: "video" },
  link: { icon: "🔗", label: "Link", warna: "link" },
  dokumen: { icon: "📝", label: "Catatan", warna: "dokumen" },
  lainnya: { icon: "📦", label: "Lainnya", warna: "lainnya" },
};

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = initPage("materi");
  if (!user) return;

  document.getElementById("inputMateriTanggal").value = getTodayStr();

  if (getDataKelas("materi", []).length === 0) isiDataContoh();

  renderFilterTabs();
  renderStats();
  renderMateri();
});

// ── DATA CONTOH ───────────────────────────────

function isiDataContoh() {
  const contoh = [
    {
      id: generateId(),
      mapel: "Matematika",
      tipe: "pdf",
      judul: "Modul Persamaan Kuadrat",
      deskripsi:
        "Modul lengkap tentang persamaan kuadrat meliputi pemfaktoran, melengkapi kuadrat sempurna, dan rumus ABC.",
      link: "https://drive.google.com/example",
      tanggal: getTodayStr(),
      pertemuan: "3",
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      mapel: "Matematika",
      tipe: "video",
      judul: "Video Tutorial: Grafik Fungsi Kuadrat",
      deskripsi:
        "Video penjelasan cara menggambar grafik fungsi kuadrat beserta contoh soal.",
      link: "https://youtube.com/example",
      tanggal: getTodayStr(),
      pertemuan: "4",
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      mapel: "Bahasa Indonesia",
      tipe: "dokumen",
      judul: "Rangkuman Teks Eksposisi",
      deskripsi:
        "Ringkasan materi teks eksposisi: pengertian, struktur, ciri kebahasaan, dan contoh.",
      link: "",
      tanggal: getTodayStr(),
      pertemuan: "5",
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      mapel: "Fisika",
      tipe: "link",
      judul: "Simulasi Gerak Lurus — PhET",
      deskripsi:
        "Simulasi interaktif gerak lurus beraturan dan gerak lurus berubah beraturan dari PhET Colorado.",
      link: "https://phet.colorado.edu",
      tanggal: getTodayStr(),
      pertemuan: "2",
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      mapel: "Bahasa Inggris",
      tipe: "pdf",
      judul: "Handout: Narrative Text",
      deskripsi:
        "Materi narrative text lengkap: generic structure, language features, dan contoh teks.",
      link: "https://drive.google.com/example2",
      tanggal: getTodayStr(),
      pertemuan: "6",
      createdAt: new Date().toISOString(),
    },
    {
      id: generateId(),
      mapel: "Fisika",
      tipe: "video",
      judul: "Video: Hukum Newton 1, 2, 3",
      deskripsi:
        "Penjelasan lengkap Hukum Newton beserta aplikasi dalam kehidupan sehari-hari.",
      link: "https://youtube.com/example2",
      tanggal: getTodayStr(),
      pertemuan: "7",
      createdAt: new Date().toISOString(),
    },
  ];
  saveDataKelas("materi", contoh);
}

// ── FILTER TABS ───────────────────────────────

function renderFilterTabs() {
  const semua = getDataKelas("materi", []);
  const mapels = ["semua", ...new Set(semua.map((m) => m.mapel))].sort(
    (a, b) => (a === "semua" ? -1 : b === "semua" ? 1 : a.localeCompare(b)),
  );

  // Isi datalist form
  const dl = document.getElementById("listMapelMateri");
  if (dl) {
    const unik = mapels.filter((m) => m !== "semua");
    dl.innerHTML = unik.map((m) => `<option value="${m}">`).join("");
  }

  const tabs = document.getElementById("mapelTabs");
  tabs.innerHTML = mapels
    .map((m) => {
      const jumlah =
        m === "semua"
          ? semua.length
          : semua.filter((x) => x.mapel === m).length;
      const label = m === "semua" ? "📚 Semua" : m;
      return `
      <button class="mapel-tab ${m === filterMapelAktif ? "active" : ""}"
        onclick="setFilterMapel('${m}')">
        ${label}
        <span style="
          margin-left:5px;
          background:rgba(255,255,255,0.25);
          padding:1px 7px;
          border-radius:99px;
          font-size:0.72rem;">
          ${jumlah}
        </span>
      </button>`;
    })
    .join("");
}

function setFilterMapel(mapel) {
  filterMapelAktif = mapel;
  document.querySelectorAll(".mapel-tab").forEach((t) => {
    t.classList.toggle(
      "active",
      t.textContent.trim().startsWith(mapel === "semua" ? "📚" : mapel),
    );
  });
  renderMateri();
}

// ── RENDER STATISTIK ──────────────────────────

function renderStats() {
  const semua = getDataKelas("materi", []);
  const mapels = new Set(semua.map((m) => m.mapel)).size;

  const statsEl = document.getElementById("materiStats");
  statsEl.innerHTML = `
    <div class="materi-stat-item">
      <span style="font-size:1.5rem;">📖</span>
      <div>
        <div class="msi-val">${semua.length}</div>
        <div class="msi-label">Total Materi</div>
      </div>
    </div>
    <div class="materi-stat-item">
      <span style="font-size:1.5rem;">📚</span>
      <div>
        <div class="msi-val">${mapels}</div>
        <div class="msi-label">Mata Pelajaran</div>
      </div>
    </div>
    <div class="materi-stat-item">
      <span style="font-size:1.5rem;">📄</span>
      <div>
        <div class="msi-val">${semua.filter((m) => m.tipe === "pdf").length}</div>
        <div class="msi-label">PDF / Dokumen</div>
      </div>
    </div>
    <div class="materi-stat-item">
      <span style="font-size:1.5rem;">🎬</span>
      <div>
        <div class="msi-val">${semua.filter((m) => m.tipe === "video").length}</div>
        <div class="msi-label">Video</div>
      </div>
    </div>
    <div class="materi-stat-item">
      <span style="font-size:1.5rem;">🔗</span>
      <div>
        <div class="msi-val">${semua.filter((m) => m.tipe === "link").length}</div>
        <div class="msi-label">Link</div>
      </div>
    </div>`;
}

// ── RENDER MATERI ─────────────────────────────

function renderMateri() {
  const semua = getDataKelas("materi", []);
  const user = getSession();
  const isGuru = user?.role === "guru";
  const q = (
    document.getElementById("searchMateri")?.value || ""
  ).toLowerCase();

  let data = semua
    .filter((m) => filterMapelAktif === "semua" || m.mapel === filterMapelAktif)
    .filter(
      (m) =>
        !q ||
        m.judul.toLowerCase().includes(q) ||
        m.mapel.toLowerCase().includes(q) ||
        (m.deskripsi || "").toLowerCase().includes(q),
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const grid = document.getElementById("materiGrid");

  if (data.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;">
        <div class="empty-state">
          <div class="empty-icon">📖</div>
          <p>Belum ada materi${q ? ` untuk "${q}"` : ""}</p>
          ${
            isGuru
              ? `<button class="btn btn-primary"
            style="margin-top:16px;"
            onclick="bukaModalTambahMateri()">
            ➕ Tambah Materi</button>`
              : ""
          }
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = data.map((m) => buatKartuMateri(m, isGuru)).join("");
}

// ── BUAT KARTU MATERI ─────────────────────────

function buatKartuMateri(m, isGuru) {
  const tipe = TIPE_CONFIG[m.tipe] || TIPE_CONFIG["lainnya"];
  const judulE = m.judul.replace(/'/g, "\\'");

  return `
    <div class="materi-card ${tipe.warna}">
      <div class="mc-icon-area">
        <div class="mc-type-icon ${tipe.warna}">${tipe.icon}</div>
        <div class="mc-info">
          <div class="mc-mapel">${m.mapel}</div>
          <div class="mc-judul">${m.judul}</div>
        </div>
      </div>
      <div class="mc-body">
        ${
          m.deskripsi
            ? `<div class="mc-deskripsi">${m.deskripsi}</div>`
            : '<div class="mc-deskripsi text-muted">Tidak ada deskripsi.</div>'
        }
        <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
          <span class="badge badge-gray">
            ${tipe.icon} ${tipe.label}
          </span>
          ${
            m.pertemuan
              ? `<span class="badge badge-info">Pertemuan ${m.pertemuan}</span>`
              : ""
          }
        </div>
      </div>
      <div class="mc-footer">
        <span class="mc-tanggal">
          📅 ${formatTanggal(m.tanggal, true)}
        </span>
        <div class="mc-actions">
          ${
            m.link
              ? `
            <a href="${m.link}" target="_blank"
              class="btn btn-outline btn-sm">
              ${tipe.icon} Buka
            </a>`
              : ""
          }
          ${
            isGuru
              ? `
            <button class="btn-icon"
              onclick="bukaModalEditMateri('${m.id}')"
              title="Edit">✏️</button>
            <button class="btn-icon danger"
              onclick="bukaHapusMateri('${m.id}','${judulE}')"
              title="Hapus">🗑️</button>`
              : ""
          }
        </div>
      </div>
    </div>`;
}

// ── TOGGLE LINK INPUT ─────────────────────────

function toggleLinkInput() {
  const tipe = document.getElementById("inputMateriTipe").value;
  const group = document.getElementById("groupLink");
  // Sembunyikan field link jika tipe dokumen/catatan
  group.style.display = tipe === "dokumen" ? "none" : "block";
}

// ── MODAL TAMBAH / EDIT ───────────────────────

function bukaModalTambahMateri() {
  resetFormMateri();
  document.getElementById("modalMateriTitle").textContent = "Tambah Materi";
  document.getElementById("inputMateriTanggal").value = getTodayStr();
  toggleLinkInput();
  openModal("modalMateri");
}

function bukaModalEditMateri(id) {
  const semua = getDataKelas("materi", []);
  const item = semua.find((m) => m.id === id);
  if (!item) return;

  document.getElementById("modalMateriTitle").textContent = "Edit Materi";
  document.getElementById("editMateriId").value = item.id;
  document.getElementById("inputMateriMapel").value = item.mapel;
  document.getElementById("inputMateriTipe").value = item.tipe;
  document.getElementById("inputMateriJudul").value = item.judul;
  document.getElementById("inputMateriDeskripsi").value = item.deskripsi || "";
  document.getElementById("inputMateriLink").value = item.link || "";
  document.getElementById("inputMateriTanggal").value = item.tanggal;
  document.getElementById("inputMateriPertemuan").value = item.pertemuan || "";

  toggleLinkInput();
  openModal("modalMateri");
}

function resetFormMateri() {
  document.getElementById("editMateriId").value = "";
  document.getElementById("inputMateriMapel").value = "";
  document.getElementById("inputMateriTipe").value = "";
  document.getElementById("inputMateriJudul").value = "";
  document.getElementById("inputMateriDeskripsi").value = "";
  document.getElementById("inputMateriLink").value = "";
  document.getElementById("inputMateriPertemuan").value = "";
}

// ── SIMPAN MATERI ─────────────────────────────

function simpanMateri() {
  const id = document.getElementById("editMateriId").value;
  const mapel = document.getElementById("inputMateriMapel").value.trim();
  const tipe = document.getElementById("inputMateriTipe").value;
  const judul = document.getElementById("inputMateriJudul").value.trim();
  const deskripsi = document
    .getElementById("inputMateriDeskripsi")
    .value.trim();
  const link = document.getElementById("inputMateriLink").value.trim();
  const tanggal = document.getElementById("inputMateriTanggal").value;
  const pertemuan = document.getElementById("inputMateriPertemuan").value;

  // Validasi
  if (!mapel || !tipe || !judul) {
    showToast(
      "Gagal",
      "Mata pelajaran, tipe, dan judul wajib diisi.",
      "danger",
    );
    return;
  }

  // Validasi link jika bukan dokumen
  if (tipe !== "dokumen" && !link) {
    showToast("Gagal", "Link / URL wajib diisi untuk tipe ini.", "danger");
    return;
  }

  const semua = getDataKelas("materi", []);

  if (id) {
    const idx = semua.findIndex((m) => m.id === id);
    if (idx !== -1) {
      semua[idx] = {
        ...semua[idx],
        mapel,
        tipe,
        judul,
        deskripsi,
        link,
        tanggal,
        pertemuan,
      };
      showToast("Berhasil", "Materi berhasil diperbarui.", "success");
      addLog(`Materi diperbarui: ${judul}`, "📖", "blue");
    }
  } else {
    semua.push({
      id: generateId(),
      mapel,
      tipe,
      judul,
      deskripsi,
      link,
      tanggal,
      pertemuan,
      createdAt: new Date().toISOString(),
    });
    showToast("Berhasil", "Materi berhasil ditambahkan.", "success");
    addLog(`Materi baru: ${judul} — ${mapel}`, "📖", "yellow");
  }

  saveDataKelas("materi", semua);
  closeModal("modalMateri");
  renderFilterTabs();
  renderStats();
  renderMateri();
}

// ── HAPUS MATERI ──────────────────────────────

function bukaHapusMateri(id, judul) {
  hapusMateriId = id;
  document.getElementById("judulHapusMateri").textContent = judul;
  openModal("modalHapusMateri");
}

function konfirmasiHapusMateri() {
  if (!hapusMateriId) return;

  const semua = getDataKelas("materi", []);
  const item = semua.find((m) => m.id === hapusMateriId);
  const updated = semua.filter((m) => m.id !== hapusMateriId);

  saveDataKelas("materi", updated);
  addLog(`Materi dihapus: ${item?.judul || ""}`, "🗑️", "red");
  showToast("Dihapus", "Materi berhasil dihapus.", "warning");

  closeModal("modalHapusMateri");
  hapusMateriId = null;
  renderFilterTabs();
  renderStats();
  renderMateri();
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }
