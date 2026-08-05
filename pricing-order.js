/* ==========================================================================
   PRICING-ORDER.JS - LOGIKA "PILIH PAKET" -> PESANAN (KHUSUS PRICING.HTML)
   Menghubungkan tombol paket dengan sistem login Pengguna & transaksi.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    const orderModal = document.getElementById('orderModal');
    const orderPackageInfo = document.getElementById('orderPackageInfo');
    const orderNotes = document.getElementById('orderNotes');
    const confirmOrderBtn = document.getElementById('confirmOrderBtn');
    const closeOrderModal = document.getElementById('closeOrderModal');

    let selectedPackage = null;

    // Delegasi event karena kartu paket di-generate ulang secara dinamis
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.choose-package-btn');
        if (!btn) return;

        const nickname = zmGetCurrentUser();
        if (!nickname) {
            // Belum login -> arahkan ke halaman login, lalu balik ke pricing.html
            window.location.href = './login.html?redirect=pricing.html';
            return;
        }

        selectedPackage = {
            name: btn.getAttribute('data-name'),
            price: btn.getAttribute('data-price'),
            category: btn.getAttribute('data-category')
        };

        orderPackageInfo.innerHTML = `Paket: <strong class="accent">${selectedPackage.name}</strong> (${selectedPackage.category === 'cyber' ? 'Cybersecurity' : 'Web Dev'})<br>Harga: <strong>${selectedPackage.price}</strong><br>Atas nama: <strong>${nickname}</strong>`;
        orderNotes.value = '';
        orderModal.style.display = 'flex';
    });

    confirmOrderBtn?.addEventListener('click', () => {
        if (!selectedPackage) return;

        const result = zmCreateTransaction(
            selectedPackage.name,
            selectedPackage.category,
            selectedPackage.price,
            orderNotes.value
        );

        orderModal.style.display = 'none';

        if (result.ok) {
            alert('✅ ' + result.msg);
        } else {
            alert('⚠️ ' + result.msg);
        }
        selectedPackage = null;
    });

    closeOrderModal?.addEventListener('click', () => orderModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === orderModal) orderModal.style.display = 'none';
    });
});
