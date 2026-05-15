/* =============================================
   JURNAL KELAS — riwayat.js
   ============================================= */

// Kategori warna yang tersedia di log
const KATEGORI_CONFIG = [
  { warna: "green", icon: "✅", label: "Absensi" },
  { warna: "blue", icon: "📋", label: "Umum" },
  { warna: "yellow", icon: "📝", label: "Tugas" },
  { warna: "red", icon: "🗑️", label: "Dihapus" },
  { warna: "indigo", icon: "📅", label: "Jadwal" },
];

// State filter checkbox
let filterWarna = new Set(["green", "blue", "yellow", "red", "indigo", "gray"]);

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  const user = initPage("riwayat");
  if (!user) return;

  // Isi seed log jika masih kosong
  if (getData("logAktivitas", []).length === 0) isiSeedLog();

  renderCheckboxKategori();
  renderSummary();
  renderTimeline();
});

// ── SEED LOG (jika belum ada aktivitas) ───────

function isiSeedLog() {
  const now = new Date();
  const seeds = [
    { icon: "✅", color: "green", pesan: "Absensi Senin: 8 hadir, 0 alpha" },
    {
      icon: "📝",
      color: "yellow",
      pesan: "Tugas baru: Latihan Soal Persamaan Kuadrat — Matematika",
    },
    {
      icon: "📢",
      color: "blue",
      pesan: "Pengumuman baru: Ujian Tengah Semester akan Segera Dilaksanakan",
    },
    {
      icon: "📅",
      color: "indigo",
      pesan: "Jadwal baru: Matematika — Senin 07:00",
    },
    {
      icon: "📖",
      color: "blue",
      pesan: "Materi baru: Modul Persamaan Kuadrat — Matematika",
    },
    {
      icon: "⭐",
      color: "yellow",
      pesan: "Catatan perilaku baru: Andi Pratama (positif)",
    },
    {
      icon: "📥",
      color: "green",
      pesan: "Andi Pratama mengumpulkan: Latihan Soal Persamaan Kuadrat",
    },
  ];

  const log = seeds.map((s, i) => {
    const d = new Date(now);
    d.setMinutes(d.getMinutes() - i * 30);
    return {
      id: generateId(),
      pesan: s.pesan,
      icon: s.icon,
      color: s.color,
      waktu: d.toISOString(),
    };
  });

  saveData("logAktivitas", log);
}

// ── RENDER CHECKBOX KATEGORI ──────────────────

function renderCheckboxKategori() {
  const container = document.getElementById("checkboxKategori");
  container.innerHTML =
    KATEGORI_CONFIG.map(
      (k) => `
    <label class="checkbox-item">
      <input type="checkbox"
        value="${k.warna}"
        ${filterWarna.has(k.warna) ? "checked" : ""}
        onchange="toggleWarna('${k.warna}', this.checked)" />
      <span class="ci-dot" style="background:${warnaToHex(k.warna)};"></span>
      ${k.icon} ${k.label}
    </label>
  `,
    ).join("") +
    `
    <label class="checkbox-item">
      <input type="checkbox"
        value="gray"
        ${filterWarna.has("gray") ? "checked" : ""}
        onchange="toggleWarna('gray', this.checked)" />
      <span class="ci-dot" style="background:#9CA3AF;"></span>
      📋 Lainnya
    </label>`;
}

function toggleWarna(warna, checked) {
  if (checked) filterWarna.add(warna);
  else filterWarna.delete(warna);
  renderTimeline();
}

function warnaToHex(warna) {
  const map = {
    green: "#10B981",
    blue: "#3B82F6",
    yellow: "#F59E0B",
    red: "#EF4444",
    indigo: "#6366F1",
    gray: "#9CA3AF",
  };
  return map[warna] || "#9CA3AF";
}

// ── RENDER SUMMARY ────────────────────────────

function renderSummary() {
  const log = getData("logAktivitas", []);
  const today = getTodayStr();

  const hariIni = log.filter((l) => l.waktu.startsWith(today)).length;

  const mingguIni = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return log.filter((l) => new Date(l.waktu) >= d).length;
  })();

  const grid = document.getElementById("summaryGrid");
  grid.innerHTML = `
    <div class="summary-card">
      <div class="sc-val">${log.length}</div>
      <div class="sc-label">Total Aktivitas</div>
    </div>
    <div class="summary-card">
      <div class="sc-val">${hariIni}</div>
      <div class="sc-label">Hari Ini</div>
    </div>
    <div class="summary-card">
      <div class="sc-val">${mingguIni}</div>
      <div class="sc-label">7 Hari Terakhir</div>
    </div>
    <div class="summary-card">
      <div class="sc-val">
        ${log.filter((l) => l.color === "green").length}
      </div>
      <div class="sc-label">Absensi Dicatat</div>
    </div>
    <div class="summary-card">
      <div class="sc-val">
        ${log.filter((l) => l.color === "yellow").length}
      </div>
      <div class="sc-label">Tugas & Catatan</div>
    </div>`;
}

// ── RENDER TIMELINE ───────────────────────────

function renderTimeline() {
  let log = getData("logAktivitas", []);

  // Filter warna/kategori
  log = log.filter((l) => filterWarna.has(l.color || "gray"));

  // Filter tanggal dari
  const dari = document.getElementById("filterDari")?.value;
  if (dari) {
    log = log.filter((l) => l.waktu.slice(0, 10) >= dari);
  }

  // Filter tanggal sampai
  const sampai = document.getElementById("filterSampai")?.value;
  if (sampai) {
    log = log.filter((l) => l.waktu.slice(0, 10) <= sampai);
  }

  // Urutan
  const sort = document.getElementById("sortOrder")?.value || "desc";
  log.sort((a, b) =>
    sort === "desc"
      ? new Date(b.waktu) - new Date(a.waktu)
      : new Date(a.waktu) - new Date(b.waktu),
  );

  // Update result count
  document.getElementById("resultCount").textContent =
    `Menampilkan ${log.length} aktivitas`;

  const container = document.getElementById("timelineContainer");

  if (log.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🕐</div>
        <p>Tidak ada aktivitas ditemukan</p>
      </div>`;
    return;
  }

  // Kelompokkan berdasarkan tanggal
  const groups = {};
  log.forEach((item) => {
    const tgl = item.waktu.slice(0, 10);
    if (!groups[tgl]) groups[tgl] = [];
    groups[tgl].push(item);
  });

  // Render per grup tanggal
  container.innerHTML = Object.entries(groups)
    .map(([tgl, items]) => {
      const isToday = tgl === getTodayStr();
      const isYesterday = (() => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return tgl === yesterday.toISOString().split("T")[0];
      })();

      const labelTgl = isToday
        ? "📅 Hari Ini"
        : isYesterday
          ? "📅 Kemarin"
          : `📅 ${formatTanggal(tgl)}`;

      const itemsHtml = items
        .map((item) => {
          const jam = new Date(item.waktu).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          });

          return `
        <div class="timeline-item">
          <div class="ti-icon ${item.color || "gray"}">
            ${item.icon || "📋"}
          </div>
          <div class="ti-content">
            <div class="ti-pesan">${item.pesan}</div>
            <div class="ti-waktu">🕐 ${jam}</div>
          </div>
        </div>`;
        })
        .join("");

      return `
      <div class="timeline-group">
        <div class="timeline-date-header">
          <span class="timeline-date-label">${labelTgl}</span>
          <div class="timeline-date-line"></div>
          <span class="timeline-date-count">${items.length} aktivitas</span>
        </div>
        <div class="timeline-items">
          ${itemsHtml}
        </div>
      </div>`;
    })
    .join("");
}

// ── FILTER CEPAT ──────────────────────────────

function filterCepat(periode) {
  const today = getTodayStr();
  const dari = new Date();

  if (periode === "hari") {
    document.getElementById("filterDari").value = today;
    document.getElementById("filterSampai").value = today;
  } else if (periode === "minggu") {
    dari.setDate(dari.getDate() - 7);
    document.getElementById("filterDari").value = dari
      .toISOString()
      .split("T")[0];
    document.getElementById("filterSampai").value = today;
  } else if (periode === "bulan") {
    dari.setDate(dari.getDate() - 30);
    document.getElementById("filterDari").value = dari
      .toISOString()
      .split("T")[0];
    document.getElementById("filterSampai").value = today;
  }

  renderTimeline();
}

// ── RESET FILTER ──────────────────────────────

function resetFilter() {
  document.getElementById("filterDari").value = "";
  document.getElementById("filterSampai").value = "";

  // Reset semua checkbox
  filterWarna = new Set(["green", "blue", "yellow", "red", "indigo", "gray"]);
  document
    .querySelectorAll('#checkboxKategori input[type="checkbox"]')
    .forEach((cb) => (cb.checked = true));

  renderTimeline();
}

// ── EXPORT CSV ────────────────────────────────

function exportCSV() {
  const log = getData("logAktivitas", []);

  if (log.length === 0) {
    showToast("Gagal", "Tidak ada data untuk diekspor.", "warning");
    return;
  }

  const header = "No,Waktu,Kategori,Aktivitas\n";
  const rows = [...log]
    .sort((a, b) => new Date(b.waktu) - new Date(a.waktu))
    .map((item, i) => {
      const waktu = new Date(item.waktu).toLocaleString("id-ID");
      const pesan = item.pesan.replace(/,/g, ";");
      return `${i + 1},"${waktu}","${item.color || "gray"}","${pesan}"`;
    })
    .join("\n");

  const csvContent = "\uFEFF" + header + rows; // BOM untuk Excel
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `jurnal-kelas-${getTodayStr()}.csv`;
  a.click();
  URL.revokeObjectURL(url);

  showToast(
    "Export Berhasil",
    `${log.length} aktivitas berhasil diekspor.`,
    "success",
  );
}

// ── HAPUS SEMUA LOG ───────────────────────────

function hapusSemuaLog() {
  if (
    !confirm(
      "Yakin ingin menghapus semua riwayat aktivitas?\nTindakan ini tidak dapat dibatalkan.",
    )
  )
    return;

  saveData("logAktivitas", []);
  renderSummary();
  renderTimeline();
  showToast("Dibersihkan", "Semua riwayat aktivitas telah dihapus.", "warning");
}

// ── LOGOUT ────────────────────────────────────

// function handleLogout() {
//   if (confirm("Yakin ingin keluar?")) {
//     clearSession();
//     window.location.href = "index.html";
//   }
// }
