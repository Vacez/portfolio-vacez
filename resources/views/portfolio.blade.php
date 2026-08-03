<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    
    <!-- SEO Optimization -->
    <title>{{ $profile['full_name'] }} - Portofolio Web & Mobile Developer</title>
    <meta name="description" content="Portofolio Aceva Arie Sadewa, seorang Full-Stack Developer & Mobile Engineer berpengalaman dalam Laravel dan Flutter. Lihat proyek terbaru di sini.">
    <meta name="keywords" content="Aceva, Aceva Arie Sadewa, Portofolio Laravel, Portofolio Flutter, Web Developer Indonesia, Mobile Developer">
    <meta name="author" content="Aceva Arie Sadewa">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:title" content="{{ $profile['full_name'] }} - Portofolio">
    <meta property="og:description" content="Portofolio Aceva Arie Sadewa, seorang Full-Stack Developer & Mobile Engineer berpengalaman dalam Laravel dan Flutter.">
    <meta property="og:image" content="{{ $profile['avatar'] }}">
    
    <!-- Favicon -->
    <link rel="icon" type="image/png" href="{{ $profile['avatar'] }}">

    <!-- Stylesheets -->
    <link rel="stylesheet" href="{{ asset('css/style.css') }}">
</head>
<body>

    <div class="glow-orb-3"></div>

    <!-- Floating Clouds Background -->
    <div class="clouds-container">
        <svg class="cloud cloud-1" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-2" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-3" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-4" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-5" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-6" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-7" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-8" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-9" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
        <svg class="cloud cloud-10" viewBox="0 0 24 24"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>
    </div>


    <!-- Navigation Header -->
    <header id="header">
        <div class="container navbar">
            <a href="#" class="logo">
                PORTO<span class="text-gradient">FOLIO</span>
            </a>
            
            <button class="nav-toggle" id="navToggle" aria-label="Toggle Menu">
                <span></span>
                <span></span>
                <span></span>
            </button>

            <ul class="nav-links" id="navLinks">
                <li><a href="#home" class="active">Beranda</a></li>
                <li><a href="#about">Tentang</a></li>
                <li class="nav-item-dropdown">
                    <a href="#" class="dropdown-toggle" onclick="event.preventDefault();">Riwayat <span class="dropdown-caret">▼</span></a>
                    <ul class="dropdown-menu">
                        <li><a href="#education">Pendidikan</a></li>
                        <li><a href="#experience">Organisasi</a></li>
                    </ul>
                </li>
                <li><a href="#projects">Proyek</a></li>
                <li><a href="#skills">Keahlian</a></li>
                <li><a href="#contact">Kontak</a></li>
            </ul>
        </div>
    </header>

    <!-- Hero Section -->
    <section id="home" class="hero">
        <div class="container hero-grid">
            <div class="hero-content">
                <span class="hero-tagline">👋 Selamat Datang di Portofolio Saya</span>
                <h1 class="hero-title">
                    Halo, Saya <br>
                    <span class="text-gradient">{{ $profile['full_name'] }}</span>
                </h1>
                <p class="hero-desc">{{ $profile['bio'] }}</p>
                <div class="hero-btns">
                    <a href="#projects" class="btn btn-primary">Lihat Proyek</a>
                    <a href="#contact" class="btn btn-secondary">Hubungi Saya</a>
                </div>
            </div>
            
            <div class="hero-image-container">
                <div class="hero-glow-back"></div>
                <div class="hero-image-wrapper">
                    <img src="{{ $profile['avatar'] }}" alt="{{ $profile['full_name'] }}" class="hero-image" id="profileImg">
                </div>
            </div>
        </div>
    </section>

    <!-- About Section -->
    <section id="about" class="section-padding">
        <div class="container">
            <h2 class="section-title">Tentang <span class="text-gradient">Saya</span></h2>
            
            <div class="about-grid">
                <!-- Photo Gallery Slider -->
                <div class="about-slider-container">
                    <div class="about-slider" id="aboutSlider">
                        <div class="slider-track" id="sliderTrack">
                            <div class="slide-item active">
                                <img src="{{ $profile['photos'][0] }}" alt="Aceva Presentasi">
                                <div class="slide-overlay">
                                    <span class="slide-text">Berbagi Pengalaman</span>
                                </div>
                            </div>
                            <div class="slide-item">
                                <img src="{{ $profile['photos'][1] }}" alt="Aceva di Podium">
                                <div class="slide-overlay">
                                    <span class="slide-text">Pembicara Teknis</span>
                                </div>
                            </div>
                            <div class="slide-item">
                                <img src="{{ $profile['photos'][2] }}" alt="Aceva Formal">
                                <div class="slide-overlay">
                                    <span class="slide-text">Profesional & Berdedikasi</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Slider Controls -->
                    <button class="slider-btn prev-btn" id="prevSlide" aria-label="Previous Slide">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    </button>
                    <button class="slider-btn next-btn" id="nextSlide" aria-label="Next Slide">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                    
                    <!-- Slider Dots -->
                    <div class="slider-dots" id="sliderDots">
                        <span class="dot active" data-index="0"></span>
                        <span class="dot" data-index="1"></span>
                        <span class="dot" data-index="2"></span>
                    </div>
                </div>

                <div class="about-content">
                    <h3>Membangun Solusi Digital yang Berdampak</h3>
                    <p>Saya adalah seorang pengembang perangkat lunak yang berfokus pada efisiensi kode dan keindahan antarmuka pengguna. Dengan latar belakang yang kuat dalam pemrograman web menggunakan <strong>Laravel</strong> dan pengembangan aplikasi mobile menggunakan <strong>Flutter</strong>, saya mampu menerjemahkan ide kompleks menjadi produk yang siap pakai.</p>
                    <p>Selain fokus pada aspek teknis, saya juga senang berpartisipasi dalam diskusi teknologi, kepemimpinan organisasi, serta terus memperbarui keterampilan saya untuk mengikuti perkembangan industri modern.</p>
                    
                    <!-- Stats Grid -->
                    <div class="about-stats">
                        <div class="stat-item">
                            <div class="stat-number">{{ count($repos) }}+</div>
                            <div class="stat-label">Repositori Git</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-number">4+</div>
                            <div class="stat-label">Bahasa Utama</div>
                        </div>
                        <div class="stat-item">
                            <div class="stat-number">2+</div>
                            <div class="stat-label">Framework Inti</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Education Section -->
    <section id="education" class="section-padding" style="border-top: 1px solid var(--border-color);">
        <div class="container">
            <h2 class="section-title">Riwayat <span class="text-gradient">Pendidikan</span></h2>
            <div class="timeline-single">
                @foreach($profile['education'] as $edu)
                    <div class="timeline-item">
                        <div class="timeline-dot"></div>
                        <div class="timeline-date">{{ $edu['period'] }}</div>
                        <h4 class="timeline-title">{{ $edu['major'] }}</h4>
                        <p class="timeline-subtitle">{{ $edu['institution'] }}</p>
                        <p class="timeline-desc">{{ $edu['details'] }}</p>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <!-- Organization Section -->
    <section id="experience" class="section-padding" style="border-top: 1px solid var(--border-color); background: #f8fafc;">
        <div class="container">
            <h2 class="section-title">Pengalaman <span class="text-gradient">Organisasi</span></h2>
            <div class="timeline-single">
                @foreach($profile['organizations'] as $org)
                    <div class="timeline-item">
                        <div class="timeline-dot"></div>
                        <div class="timeline-date">{{ $org['period'] }}</div>
                        <h4 class="timeline-title">{{ $org['role'] }}</h4>
                    </div>
                @endforeach
            </div>
        </div>
    </section>

    <!-- Projects Section -->
    <section id="projects" class="section-padding" style="background: #f8fafc; border-top: 1px solid var(--border-color); border-bottom: 1px solid var(--border-color);">
        <div class="container">
            <h2 class="section-title">Proyek <span class="text-gradient">Pilihan</span></h2>
            
            <div class="projects-grid">
                @foreach($repos as $repo)
                    <a href="{{ $repo['html_url'] }}" target="_blank" rel="noopener noreferrer" class="project-card">
                        <div>
                            <div class="project-header">
                                <div class="project-icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                                </div>
                                <div class="project-github-link" aria-label="Lihat repositori {{ $repo['name'] }} di GitHub">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                                </div>
                            </div>
                            
                            <h3 class="project-title">{{ $repo['name'] }}</h3>
                            <p class="project-desc">{{ $repo['description'] ?? 'Tidak ada deskripsi tertulis untuk proyek ini. Silakan kunjungi tautan repositori untuk detail lebih lanjut.' }}</p>
                        </div>
                        
                        <div class="project-footer">
                            @if(!empty($repo['language']))
                                <div class="project-lang">
                                    <span class="lang-dot {{ strtolower($repo['language']) }}"></span>
                                    {{ $repo['language'] }}
                                </div>
                            @else
                                <div class="project-lang">
                                    <span class="lang-dot"></span>
                                    General
                                </div>
                            @endif
                            
                            <div class="project-stars">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                                <span>{{ $repo['stargazers_count'] ?? 0 }}</span>
                            </div>
                        </div>
                    </a>
                @endforeach
            </div>
        </div>
    </section>

    <!-- Skills Section -->
    <section id="skills" class="section-padding">
        <div class="container">
            <h2 class="section-title">Keahlian <span class="text-gradient">Teknis</span></h2>
            
            <div class="skills-container">
                <div class="skills-grid">
                    <div class="skill-card">
                        <span class="skill-icon">⚡</span>
                        <h3 class="skill-name">Laravel</h3>
                    </div>
                    <div class="skill-card">
                        <span class="skill-icon">📱</span>
                        <h3 class="skill-name">Flutter</h3>
                    </div>
                    <div class="skill-card">
                        <span class="skill-icon">🐘</span>
                        <h3 class="skill-name">PHP</h3>
                    </div>
                    <div class="skill-card">
                        <span class="skill-icon">🎯</span>
                        <h3 class="skill-name">Dart</h3>
                    </div>
                    <div class="skill-card">
                        <span class="skill-icon">📘</span>
                        <h3 class="skill-name">TypeScript</h3>
                    </div>
                    <div class="skill-card">
                        <span class="skill-icon">💛</span>
                        <h3 class="skill-name">JavaScript</h3>
                    </div>
                    <div class="skill-card">
                        <span class="skill-icon">🗄️</span>
                        <h3 class="skill-name">MySQL</h3>
                    </div>
                    <div class="skill-card">
                        <span class="skill-icon">🐙</span>
                        <h3 class="skill-name">Git & GitHub</h3>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="section-padding" style="background: #f8fafc; border-top: 1px solid var(--border-color);">
        <div class="container">
            <div class="contact-container">
                <div class="contact-header">
                    <h2 style="font-family: var(--font-heading); font-size: 2.5rem; font-weight: 800; margin-bottom: 0.75rem;">Hubungi <span class="text-gradient">Saya</span></h2>
                    <p>Punya proyek menarik atau ingin berkolaborasi? Jangan ragu untuk mengirim pesan!</p>
                </div>
                
                <form class="contact-form" id="contactForm" onsubmit="handleFormSubmit(event)">
                    <div class="form-group">
                        <label for="name" class="form-label">Nama Lengkap</label>
                        <input type="text" id="name" name="name" class="form-control" placeholder="Nama Anda" required>
                    </div>
                    <div class="form-group">
                        <label for="email" class="form-label">Alamat Email</label>
                        <input type="email" id="email" name="email" class="form-control" placeholder="email@contoh.com" required>
                    </div>
                    <div class="form-group full-width">
                        <label for="subject" class="form-label">Subjek</label>
                        <input type="text" id="subject" name="_subject" class="form-control" placeholder="Topik diskusi" required>
                    </div>
                    <div class="form-group full-width">
                        <label for="message" class="form-label">Pesan</label>
                        <textarea id="message" name="message" class="form-control" placeholder="Tulis pesan Anda di sini..." required></textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Kirim Pesan</button>
                </form>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer>
        <div class="container footer-content">
            <div class="footer-socials">
                <a href="{{ $profile['socials']['github'] }}" target="_blank" rel="noopener noreferrer" aria-label="GitHub Aceva">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path></svg>
                </a>
            </div>
            <p class="footer-text">
                &copy; {{ date('Y') }} {{ $profile['full_name'] }}. Hak Cipta Dilindungi Undang-Undang.
            </p>
        </div>
    </footer>

    <!-- Scripts -->
    <script>
        // Navbar Scroll Effect
        window.addEventListener('scroll', function() {
            const header = document.getElementById('header');
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            // Scroll Spy for Navigation Active Link
            const sections = document.querySelectorAll('section');
            const navLinks = document.querySelectorAll('.nav-links a');
            
            let current = '';
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                if (pageYOffset >= (sectionTop - 150)) {
                    current = section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });

        // Mobile Menu Toggle
        const navToggle = document.getElementById('navToggle');
        const navLinks = document.getElementById('navLinks');

        navToggle.addEventListener('click', () => {
            navToggle.classList.toggle('active');
            navLinks.classList.toggle('active');
        });

        // Close mobile menu when a link is clicked
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                navToggle.classList.remove('active');
                navLinks.classList.remove('active');
            });
        });

        // Form Submit Handler
        function handleFormSubmit(event) {
            event.preventDefault();
            
            const submitBtn = event.target.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = "Mengirim...";
            submitBtn.disabled = true;

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const subject = document.getElementById('subject').value;
            const message = document.getElementById('message').value;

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
            .then(response => response.json())
            .then(data => {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
                
                if (data.success === "true" || data.success === true) {
                    alert(`Terima kasih, ${name}! Pesan Anda telah terkirim.`);
                    document.getElementById('contactForm').reset();
                } else {
                    alert(`Gagal mengirim: ${data.message || 'Terjadi kesalahan. Silakan coba lagi.'}`);
                }
            })
            .catch(error => {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
                alert("Maaf, terjadi kesalahan koneksi. Silakan coba lagi.");
            });
        }

        // About Slider Logic
        const sliderTrack = document.getElementById('sliderTrack');
        const slides = document.querySelectorAll('.slide-item');
        const prevBtn = document.getElementById('prevSlide');
        const nextBtn = document.getElementById('nextSlide');
        const dots = document.querySelectorAll('.dot');
        
        let currentSlideIndex = 0;
        const totalSlides = slides.length;
        let autoPlayInterval;
        
        function updateSlider() {
            // Update track position
            sliderTrack.style.transform = `translateX(-${currentSlideIndex * 100}%)`;
            
            // Update active slide class (for text animation)
            slides.forEach((slide, index) => {
                if (index === currentSlideIndex) {
                    slide.classList.add('active');
                } else {
                    slide.classList.remove('active');
                }
            });
            
            // Update dots
            dots.forEach((dot, index) => {
                if (index === currentSlideIndex) {
                    dot.classList.add('active');
                } else {
                    dot.classList.remove('active');
                }
            });
        }
        
        function nextSlide() {
            currentSlideIndex = (currentSlideIndex + 1) % totalSlides;
            updateSlider();
        }
        
        function prevSlide() {
            currentSlideIndex = (currentSlideIndex - 1 + totalSlides) % totalSlides;
            updateSlider();
        }
        
        // Event Listeners
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });
        
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });
        
        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                currentSlideIndex = parseInt(e.target.getAttribute('data-index'));
                updateSlider();
                resetAutoPlay();
            });
        });
        
        // Auto Play
        function startAutoPlay() {
            autoPlayInterval = setInterval(nextSlide, 5000); // Change slide setiap 5 detik
        }
        
        function resetAutoPlay() {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        }
        
        // Initialize
        updateSlider();
        startAutoPlay();
    </script>
</body>
</html>
