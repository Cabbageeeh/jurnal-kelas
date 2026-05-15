/* =============================================
   JURNAL KELAS — auth.js
   Login, logout, dan manajemen session
   ============================================= */

// Role yang sedang dipilih di tab login
let selectedRole = "guru";

// Ganti tab Guru / Siswa
function switchRole(role) {
  selectedRole = role;

  document
    .querySelectorAll(".role-tab")
    .forEach((tab) => tab.classList.remove("active"));
  document.getElementById("tab-" + role).classList.add("active");

  document.getElementById("username").value = "";
  document.getElementById("password").value = "";
  hideError();
}

// Tampilkan/sembunyikan password
function togglePassword() {
  const input = document.getElementById("password");
  const btn = document.getElementById("toggleBtn");
  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "🙈";
  } else {
    input.type = "password";
    btn.textContent = "👁️";
  }
}

// Tampilkan pesan error
function showError(msg) {
  const el = document.getElementById("errorMsg");
  document.getElementById("errorText").textContent = msg;
  el.classList.add("show");
}

// Sembunyikan pesan error
function hideError() {
  document.getElementById("errorMsg").classList.remove("show");
}

// ── PROSES LOGIN ──────────────────────────────

function handleLogin() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  // Validasi input kosong
  if (!username || !password) {
    showError("Username dan password tidak boleh kosong.");
    return;
  }

  // Cari user yang cocok
  const semuaUsers = getMasterUsers();
  const user = semuaUsers.find(
    (u) =>
      u.username === username &&
      u.password === password &&
      u.role === selectedRole,
  );

  if (!user) {
    showError("Username, password, atau peran tidak sesuai.");
    return;
  }

  // Simpan session
  setSession(user);

  // Pastikan kelas aktif dibersihkan dulu
  clearKelasAktif();

  hideError();

  // Animasi loading tombol
  const btn = document.getElementById("btnLogin");
  btn.textContent = "Memuat...";
  btn.disabled = true;

  // Redirect sesuai role
  setTimeout(() => {
    if (user.role === "admin") {
      window.location.href = "admin.html";
    } else {
      window.location.href = "pilih-kelas.html";
    }
  }, 600);
}

// Login dengan Enter
document.addEventListener("keydown", function (e) {
  if (e.key === "Enter") handleLogin();
});

// Jika sudah login dan sudah pilih kelas → langsung dashboard
// Jika sudah login tapi belum pilih kelas → ke pilih kelas
window.addEventListener("load", function () {
  const user = getSession();
  if (user) {
    if (user.role === "admin") {
      window.location.href = "admin.html";
    } else if (getKelasAktif()) {
      window.location.href = "dashboard.html";
    } else {
      window.location.href = "pilih-kelas.html";
    }
  }
});
