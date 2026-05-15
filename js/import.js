/* =============================================
   JURNAL KELAS — import.js
   ============================================= */

// Data preview sementara sebelum diimport
let previewDataSiswa = [];
let previewDataJadwal = [];

// ── INISIALISASI ──────────────────────────────

function initImport() {
  // Isi dropdown kelas target untuk jadwal
  const kelas = getMasterKelas();
  const sel = document.getElementById("kelasTargetJadwal");
  if (sel) {
    sel.innerHTML =
      '<option value="">-- Pilih Kelas --</option>' +
      kelas.map((k) => `<option value="${k.id}">${k.nama}</option>`).join("");
  }

  // Reset preview
  batalImport("siswa");
  batalImport("jadwal");
}

// ── DRAG & DROP ───────────────────────────────

function dragOver(e) {
  e.preventDefault();
  e.currentTarget.classList.add("dragover");
}

function dragLeave(e) {
  e.currentTarget.classList.remove("dragover");
}

function dropFile(e, tipe) {
  e.preventDefault();
  e.currentTarget.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file) prosesFile(file, tipe);
}

// ── HANDLE FILE INPUT ─────────────────────────

function handleFileImport(input, tipe) {
  const file = input.files[0];
  if (!file) return;
  prosesFile(file, tipe);
  // Reset input agar file yang sama bisa diupload lagi
  input.value = "";
}

// ── PROSES FILE ───────────────────────────────

function prosesFile(file, tipe) {
  // Validasi ukuran file (max 1MB)
  if (file.size > 1024 * 1024) {
    showToast("Gagal", "Ukuran file maksimal 1MB.", "danger");
    return;
  }

  // Validasi tipe file
  const namaFile = file.name.toLowerCase();
  const isCSV = namaFile.endsWith(".csv");
  const isXLSX = namaFile.endsWith(".xlsx") || namaFile.endsWith(".xls");

  if (!isCSV && !isXLSX) {
    showToast("Gagal", "Format file harus .csv atau .xlsx", "danger");
    return;
  }

  showToast("Memproses", `Membaca file ${file.name}...`, "info");

  if (isCSV) {
    bacaCSV(file, tipe);
  } else {
    bacaXLSX(file, tipe);
  }
}

// ── BACA CSV ──────────────────────────────────

function bacaCSV(file, tipe) {
  const reader = new FileReader();
  reader.onload = function (e) {
    const text = e.target.result;
    const rows = text
      .split("\n")
      .map((r) => r.trim())
      .filter((r) => r.length > 0);

    if (rows.length < 2) {
      showToast("Gagal", "File CSV kosong atau hanya berisi header.", "danger");
      return;
    }

    // Parse header
    const header = rows[0]
      .replace(/^\uFEFF/, "") // hapus BOM character
      .split(",")
      .map((h) => h.trim().toLowerCase().replace(/"/g, "").replace(/\r/g, ""));

    // Parse data rows
    const data = rows.slice(1).map((row) => {
      const cols = parseCSVRow(row);
      const obj = {};
      header.forEach((h, i) => {
        obj[h] = (cols[i] || "").trim().replace(/"/g, "").replace(/\r/g, "");
      });
      return obj;
    });

    tampilkanPreview(data, tipe);
  };
  reader.readAsText(file, "UTF-8");
}

// Parse satu baris CSV (handle koma dalam tanda kutip)
function parseCSVRow(row) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

// ── BACA XLSX ─────────────────────────────────

function bacaXLSX(file, tipe) {
  // Cek apakah SheetJS tersedia
  if (typeof XLSX === "undefined") {
    showToast(
      "Gagal",
      "Library Excel belum dimuat. Gunakan format CSV.",
      "danger",
    );
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const data = new Uint8Array(e.target.result);
      const workbook = XLSX.read(data, { type: "array" });

      // Ambil sheet pertama
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Konversi ke array of objects
      const jsonData = XLSX.utils.sheet_to_json(sheet, {
        raw: false,
        defval: "",
      });

      if (jsonData.length === 0) {
        showToast("Gagal", "File Excel kosong.", "danger");
        return;
      }

      // Normalisasi key (lowercase)
      const normalized = jsonData.map((row) => {
        const obj = {};
        Object.keys(row).forEach((k) => {
          obj[k.toLowerCase().trim()] = String(row[k]).trim();
        });
        return obj;
      });

      tampilkanPreview(normalized, tipe);
    } catch (err) {
      showToast(
        "Gagal",
        "File Excel tidak bisa dibaca. Coba format CSV.",
        "danger",
      );
    }
  };
  reader.readAsArrayBuffer(file);
}

// ── TAMPILKAN PREVIEW ─────────────────────────

function tampilkanPreview(data, tipe) {
  if (tipe === "siswa") tampilkanPreviewSiswa(data);
  if (tipe === "jadwal") tampilkanPreviewJadwal(data);
}

// Preview Siswa
function tampilkanPreviewSiswa(data) {
  const kelas = getMasterKelas();
  const users = getMasterUsers();
  previewDataSiswa = [];

  const tbody = document.getElementById("tabelPreviewSiswa");
  const title = document.getElementById("previewSiswaTitle");

  let validCount = 0;
  let invalidCount = 0;

  const rows = data.map((row, i) => {
    // Normalisasi kolom (handle variasi nama kolom)
    const nama = row["nama"] || row["name"] || "";
    const nis = row["nis"] || row["no"] || "";
    const username = row["username"] || row["user"] || "";
    const password = row["password"] || row["pass"] || "siswa123";
    const namaKelas = row["kelas"] || row["class"] || "";

    // Cari kelas yang cocok
    const kelasObj = kelas.find(
      (k) =>
        k.nama.toLowerCase() === namaKelas.toLowerCase() ||
        k.nama.toLowerCase().includes(namaKelas.toLowerCase()) ||
        namaKelas.toLowerCase().includes(k.nama.toLowerCase()),
    );

    // Validasi
    const errors = [];
    if (!nama) errors.push("Nama kosong");
    if (!username) errors.push("Username kosong");
    if (!namaKelas) errors.push("Kelas kosong");
    if (!kelasObj) errors.push(`Kelas "${namaKelas}" tidak ditemukan`);

    // Cek duplikat username
    const duplikat = users.find((u) => u.username === username);
    if (duplikat) errors.push("Username sudah ada");

    const valid = errors.length === 0;
    if (valid) validCount++;
    else invalidCount++;

    // Simpan ke preview data
    previewDataSiswa.push({
      nama,
      nis,
      username,
      password,
      kelasId: kelasObj?.id || "",
      namaKelas,
      valid,
      errors,
    });

    const statusHtml = valid
      ? '<span class="badge badge-success">✅ Valid</span>'
      : `<span class="badge badge-danger" title="${errors.join(", ")}">
          ❌ ${errors[0]}
         </span>`;

    return `
      <tr style="${valid ? "" : "background:#FEF2F2;"}">
        <td class="text-center">${i + 1}</td>
        <td class="fw-500">${nama || "-"}</td>
        <td class="text-sm">${nis || "-"}</td>
        <td class="text-sm">${username || "-"}</td>
        <td class="text-sm">${namaKelas || "-"}</td>
        <td>${statusHtml}</td>
      </tr>`;
  });

  tbody.innerHTML = rows.join("");
  title.textContent = `Preview: ${data.length} data — ✅ ${validCount} valid, ❌ ${invalidCount} error`;

  document.getElementById("previewSiswa").style.display = "block";
  document.getElementById("uploadAreaSiswa").style.display = "none";
}

// Preview Jadwal
function tampilkanPreviewJadwal(data) {
  const kelasId = document.getElementById("kelasTargetJadwal").value;
  if (!kelasId) {
    showToast("Perhatian", "Pilih kelas tujuan terlebih dahulu.", "warning");
    return;
  }

  previewDataJadwal = [];
  const HARI_VALID = ["senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
  const tbody = document.getElementById("tabelPreviewJadwal");
  const title = document.getElementById("previewJadwalTitle");

  let validCount = 0;
  let invalidCount = 0;

  const rows = data.map((row, i) => {
    const hari = row["hari"] || row["day"] || "";
    const mapel = row["mapel"] || row["mata pelajaran"] || row["subject"] || "";
    const jamMulai = row["jammulai"] || row["jam mulai"] || row["start"] || "";
    const jamSelesai =
      row["jamselesai"] || row["jam selesai"] || row["end"] || "";
    const guru = row["guru"] || row["teacher"] || "";
    const ruangan = row["ruangan"] || row["room"] || "";

    // Validasi
    const errors = [];
    if (!hari) errors.push("Hari kosong");
    if (!mapel) errors.push("Mapel kosong");
    if (!jamMulai) errors.push("Jam mulai kosong");
    if (!jamSelesai) errors.push("Jam selesai kosong");
    if (hari && !HARI_VALID.includes(hari.toLowerCase())) {
      errors.push(`Hari "${hari}" tidak valid`);
    }
    if (jamMulai && jamSelesai && jamMulai >= jamSelesai) {
      errors.push("Jam mulai >= jam selesai");
    }

    const valid = errors.length === 0;
    if (valid) validCount++;
    else invalidCount++;

    previewDataJadwal.push({
      hari: hari.charAt(0).toUpperCase() + hari.slice(1).toLowerCase(),
      mapel,
      jamMulai,
      jamSelesai,
      guru,
      ruangan,
      kelasId,
      valid,
      errors,
    });

    const statusHtml = valid
      ? '<span class="badge badge-success">✅ Valid</span>'
      : `<span class="badge badge-danger" title="${errors.join(", ")}">
          ❌ ${errors[0]}
         </span>`;

    return `
      <tr style="${valid ? "" : "background:#FEF2F2;"}">
        <td class="text-center">${i + 1}</td>
        <td>${hari || "-"}</td>
        <td class="fw-500">${mapel || "-"}</td>
        <td>${jamMulai || "-"}</td>
        <td>${jamSelesai || "-"}</td>
        <td class="text-sm">${guru || "-"}</td>
        <td class="text-sm">${ruangan || "-"}</td>
        <td>${statusHtml}</td>
      </tr>`;
  });

  tbody.innerHTML = rows.join("");
  title.textContent = `Preview: ${data.length} data — ✅ ${validCount} valid, ❌ ${invalidCount} error`;

  document.getElementById("previewJadwal").style.display = "block";
  document.getElementById("uploadAreaJadwal").style.display = "none";
}

// ── KONFIRMASI IMPORT ─────────────────────────

function konfirmasiImport(tipe) {
  if (tipe === "siswa") importSiswa();
  if (tipe === "jadwal") importJadwal();
}

// Import Siswa
function importSiswa() {
  const validData = previewDataSiswa.filter((d) => d.valid);

  if (validData.length === 0) {
    showToast("Gagal", "Tidak ada data valid untuk diimport.", "danger");
    return;
  }

  if (
    !confirm(
      `Import ${validData.length} siswa?\n` +
        `${previewDataSiswa.length - validData.length} data error akan dilewati.`,
    )
  )
    return;

  const users = getMasterUsers();

  validData.forEach((d) => {
    const inisial = d.nama
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    users.push({
      id: generateId(),
      username: d.username,
      password: d.password || "siswa123",
      role: "siswa",
      nama: d.nama,
      nis: d.nis || "",
      inisial,
      kelasId: d.kelasId || "",
    });
  });

  saveData("master_users", users);
  addLog(`Import ${validData.length} siswa berhasil`, "📥", "green");
  showToast(
    "Import Berhasil",
    `${validData.length} siswa berhasil diimport.`,
    "success",
  );

  batalImport("siswa");
  renderStats();
}

// Import Jadwal
function importJadwal() {
  const validData = previewDataJadwal.filter((d) => d.valid);
  const kelasId = document.getElementById("kelasTargetJadwal").value;

  if (validData.length === 0) {
    showToast("Gagal", "Tidak ada data valid untuk diimport.", "danger");
    return;
  }

  if (!kelasId) {
    showToast("Gagal", "Pilih kelas tujuan terlebih dahulu.", "danger");
    return;
  }

  const namaKelas = getMasterKelas().find((k) => k.id === kelasId)?.nama || "";

  if (
    !confirm(
      `Import ${validData.length} jadwal ke ${namaKelas}?\n` +
        `${previewDataJadwal.length - validData.length} data error akan dilewati.\n\n` +
        `⚠️ Jadwal lama akan ditimpa!`,
    )
  )
    return;

  // Ambil jadwal yang sudah ada, hapus yang kelasId sama
  const jadwalLama = getDataKelas("jadwal", []).filter(
    (j) => j.kelasId !== kelasId,
  );

  const jadwalBaru = validData.map((d) => ({
    id: generateId(),
    kelasId,
    hari: d.hari,
    mapel: d.mapel,
    jamMulai: d.jamMulai,
    jamSelesai: d.jamSelesai,
    guru: d.guru,
    ruangan: d.ruangan,
  }));

  // Simpan ke kelas yang dipilih
  const kelasAktifTemp = getKelasAktif();
  setKelasAktif(kelasId);
  saveDataKelas("jadwal", [...jadwalLama, ...jadwalBaru]);
  if (kelasAktifTemp) setKelasAktif(kelasAktifTemp);

  addLog(`Import ${validData.length} jadwal ke ${namaKelas}`, "📅", "blue");
  showToast(
    "Import Berhasil",
    `${validData.length} jadwal berhasil diimport ke ${namaKelas}.`,
    "success",
  );

  batalImport("jadwal");
}

// ── BATAL IMPORT ──────────────────────────────

function batalImport(tipe) {
  if (tipe === "siswa") {
    previewDataSiswa = [];
    document.getElementById("previewSiswa").style.display = "none";
    document.getElementById("uploadAreaSiswa").style.display = "block";
    document.getElementById("tabelPreviewSiswa").innerHTML = "";
  }
  if (tipe === "jadwal") {
    previewDataJadwal = [];
    document.getElementById("previewJadwal").style.display = "none";
    document.getElementById("uploadAreaJadwal").style.display = "block";
    document.getElementById("tabelPreviewJadwal").innerHTML = "";
  }
}

// ── DOWNLOAD TEMPLATE ─────────────────────────

function downloadTemplate(tipe) {
  let rows = [];
  let filename = "";

  if (tipe === "siswa") {
    // Gunakan tab sebagai separator agar rapi di Excel
    rows = [
      ["nama", "nis", "username", "password", "kelas"],
      ["Andi Pratama", "2024001", "siswa_andi", "siswa123", "Kelas X-A"],
      ["Siti Rahayu", "2024002", "siswa_siti", "siswa123", "Kelas X-A"],
      ["Budi Kurniawan", "2024003", "siswa_budi", "siswa123", "Kelas X-B"],
    ];
    filename = "template-import-siswa.xlsx";
  }

  if (tipe === "jadwal") {
    rows = [
      ["hari", "mapel", "jamMulai", "jamSelesai", "guru", "ruangan"],
      [
        "Senin",
        "Matematika",
        "07:00",
        "08:30",
        "Budi Santoso S.Pd",
        "Ruang 10",
      ],
      [
        "Senin",
        "Bahasa Indonesia",
        "08:30",
        "10:00",
        "Sari Dewi S.Pd",
        "Ruang 10",
      ],
      ["Selasa", "Fisika", "07:00", "08:30", "Hendra S.Si", "Lab IPA"],
      ["Selasa", "Kimia", "08:30", "10:00", "Rina Wati S.Si", "Lab IPA"],
      [
        "Rabu",
        "Bahasa Inggris",
        "07:00",
        "08:30",
        "Dewi Anggraini S.Pd",
        "Ruang 10",
      ],
    ];
    filename = "template-import-jadwal.xlsx";
  }

  // Buat file Excel (.xlsx) menggunakan SheetJS
  if (typeof XLSX !== "undefined") {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);

    // Atur lebar kolom otomatis
    const colWidths = rows[0].map((_, i) => ({
      wch: Math.max(...rows.map((r) => (r[i] || "").toString().length)) + 4,
    }));
    ws["!cols"] = colWidths;

    // Style header (baris pertama)
    const headerRange = XLSX.utils.decode_range(ws["!ref"]);
    for (let c = headerRange.s.c; c <= headerRange.e.c; c++) {
      const cellAddr = XLSX.utils.encode_cell({ r: 0, c });
      if (!ws[cellAddr]) continue;
      ws[cellAddr].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "4F46E5" } },
        alignment: { horizontal: "center" },
      };
    }

    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, filename);
  } else {
    // Fallback ke TSV jika SheetJS tidak tersedia
    // TSV (Tab Separated) terbaca rapi di Excel
    const tsvContent = rows.map((r) => r.join("\t")).join("\n");
    const blob = new Blob(["\uFEFF" + tsvContent], {
      type: "text/tab-separated-values;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download =
      tipe === "siswa"
        ? "template-import-siswa.tsv"
        : "template-import-jadwal.tsv";
    a.click();
    URL.revokeObjectURL(url);
  }

  showToast(
    "Template Diunduh",
    `Template ${tipe} berhasil diunduh.`,
    "success",
  );
}
