/* ==========================================================================
   LOGIN-SCRIPT.JS - LOGIKA HALAMAN LOGIN (PENGGUNA & ADMIN)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    // --- THEME TOGGLE (sinkron dengan halaman lain) ---
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', currentTheme);
    if (themeToggle) {
        themeToggle.innerHTML = currentTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        themeToggle.addEventListener('click', () => {
            const theme = document.documentElement.getAttribute('data-theme');
            const newTheme = theme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            themeToggle.innerHTML = newTheme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
    }

    // --- MATRIX RAIN BACKGROUND ---
    const canvas = document.getElementById('matrixCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;
        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*()";
        const fontSize = 16;
        const columns = Math.floor(width / fontSize);
        const rainDrops = Array(columns).fill(1);
        const drawMatrix = () => {
            ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
            ctx.fillRect(0, 0, width, height);
            ctx.fillStyle = '#00ff41';
            ctx.font = fontSize + 'px monospace';
            for (let i = 0; i < rainDrops.length; i++) {
                const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
                ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);
                if (rainDrops[i] * fontSize > height && Math.random() > 0.975) rainDrops[i] = 0;
                rainDrops[i]++;
            }
        };
        setInterval(drawMatrix, 30);
        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });
    }

    // --- REDIRECT TARGET (?redirect=pricing.html) ---
    const urlParams = new URLSearchParams(window.location.search);
    const redirectTarget = urlParams.get('redirect');

    // Kalau sudah login pengguna & buka halaman ini, langsung lempar balik
    if (zmGetCurrentUser() && !urlParams.get('force')) {
        window.location.href = redirectTarget ? `./${redirectTarget}` : './index.html';
        return;
    }

    // --- ROLE SWITCH: PENGGUNA / ADMIN ---
    const roleButtons = document.querySelectorAll('.role-btn');
    const panelUser = document.getElementById('panelUser');
    const panelAdmin = document.getElementById('panelAdmin');

    roleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            roleButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const role = btn.getAttribute('data-role');
            panelUser.classList.toggle('active', role === 'user');
            panelAdmin.classList.toggle('active', role === 'admin');
            clearMessage();
        });
    });

    // --- MODE SWITCH: MASUK / DAFTAR (di panel pengguna) ---
    const modeButtons = document.querySelectorAll('.mode-btn');
    const userLoginForm = document.getElementById('userLoginForm');
    const userRegisterForm = document.getElementById('userRegisterForm');

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const mode = btn.getAttribute('data-mode');
            userLoginForm.classList.toggle('active', mode === 'login');
            userRegisterForm.classList.toggle('active', mode === 'register');
            clearMessage();
        });
    });

    // --- FEEDBACK MESSAGE HELPER ---
    const authMessage = document.getElementById('authMessage');
    function showMessage(text, type) {
        authMessage.textContent = text;
        authMessage.className = `auth-message ${type}`;
        authMessage.classList.remove('hidden');
    }
    function clearMessage() {
        authMessage.classList.add('hidden');
    }

    // --- SUBMIT: LOGIN PENGGUNA ---
    userLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nickname = document.getElementById('loginNickname').value;
        const password = document.getElementById('loginPassword').value;
        const result = zmLoginCustomer(nickname, password);

        if (result.ok) {
            showMessage(result.msg, 'success');
            setTimeout(() => {
                window.location.href = redirectTarget ? `./${redirectTarget}` : './index.html';
            }, 700);
        } else {
            showMessage(result.msg, 'error');
        }
    });

    // --- SUBMIT: DAFTAR PENGGUNA ---
    userRegisterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nickname = document.getElementById('regNickname').value;
        const password = document.getElementById('regPassword').value;
        const email = document.getElementById('regEmail').value;
        const phone = document.getElementById('regPhone').value;

        const result = zmRegisterCustomer(nickname, password, email, phone);
        if (result.ok) {
            showMessage(result.msg, 'success');
            userRegisterForm.reset();
            // Otomatis pindah ke tab Masuk & isi nickname
            setTimeout(() => {
                document.querySelector('.mode-btn[data-mode="login"]').click();
                document.getElementById('loginNickname').value = nickname;
            }, 600);
        } else {
            showMessage(result.msg, 'error');
        }
    });

    // --- SUBMIT: LOGIN ADMIN ---
    const adminLoginForm = document.getElementById('adminLoginForm');
    adminLoginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('adminUsername').value;
        const password = document.getElementById('adminPassword').value;
        const result = zmLoginAdmin(username, password);

        if (result.ok) {
            showMessage(result.msg, 'success');
            setTimeout(() => window.location.href = './admin.html', 500);
        } else {
            showMessage(result.msg, 'error');
        }
    });
});
