/* ==========================================================================
   AUTH.JS - MODUL LOGIN PENGGUNA & ADMIN (ZIL MIZUNO PORTFOLIO)
   Sistem autentikasi sederhana berbasis localStorage / sessionStorage.
   Dipakai bersama oleh semua halaman (index, services, pricing, projects,
   contact, login, admin).

   CATATAN JUJUR: karena situs ini murni statis (HTML/CSS/JS tanpa server),
   penyimpanan disimpan di browser (localStorage/sessionStorage). Ini cukup
   untuk demo portofolio & memisahkan akses pengguna/admin, tapi BUKAN
   pengamanan tingkat produksi (password tidak di-hash, semua data ada di
   sisi klien). Kalau nanti dipakai serius, sebaiknya dipindah ke backend.
   ========================================================================== */

const ZM_KEYS = {
    customers: 'zm_customers',
    currentUser: 'zm_current_user',
    transactions: 'zm_transactions',
    snippets: 'zm_snippets',
    adminSession: 'zm_admin_session',
    adminName: 'zm_admin_name'
};

// Kredensial Admin (Root Admin tunggal)
const ZM_ADMIN_CREDENTIALS = {
    username: 'nazriel',
    password: '00000'
};

/* -------------------- HELPER STORAGE -------------------- */
function zmGetCustomers() {
    return JSON.parse(localStorage.getItem(ZM_KEYS.customers)) || [];
}
function zmSaveCustomers(list) {
    localStorage.setItem(ZM_KEYS.customers, JSON.stringify(list));
}
function zmGetTransactions() {
    return JSON.parse(localStorage.getItem(ZM_KEYS.transactions)) || [];
}
function zmSaveTransactions(list) {
    localStorage.setItem(ZM_KEYS.transactions, JSON.stringify(list));
}

/* -------------------- PENGGUNA (CUSTOMER) -------------------- */
function zmRegisterCustomer(nickname, password, email, phone) {
    nickname = (nickname || '').trim();
    if (!nickname || !password) return { ok: false, msg: 'Nickname dan password wajib diisi.' };
    if (nickname.length < 3) return { ok: false, msg: 'Nickname minimal 3 karakter.' };
    if (password.length < 4) return { ok: false, msg: 'Password minimal 4 karakter.' };

    const customers = zmGetCustomers();
    const exists = customers.some(c => c.nickname.toLowerCase() === nickname.toLowerCase());
    if (exists) return { ok: false, msg: 'Nickname sudah dipakai. Coba nickname lain.' };

    customers.push({
        id: Date.now(),
        nickname,
        password,
        email: (email || '').trim(),
        phone: (phone || '').trim(),
        createdAt: new Date().toISOString()
    });
    zmSaveCustomers(customers);
    return { ok: true, msg: 'Pendaftaran berhasil! Silakan login.' };
}

function zmLoginCustomer(nickname, password) {
    nickname = (nickname || '').trim();
    const customers = zmGetCustomers();
    const found = customers.find(c => c.nickname.toLowerCase() === nickname.toLowerCase() && c.password === password);
    if (!found) return { ok: false, msg: 'Nickname atau password salah.' };
    localStorage.setItem(ZM_KEYS.currentUser, found.nickname);
    return { ok: true, msg: `Selamat datang, ${found.nickname}!` };
}

function zmLogoutCustomer() {
    localStorage.removeItem(ZM_KEYS.currentUser);
}

function zmGetCurrentUser() {
    return localStorage.getItem(ZM_KEYS.currentUser);
}

/* -------------------- ADMIN -------------------- */
function zmLoginAdmin(username, password) {
    if (username === ZM_ADMIN_CREDENTIALS.username && password === ZM_ADMIN_CREDENTIALS.password) {
        sessionStorage.setItem(ZM_KEYS.adminSession, 'true');
        sessionStorage.setItem(ZM_KEYS.adminName, username);
        return { ok: true, msg: 'Login admin berhasil.' };
    }
    return { ok: false, msg: 'Username atau password admin salah.' };
}

function zmLogoutAdmin() {
    sessionStorage.removeItem(ZM_KEYS.adminSession);
    sessionStorage.removeItem(ZM_KEYS.adminName);
}

function zmIsAdminLoggedIn() {
    return sessionStorage.getItem(ZM_KEYS.adminSession) === 'true';
}

/* -------------------- TRANSAKSI (PESANAN) -------------------- */
function zmCreateTransaction(pkgName, category, price, notes) {
    const nickname = zmGetCurrentUser();
    if (!nickname) return { ok: false, msg: 'Anda harus login dulu sebagai Pengguna.' };

    const transactions = zmGetTransactions();
    transactions.push({
        id: Date.now(),
        nickname,
        package: pkgName,
        category,
        price,
        notes: (notes || '').trim(),
        date: new Date().toISOString(),
        status: 'pending'
    });
    zmSaveTransactions(transactions);
    return { ok: true, msg: 'Pesanan berhasil dibuat! Admin akan segera menghubungi Anda.' };
}

/* -------------------- RENDER AREA AKUN DI NAVBAR -------------------- */
function zmRenderNavAccount() {
    const area = document.getElementById('navAccountArea');
    if (!area) return;

    const nickname = zmGetCurrentUser();
    if (nickname) {
        area.innerHTML = `
            <span class="nav-account-wrap">
                <span class="nav-account-name"><i class="fas fa-user"></i> ${nickname}</span>
                <button id="navLogoutBtn" class="btn btn-secondary btn-sm">Logout</button>
            </span>
        `;
        document.getElementById('navLogoutBtn')?.addEventListener('click', () => {
            zmLogoutCustomer();
            window.location.reload();
        });
    } else {
        area.innerHTML = `<a href="./login.html" class="btn btn-primary btn-sm nav-login-btn"><i class="fas fa-right-to-bracket"></i> Login</a>`;
    }
}

document.addEventListener('DOMContentLoaded', zmRenderNavAccount);
