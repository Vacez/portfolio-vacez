<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class PortfolioController extends Controller
{
    public function index()
    {
        // Hubungi GitHub API dengan Caching 24 jam
        $repos = Cache::remember('github_repos', now()->addDay(), function () {
            try {
                $response = Http::withHeaders([
                    'User-Agent' => 'Laravel-Portfolio-Vacez'
                ])->timeout(8)->get('https://api.github.com/users/Vacez/repos');

                if ($response->successful()) {
                    return $response->json();
                }
            } catch (\Exception $e) {
                Log::error('Gagal mengambil data dari GitHub API: ' . $e->getMessage());
            }

            return null;
        });

        // Jika API gagal atau return null, gunakan fallback data
        if (empty($repos)) {
            $repos = $this->getFallbackRepos();
        } else {
            // Urutkan repositori berdasarkan aktivitas terbaru (pushed_at)
            usort($repos, function ($a, $b) {
                return strcmp($b['pushed_at'] ?? '', $a['pushed_at'] ?? '');
            });
        }

        // Data profil kustom
        $profile = [
            'name' => 'Aceva',
            'full_name' => 'Aceva Arie Sadewa',
            'role' => 'Full-Stack Developer & Mobile Engineer',
            'bio' => 'Saya adalah seorang developer yang bersemangat dalam membangun aplikasi web berbasis Laravel dan aplikasi mobile lintas platform dengan Flutter (Dart). Berpengalaman dalam merancang arsitektur sistem yang bersih, efisien, dan berorientasi pada pengalaman pengguna.',
            'avatar' => asset('images/photo3.png'), // Foto jas hitam formal untuk hero
            'photos' => [
                asset('images/photo1.jpg'), // Foto batik hitam
                asset('images/photo2.jpg'), // Foto kemeja merah podium
                asset('images/photo3.png'), // Foto jas hitam
            ],
            'socials' => [
                'whatsapp' => 'https://wa.me/6287786720942',
                'phone' => '087786720942',
                'github' => 'https://github.com/Vacez',
                'linkedin' => 'https://linkedin.com/in/aceva-arie-sadewa',
                'email' => 'mailto:acevaariesadewa@gmail.com',
            ],
            'education' => [
                [
                    'institution' => 'Global Institute',
                    'period' => '2022 - 2026',
                    'major' => 'Teknik Informatika',
                    'details' => 'IPK: 3,78 / 4,00 | Telah Menyelesaikan Sidang Skripsi'
                ],
                [
                    'institution' => 'SMK Bina Am Ma\'mur',
                    'period' => '2019 - 2022',
                    'major' => 'Teknik Komputer dan Jaringan',
                    'details' => 'Terpilih sebagai salah satu siswa terbaik di SMK Bina Am Ma\'mur dan memperoleh beasiswa/potongan biaya pendidikan di perguruan tinggi Global Institute.'
                ]
            ],
            'organizations' => [
                [
                    'role' => 'Ketua Badan Eksekutif Mahasiswa',
                    'period' => '2024 - 2025'
                ],
                [
                    'role' => 'Ketua Majelis Permusyawaratan Mahasiswa',
                    'period' => '2025 - 2026'
                ],
                [
                    'role' => 'Anggota UKM Organisasi Islam Kampus',
                    'period' => '2022 - 2023'
                ],
                [
                    'role' => 'Ketua Pemuda - Pemudi Perumahan Bukit Tiara',
                    'period' => '2025 - Sekarang'
                ],
                [
                    'role' => 'Ketua Pemuda RT 40',
                    'period' => '2024 - Sekarang'
                ],
                [
                    'role' => 'Ketua Kerohanian OSIS SMP',
                    'period' => '2017 - 2018'
                ]
            ]
        ];

        // Tambahkan deskripsi kustom untuk setiap repositori agar lebih jelas & informatif
        $customDescriptions = [
            'arthico' => 'Aplikasi mobile pencatatan dan manajemen keuangan pribadi modern berbasis Flutter & Dart.',
            'fkkmbt---main' => 'Sistem Informasi dan manajemen organisasi FKKMBT berbasis PHP dan framework Laravel.',
            'laundry' => 'Sistem informasi pengelolaan jasa laundry dengan manajemen transaksi berbasis PHP dan MySQL.',
            'lms' => 'Platform Learning Management System (LMS) interaktif untuk kursus online berbasis Laravel.',
            'tiarafin' => 'Aplikasi mobile untuk pengelolaan dan pencatatan iuran kas RT (Rukun Tetangga) berbasis Flutter & Dart.',
            'vacezcluster' => 'Implementasi algoritma pengelompokan (clustering) data berbasis TypeScript/JavaScript.',
            'vacezmart' => 'Platform e-commerce toko online responsif dan modern dengan Vanilla JavaScript.',
            'zakat' => 'Aplikasi kalkulator zakat dan penyaluran dana sosial berbasis Dart & Flutter.'
        ];

        foreach ($repos as &$repo) {
            $nameKey = strtolower($repo['name']);
            if (isset($customDescriptions[$nameKey])) {
                $repo['description'] = $customDescriptions[$nameKey];
            }
        }
        unset($repo);

        return view('portfolio', compact('profile', 'repos'));
    }

    private function getFallbackRepos()
    {
        return [
            [
                'name' => 'arthico',
                'html_url' => 'https://github.com/Vacez/arthico',
                'description' => 'Aplikasi mobile pencatatan dan manajemen keuangan pribadi modern berbasis Flutter & Dart.',
                'language' => 'Dart',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
            [
                'name' => 'fkkmbt---main',
                'html_url' => 'https://github.com/Vacez/fkkmbt---main',
                'description' => 'Sistem Informasi dan manajemen organisasi FKKMBT berbasis PHP dan Laravel.',
                'language' => 'PHP',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
            [
                'name' => 'laundry',
                'html_url' => 'https://github.com/Vacez/laundry',
                'description' => 'Sistem informasi pengelolaan jasa laundry berbasis PHP dan MySQL.',
                'language' => 'PHP',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
            [
                'name' => 'lms',
                'html_url' => 'https://github.com/Vacez/lms',
                'description' => 'Learning Management System (LMS) platform dengan fitur manajemen kursus.',
                'language' => 'Blade',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
            [
                'name' => 'tiarafin',
                'html_url' => 'https://github.com/Vacez/tiarafin',
                'description' => 'Aplikasi mobile untuk pengelolaan dan pencatatan iuran kas RT (Rukun Tetangga) berbasis Flutter & Dart.',
                'language' => 'Dart',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
            [
                'name' => 'vacezcluster',
                'html_url' => 'https://github.com/Vacez/vacezcluster',
                'description' => 'Implementasi algoritma pengelompokan (clustering) berbasis TypeScript/JavaScript.',
                'language' => 'TypeScript',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
            [
                'name' => 'vacezmart',
                'html_url' => 'https://github.com/Vacez/vacezmart',
                'description' => 'Sistem e-commerce toko online responsif menggunakan vanilla JavaScript.',
                'language' => 'JavaScript',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
            [
                'name' => 'zakat',
                'html_url' => 'https://github.com/Vacez/zakat',
                'description' => 'Aplikasi kalkulator zakat dan penyaluran dana sosial berbasis Dart & Flutter.',
                'language' => 'Dart',
                'stargazers_count' => 0,
                'forks_count' => 0,
            ],
        ];
    }
}
