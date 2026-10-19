<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    
    <!-- SEO Optimization -->
    <title>{{ $profile['full_name'] }} - Interactive 3D Bedroom Portfolio</title>
    <meta name="description" content="Portofolio interaktif 3D Aceva Arie Sadewa, Full-Stack Developer & Mobile Engineer (Laravel & Flutter). Jelajahi kamar kerja 3D dan temukan proyek serta keahlian terbaru.">
    <meta name="keywords" content="Aceva, Aceva Arie Sadewa, 3D Portfolio, Laravel, Flutter, Three.js, Web Developer Indonesia, Mobile Engineer">
    <meta name="author" content="Aceva Arie Sadewa">
    
    <!-- Open Graph -->
    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $profile['full_name'] }} - Interactive 3D Portfolio">
    <meta property="og:description" content="Kamar 3D interaktif seorang developer: lihat proyek, skill, dan pengalaman Aceva Arie Sadewa.">
    <meta property="og:image" content="{{ $profile['avatar'] }}">
    
    <!-- Favicon -->
    <link rel="icon" type="image/png" href="{{ $profile['avatar'] }}">

    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@300;400;500;600;700;800;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

    <!-- Stylesheets -->
    <link rel="stylesheet" href="{{ asset('css/style.css') }}?v={{ time() }}">
    <link rel="stylesheet" href="{{ asset('css/bedroom3d.css') }}?v={{ time() }}">

    <!-- Import Map for Standard Three.js ES Modules -->
    <script type="importmap">
    {
      "imports": {
        "three": "{{ asset('js/vendor/three.module.js') }}",
        "three/addons/controls/OrbitControls.js": "{{ asset('js/vendor/OrbitControls.js') }}"
      }
    }
    </script>
</head>
<body>

    <!-- ====================================================================
         1. SCENE LOADING OVERLAY
         ==================================================================== -->
    <div id="scene-loader">
        <div class="loader-brand">
            <div class="loader-logo-badge">⚡</div>
            <div class="loader-title">ACEVA<span> | PORTOFOLIO</span></div>
        </div>
        <div class="loader-bar-bg">
            <div class="loader-bar-fill" id="loader-progress"></div>
        </div>
        <div class="loader-status" id="loader-status">Memuat Portofolio Interaktif 3D {{ $profile['full_name'] }}...</div>
        <div class="loader-tip">
            💡 <strong>Eksplorasi Bebas:</strong> Klik monitor untuk proyek, meja untuk profil, rak buku untuk keahlian, atau gunakan tombol navigasi.
        </div>
    </div>

    <script>
        // Failsafe auto-hide loader after 2.5 seconds max
        setTimeout(function() {
            var loader = document.getElementById('scene-loader');
            if (loader && !loader.classList.contains('fade-out')) {
                loader.classList.add('fade-out');
            }
        }, 2200);
    </script>

    <!-- ====================================================================
         2. 3D WEBGL CANVAS
         ==================================================================== -->
    <div id="webgl-container">
        <canvas id="webgl-canvas"></canvas>
    </div>

    <!-- ====================================================================
         3. 3D HOVER CURSOR TOOLTIP
         ==================================================================== -->
    <div id="hover-tooltip">
        <span class="tooltip-icon">✨</span>
        <div class="tooltip-text-group">
            <span class="tooltip-title" id="tooltip-title">Objek Interaktif</span>
            <span class="tooltip-hint" id="tooltip-hint">Klik untuk melihat detail</span>
        </div>
    </div>



    <!-- ====================================================================
         4. TOP HEADER HUD
         ==================================================================== -->
    <header class="top-header">
        <div class="brand-badge" onclick="focusCategory('about')">
            <img src="{{ $profile['avatar'] }}" alt="{{ $profile['full_name'] }}" class="brand-avatar">
            <div class="brand-text">
                <span class="brand-name">{{ $profile['full_name'] }}</span>
                <span class="brand-role">
                    <span class="status-dot"></span>
                    Full-Stack & Mobile Developer
                </span>
            </div>
        </div>

        <div class="header-controls">
            <!-- Day/Night Toggle -->
            <button class="control-btn" id="btn-theme-toggle" data-tooltip="Mode Siang / Malam" aria-label="Toggle Day Night Mode">
                <svg id="icon-moon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>
            </button>

            <!-- Hotspots Badge Toggle -->
            <button class="control-btn active" id="btn-hotspots-toggle" data-tooltip="Tampilkan Pin 3D" aria-label="Toggle Hotspot Badges">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            </button>

            <!-- Sound Effects Toggle -->
            <button class="control-btn active" id="btn-sound-toggle" data-tooltip="Efek Suara Audio" aria-label="Toggle Audio Sound">
                <svg id="icon-sound" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
            </button>

            <!-- Reset Camera Button -->
            <button class="control-btn" id="btn-reset-cam" data-tooltip="Reset Sudut Kamera" aria-label="Reset Camera View" onclick="focusCategory('overview')">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>
            </button>

            <!-- 2D / 3D Fallback Mode Toggle -->
            <button class="control-btn" id="btn-viewmode-toggle" data-tooltip="Ganti Mode 2D / 3D" aria-label="Toggle 2D Mode">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
            </button>
        </div>
    </header>

    <!-- ====================================================================
         5. BOTTOM DOCK (Alternative Quick Navigation)
         ==================================================================== -->
    <div class="bottom-dock-wrapper">
        <nav class="bottom-dock" aria-label="Kategori Kamar 3D">
            <button class="dock-item" data-target="projects" onclick="focusCategory('projects')">
                <span class="dock-icon">🖥️</span>
                <span class="dock-label">Proyek</span>
            </button>
            <button class="dock-item" data-target="about" onclick="focusCategory('about')">
                <span class="dock-icon">👤</span>
                <span class="dock-label">Tentang Aceva</span>
            </button>
            <button class="dock-item" data-target="skills" onclick="focusCategory('skills')">
                <span class="dock-icon">⚡</span>
                <span class="dock-label">Keahlian</span>
            </button>
            <button class="dock-item" data-target="experience" onclick="focusCategory('experience')">
                <span class="dock-icon">🎓</span>
                <span class="dock-label">Pendidikan & Organisasi</span>
            </button>
            <button class="dock-item" data-target="contact" onclick="focusCategory('contact')">
                <span class="dock-icon">✉️</span>
                <span class="dock-label">Kontak</span>
            </button>
            <div class="dock-divider"></div>
            <button class="dock-item dock-item-reset" data-target="overview" onclick="focusCategory('overview')" title="Kembali ke tampilan kamar">
                <span class="dock-icon">🏠</span>
                <span class="dock-label">Reset Kamera</span>
            </button>
        </nav>
    </div>

    <!-- ====================================================================
         6. INTERACTIVE MODAL / DRAWER PANELS
         ==================================================================== -->

    <!-- PANEL A: PROJECTS (Monitor Setup) -->
    <div class="modal-overlay" id="modal-projects">
        <div class="modal-container">
            <div class="modal-header">
                <div class="modal-title-group">
                    <div class="modal-badge-icon">🖥️</div>
                    <div class="modal-title-text">
                        <h3>Proyek Pilihan</h3>
                        <p>Kompilasi repositori dan karya perangkat lunak yang telah dibangun</p>
                    </div>
                </div>
                <button class="modal-close-btn" onclick="closeModal()" aria-label="Tutup Panel">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body">
                <!-- Filter bar -->
                <div class="projects-filter-bar">
                    <button class="filter-chip active" onclick="filterProjects('all', this)">Semua ({{ count($repos) }})</button>
                    <button class="filter-chip" onclick="filterProjects('flutter', this)">Flutter / Dart</button>
                    <button class="filter-chip" onclick="filterProjects('laravel', this)">Laravel / PHP</button>
                    <button class="filter-chip" onclick="filterProjects('typescript', this)">TypeScript / JS</button>
                </div>

                <!-- Projects Grid -->
                <div class="projects-3d-grid" id="projectsGrid">
                    @foreach($repos as $repo)
                        @php
                            $lang = strtolower($repo['language'] ?? 'general');
                            $langClass = 'default';
                            if (str_contains($lang, 'php')) $langClass = 'php';
                            elseif (str_contains($lang, 'dart')) $langClass = 'dart';
                            elseif (str_contains($lang, 'typescript')) $langClass = 'typescript';
                            elseif (str_contains($lang, 'javascript')) $langClass = 'javascript';
                            elseif (str_contains($lang, 'blade')) $langClass = 'blade';
                        @endphp
                        <a href="{{ $repo['html_url'] }}" target="_blank" rel="noopener noreferrer" class="project-card-3d" data-lang="{{ $langClass }}">
                            <div>
                                <div class="project-card-header">
                                    <div class="project-card-icon">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                                    </div>
                                    <div class="project-card-arrow">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>
                                    </div>
                                </div>
                                <h4 class="project-card-title">{{ $repo['name'] }}</h4>
                                <p class="project-card-desc">{{ $repo['description'] ?? 'Proyek open-source di GitHub oleh Aceva Arie Sadewa.' }}</p>
                            </div>
                            <div class="project-card-footer">
                                <span class="lang-tag">
                                    <span class="lang-circle {{ $langClass }}"></span>
                                    {{ $repo['language'] ?? 'General' }}
                                </span>
                                <span class="github-stars">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                    {{ $repo['stargazers_count'] ?? 0 }}
                                </span>
                            </div>
                        </a>
                    @endforeach
                </div>
            </div>
        </div>
    </div>

    <!-- PANEL B: ABOUT ME (Developer Desk & Chair) -->
    <div class="modal-overlay" id="modal-about">
        <div class="modal-container">
            <div class="modal-header">
                <div class="modal-title-group">
                    <div class="modal-badge-icon">👤</div>
                    <div class="modal-title-text">
                        <h3>Tentang Aceva</h3>
                        <p>Profil personal, latar belakang teknis, dan dedikasi profesional</p>
                    </div>
                </div>
                <button class="modal-close-btn" onclick="closeModal()" aria-label="Tutup Panel">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body">
                <div class="about-hero-grid">
                    <!-- Photo Slider -->
                    <div class="about-photo-slider-wrapper">
                        <div class="about-slides">
                            <img src="{{ $profile['photos'][0] }}" alt="Aceva Presentasi" class="about-slide-img active">
                            <img src="{{ $profile['photos'][1] }}" alt="Aceva di Podium" class="about-slide-img">
                            <img src="{{ $profile['photos'][2] }}" alt="Aceva Formal" class="about-slide-img">
                            <div class="about-slide-gradient"></div>
                            <div class="about-slide-caption" id="slideCaption">Berbagi Pengalaman Teknis</div>
                        </div>
                        <div class="slider-nav-arrows">
                            <button class="slide-arrow-btn" onclick="changeAboutSlide(-1)" aria-label="Foto Sebelumnya">‹</button>
                            <button class="slide-arrow-btn" onclick="changeAboutSlide(1)" aria-label="Foto Selanjutnya">›</button>
                        </div>
                    </div>

                    <!-- Text Bio Content -->
                    <div class="about-text-content">
                        <h4>{{ $profile['full_name'] }}</h4>
                        <div class="about-role-badge">
                            <span>🚀</span> {{ $profile['role'] }}
                        </div>
                        <p class="about-bio-text">{{ $profile['bio'] }}</p>
                        <p class="about-bio-text" style="color: var(--text-muted); font-size: 0.88rem;">
                            Selain fokus pada efisiensi pemrograman web (Laravel) dan mobile cross-platform (Flutter), saya aktif dalam kepemimpinan organisasi kemahasiswaan serta pengembangan kemasyarakatan.
                        </p>

                        <!-- Stats Row -->
                        <div class="about-stats-row">
                            <div class="stat-box">
                                <div class="stat-box-num">{{ count($repos) }}+</div>
                                <div class="stat-box-lbl">Repositori GitHub</div>
                            </div>
                            <div class="stat-box">
                                <div class="stat-box-num">3,78</div>
                                <div class="stat-box-lbl">IPK Skripsi Selesai</div>
                            </div>
                            <div class="stat-box">
                                <div class="stat-box-num">6+</div>
                                <div class="stat-box-lbl">Peran Kepemimpinan</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- PANEL C: SKILLS (Bookshelf & Gadget Unit) -->
    <div class="modal-overlay" id="modal-skills">
        <div class="modal-container">
            <div class="modal-header">
                <div class="modal-title-group">
                    <div class="modal-badge-icon">⚡</div>
                    <div class="modal-title-text">
                        <h3>Keahlian & Penguasaan Teknologi</h3>
                        <p>Peralatan, bahasa pemrograman, dan framework yang digunakan sehari-hari</p>
                    </div>
                </div>
                <button class="modal-close-btn" onclick="closeModal()" aria-label="Tutup Panel">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body">
                <!-- Group 1: Backend & Architecture -->
                <div class="skills-category-group">
                    <h4 class="skills-category-title">
                        <span>📱</span> Mobile App Development (Flutter & Dart)
                    </h4>
                    <div class="skills-tags-wrap">
                        <div class="skill-pill">
                            <span class="skill-pill-icon">📱</span>
                            <div>
                                <div class="skill-pill-name">Flutter Framework</div>
                                <div class="skill-pill-level">Implementasi di: <strong>arthico</strong>, <strong>tiarafin</strong>, <strong>zakat</strong></div>
                            </div>
                        </div>
                        <div class="skill-pill">
                            <span class="skill-pill-icon">🎯</span>
                            <div>
                                <div class="skill-pill-name">Dart Programming</div>
                                <div class="skill-pill-level">State Management • Reactive UI • Client REST API</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Group 2: Backend & Web Architecture -->
                <div class="skills-category-group">
                    <h4 class="skills-category-title">
                        <span>🐘</span> Backend Engineering (Laravel & PHP)
                    </h4>
                    <div class="skills-tags-wrap">
                        <div class="skill-pill">
                            <span class="skill-pill-icon">⚡</span>
                            <div>
                                <div class="skill-pill-name">Laravel Framework</div>
                                <div class="skill-pill-level">Implementasi di: <strong>lms</strong>, <strong>fkkmbt---main</strong></div>
                            </div>
                        </div>
                        <div class="skill-pill">
                            <span class="skill-pill-icon">🐘</span>
                            <div>
                                <div class="skill-pill-name">PHP & MySQL</div>
                                <div class="skill-pill-level">Implementasi di: <strong>laundry</strong>, Sistem Transaksi & Database Relasional</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Group 3: Frontend & Modern Web -->
                <div class="skills-category-group">
                    <h4 class="skills-category-title">
                        <span>💻</span> Modern Web, TypeScript & 3D
                    </h4>
                    <div class="skills-tags-wrap">
                        <div class="skill-pill">
                            <span class="skill-pill-icon">📘</span>
                            <div>
                                <div class="skill-pill-name">TypeScript</div>
                                <div class="skill-pill-level">Implementasi di: <strong>vacezcluster</strong> (Algoritma Clustering Data)</div>
                            </div>
                        </div>
                        <div class="skill-pill">
                            <span class="skill-pill-icon">💛</span>
                            <div>
                                <div class="skill-pill-name">JavaScript & Three.js</div>
                                <div class="skill-pill-level">Implementasi di: <strong>vacezmart</strong> (E-Commerce) & Interactive 3D Portfolio</div>
                            </div>
                        </div>
                        <div class="skill-pill">
                            <span class="skill-pill-icon">🎨</span>
                            <div>
                                <div class="skill-pill-name">Blade & CSS3 Responsive</div>
                                <div class="skill-pill-level">Mobile-First • Dark/Light Mode • Micro-Animations</div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Group 4: Tools & Version Control -->
                <div class="skills-category-group">
                    <h4 class="skills-category-title">
                        <span>🛠️</span> Workflow, Jaringan & Tools
                    </h4>
                    <div class="skills-tags-wrap">
                        <div class="skill-pill">
                            <span class="skill-pill-icon">🐙</span>
                            <div>
                                <div class="skill-pill-name">Git & GitHub Version Control</div>
                                <div class="skill-pill-level">Branching • Commit Hygiene • Open Source Collaboration</div>
                            </div>
                        </div>
                        <div class="skill-pill">
                            <span class="skill-pill-icon">🌐</span>
                            <div>
                                <div class="skill-pill-name">Computer & Network Engineering</div>
                                <div class="skill-pill-level">Background SMK TKJ • Konfigurasi Server & REST API Postman</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- PANEL D: EXPERIENCE & EDUCATION (Wall Corkboard & Calendar) -->
    <div class="modal-overlay" id="modal-experience">
        <div class="modal-container">
            <div class="modal-header">
                <div class="modal-title-group">
                    <div class="modal-badge-icon">🎓</div>
                    <div class="modal-title-text">
                        <h3>Riwayat Pendidikan & Kepemimpinan</h3>
                        <p>Jejak akademis dan pengalaman kepemimpinan organisasi mahasiswa & masyarakat</p>
                    </div>
                </div>
                <button class="modal-close-btn" onclick="closeModal()" aria-label="Tutup Panel">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body">
                <!-- Education Timeline -->
                <h4 class="timeline-section-title">
                    <span>🏛️</span> Riwayat Pendidikan
                </h4>
                <div class="timeline-list">
                    @foreach($profile['education'] as $edu)
                        <div class="timeline-card">
                            <div class="timeline-node"></div>
                            <div class="timeline-period">{{ $edu['period'] }}</div>
                            <h5 class="timeline-heading">{{ $edu['major'] }}</h5>
                            <div class="timeline-subheading">{{ $edu['institution'] }}</div>
                            <p class="timeline-details">{{ $edu['details'] }}</p>
                        </div>
                    @endforeach
                </div>

                <!-- Organization Timeline -->
                <h4 class="timeline-section-title" style="margin-top: 2rem;">
                    <span>👥</span> Pengalaman Organisasi & Kepemimpinan
                </h4>
                <div class="timeline-list">
                    @foreach($profile['organizations'] as $org)
                        <div class="timeline-card">
                            <div class="timeline-node"></div>
                            <div class="timeline-period">{{ $org['period'] }}</div>
                            <h5 class="timeline-heading">{{ $org['role'] }}</h5>
                        </div>
                    @endforeach
                </div>
            </div>
        </div>
    </div>

    <!-- PANEL E: CONTACT (Smartphone / Charging Stand) -->
    <div class="modal-overlay" id="modal-contact">
        <div class="modal-container">
            <div class="modal-header">
                <div class="modal-title-group">
                    <div class="modal-badge-icon">✉️</div>
                    <div class="modal-title-text">
                        <h3>Hubungi Saya</h3>
                        <p>Mari diskusikan peluang proyek, kolaborasi, atau pertanyaan teknis</p>
                    </div>
                </div>
                <button class="modal-close-btn" onclick="closeModal()" aria-label="Tutup Panel">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
            </div>
            <div class="modal-body">
                <div class="contact-layout-grid">
                    <!-- Direct Contacts -->
                    <div class="contact-info-card">
                        <h4 style="font-family: var(--font-heading); font-size: 1.15rem; font-weight: 800; color: #fff; margin-bottom: 0.85rem;">
                            Kanal Komunikasi Langsung
                        </h4>

                        <!-- WhatsApp Direct Card -->
                        <a href="https://wa.me/6287786720942" target="_blank" rel="noopener noreferrer" class="contact-quick-link whatsapp-hero-card">
                            <div class="contact-link-icon whatsapp-icon-bg">
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                            </div>
                            <div class="contact-link-text">
                                <div style="display: flex; align-items: center; gap: 0.5rem;">
                                    <h5 style="color: #22c55e; font-weight: 800; font-size: 0.95rem;">WhatsApp Chat</h5>
                                    <span class="badge-fast-reply">Respon Cepat</span>
                                </div>
                                <p style="color: #ffffff; font-weight: 800; font-size: 1.05rem; letter-spacing: 0.02em;">0877-8672-0942</p>
                            </div>
                        </a>
                        
                        <a href="{{ $profile['socials']['email'] }}" class="contact-quick-link">
                            <div class="contact-link-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                            </div>
                            <div class="contact-link-text">
                                <h5>Email Resmi</h5>
                                <p>acevaariesadewa@gmail.com</p>
                            </div>
                        </a>

                        <a href="{{ $profile['socials']['github'] }}" target="_blank" rel="noopener noreferrer" class="contact-quick-link">
                            <div class="contact-link-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                            </div>
                            <div class="contact-link-text">
                                <h5>GitHub</h5>
                                <p>github.com/Vacez</p>
                            </div>
                        </a>

                        <a href="{{ $profile['socials']['linkedin'] }}" target="_blank" rel="noopener noreferrer" class="contact-quick-link">
                            <div class="contact-link-icon">
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
                            </div>
                            <div class="contact-link-text">
                                <h5>LinkedIn</h5>
                                <p>linkedin.com/in/aceva-arie-sadewa</p>
                            </div>
                        </a>
                    </div>

                    <!-- Contact Form with AJAX to FormSubmit -->
                    <form class="contact-form-3d" id="contactForm3D" onsubmit="handleFormSubmit3D(event)">
                        <div class="form-field-group">
                            <label for="c-name" class="form-label">Nama Anda</label>
                            <input type="text" id="c-name" name="name" class="form-input-control" placeholder="Contoh: John Doe" required>
                        </div>
                        <div class="form-field-group">
                            <label for="c-email" class="form-label">Alamat Email</label>
                            <input type="email" id="c-email" name="email" class="form-input-control" placeholder="johndoe@example.com" required>
                        </div>
                        <div class="form-field-group">
                            <label for="c-subject" class="form-label">Subjek</label>
                            <input type="text" id="c-subject" name="_subject" class="form-input-control" placeholder="Tawaran Project / Diskusi" required>
                        </div>
                        <div class="form-field-group">
                            <label for="c-message" class="form-label">Pesan</label>
                            <textarea id="c-message" name="message" class="form-input-control" placeholder="Tuliskan pesan atau detail kebutuhan Anda..." required></textarea>
                        </div>
                        <button type="submit" class="form-submit-btn" id="c-submit-btn">
                            <span>Kirim Pesan</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                        </button>
                    </form>
                </div>
            </div>
        </div>
    </div>

    <!-- ====================================================================
         7. 2D CLASSIC FALLBACK MODE OVERLAY
         ==================================================================== -->
    <div id="classic-portfolio-view">
        <div class="container" style="max-width: 1000px; margin: 0 auto; padding: 2rem 1.5rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid var(--border-card); padding-bottom: 1rem;">
                <div>
                    <h2 style="font-family: var(--font-heading); font-size: 1.8rem; font-weight: 800;">Mode Portofolio Klasik (2D)</h2>
                    <p style="color: var(--text-secondary); font-size: 0.9rem;">Tampilan ringan alternatif untuk perangkat dengan akselerasi grafis terbatas.</p>
                </div>
                <button class="filter-chip active" onclick="toggleClassicMode()">
                    🎮 Kembali ke Kamar 3D
                </button>
            </div>

            <!-- Quick Profile Banner -->
            <div style="background: var(--bg-card); border: 1px solid var(--border-card); border-radius: 18px; padding: 2rem; margin-bottom: 2rem; display: flex; gap: 2rem; align-items: center; flex-wrap: wrap;">
                <img src="{{ $profile['avatar'] }}" alt="{{ $profile['full_name'] }}" style="width: 110px; height: 110px; border-radius: 50%; object-fit: cover; border: 3px solid var(--accent-cyan);">
                <div style="flex: 1; min-width: 280px;">
                    <h3 style="font-family: var(--font-heading); font-size: 1.6rem; font-weight: 800;">{{ $profile['full_name'] }}</h3>
                    <p style="color: var(--accent-cyan); font-weight: 600; margin-bottom: 0.5rem;">{{ $profile['role'] }}</p>
                    <p style="color: var(--text-secondary); font-size: 0.92rem;">{{ $profile['bio'] }}</p>
                </div>
            </div>

            <!-- Projects 2D Section -->
            <h3 style="font-family: var(--font-heading); font-size: 1.4rem; font-weight: 800; margin-bottom: 1rem;">Daftar Repositori Proyek</h3>
            <div class="projects-3d-grid" style="margin-bottom: 3rem;">
                @foreach($repos as $repo)
                    <a href="{{ $repo['html_url'] }}" target="_blank" rel="noopener noreferrer" class="project-card-3d">
                        <h4 class="project-card-title">{{ $repo['name'] }}</h4>
                        <p class="project-card-desc">{{ $repo['description'] ?? 'Proyek GitHub Aceva Arie Sadewa.' }}</p>
                        <div class="project-card-footer">
                            <span>{{ $repo['language'] ?? 'General' }}</span>
                            <span>⭐ {{ $repo['stargazers_count'] ?? 0 }}</span>
                        </div>
                    </a>
                @endforeach
            </div>
        </div>
    </div>

    <!-- ====================================================================
         8. JAVASCRIPT LOGIC & 3D INTEGRATION
         ==================================================================== -->
    <script type="module">
        import { initBedroom3D, focusOnCategory, toggleDayNightMode, state } from '{{ asset("js/bedroom3d.js") }}?v={{ time() }}';

        // Expose focusCategory to global scope
        window.focusCategory = (category) => {
            focusOnCategory(category);
        };

        // Modal Open / Close Handlers
        window.openPortfolioModal = (category) => {
            closeAllModals();
            const modal = document.getElementById(`modal-${category}`);
            if (modal) {
                modal.classList.add('active');
            }
        };

        window.closePortfolioModal = () => {
            closeAllModals();
        };

        function closeAllModals() {
            document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
        }

        window.closeModal = () => {
            closeAllModals();
            focusOnCategory('overview');
        };

        // Close on ESC key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal();
            }
        });

        // Close when clicking modal backdrop
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    closeModal();
                }
            });
        });

        // Theme toggle button
        document.getElementById('btn-theme-toggle').addEventListener('click', () => {
            toggleDayNightMode();
        });

        // Hotspots toggle button
        const btnHotspots = document.getElementById('btn-hotspots-toggle');
        btnHotspots.addEventListener('click', () => {
            state.showHotspots = !state.showHotspots;
            btnHotspots.classList.toggle('active', state.showHotspots);
        });

        // Sound toggle button
        const btnSound = document.getElementById('btn-sound-toggle');
        btnSound.addEventListener('click', () => {
            state.soundEnabled = !state.soundEnabled;
            btnSound.classList.toggle('active', state.soundEnabled);
        });

        // 2D Classic mode toggle
        window.toggleClassicMode = () => {
            const classicView = document.getElementById('classic-portfolio-view');
            const isActive = classicView.classList.toggle('active');
            document.getElementById('btn-viewmode-toggle').classList.toggle('active', isActive);
        };
        document.getElementById('btn-viewmode-toggle').addEventListener('click', window.toggleClassicMode);

        // Photo Slider in About Panel
        let currentSlide = 0;
        const slides = document.querySelectorAll('.about-slide-img');
        const captions = [
            'Berbagi Pengalaman Teknis & Komunitas',
            'Pembicara & Diskusi Mahasiswa',
            'Profesional & Berdedikasi'
        ];
        window.changeAboutSlide = (delta) => {
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + delta + slides.length) % slides.length;
            slides[currentSlide].classList.add('active');
            const captionElem = document.getElementById('slideCaption');
            if (captionElem) captionElem.textContent = captions[currentSlide];
        };

        // Projects Filter
        window.filterProjects = (filter, btn) => {
            document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');

            const cards = document.querySelectorAll('#projectsGrid .project-card-3d');
            cards.forEach(card => {
                const lang = card.dataset.lang;
                if (filter === 'all') {
                    card.style.display = 'flex';
                } else if (filter === 'flutter') {
                    card.style.display = (lang === 'dart') ? 'flex' : 'none';
                } else if (filter === 'laravel') {
                    card.style.display = (lang === 'php' || lang === 'blade') ? 'flex' : 'none';
                } else if (filter === 'typescript') {
                    card.style.display = (lang === 'typescript' || lang === 'javascript') ? 'flex' : 'none';
                }
            });
        };

        // Contact Form AJAX Handler (FormSubmit)
        window.handleFormSubmit3D = (e) => {
            e.preventDefault();
            const btn = document.getElementById('c-submit-btn');
            const origText = btn.innerHTML;
            btn.innerHTML = '<span>Mengirim...</span>';
            btn.disabled = true;

            const name = document.getElementById('c-name').value;
            const email = document.getElementById('c-email').value;
            const subject = document.getElementById('c-subject').value;
            const message = document.getElementById('c-message').value;

            fetch("https://formsubmit.co/ajax/acevaariesadewa@gmail.com", {
                method: "POST",
                headers: { 
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name: name,
                    email: email,
                    _subject: subject,
                    message: message
                })
            })
            .then(res => res.json())
            .then(data => {
                btn.innerHTML = origText;
                btn.disabled = false;
                alert(`Terima kasih banyak, ${name}! Pesan Anda telah berhasil terkirim.`);
                document.getElementById('contactForm3D').reset();
                closeModal();
            })
            .catch(err => {
                btn.innerHTML = origText;
                btn.disabled = false;
                alert("Maaf, terjadi kesalahan koneksi. Silakan kirimkan email langsung ke acevaariesadewa@gmail.com.");
            });
        };

        // Launch Three.js Scene
        initBedroom3D();
    </script>
</body>
</html>
