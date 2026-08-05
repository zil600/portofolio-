/* ==========================================================================
   JAVASCRIPT FILE - PORTFOLIO INTERAKTIF ZIL MIZUNO
   Vanilla JS murni tanpa library, kompatibel penuh untuk Spck Editor Android.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. SET UP THEME (DARK / LIGHT) ---
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'dark';
    
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    if(themeToggle) {
        themeToggle.addEventListener('click', () => {
            let theme = document.documentElement.getAttribute('data-theme');
            let newTheme = theme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }

    function updateThemeIcon(theme) {
        if(!themeToggle) return;
        themeToggle.innerHTML = theme === 'dark' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    }


    // --- 2. MOBILE MENU HAMBURGER NAVIGATION ---
    const hamburger = document.getElementById('hamburgerMenu');
    const navMenu = document.getElementById('navMenu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu saat klik link navigasi manapun
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }


    // --- 3. BACKGROUND MATRIX RAIN EFFECT ---
    const canvas = document.getElementById('matrixCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*()_=+";
        const fontSize = 16;
        const columns = Math.floor(width / fontSize);
        const rainDrops = Array(columns).fill(1);

        const drawMatrix = () => {
            ctx.fillStyle = 'rgba(10, 10, 10, 0.05)';
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-color').trim() || '#00ff41';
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

        let matrixInterval = setInterval(drawMatrix, 30);

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });

        // Toggle on/off matrix background button
        const toggleMatrixBtn = document.getElementById('toggleMatrixBtn');
        let isMatrixRunning = true;
        if(toggleMatrixBtn) {
            toggleMatrixBtn.addEventListener('click', () => {
                if(isMatrixRunning) {
                    clearInterval(matrixInterval);
                    ctx.clearRect(0, 0, width, height);
                    toggleMatrixBtn.style.opacity = '0.4';
                } else {
                    matrixInterval = setInterval(drawMatrix, 30);
                    toggleMatrixBtn.style.opacity = '1';
                }
                isMatrixRunning = !isMatrixRunning;
            });
        }
    }


    // --- 4. TYPING EFFECT (HERO HEADLINE) ---
    const typingElement = document.getElementById('typingEffect');
    if (typingElement) {
        const textToType = "ZIL MIZUNO";
        let charIndex = 0;

        function type() {
            if (charIndex < textToType.length) {
                typingElement.textContent += textToType.charAt(charIndex);
                charIndex++;
                setTimeout(type, 150);
            }
        }
        setTimeout(type, 500); // Tunda mulai animasi sejenak demi transisi halaman halus
    }


    // --- 5. SCROLL REVEAL ANIMATION (FADE UP) ---
    const revealElements = document.querySelectorAll('.reveal');
    const revealOnScroll = () => {
        revealElements.forEach(el => {
            const elementTop = el.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            if (elementTop < windowHeight * 0.85) {
                el.classList.add('visible');
            }
        });
    };
    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Triger sekali di awal load


    // --- 6. STATS COUNTER ANIMATION ---
    const counters = document.querySelectorAll('.stat-number');
    if(counters.length > 0) {
        const runCounters = () => {
            counters.forEach(counter => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText;
                const speed = target / 50; 

                if (count < target) {
                    counter.innerText = Math.ceil(count + speed);
                    setTimeout(runCounters, 40);
                } else {
                    counter.innerText = target + "+";
                }
            });
        };

        // Trigger counter pas element terlihat di screen viewport
        let counterTriggered = false;
        window.addEventListener('scroll', () => {
            const statsSec = document.querySelector('.stats-section');
            if(statsSec && !counterTriggered) {
                const topPos = statsSec.getBoundingClientRect().top;
                if(topPos < window.innerHeight) {
                    runCounters();
                    counterTriggered = true;
                }
            }
        });
    }


    // --- 7. MODAL CV CONTROLLER ---
    const cvBtn = document.getElementById('cvBtn');
    const cvModal = document.getElementById('cvModal');
    const closeModalBtn = document.querySelector('.close-modal');

    if(cvBtn && cvModal) {
        cvBtn.addEventListener('click', () => cvModal.style.display = 'flex');
        if(closeModalBtn) closeModalBtn.addEventListener('click', () => cvModal.style.display = 'none');
        window.addEventListener('click', (e) => { if(e.target === cvModal) cvModal.style.display = 'none'; });
    }


    // --- 8. PRICING TOGGLE SYSTEM & DATA PACKAGES ---
    const pricingToggle = document.getElementById('pricingToggle');
    const pricingGrid = document.getElementById('pricingGrid');

    const packages = {
        web: [
            { name: 'Starter', price: 'Rp 2.500.000', features: ['3 Halaman Utama', 'Desain Responsif Mobile', 'Free Domain & Hosting 1 Th', 'Support 1 Bulan'] },
            { name: 'Professional', price: 'Rp 7.500.000', features: ['Halaman Unlimited', 'Sistem Database E-Commerce', 'SEO Optimization Dasar', 'Security Hardening', 'Support 6 Bulan'], popular: true },
            { name: 'Enterprise', price: 'Custom Price', features: ['Arsitektur Custom Khusus', 'Integrasi API External', 'Audit Keamanan Skala Tinggi', 'Dedicated Server Setup', 'Support 24/7 Selamanya'] }
        ],
        cyber: [
            { name: 'Starter Pentest', price: 'Rp 5.000.000', features: ['Vulnerability Scanning Otomatis', 'Manual Assessment Celah Web Utama', 'Laporan Singkat PDF Temuan', '1x Uji Validasi Patch'] },
            { name: 'Professional Audit', price: 'Rp 15.000.000', features: ['Full Penetration Testing Komprehensif', 'Analisis Logic & Input Bug Ekstrim', 'PDF Laporan Resmi Detail Standar OWASP', '3x Sesi Konsultasi Mitigasi perbaikan'], popular: true },
            { name: 'Enterprise Protect', price: 'Custom Price', features: ['Source Code Review Menyeluruh', 'Network Infrastruktur Pentesting', 'Simulasi Serangan Ransomware/Malware', '24/7 Security Incident Response Team'] }
        ]
    };

    function renderPricing(type) {
        if(!pricingGrid) return;
        pricingGrid.innerHTML = '';
        
        // Update label styles
        document.getElementById('webLabel')?.classList.toggle('active', type === 'web');
        document.getElementById('cyberLabel')?.classList.toggle('active', type === 'cyber');

        packages[type].forEach(pkg => {
            const card = document.createElement('div');
            card.className = 'pricing-card';
            
            let featuresList = pkg.features.map(f => `<li><i class="fas fa-check"></i> ${f}</li>`).join('');
            
            card.innerHTML = `
                ${pkg.popular ? '<span class="popular-badge">Most Popular</span>' : ''}
                <h3>${pkg.name}</h3>
                <h2 class="accent" style="margin:1rem 0;">${pkg.price}</h2>
                <ul class="pricing-features">${featuresList}</ul>
                <button type="button" class="btn ${pkg.popular ? 'btn-primary' : 'btn-secondary'} card-btn choose-package-btn"
                    data-name="${pkg.name}" data-price="${pkg.price}" data-category="${type}">
                    <i class="fas fa-cart-plus"></i> Pilih Paket
                </button>
            `;
            pricingGrid.appendChild(card);
        });
    }

    if(pricingToggle) {
        pricingToggle.addEventListener('change', (e) => {
            renderPricing(e.target.checked ? 'cyber' : 'web');
        });
        // Render default web pricing pas pertama kali masuk halaman pricing.html
        renderPricing('web');
    }


    // --- 9. ACCORDION FAQ CONTROLLER ---
    document.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', () => {
            const content = header.nextElementSibling;
            const icon = header.querySelector('i');
            
            if(content.style.maxHeight && content.style.maxHeight !== '0px') {
                content.style.maxHeight = '0px';
                content.style.padding = '0 1rem';
                icon.style.transform = 'rotate(0deg)';
            } else {
                content.style.maxHeight = content.scrollHeight + 30 + 'px';
                content.style.padding = '1rem';
                icon.style.transform = 'rotate(180deg)';
            }
        });
    });


    // --- 10. PORTFOLIO FILTER SYSTEM ---
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                if (filterValue === 'all' || card.classList.contains(filterValue)) {
                    card.style.display = 'block';
                    setTimeout(() => card.style.opacity = '1', 50);
                } else {
                    card.style.opacity = '0';
                    setTimeout(() => card.style.display = 'none', 300);
                }
            });
        });
    });


    // --- 11. PORTFOLIO PROJECT DETAIL POPUP (MODAL) ---
    const projectModal = document.getElementById('projectModal');
    const modalTitle = document.getElementById('modalProjectTitle');
    const modalDesc = document.getElementById('modalProjectDesc');
    const closeProjectModal = document.getElementById('closeProjectModal');

    document.querySelectorAll('.open-project').forEach(button => {
        button.addEventListener('click', () => {
            if(projectModal) {
                modalTitle.textContent = button.getAttribute('data-title');
                modalDesc.textContent = button.getAttribute('data-desc');
                projectModal.style.display = 'flex';
            }
        });
    });

    if(closeProjectModal) {
        closeProjectModal.addEventListener('click', () => projectModal.style.display = 'none');
    }


    // --- 12. "COMING SOON" ALERT UNTUK DUMMY LINK PROYEK ---
    document.querySelectorAll('.link-coming').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            alert("Aksi Demo / Source Code: Sistem repositori privat aman. Proyek ini segera dipindahkan ke repositori publik!");
        });
    });


    // --- 13. CONTACT FORM VALIDATION & AUTO-SAVE (LOCALSTORAGE) ---
    const contactForm = document.getElementById('contactForm');
    const formFields = ['name', 'email', 'message'];

    // Auto-load draft data form jika ada di localStorage
    if (contactForm) {
        formFields.forEach(field => {
            const savedValue = localStorage.getItem(`draft_${field}`);
            if (savedValue) {
                document.getElementById(field).value = savedValue;
            }
        });

        // Simpan draf isian form tiap 5 detik secara otomatis (Auto-Save)
        setInterval(() => {
            formFields.forEach(field => {
                const element = document.getElementById(field);
                if(element) localStorage.setItem(`draft_${field}`, element.value);
            });
        }, 5000);

        // Validasi real-time saat user mengetik/input data keluar dari field
        formFields.forEach(field => {
            const inputElement = document.getElementById(field);
            inputElement.addEventListener('blur', () => validateField(inputElement));
            inputElement.addEventListener('input', () => {
                if(inputElement.parentElement.classList.contains('invalid')) {
                    validateField(inputElement);
                }
            });
        });

        function validateField(input) {
            let isValid = true;
            if(input.id === 'email') {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                isValid = emailRegex.test(input.value);
            } else {
                isValid = input.value.trim() !== '';
            }

            if(!isValid) {
                input.parentElement.classList.add('invalid');
                input.parentElement.classList.remove('valid');
            } else {
                input.parentElement.classList.remove('invalid');
                input.parentElement.classList.add('valid');
            }
            return isValid;
        }

        // Handle Event Form Submit
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Cek perlindungan Anti-Spam Honeypot Field
            if(document.getElementById('honeypot').value !== '') {
                console.log('Spam bot detected!');
                return; 
            }

            // Validasi akhir seluruh field sebelum benar-benar terkirim
            let isFormValid = true;
            formFields.forEach(field => {
                const el = document.getElementById(field);
                if(!validateField(el)) isFormValid = false;
            });

            if(!isFormValid) return;

            // Efek Animasi Loading State Spinner pada Button Submit
            const submitBtn = document.getElementById('submitBtn');
            const btnText = document.getElementById('btnText');
            const btnSpinner = document.getElementById('btnSpinner');

            submitBtn.disabled = true;
            btnText.classList.add('hidden');
            btnSpinner.classList.remove('hidden');

            // Simulasi Ajax delay backend pengiriman data 1.5 detik
            setTimeout(() => {
                // Clear semua isi draf input di localStorage sesudah form sukses disubmit
                formFields.forEach(field => localStorage.removeItem(`draft_${field}`));
                contactForm.reset();
                
                // Reset styling kelas validasi hijau/merah
                document.querySelectorAll('.form-group').forEach(fg => fg.classList.remove('valid'));

                // Kembalikan status tombol kirim
                submitBtn.disabled = false;
                btnText.classList.remove('hidden');
                btnSpinner.classList.add('hidden');

                // Tampilkan Modal sukses pop up pemberitahuan
                const successModal = document.getElementById('successModal');
                if(successModal) successModal.style.display = 'flex';

            }, 1500);
        });
    }

    // Penutup Tombol Close Modal Sukses Kontak Form
    const closeSuccessModal = document.getElementById('closeSuccessModal');
    if(closeSuccessModal) {
        closeSuccessModal.addEventListener('click', () => {
            document.getElementById('successModal').style.display = 'none';
        });
    }


    // --- 14. COPY TO CLIPBOARD EMAIL UTILITY ---
    const copyEmailBtn = document.getElementById('copyEmailBtn');
    if(copyEmailBtn) {
        copyEmailBtn.addEventListener('click', () => {
            const emailAddress = "zil.mizuno@example.com"; // Ganti dengan email asli Anda
            navigator.clipboard.writeText(emailAddress).then(() => {
                alert("Alamat email '" + emailAddress + "' berhasil disalin ke clipboard!");
            }).catch(err => {
                console.error('Gagal menyalin text: ', err);
            });
        });
    }


    // --- 15. AUTO FILL PARAMETER URL DETECTOR ---
    const urlParams = new URLSearchParams(window.location.search);
    const serviceParam = urlParams.get('service');
    const packageParam = urlParams.get('package');
    const subjectSelect = document.getElementById('subject');

    if(subjectSelect) {
        if(serviceParam === 'webdev' || packageParam?.includes('starter') || packageParam?.includes('professional') && !packageParam?.includes('audit')) {
            subjectSelect.value = 'webdev';
        } else if (serviceParam === 'pentest' || serviceParam === 'malware' || serviceParam === 'consult' || packageParam?.includes('audit') || packageParam?.includes('protect')) {
            subjectSelect.value = 'cybersecurity';
        }
    }


    // --- 16. SIMULASI VISITOR COUNTER LOCALSTORAGE ---
    const visitorCountEl = document.getElementById('visitorCount');
    if(visitorCountEl) {
        let currentVisitors = parseInt(localStorage.getItem('simulated_visitors') || '137');
        currentVisitors++;
        localStorage.setItem('simulated_visitors', currentVisitors);
        visitorCountEl.textContent = currentVisitors;
    }


    // --- 17. BONUS EASTER EGG: KONAMI CODE DETECTOR ---
    const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiCodeIndex = 0;

    document.addEventListener('keydown', (e) => {
        if (e.key === konamiCode[konamiCodeIndex]) {
            konamiCodeIndex++;
            if (konamiCodeIndex === konamiCode.length) {
                alert("🔒 SYSTEM HACKED: Easter Egg Konami Code Berhasil Diaktifkan! Salam hangat, Zil Mizuno.");
                document.body.style.filter = "invert(1) hue-rotate(90deg)";
                konamiCodeIndex = 0;
            }
        } else {
            konamiCodeIndex = 0;
        }
    });
});
