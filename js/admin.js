/* =============================================
   JURNAL KELAS — admin.js
   ============================================= */

let hapusAdminId = null;
let hapusAdminTipe = null;
let tabAktif = "kelas";

// ── INISIALISASI ──────────────────────────────

window.addEventListener("load", function () {
  // Cek login & role admin
  const user = requireLogin();
  if (!user) return;

  if (user.role !== "admin") {
    window.location.href = "dashboard.html";
    return;
  }

  // Isi info user di sidebar
  const elNama = document.getElementById("profileNama");
  const elRole = document.getElementById("profileRole");
  const elInisial = document.getElementById("profileInisial");
  const elDate = document.getElementById("headerDate");

  if (elNama) elNama.textContent = user.nama;
  if (elRole) elRole.textContent = "⚙️ Administrator";
  if (elInisial) elInisial.textContent = user.inisial || "AD";
  if (elDate) elDate.textContent = formatTanggal(getTodayStr(), true);

  renderStats();
  renderTabelKelas();
  isiDropdownWaliKelas();
  isiFilterKelasSiswa();
});

// ── STAT CARDS ────────────────────────────────

function renderStats() {
  const kelas = getMasterKelas();
  const users = getMasterUsers();
  const guru = users.filter((u) => u.role === "guru");
  const siswa = users.filter((u) => u.role === "siswa");

  document.getElementById("adminStats").innerHTML = `
    <div class="stat-card">
      <div class="stat-icon indigo">🏫</div>
      <div class="stat-info">
        <div class="stat-value">${kelas.length}</div>
        <div class="stat-label">Total Kelas</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon blue">👨‍🏫</div>
      <div class="stat-info">
        <div class="stat-value">${guru.length}</div>
        <div class="stat-label">Total Guru</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon green">👨‍🎓</div>
      <div class="stat-info">
        <div class="stat-value">${siswa.length}</div>
        <div class="stat-label">Total Siswa</div>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon yellow">📊</div>
      <div class="stat-info">
        <div class="stat-value">
          ${siswa.length > 0 ? Math.round(siswa.length / kelas.length) : 0}
        </div>
        <div class="stat-label">Rata-rata Siswa/Kelas</div>
      </div>
    </div>`;
}

// ── SWITCH TAB ────────────────────────────────

function switchAdminTab(tab) {
  tabAktif = tab;
  ["kelas", "guru", "siswa", "import"].forEach((t) => {
    document.getElementById(`view-${t}`).style.display =
      t === tab ? "block" : "none";
    document.getElementById(`tab-${t}`).classList.toggle("active", t === tab);
  });

  if (tab === "kelas") renderTabelKelas();
  if (tab === "guru") renderTabelGuru();
  if (tab === "siswa") renderTabelSiswa();
  if (tab === "import") initImport();
}

// ══════════════════════════════════════════════
//   KELAS
// ══════════════════════════════════════════════

function renderTabelKelas() {
  const kelas = getMasterKelas();
  const users = getMasterUsers();
  const tbody = document.getElementById("tabelKelas");

  if (kelas.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state">
          <div class="empty-icon">🏫</div>
          <p>Belum ada kelas</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = kelas
    .map((k, i) => {
      const wali = users.find((u) => u.id === k.waliKelasId);
      const jmlSiswa = users.filter(
        (u) => u.role === "siswa" && u.kelasId === k.id,
      ).length;

      return `
      <tr>
        <td class="text-center text-muted">${i + 1}</td>
        <td class="fw-500">${k.nama}</td>
        <td><span class="badge badge-info">Kelas ${k.tingkat}</span></td>
        <td class="text-sm">${k.tahunAjaran}</td>
        <td class="text-sm">${wali?.nama || "-"}</td>
        <td class="text-center">
          <span class="badge badge-success">${jmlSiswa} siswa</span>
        </td>
        <td>
          <div style="display:flex; gap:6px;">
            <button class="btn-icon"
              onclick="bukaModalEditKelas('${k.id}')"
              title="Edit">✏️</button>
            <button class="btn-icon danger"
              onclick="bukaHapusAdmin('${k.id}','${k.nama}','kelas')"
              title="Hapus">🗑️</button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function bukaModalKelas() {
  resetFormKelas();
  document.getElementById("modalKelasTitle").textContent = "Tambah Kelas";
  isiDropdownWaliKelas();
  openModal("modalKelas");
}

function bukaModalEditKelas(id) {
  const kelas = getMasterKelas().find((k) => k.id === id);
  if (!kelas) return;

  document.getElementById("modalKelasTitle").textContent = "Edit Kelas";
  document.getElementById("editKelasId").value = kelas.id;
  document.getElementById("inputNamaKelas").value = kelas.nama;
  document.getElementById("inputTingkat").value = kelas.tingkat;
  document.getElementById("inputTahunAjaran").value = kelas.tahunAjaran;

  isiDropdownWaliKelas();
  document.getElementById("inputWaliKelas").value = kelas.waliKelasId || "";

  openModal("modalKelas");
}

function isiDropdownWaliKelas() {
  const guru = getMasterUsers().filter((u) => u.role === "guru");
  const sel = document.getElementById("inputWaliKelas");
  if (!sel) return;
  sel.innerHTML =
    '<option value="">-- Pilih Guru --</option>' +
    guru.map((g) => `<option value="${g.id}">${g.nama}</option>`).join("");
}

function resetFormKelas() {
  document.getElementById("editKelasId").value = "";
  document.getElementById("inputNamaKelas").value = "";
  document.getElementById("inputTingkat").value = "";
  document.getElementById("inputTahunAjaran").value = "";
  document.getElementById("inputWaliKelas").value = "";
}

function simpanKelas() {
  const id = document.getElementById("editKelasId").value;
  const nama = document.getElementById("inputNamaKelas").value.trim();
  const tingkat = document.getElementById("inputTingkat").value;
  const tahunAjaran = document.getElementById("inputTahunAjaran").value.trim();
  const waliKelasId = document.getElementById("inputWaliKelas").value;

  if (!nama || !tingkat || !tahunAjaran) {
    showToast(
      "Gagal",
      "Nama kelas, tingkat, dan tahun ajaran wajib diisi.",
      "danger",
    );
    return;
  }

  const kelas = getMasterKelas();

  if (id) {
    // UPDATE
    const idx = kelas.findIndex((k) => k.id === id);
    if (idx !== -1) {
      kelas[idx] = { ...kelas[idx], nama, tingkat, tahunAjaran, waliKelasId };
      showToast("Berhasil", `Kelas ${nama} berhasil diperbarui.`, "success");
      addLog(`Kelas diperbarui: ${nama}`, "🏫", "blue");
    }
  } else {
    // CREATE
    kelas.push({
      id: generateId(),
      nama,
      tingkat,
      tahunAjaran,
      waliKelasId,
    });
    showToast("Berhasil", `Kelas ${nama} berhasil ditambahkan.`, "success");
    addLog(`Kelas baru: ${nama}`, "🏫", "green");
  }

  saveData("master_kelas", kelas);
  closeModal("modalKelas");
  renderTabelKelas();
  renderStats();
  isiFilterKelasSiswa();
}

// ══════════════════════════════════════════════
//   GURU
// ══════════════════════════════════════════════

function renderTabelGuru() {
  const users = getMasterUsers();
  const kelas = getMasterKelas();
  const guru = users.filter((u) => u.role === "guru");
  const tbody = document.getElementById("tabelGuru");

  if (guru.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="5">
        <div class="empty-state">
          <div class="empty-icon">👨‍🏫</div>
          <p>Belum ada guru</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = guru
    .map((g, i) => {
      const kelasDipegang = (g.kelasIds || [])
        .map((kid) => kelas.find((k) => k.id === kid)?.nama || kid)
        .filter(Boolean);

      const kelasTags =
        kelasDipegang.length > 0
          ? `<div class="kelas-tags">
          ${kelasDipegang
            .map((n) => `<span class="kelas-tag">${n}</span>`)
            .join("")}
        </div>`
          : '<span class="text-muted text-sm">Belum ada kelas</span>';

      return `
      <tr>
        <td class="text-center text-muted">${i + 1}</td>
        <td>
          <div class="tbl-user">
            <div class="tbl-avatar">${g.inisial || g.nama.charAt(0)}</div>
            <span class="fw-500">${g.nama}</span>
          </div>
        </td>
        <td class="text-sm text-muted">${g.username}</td>
        <td>${kelasTags}</td>
        <td>
          <div style="display:flex; gap:6px;">
            <button class="btn-icon"
              onclick="bukaModalEditGuru('${g.id}')"
              title="Edit">✏️</button>
            <button class="btn-icon"
              onclick="bukaResetPass('${g.id}')"
              title="Reset Password">🔑</button>
            <button class="btn-icon danger"
              onclick="bukaHapusAdmin('${g.id}','${g.nama}','guru')"
              title="Hapus">🗑️</button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function bukaModalGuru() {
  resetFormGuru();
  document.getElementById("modalGuruTitle").textContent = "Tambah Guru";
  isiCheckboxKelasGuru();
  openModal("modalGuru");
}

function bukaModalEditGuru(id) {
  const users = getMasterUsers();
  const guru = users.find((u) => u.id === id);
  if (!guru) return;

  document.getElementById("modalGuruTitle").textContent = "Edit Guru";
  document.getElementById("editGuruId").value = guru.id;
  document.getElementById("inputNamaGuru").value = guru.nama;
  document.getElementById("inputInisialGuru").value = guru.inisial || "";
  document.getElementById("inputUsernameGuru").value = guru.username;
  document.getElementById("inputPasswordGuru").value = guru.password;

  isiCheckboxKelasGuru(guru.kelasIds || []);
  openModal("modalGuru");
}

function isiCheckboxKelasGuru(selected = []) {
  const kelas = getMasterKelas();
  const container = document.getElementById("checkboxKelasGuru");
  if (!container) return;

  container.innerHTML = kelas
    .map(
      (k) => `
    <label style="display:flex; align-items:center; gap:6px;
      background:var(--gray-50); padding:6px 10px;
      border-radius:6px; cursor:pointer; font-size:0.85rem;">
      <input type="checkbox" value="${k.id}"
        ${selected.includes(k.id) ? "checked" : ""}
        style="accent-color:var(--primary);" />
      ${k.nama}
    </label>`,
    )
    .join("");
}

function resetFormGuru() {
  document.getElementById("editGuruId").value = "";
  document.getElementById("inputNamaGuru").value = "";
  document.getElementById("inputInisialGuru").value = "";
  document.getElementById("inputUsernameGuru").value = "";
  document.getElementById("inputPasswordGuru").value = "";
}

function simpanGuru() {
  const id = document.getElementById("editGuruId").value;
  const nama = document.getElementById("inputNamaGuru").value.trim();
  const inisial = document
    .getElementById("inputInisialGuru")
    .value.trim()
    .toUpperCase();
  const username = document.getElementById("inputUsernameGuru").value.trim();
  const password = document.getElementById("inputPasswordGuru").value.trim();

  if (!nama || !username || !password) {
    showToast("Gagal", "Nama, username, dan password wajib diisi.", "danger");
    return;
  }

  // Ambil kelas yang dicentang
  const kelasIds = Array.from(
    document.querySelectorAll("#checkboxKelasGuru input:checked"),
  ).map((cb) => cb.value);

  const users = getMasterUsers();

  // Cek username duplikat
  const duplikat = users.find((u) => u.username === username && u.id !== id);
  if (duplikat) {
    showToast("Gagal", "Username sudah digunakan.", "danger");
    return;
  }

  if (id) {
    // UPDATE
    const idx = users.findIndex((u) => u.id === id);
    if (idx !== -1) {
      users[idx] = {
        ...users[idx],
        nama,
        inisial,
        username,
        password,
        kelasIds,
      };
      showToast(
        "Berhasil",
        `Data guru ${nama} berhasil diperbarui.`,
        "success",
      );
      addLog(`Guru diperbarui: ${nama}`, "👨‍🏫", "blue");
    }
  } else {
    // CREATE
    users.push({
      id: generateId(),
      username,
      password,
      role: "guru",
      nama,
      inisial,
      kelasIds,
    });
    showToast("Berhasil", `Guru ${nama} berhasil ditambahkan.`, "success");
    addLog(`Guru baru: ${nama}`, "👨‍🏫", "green");
  }

  saveData("master_users", users);
  closeModal("modalGuru");
  renderTabelGuru();
  renderStats();
  isiDropdownWaliKelas();
}

// ══════════════════════════════════════════════
//   SISWA
// ══════════════════════════════════════════════

function isiFilterKelasSiswa() {
  const kelas = getMasterKelas();
  const sel = document.getElementById("filterKelasSiswa");
  if (!sel) return;
  sel.innerHTML =
    '<option value="">Semua Kelas</option>' +
    kelas.map((k) => `<option value="${k.id}">${k.nama}</option>`).join("");
}

function renderTabelSiswa() {
  const users = getMasterUsers();
  const kelas = getMasterKelas();
  const filterKelas = document.getElementById("filterKelasSiswa")?.value || "";

  let siswa = users.filter((u) => u.role === "siswa");
  if (filterKelas) siswa = siswa.filter((s) => s.kelasId === filterKelas);

  const tbody = document.getElementById("tabelSiswa");

  if (siswa.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state">
          <div class="empty-icon">👨‍🎓</div>
          <p>Belum ada siswa</p>
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = siswa
    .map((s, i) => {
      const kelasnya = kelas.find((k) => k.id === s.kelasId);
      return `
      <tr>
        <td class="text-center text-muted">${i + 1}</td>
        <td>
          <div class="tbl-user">
            <div class="tbl-avatar">${s.inisial || s.nama.charAt(0)}</div>
            <span class="fw-500">${s.nama}</span>
          </div>
        </td>
        <td class="text-sm text-muted">${s.nis || "-"}</td>
        <td class="text-sm text-muted">${s.username}</td>
        <td>
          <span class="badge badge-info">
            ${kelasnya?.nama || "Belum ada kelas"}
          </span>
        </td>
        <td>
          <div style="display:flex; gap:6px;">
            <button class="btn-icon"
              onclick="bukaModalEditSiswa('${s.id}')"
              title="Edit">✏️</button>
            <button class="btn-icon"
              onclick="bukaResetPass('${s.id}')"
              title="Reset Password">🔑</button>
            <button class="btn-icon danger"
              onclick="bukaHapusAdmin('${s.id}','${s.nama}','siswa')"
              title="Hapus">🗑️</button>
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function bukaModalSiswa() {
  resetFormSiswa();
  document.getElementById("modalSiswaTitle").textContent = "Tambah Siswa";
  isiDropdownKelasSiswa();
  openModal("modalSiswa");
}

function bukaModalEditSiswa(id) {
  const siswa = getMasterUsers().find((u) => u.id === id);
  if (!siswa) return;

  document.getElementById("modalSiswaTitle").textContent = "Edit Siswa";
  document.getElementById("editSiswaId").value = siswa.id;
  document.getElementById("inputNamaSiswa").value = siswa.nama;
  document.getElementById("inputNisSiswa").value = siswa.nis || "";
  document.getElementById("inputUsernameSiswa").value = siswa.username;
  document.getElementById("inputPasswordSiswa").value = siswa.password;

  isiDropdownKelasSiswa();
  document.getElementById("inputKelasSiswa").value = siswa.kelasId || "";

  openModal("modalSiswa");
}

function isiDropdownKelasSiswa() {
  const kelas = getMasterKelas();
  const sel = document.getElementById("inputKelasSiswa");
  if (!sel) return;
  sel.innerHTML =
    '<option value="">-- Pilih Kelas --</option>' +
    kelas.map((k) => `<option value="${k.id}">${k.nama}</option>`).join("");
}

function resetFormSiswa() {
  document.getElementById("editSiswaId").value = "";
  document.getElementById("inputNamaSiswa").value = "";
  document.getElementById("inputNisSiswa").value = "";
  document.getElementById("inputUsernameSiswa").value = "";
  document.getElementById("inputPasswordSiswa").value = "";
}

function simpanSiswa() {
  const id = document.getElementById("editSiswaId").value;
  const nama = document.getElementById("inputNamaSiswa").value.trim();
  const nis = document.getElementById("inputNisSiswa").value.trim();
  const username = document.getElementById("inputUsernameSiswa").value.trim();
  const password = document.getElementById("inputPasswordSiswa").value.trim();
  const kelasId = document.getElementById("inputKelasSiswa").value;

  if (!nama || !username || !password || !kelasId) {
    showToast(
      "Gagal",
      "Nama, username, password, dan kelas wajib diisi.",
      "danger",
    );
    return;
  }

  const users = getMasterUsers();

  // Cek username duplikat
  const duplikat = users.find((u) => u.username === username && u.id !== id);
  if (duplikat) {
    showToast("Gagal", "Username sudah digunakan.", "danger");
    return;
  }

  // Buat inisial otomatis
  const inisial = nama
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (id) {
    // UPDATE
    const idx = users.findIndex((u) => u.id === id);
    if (idx !== -1) {
      users[idx] = {
        ...users[idx],
        nama,
        nis,
        username,
        password,
        kelasId,
        inisial,
      };
      showToast(
        "Berhasil",
        `Data siswa ${nama} berhasil diperbarui.`,
        "success",
      );
      addLog(`Siswa diperbarui: ${nama}`, "👨‍🎓", "blue");
    }
  } else {
    // CREATE
    users.push({
      id: generateId(),
      username,
      password,
      role: "siswa",
      nama,
      nis,
      inisial,
      kelasId,
    });
    showToast("Berhasil", `Siswa ${nama} berhasil ditambahkan.`, "success");
    addLog(`Siswa baru: ${nama}`, "👨‍🎓", "green");
  }

  saveData("master_users", users);
  closeModal("modalSiswa");
  renderTabelSiswa();
  renderStats();
}

// ══════════════════════════════════════════════
//   HAPUS
// ══════════════════════════════════════════════

function bukaHapusAdmin(id, nama, tipe) {
  hapusAdminId = id;
  hapusAdminTipe = tipe;
  document.getElementById("namaHapusAdmin").textContent = nama;
  openModal("modalHapusAdmin");
}

function konfirmasiHapusAdmin() {
  if (!hapusAdminId || !hapusAdminTipe) return;

  if (hapusAdminTipe === "kelas") {
    const kelas = getMasterKelas();
    const item = kelas.find((k) => k.id === hapusAdminId);
    const updated = kelas.filter((k) => k.id !== hapusAdminId);
    saveData("master_kelas", updated);
    addLog(`Kelas dihapus: ${item?.nama}`, "🗑️", "red");
    showToast("Dihapus", "Kelas berhasil dihapus.", "warning");
    renderTabelKelas();
  } else if (hapusAdminTipe === "guru" || hapusAdminTipe === "siswa") {
    const users = getMasterUsers();
    const item = users.find((u) => u.id === hapusAdminId);
    const updated = users.filter((u) => u.id !== hapusAdminId);
    saveData("master_users", updated);
    addLog(`${hapusAdminTipe} dihapus: ${item?.nama}`, "🗑️", "red");
    showToast("Dihapus", `${hapusAdminTipe} berhasil dihapus.`, "warning");

    if (hapusAdminTipe === "guru") renderTabelGuru();
    else renderTabelSiswa();
  }

  renderStats();
  closeModal("modalHapusAdmin");
  hapusAdminId = null;
  hapusAdminTipe = null;
}

// ══════════════════════════════════════════════
//   RESET PASSWORD
// ══════════════════════════════════════════════

function bukaResetPass(userId) {
  document.getElementById("resetPassUserId").value = userId;
  document.getElementById("inputPasswordBaru").value = "";
  openModal("modalResetPass");
}

function simpanResetPass() {
  const userId = document.getElementById("resetPassUserId").value;
  const passwordBaru = document
    .getElementById("inputPasswordBaru")
    .value.trim();

  if (!passwordBaru) {
    showToast("Gagal", "Password baru tidak boleh kosong.", "danger");
    return;
  }

  if (passwordBaru.length < 6) {
    showToast("Gagal", "Password minimal 6 karakter.", "danger");
    return;
  }

  const users = getMasterUsers();
  const idx = users.findIndex((u) => u.id === userId);

  if (idx !== -1) {
    const nama = users[idx].nama;
    users[idx].password = passwordBaru;
    saveData("master_users", users);
    addLog(`Password direset: ${nama}`, "🔑", "yellow");
    showToast("Berhasil", `Password ${nama} berhasil direset.`, "success");
  }

  closeModal("modalResetPass");
}

// ── LOGOUT ────────────────────────────────────

function handleLogout() {
  if (confirm("Yakin ingin keluar?")) {
    clearSession();
    window.location.href = "index.html";
  }
}
