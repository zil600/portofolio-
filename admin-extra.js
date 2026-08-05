/* ==========================================================================
   ADMIN-EXTRA.JS - LOGIKA DATA PELANGGAN, TRANSAKSI, & TULIS CODE (ADMIN)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==================== DATA PELANGGAN ==================== */
    const customersTableBody = document.getElementById('customersTableBody');
    const statTotalCustomers = document.getElementById('statTotalCustomers');

    function renderCustomers() {
        if (!customersTableBody) return;
        const customers = zmGetCustomers();
        const transactions = zmGetTransactions();

        if (statTotalCustomers) statTotalCustomers.textContent = customers.length;

        customersTableBody.innerHTML = '';

        if (customers.length === 0) {
            customersTableBody.innerHTML = `<tr class="empty-row"><td colspan="6">Belum ada pelanggan yang mendaftar.</td></tr>`;
            return;
        }

        customers.slice().reverse().forEach(cust => {
            const txCount = transactions.filter(t => t.nickname === cust.nickname).length;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${cust.nickname}</strong></td>
                <td>${cust.email || '-'}</td>
                <td>${cust.phone || '-'}</td>
                <td>${formatDate(cust.createdAt)}</td>
                <td>${txCount}</td>
                <td><button class="btn btn-danger btn-sm delete-customer-btn" data-id="${cust.id}"><i class="fas fa-trash"></i></button></td>
            `;
            customersTableBody.appendChild(tr);
        });

        customersTableBody.querySelectorAll('.delete-customer-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                if (confirm('Hapus data pelanggan ini?')) {
                    const list = zmGetCustomers().filter(c => c.id !== id);
                    zmSaveCustomers(list);
                    renderCustomers();
                }
            });
        });
    }

    /* ==================== TRANSAKSI ==================== */
    const transactionsTableBody = document.getElementById('transactionsTableBody');
    const statTotalTransactions = document.getElementById('statTotalTransactions');
    const pendingCountBadge = document.getElementById('pendingCount');

    const statusLabels = { pending: 'Pending', diproses: 'Diproses', selesai: 'Selesai', batal: 'Batal' };

    function renderTransactions() {
        if (!transactionsTableBody) return;
        const transactions = zmGetTransactions();

        if (statTotalTransactions) statTotalTransactions.textContent = transactions.length;
        if (pendingCountBadge) {
            const pendingCount = transactions.filter(t => t.status === 'pending').length;
            pendingCountBadge.textContent = pendingCount;
        }

        transactionsTableBody.innerHTML = '';

        if (transactions.length === 0) {
            transactionsTableBody.innerHTML = `<tr class="empty-row"><td colspan="8">Belum ada transaksi masuk.</td></tr>`;
            return;
        }

        transactions.slice().reverse().forEach(tx => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${formatDate(tx.date)}</td>
                <td><strong>${tx.nickname}</strong></td>
                <td>${tx.package}</td>
                <td><span class="badge">${tx.category === 'cyber' ? 'Cybersecurity' : 'Web Dev'}</span></td>
                <td>${tx.price}</td>
                <td>${tx.notes ? tx.notes : '-'}</td>
                <td>
                    <select class="status-select status-${tx.status}" data-id="${tx.id}">
                        ${Object.entries(statusLabels).map(([val, label]) => `<option value="${val}" ${tx.status === val ? 'selected' : ''}>${label}</option>`).join('')}
                    </select>
                </td>
                <td><button class="btn btn-danger btn-sm delete-transaction-btn" data-id="${tx.id}"><i class="fas fa-trash"></i></button></td>
            `;
            transactionsTableBody.appendChild(tr);
        });

        transactionsTableBody.querySelectorAll('.status-select').forEach(select => {
            select.addEventListener('change', () => {
                const id = parseInt(select.getAttribute('data-id'));
                const list = zmGetTransactions();
                const tx = list.find(t => t.id === id);
                if (tx) {
                    tx.status = select.value;
                    zmSaveTransactions(list);
                    select.className = `status-select status-${tx.status}`;
                    if (pendingCountBadge) pendingCountBadge.textContent = list.filter(t => t.status === 'pending').length;
                }
            });
        });

        transactionsTableBody.querySelectorAll('.delete-transaction-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                if (confirm('Hapus transaksi ini?')) {
                    const list = zmGetTransactions().filter(t => t.id !== id);
                    zmSaveTransactions(list);
                    renderTransactions();
                    renderCustomers();
                }
            });
        });
    }

    function formatDate(isoString) {
        try {
            const d = new Date(isoString);
            return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
                   ' ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        } catch (e) {
            return isoString;
        }
    }

    /* ==================== TULIS CODE (LIVE EDITOR) ==================== */
    const codeHtml = document.getElementById('codeHtml');
    const codeCss = document.getElementById('codeCss');
    const codeJs = document.getElementById('codeJs');
    const codePreviewFrame = document.getElementById('codePreviewFrame');
    const runCodeBtn = document.getElementById('runCodeBtn');
    const saveSnippetBtn = document.getElementById('saveSnippetBtn');
    const downloadSnippetBtn = document.getElementById('downloadSnippetBtn');
    const clearCodeBtn = document.getElementById('clearCodeBtn');
    const snippetsTableBody = document.getElementById('snippetsTableBody');

    function buildPreviewDoc() {
        return `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><style>${codeCss?.value || ''}</style></head>
<body>${codeHtml?.value || ''}
<script>${codeJs?.value || ''}<\/script>
</body>
</html>`;
    }

    function runPreview() {
        if (!codePreviewFrame) return;
        codePreviewFrame.srcdoc = buildPreviewDoc();
    }

    runCodeBtn?.addEventListener('click', runPreview);
    // Auto-run pas pertama kali tab dibuka & tiap kali user ganti tab ke sini
    document.querySelector('.menu-item[data-tab="codeeditor"]')?.addEventListener('click', () => {
        setTimeout(runPreview, 50);
    });

    function getSnippets() {
        return JSON.parse(localStorage.getItem('zm_snippets')) || [];
    }
    function saveSnippets(list) {
        localStorage.setItem('zm_snippets', JSON.stringify(list));
    }

    function renderSnippets() {
        if (!snippetsTableBody) return;
        const snippets = getSnippets();
        snippetsTableBody.innerHTML = '';

        if (snippets.length === 0) {
            snippetsTableBody.innerHTML = `<tr class="empty-row"><td colspan="3">Belum ada snippet tersimpan.</td></tr>`;
            return;
        }

        snippets.slice().reverse().forEach(snip => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${snip.name}</strong></td>
                <td>${formatDate(snip.date)}</td>
                <td>
                    <button class="btn btn-secondary btn-sm load-snippet-btn" data-id="${snip.id}"><i class="fas fa-folder-open"></i> Muat</button>
                    <button class="btn btn-danger btn-sm delete-snippet-btn" data-id="${snip.id}"><i class="fas fa-trash"></i></button>
                </td>
            `;
            snippetsTableBody.appendChild(tr);
        });

        snippetsTableBody.querySelectorAll('.load-snippet-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                const snip = getSnippets().find(s => s.id === id);
                if (snip) {
                    codeHtml.value = snip.html;
                    codeCss.value = snip.css;
                    codeJs.value = snip.js;
                    runPreview();
                }
            });
        });

        snippetsTableBody.querySelectorAll('.delete-snippet-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.getAttribute('data-id'));
                if (confirm('Hapus snippet ini?')) {
                    saveSnippets(getSnippets().filter(s => s.id !== id));
                    renderSnippets();
                }
            });
        });
    }

    saveSnippetBtn?.addEventListener('click', () => {
        const name = prompt('Nama snippet ini apa?', 'Snippet baru');
        if (!name) return;
        const snippets = getSnippets();
        snippets.push({
            id: Date.now(),
            name: name.trim(),
            html: codeHtml.value,
            css: codeCss.value,
            js: codeJs.value,
            date: new Date().toISOString()
        });
        saveSnippets(snippets);
        renderSnippets();
    });

    downloadSnippetBtn?.addEventListener('click', () => {
        const blob = new Blob([buildPreviewDoc()], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'kode-hasil-editor.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    clearCodeBtn?.addEventListener('click', () => {
        if (!confirm('Bersihkan semua isi editor (HTML/CSS/JS)?')) return;
        codeHtml.value = '';
        codeCss.value = '';
        codeJs.value = '';
        runPreview();
    });

    /* ==================== INISIALISASI ==================== */
    renderCustomers();
    renderTransactions();
    renderSnippets();
    runPreview();
});
