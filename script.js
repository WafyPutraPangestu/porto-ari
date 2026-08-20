/* =========================================================================
   SCRIPT.JS — Portfolio Ari Saripudin
   Handles: Lucide icons, scroll animations, skill bar animation,
   navbar scroll effect, mobile menu, smooth scroll, active nav link,
   PARALLAX SCROLL ENGINE
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {

    // 1. Initialize Lucide icons
    lucide.createIcons();

    // =========================================================
    //  PARALLAX SCROLL ENGINE (requestAnimationFrame)
    // =========================================================
    const hero         = document.querySelector('.hero');
    const heroContent  = document.querySelector('.hero-content');
    const heroPhoto    = document.querySelector('.hero-photo');
    const sectionTwo   = document.querySelector('section#experience');

    let ticking = false;

    function runParallax() {
        const scrollY    = window.scrollY;
        const heroH      = hero ? hero.offsetHeight : window.innerHeight;

        // -- Hero content: gerak ke atas lebih lambat dari scroll (parallax)
        if (heroContent) {
            const drift   = scrollY * 0.35;            // 0.35x kecepatan scroll
            const opacity = Math.max(0, 1 - scrollY / (heroH * 0.65));
            heroContent.style.transform = `translateY(${drift}px)`;
            heroContent.style.opacity   = opacity;
        }

        // -- Hero photo: drift lebih pelan + scale sedikit
        if (heroPhoto) {
            const drift   = scrollY * 0.18;
            const scale   = Math.max(0.88, 1 - scrollY / (heroH * 3));
            const opacity = Math.max(0, 1 - scrollY / (heroH * 0.8));
            heroPhoto.style.transform = `translateY(${drift}px) scale(${scale})`;
            heroPhoto.style.opacity   = opacity;
        }

        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(runParallax);
            ticking = true;
        }
    }, { passive: true });

    // Run once on load
    runParallax();

    // =========================================================
    //  SCROLL-TRIGGERED FADE ANIMATIONS (IntersectionObserver)
    // =========================================================
    const animatedEls = document.querySelectorAll('[data-animate]');

    animatedEls.forEach(el => {
        el.style.opacity    = '0';
        el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';

        const type = el.getAttribute('data-animate');
        if (type === 'fade-up')    el.style.transform = 'translateY(40px)';
        else if (type === 'fade-right') el.style.transform = 'translateX(-40px)';
        else if (type === 'fade-left')  el.style.transform = 'translateX(40px)';
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity   = '1';
                entry.target.style.transform = 'translate(0, 0)';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    animatedEls.forEach(el => observer.observe(el));

    // =========================================================
    //  SKILL BAR ANIMATION
    // =========================================================
    const skillBars = document.querySelectorAll('.skill-bar-fill');

    const skillObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const width = entry.target.getAttribute('data-width');
                entry.target.style.transition = 'width 1.2s cubic-bezier(0.25, 0.8, 0.25, 1)';
                entry.target.style.width      = width + '%';
                skillObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });

    skillBars.forEach(bar => {
        bar.style.width = '0%';
        skillObserver.observe(bar);
    });

    // =========================================================
    //  NAVBAR SCROLL EFFECT
    // =========================================================
    const navbar = document.getElementById('navbar');

    const backToTopBtn = document.getElementById('back-to-top');

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        
        // Navbar styling
        if (scrollY > 80) {
            navbar.style.background = 'rgba(9, 12, 17, 0.97)';
            navbar.style.boxShadow  = '0 4px 20px rgba(0,0,0,0.4)';
        } else {
            navbar.style.background = 'rgba(9, 12, 17, 0.85)';
            navbar.style.boxShadow  = 'none';
        }

        // Back to top button visibility
        if (backToTopBtn) {
            if (scrollY > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        }
    }, { passive: true });

    // =========================================================
    //  ACTIVE NAV LINK (robust version)
    // =========================================================
    // Daftar section yang sesuai urutan navbar. 
    // Kita map langsung href navbar ke elemen DOM-nya.
    const navLinks = document.querySelectorAll('.nav-links a');
    
    // Buat peta: href -> elemen target
    const navSectionMap = [];
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
            const el = document.querySelector(href);
            if (el) navSectionMap.push({ link, el, id: href.slice(1) });
        }
    });

    const updateActiveLink = () => {
        const scrollY = window.scrollY;
        const windowH = window.innerHeight;
        const docH = document.documentElement.scrollHeight;
        
        // CASE 1: Jika sudah di paling bawah halaman -> aktifkan "contact"
        if (scrollY + windowH >= docH - 50) {
            navLinks.forEach(l => l.style.color = '');
            const contactLink = document.querySelector('.nav-links a[href="#contact"]');
            if (contactLink) contactLink.style.color = 'var(--accent)';
            return;
        }

        // CASE 2: Cari section mana yang sedang di layar
        let activeId = '';
        const offset = 160; // Sedikit di bawah navbar
        let maxTop = -Infinity;

        // Cek semua section, pilih yang paling dalam/bawah yang sudah dilewati scroll
        navSectionMap.forEach(item => {
            // Gunakan posisi absolut
            const absoluteTop = item.el.getBoundingClientRect().top + scrollY;
            
            if (scrollY + offset >= absoluteTop) {
                if (absoluteTop > maxTop) {
                    maxTop = absoluteTop;
                    activeId = item.id;
                }
            }
        });

        // Update warna
        navLinks.forEach(l => l.style.color = '');
        if (activeId) {
            const activeLink = document.querySelector(`.nav-links a[href="#${activeId}"]`);
            if (activeLink) activeLink.style.color = 'var(--accent)';
        }
    };

    window.addEventListener('scroll', updateActiveLink, { passive: true });
    updateActiveLink();

    // =========================================================
    //  SMOOTH SCROLL (with parallax-aware offset)
    // =========================================================
    //  MOBILE MENU TOGGLE
    // =========================================================
    const menuBtn    = document.getElementById('mobile-menu-btn');
    const navLinksEl = document.getElementById('nav-links');

    // Smooth scroll native (CSS) sudah menangani klik anchor, 
    // kita hanya perlu menutup menu mobile saat link diklik.
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinksEl.classList.contains('mobile-open')) {
                navLinksEl.classList.remove('mobile-open');
            }
        });
    });

    if (menuBtn) {
        menuBtn.addEventListener('click', () => navLinksEl.classList.toggle('mobile-open'));
    }

    // (Typing effect moved to applyLanguage to prevent translation conflicts)

    // =========================================================
    //  FLOATING PARTICLES (hero background)
    // =========================================================
    if (hero) {
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('div');
            p.style.cssText = `
                position: absolute;
                width: ${Math.random() * 4 + 2}px;
                height: ${Math.random() * 4 + 2}px;
                background: rgba(94,234,212,${Math.random() * 0.2 + 0.04});
                border-radius: 50%;
                top: ${Math.random() * 100}%;
                left: ${Math.random() * 100}%;
                pointer-events: none;
                animation: float-particle ${Math.random() * 6 + 4}s ease-in-out infinite;
                animation-delay: ${Math.random() * 3}s;
            `;
            hero.appendChild(p);
        }
    }

    // =========================================================
    //  INJECTED STYLES (particles + mobile menu)
    // =========================================================
    const styleSheet = document.createElement('style');
    styleSheet.textContent = `
        @keyframes float-particle {
            0%,100% { transform: translateY(0) translateX(0); opacity: 0.3; }
            25%      { transform: translateY(-20px) translateX(10px); opacity: 0.7; }
            50%      { transform: translateY(-10px) translateX(-15px); opacity: 0.5; }
            75%      { transform: translateY(-30px) translateX(5px); opacity: 0.8; }
        }

        @media (max-width: 860px) {
            .nav-links.mobile-open {
                display: flex !important;
                flex-direction: column;
                position: absolute;
                top: 100%; left: 0; right: 0;
                background: rgba(9,12,17,0.97);
                backdrop-filter: blur(12px);
                padding: 1.5rem;
                gap: 1rem;
                border-bottom: 1px solid var(--border-subtle);
                animation: slideDown 0.3s ease;
                z-index: 100;
            }
            .mobile-menu-btn { display: inline-flex !important; }
        }
        @media (min-width: 861px) {
            .mobile-menu-btn { display: none !important; }
        }
        @keyframes slideDown {
            from { opacity: 0; transform: translateY(-10px); }
            to   { opacity: 1; transform: translateY(0); }
        }
    `;
    document.head.appendChild(styleSheet);

    // =========================================================
    //  EXPERIENCE ACCORDION
    // =========================================================
    const expItems = document.querySelectorAll('.exp-item');
    expItems.forEach(item => {
        item.addEventListener('click', () => {
            item.classList.toggle('active');
        });
    });

    // =========================================================
    //  LANGUAGE TOGGLE (Bilingual)
    // =========================================================
    const translations = {
        id: {
            "nav_about": "Tentang",
            "nav_exp": "Pengalaman",
            "nav_certs": "Sertifikat",
            "nav_comp": "Kompetensi",
            "nav_contact": "Kontak",
            "nav_gallery": "Galeri",
            "cert_eyebrow": `<i data-lucide="award" style="width:14px;height:14px;"></i> Pencapaian`,
            "cert_title": "Penghargaan & Sertifikat",
            "cert_desc": "Bentuk pengakuan atas dedikasi, keahlian, dan kinerja luar biasa di bidang kelistrikan.",
            "cert_1_title": "Juara 1 Lomba LKS",
            "cert_1_desc": "Pemenang pertama Lomba Kompetensi Siswa (LKS) tingkat provinsi, membuktikan keahlian teknis dan pemecahan masalah yang unggul.",
            "cert_2_title": "Karyawan Terbaik",
            "cert_2_desc": "Penghargaan sebagai karyawan terbaik berkat dedikasi, kedisiplinan, dan kontribusi maksimal dalam tim maintenance.",
            "nav_skills": "Keahlian",
            "nav_gallery": "Galeri",
            "hero_eyebrow": `<i data-lucide="zap" style="width:14px;height:14px;"></i> Portofolio Profesional`,
            "hero_role": "Pemeliharaan Listrik",
            "hero_lead": "Lebih dari 6 tahun pengalaman dalam merawat dan memperbaiki mesin produksi. Berdedikasi dalam pemecahan masalah & memastikan kinerja optimal pada sistem kelistrikan, hidrolik, dan mekanik.",
            "hero_btn_contact": `<i data-lucide="send" style="width:16px;height:16px;"></i> Hubungi Saya`,
            "hero_btn_exp": `<i data-lucide="briefcase" style="width:16px;height:16px;"></i> Lihat Pengalaman`,
            // Selectors for sections without data-i18n
            "#experience .section-head .eyebrow": `<i data-lucide="briefcase" style="width:14px;height:14px;"></i> Karier`,
            "#experience .section-head h2": "Pengalaman Kerja",
            "#experience .section-head p": "Perjalanan profesional dalam pemeliharaan listrik di berbagai perusahaan industri terkemuka.",
            "#skills .card-title": `<i data-lucide="wrench" class="icon"></i> Tingkat Keahlian`,
            "#education .card-title": `<i data-lucide="graduation-cap" class="icon"></i> Pendidikan`,
            "#about .card-title": `<i data-lucide="user" class="icon"></i> Tentang Saya`,
            "#competencies .section-head h2": "Kompetensi Utama",
            "#competencies .section-head p": "Sistem dan teknologi yang saya tangani sehari-hari.",
            "gallery_eyebrow": `<i data-lucide="image" style="width:14px;height:14px;"></i> Visual`,
            "gallery_title": "Galeri Proyek",
            "gallery_desc": "Sekilas tentang pekerjaan harian, pemeliharaan peralatan, dan operasi lapangan saya.",
                                    "gallery_item1_title": "Bottom Hydraulic Shaft Welding",
            "gallery_item1_desc": "Repair and welding process on the bottom hydraulic shaft. This corrective maintenance procedure is crucial to restore structural integrity and ensure the hydraulic system operates optimally under high pressure conditions.",
            "gallery_item2_title": "Air Compressor Installation",
            "gallery_item2_desc": "Setup and installation of an air compressor system to supply pneumatic air pressure to the production line, ensuring pressure stability.",
            "gallery_item3_title": "Mitsubishi PLC Programming",
            "gallery_item3_desc": "Programming, modification, and maintenance of programmable logic controller (PLC) systems using the Mitsubishi platform for advanced industrial machine automation.",
            "gallery_item4_title": "Omron PLC Troubleshooting",
            "gallery_item4_desc": "Conducting in-depth troubleshooting and diagnostics on Omron control systems to resolve production machine downtime quickly and efficiently.",
            "gallery_item5_title": "Control Panel Wiring",
            "gallery_item5_desc": "Installation of new wiring routes in the control panel. Ensuring neatness, current safety, and easy tracing of wiring paths for future maintenance.",
            "gallery_item6_title": "ISO Standard Training",
            "gallery_item6_desc": "Attending ISO standard implementation training for quality management and occupational safety, ensuring operations are always within international regulatory standards.",
            "gallery_item7_title": "PLC System Repair",
            "gallery_item7_desc": "Diagnosing faults and repairing the Programmable Logic Controller system on the assembly line to minimize machine downtime.",
            "gallery_item8_title": "PLC Repair Phase 2",
            "gallery_item8_desc": "In-depth checking and repair of IO (Input/Output) blocks on a malfunctioning PLC.",
            "gallery_item9_title": "Laser Cutting Panel Maintenance",
            "gallery_item9_desc": "Cleaning and checking cable connections on the main panel of the laser cutting machine to prevent short circuits caused by industrial dust.",
            "gallery_item10_title": "PLC Control Simulation",
            "gallery_item10_desc": "Simulating ladder diagram logic for automated machine control systems before actual implementation.",
            "gallery_item11_title": "Omron HMI Display Modification",
            "gallery_item11_desc": "Designing and modifying the Omron Human Machine Interface (HMI) to make it easier for operators to monitor production parameters.",
            "gallery_item12_title": "Laser Cutting Panel Installation",
            "gallery_item12_desc": "Initial assembly and installation process of a dedicated electrical panel to supply power to high-precision laser cutting machines.",
            "gallery_item13_title": "Punching Machine Panel Maintenance",
            "gallery_item13_desc": "Routine inspection of the punching machine panel to ensure contactors and relays function properly without current delay.",
            "gallery_item14_title": "30A MCCB Installation",
            "gallery_item14_desc": "Replacement and installation of a 30 Ampere Molded Case Circuit Breaker (MCCB) as main protection for machine electrical loads.",
            "gallery_item15_title": "Pin Forming Machine Programming",
            "gallery_item15_desc": "Creating an automation program from scratch for a pin forming machine to move precisely according to the mold.",
            "gallery_item16_title": "Mitsubishi GX Works PLC Programming",
            "gallery_item16_desc": "Writing automation control logic in the GX Works environment to integrate various actuators on production line machines.",
            "gallery_item17_title": "Siemens TIA Portal Programming",
            "gallery_item17_desc": "Development of smart controls using TIA Portal (Totally Integrated Automation) software for Siemens PLCs.",
            "gallery_item18_title": "TIA Portal Debugging",
            "gallery_item18_desc": "Online monitoring and debugging process in TIA Portal to resolve robotic arm movement malfunctions.",
            "gallery_item19_title": "Punching Machine Head Setting",
            "gallery_item19_desc": "Performing mechanical calibration on the punching machine head so the strike is always aligned with the mold accuracy point.",
            "gallery_item20_title": "Pump Gearbox Setting",
            "gallery_item20_desc": "Alignment and repair of the transmission system (gearbox) on the hydraulic pump motor for optimal fluid thrust without leaks.",
            "gallery_item21_title": "Punching Head Installation",
            "gallery_item21_desc": "Precision installation and testing process of the head block on an industrial punching machine.",
            "gallery_item22_title": "Factory Lighting Panel Wiring",
            "gallery_item22_desc": "Installation of electrical circuits and contactor timers on the main lighting panel of the factory area for energy efficiency.",
            "gallery_item23_title": "Star-Delta Motor Circuit",
            "gallery_item23_desc": "Assembling and connecting wiring for 3-phase motor starting using the star-delta method to reduce initial current surges.",
            "gallery_item7_title": "Perbaikan Sistem PLC",
            "gallery_item7_desc": "Mendiagnosa kerusakan dan memperbaiki sistem Programmable Logic Controller pada lini perakitan untuk meminimalkan waktu jeda operasi mesin.",
            "gallery_item8_title": "Perbaikan PLC Tahap 2",
            "gallery_item8_desc": "Pengecekan mendalam dan perbaikan blok IO (Input/Output) pada PLC yang mengalami malfungsi.",
            "gallery_item9_title": "Maintenance Panel Cutting Laser",
            "gallery_item9_desc": "Pembersihan dan pengecekan koneksi kabel pada panel utama mesin cutting laser untuk menghindari korsleting akibat debu industri.",
            "gallery_item10_title": "Simulasi Kontrol PLC",
            "gallery_item10_desc": "Melakukan simulasi logika diagram tangga (ladder diagram) untuk sistem kontrol mesin otomatisasi sebelum diimplementasikan secara aktual.",
            "gallery_item11_title": "Modifikasi Tampilan HMI Omron",
            "gallery_item11_desc": "Merancang dan memodifikasi antarmuka Human Machine Interface (HMI) dari Omron untuk memudahkan operator dalam memantau parameter produksi.",
            "gallery_item12_title": "Instalasi Panel Cutting Laser",
            "gallery_item12_desc": "Proses perakitan dan instalasi awal panel listrik khusus untuk menyuplai daya ke mesin cutting laser presisi tinggi.",
            "gallery_item13_title": "Maintenance Panel Punching Machine",
            "gallery_item13_desc": "Pemeriksaan rutin pada panel mesin punching untuk memastikan kontaktor dan relay berfungsi dengan baik tanpa delay arus.",
            "gallery_item14_title": "Pemasangan MCCB 30A",
            "gallery_item14_desc": "Penggantian dan pemasangan Molded Case Circuit Breaker (MCCB) berkapasitas 30 Ampere sebagai proteksi utama beban listrik mesin.",
            "gallery_item15_title": "Pemrograman Mesin Pin Forming",
            "gallery_item15_desc": "Membuat program otomasi dari nol untuk mesin pembentuk pin (pin forming machine) agar bergerak presisi sesuai cetakan.",
            "gallery_item16_title": "Programming PLC Mitsubishi GX Works",
            "gallery_item16_desc": "Menulis logika kontrol otomasi di lingkungan GX Works untuk mengintegrasikan berbagai aktuator pada mesin lini produksi.",
            "gallery_item17_title": "Siemens TIA Portal Programming",
            "gallery_item17_desc": "Pengembangan kontrol cerdas menggunakan software TIA Portal (Totally Integrated Automation) untuk PLC Siemens.",
            "gallery_item18_title": "Debugging TIA Portal",
            "gallery_item18_desc": "Proses pemantauan secara online dan debugging program pada TIA Portal untuk menyelesaikan malfungsi gerakan lengan robot.",
            "gallery_item19_title": "Setting Head Mesin Punching",
            "gallery_item19_desc": "Melakukan kalibrasi mekanik pada head mesin punching agar pukulan selalu sejajar dengan titik akurasi cetakan matras.",
            "gallery_item20_title": "Setting Gearbox Pompa",
            "gallery_item20_desc": "Penyelarasan dan perbaikan sistem transmisi (gearbox) pada motor pompa hidrolik agar daya dorong fluida optimal dan tidak bocor.",
            "gallery_item21_title": "Instalasi Head Punching",
            "gallery_item21_desc": "Proses pemasangan dan pengetesan blok head pada mesin punching industri secara presisi.",
            "gallery_item22_title": "Wiring Panel Penerangan Pabrik",
            "gallery_item22_desc": "Pemasangan sirkuit kelistrikan dan timer kontaktor pada panel utama penerangan area pabrik untuk efisiensi energi.",
            "gallery_item23_title": "Rangkaian Motor Star-Delta",
            "gallery_item23_desc": "Merakit dan menyambungkan pengkabelan untuk starting motor 3 fasa menggunakan metode star-delta guna mengurangi lonjakan arus awal.",
            "#contact .section-head h2": "Mari Bekerja Sama",
            "#contact .section-head p": "Tersedia untuk peluang baru dan diskusi teknis.",
            ".exp-item:nth-child(1) .exp-date": "Agu 2026 — Saat Ini",
            ".exp-item:nth-child(2) .exp-date": "Sep 2025 — Agu 2026",
            ".exp-item:nth-child(3) .exp-date": "Mei 2022 — April 2025",
            ".exp-item:nth-child(4) .exp-date": "Agu 2020 — Feb 2021",
            "a[href='mailto:arisaripudin14@gmail.com'].btn-primary": `<i data-lucide="mail" style="width:16px;height:16px;"></i> Email Saya`,
        },
        en: {
            "nav_about": "About",
            "nav_exp": "Experience",

            "nav_certs": "Certificates",
            "cert_eyebrow": `<i data-lucide="award" style="width:14px;height:14px;"></i> Achievements`,
            "cert_title": "Awards & Certificates",
            "cert_desc": "Recognitions received for dedication, skill, and outstanding performance in the electrical field.",
            "cert_1_title": "1st Place LKS Competition",
            "cert_1_desc": "First place winner in the provincial Student Competency Competition (LKS), demonstrating superior technical and problem-solving skills.",
            "cert_2_title": "Best Employee",
            "cert_2_desc": "Awarded as the best employee for dedication, discipline, and maximum contribution to the maintenance team.",
            "nav_skills": "Skills",
            "nav_gallery": "Gallery",
            "nav_comp": "Competencies",
            "nav_contact": "Contact",
            "hero_eyebrow": `<i data-lucide="zap" style="width:14px;height:14px;"></i> Professional Portfolio`,
            "hero_role": "Electrical Maintenance",
            "hero_lead": "Over 6 years of experience in maintaining and repairing production machines. Dedicated to troubleshooting & ensuring optimal performance of electrical, hydraulic, and mechanical systems.",
            "hero_btn_contact": `<i data-lucide="send" style="width:16px;height:16px;"></i> Contact Me`,
            "hero_btn_exp": `<i data-lucide="briefcase" style="width:16px;height:16px;"></i> View Experience`,
            
            "#experience .section-head .eyebrow": `<i data-lucide="briefcase" style="width:14px;height:14px;"></i> Career`,
            "#experience .section-head h2": "Work Experience",
            "#experience .section-head p": "Professional journey in electrical maintenance across leading industrial companies.",
            "#skills .card-title": `<i data-lucide="wrench" class="icon"></i> Skill Level`,
            "#education .card-title": `<i data-lucide="graduation-cap" class="icon"></i> Education`,
            "#about .card-title": `<i data-lucide="user" class="icon"></i> About Me`,
            "#competencies .section-head h2": "Core Competencies",
            "#competencies .section-head p": "Systems and technologies I work with daily.",
            "gallery_eyebrow": `<i data-lucide="image" style="width:14px;height:14px;"></i> Visuals`,
            "gallery_title": "Project Gallery",
            "gallery_desc": "A glimpse into my daily work, equipment maintenance, and field operations.",
            "gallery_item1_title": "Bottom Hydraulic Shaft Welding",
            "gallery_item1_desc": "Repair and welding process on the bottom hydraulic shaft. This corrective maintenance procedure is crucial to restore structural integrity and ensure the hydraulic system operates optimally under high pressure conditions.",
            "gallery_item2_title": "Air Compressor Installation",
            "gallery_item2_desc": "Setup and installation of an air compressor system to supply pneumatic air pressure to the production line, ensuring pressure stability.",
            "gallery_item3_title": "Mitsubishi PLC Programming",
            "gallery_item3_desc": "Programming, modification, and maintenance of programmable logic controller (PLC) systems using the Mitsubishi platform for advanced industrial machine automation.",
            "gallery_item4_title": "Omron PLC Troubleshooting",
            "gallery_item4_desc": "Conducting in-depth troubleshooting and diagnostics on Omron control systems to resolve production machine downtime quickly and efficiently.",
            "gallery_item5_title": "Control Panel Wiring",
            "gallery_item5_desc": "Installation of new wiring routes in the control panel. Ensuring neatness, current safety, and easy tracing of wiring paths for future maintenance.",
            "gallery_item6_title": "ISO Standard Training",
            "gallery_item6_desc": "Attending ISO standard implementation training for quality management and occupational safety, ensuring operations are always within international regulatory standards.",
            "#contact .section-head h2": "Let's Work Together",
            "#contact .section-head p": "Available for new opportunities and technical discussions.",
            ".exp-item:nth-child(1) .exp-date": "Aug 2026 — Present",
            ".exp-item:nth-child(2) .exp-date": "Sep 2025 — Aug 2026",
            ".exp-item:nth-child(3) .exp-date": "May 2022 — Apr 2025",
            ".exp-item:nth-child(4) .exp-date": "Aug 2020 — Feb 2021",
            "a[href='mailto:arisaripudin14@gmail.com'].btn-primary": `<i data-lucide="mail" style="width:16px;height:16px;"></i> Email Me`,
        }
    };

    let currentLang = localStorage.getItem('lang') || 'en';
    const langToggleBtn = document.getElementById('lang-toggle');
    const langText = document.getElementById('lang-text');
    let typeInterval = null;

    function applyLanguage(lang) {
        const t = translations[lang];
        // 1. Update data-i18n elements
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (t[key]) {
                if (key === 'hero_role') {
                    if (typeInterval) clearInterval(typeInterval);
                    const text = t[key];
                    el.textContent = '';
                    el.style.borderRight = '2px solid var(--accent)';
                    let i = 0;
                    typeInterval = setInterval(() => {
                        el.textContent += text.charAt(i++);
                        if (i >= text.length) {
                            clearInterval(typeInterval);
                            setTimeout(() => { el.style.borderRight = 'none'; }, 2500);
                        }
                    }, 60);
                } else {
                    el.innerHTML = t[key];
                }
            }
        });
        
        // 2. Update by specific selectors
        for (const [selector, text] of Object.entries(t)) {
            if (selector.includes('_') && !selector.includes('.') && !selector.includes('#')) continue; // Skip keys
            const el = document.querySelector(selector);
            if (el) el.innerHTML = text;
        }

        // 3. Update button text (showing opposite language as option)
        if (langText) langText.textContent = lang === 'en' ? 'ID' : 'EN';
        
        // Re-init lucide icons for replaced innerHTML
        lucide.createIcons();
    }

    if (langToggleBtn) {
        langToggleBtn.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'id' : 'en';
            localStorage.setItem('lang', currentLang);
            applyLanguage(currentLang);
            // Fix typing effect if role changes
            const roleEl = document.querySelector('.hero .role');
            if (roleEl) roleEl.style.borderRight = 'none'; // remove blink if swapped
        });
    }

    // Apply initially
    applyLanguage(currentLang);

});



    // =========================================================
    //  GALLERY FILTERING
    // =========================================================
    const filterBtns = document.querySelectorAll('.filter-btn');
    const galleryItems = document.querySelectorAll('.gallery-feature');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            galleryItems.forEach(item => {
                if (filterValue === 'all' || item.getAttribute('data-category') === filterValue) {
                    item.style.display = 'grid';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
