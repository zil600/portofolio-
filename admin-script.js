/* ==========================================================================
   LOGIKA ADMIN DASHBOARD - ZIL MIZUNO
   ========================================================================== */

// 0. GERBANG AUTENTIKASI ADMIN - dijalankan sebelum apapun dirender.
// Kalau belum login sebagai admin (via login.html), langsung tendang keluar.
if (typeof zmIsAdminLoggedIn === 'function' && !zmIsAdminLoggedIn()) {
    window.location.replace('./login.html');
}

document.addEventListener('DOMContentLoaded', () => {

    // Tampilkan nama admin yang sedang login di sidebar
    const adminNameDisplay = document.getElementById('adminNameDisplay');
    if (adminNameDisplay && typeof sessionStorage !== 'undefined') {
        const adminName = sessionStorage.getItem('zm_admin_name');
        if (adminName) adminNameDisplay.textContent = adminName;
    }

    // 1. SWITCH TAB SYSTEM
    const menuItems = document.querySelectorAll('.menu-item');
    const tabPanels = document.querySelectorAll('.tab-panel');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            menuItems.forEach(i => i.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));

            item.classList.add('active');
            const targetTab = item.getAttribute('data-tab');
            document.getElementById(targetTab)?.classList.add('active');
        });
    });

    // 2. MATRIX RAIN EFFECT BACKGROUND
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

                if (rainDrops[i] * fontSize > height && Math.random() > 0.975) {
                    rainDrops[i] = 0;
                }
                rainDrops[i]++;
            }
        };

        setInterval(drawMatrix, 30);
        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });
    }

    // 3. INBOX & LOCALSTORAGE ENGINE
    let messages = JSON.parse(localStorage.getItem('admin_messages')) || [
        { id: 1, date: '2026-08-04', name: 'Budi Santoso', email: 'budi@techcorp.id', subject: 'webdev', message: 'Halo Zil, mau tanya estimasi pembuatan website toko online skala menengah.', status: 'unread' },
        { id: 2, date: '2026-08-05', name: 'Siti Aminah', email: 'siti@sec.org', subject: 'cybersecurity', message: 'Membutuhkan audit penetration testing untuk sistem internal kantor.', status: 'unread' }
    ];

    function saveMessages() {
        localStorage.setItem('admin_messages', JSON.stringify(messages));
        renderInbox();
        updateStats();
    }

    const inboxTableBody = document.getElementById('inboxTableBody');
    const unreadCountBadge = document.getElementById('unreadCount');
    const statTotalInbox = document.getElementById('statTotalInbox');

    function renderInbox() {
        if (!inboxTableBody) return;
        inboxTableBody.innerHTML = '';

        let unreadCount = 0;

        messages.forEach(msg => {
            if (msg.status === 'unread') unreadCount++;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${msg.date}</td>
                <td><strong>${msg.name}</strong></td>
                <td>${msg.email}</td>
                <td><span class="badge">${msg.subject.toUpperCase()}</span></td>
                <td class="${msg.status === 'unread' ? 'status-unread' : 'status-read'}">${msg.status.toUpperCase()}</td>
                <td>
                    <button class="btn btn-secondary btn-sm view-msg-btn" data-id="${msg.id}"><i class="fas fa-eye"></i> Baca</button>
                    <button class="btn btn-danger btn-sm delete-msg-btn" data-id="${msg.id}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            inboxTableBody.appendChild(tr);
        });

        if(unreadCountBadge) unreadCountBadge.textContent = unreadCount;
        if(statTotalInbox) statTotalInbox.textContent = messages.length;

        attachInboxEvents();
    }

    function updateStats() {
        const statVisitors = document.getElementById('statTotalVisitors');
        if(statVisitors) {
            statVisitors.textContent = localStorage.getItem('simulated_visitors') || '138';
        }
    }

    // 4. MODAL BACA PESAN & HAPUS
    const messageModal = document.getElementById('messageModal');
    const msgModalSender = document.getElementById('msgModalSender');
    const msgModalMeta = document.getElementById('msgModalMeta');
    const msgModalBody = document.getElementById('msgModalBody');
    const replyEmailBtn = document.getElementById('replyEmailBtn');

    function attachInboxEvents() {
        document.querySelectorAll('.view-msg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                const msg = messages.find(m => m.id === id);
                if (msg) {
                    msg.status = 'read';
                    saveMessages();

                    msgModalSender.textContent = `Pesan dari: ${msg.name}`;
                    msgModalMeta.textContent = `Email: ${msg.email} | Tanggal: ${msg.date} | Subjek: ${msg.subject}`;
                    msgModalBody.textContent = msg.message;
                    replyEmailBtn.href = `mailto:${msg.email}?subject=Re:%20Jasa%20Zil%20Mizuno`;

                    messageModal.style.display = 'flex';
                }
            });
        });

        document.querySelectorAll('.delete-msg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                if (confirm("Apakah Anda yakin ingin menghapus pesan ini?")) {
                    messages = messages.filter(m => m.id !== id);
                    saveMessages();
                }
            });
        });
    }

    document.getElementById('closeMsgModal')?.addEventListener('click', () => {
        messageModal.style.display = 'none';
    });

    // 5. INTERACTIVE TERMINAL SHELL
    const terminalInput = document.getElementById('terminalInput');
    const terminalHistory = document.getElementById('terminalHistory');

    if (terminalInput) {
        terminalInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = terminalInput.value.trim().toLowerCase();
                appendTerminalHistory(`root@zil-mizuno:# ${cmd}`);
                executeAdminCommand(cmd);
                terminalInput.value = '';
            }
        });
    }

    function appendTerminalHistory(text, isResponse = false) {
        const p = document.createElement('p');
        p.className = isResponse ? 'response' : 'command';
        p.textContent = text;
        terminalHistory.appendChild(p);
        terminalHistory.scrollTop = terminalHistory.scrollHeight;
    }

    function executeAdminCommand(cmd) {
        switch (cmd) {
            case 'help':
                appendTerminalHistory("Daftar Perintah Shell C2:\n - status : Cek status sistem & memori\n - inbox  : Tampilkan ringkasan pesan masuk\n - clear  : Bersihkan layar terminal\n - logout : Keluar dari sesi admin", true);
                break;
            case 'status':
                appendTerminalHistory("STATUS: ALL SYSTEMS OPERATIONAL\nSTORAGE: LocalStorage Synchronized\nFIREWALL: ACTIVE (0 Threats Detected)", true);
                break;
            case 'inbox':
                appendTerminalHistory(`Total Pesan: ${messages.length} | Belum Dibaca: ${messages.filter(m => m.status === 'unread').length}`, true);
                break;
            case 'clear':
                terminalHistory.innerHTML = '';
                break;
            case 'logout':
                if (typeof zmLogoutAdmin === 'function') zmLogoutAdmin();
                window.location.href = './login.html';
                break;
            default:
                if(cmd !== '') {
                    appendTerminalHistory(`Command not recognized: '${cmd}'. Ketik 'help' untuk petunjuk.`, true);
                }
                break;
        }
    }

    // 6. LOGOUT
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        if(confirm("Keluar dari Admin C2 Operations Center?")) {
            if (typeof zmLogoutAdmin === 'function') zmLogoutAdmin();
            window.location.href = './login.html';
        }
    });

    // Inisialisasi awal
    renderInbox();
    updateStats();
});
