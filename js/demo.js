/**
 * demo.js — Adaptor Demo Lokal Interaktif (aktif otomatis bila GAS_API_URL belum diisi)
 * Memungkinkan pengujian instan seluruh menu & 9 peran tanpa menunggu setup server!
 */
(function () {
  'use strict';

  var DEMO_USERS = [
    { id: 'u_op', username: 'operator', email: 'operator@sman1mojosari.sch.id', nama: 'Hendra Wijaya', peran: ['operator'], ref_id: 'g_1', label: 'Operator' },
    { id: 'u_adm', username: 'admin', email: 'admin@sman1mojosari.sch.id', nama: 'Siti Rahmawati', peran: ['admin'], ref_id: 'g_2', label: 'Admin' },
    { id: 'u_ks', username: 'kepsek', email: 'kepsek@sman1mojosari.sch.id', nama: 'Drs. Budi Santoso, M.Pd', peran: ['kepsek'], ref_id: 'g_3', label: 'Kepsek' },
    { id: 'u_gm', username: 'guru', email: 'guru.mtk@sman1mojosari.sch.id', nama: 'Andi Prasetyo, S.Pd', peran: ['guru_mapel'], ref_id: 'g_4', label: 'Guru Mapel' },
    { id: 'u_wk', username: 'wali', email: 'wali.x1@sman1mojosari.sch.id', nama: 'Dewi Lestari, S.Pd', peran: ['wali_kelas', 'guru_mapel'], ref_id: 'g_5', label: 'Wali Kelas' },
    { id: 'u_bk', username: 'bk', email: 'bk@sman1mojosari.sch.id', nama: 'Rina Kusuma, S.Psi', peran: ['guru_bk'], ref_id: 'g_6', label: 'Guru BK' },
    { id: 'u_tt', username: 'tatib', email: 'tatib@sman1mojosari.sch.id', nama: 'Agus Setiawan, S.Pd', peran: ['tim_tatib'], ref_id: 'g_7', label: 'Tim Tatib' },
    { id: 'u_sw', username: 'siswa', email: 'ahmad@sman1mojosari.sch.id', nama: 'Ahmad Fauzi', peran: ['siswa'], ref_id: 's_1', label: 'Siswa' },
    { id: 'u_ot', username: 'ortu', email: '', nama: 'Bpk. Hidayat (Ortu Ahmad)', peran: ['ortu'], ref_id: 'o_1', label: 'Orang Tua' },
    { id: 'u_bd', username: 'bendahara', email: 'bendahara@sman1mojosari.sch.id', nama: 'Sri Wahyuni, S.E', peran: ['bendahara'], ref_id: 'g_8', label: 'Bendahara' },
    { id: 'u_st', username: 'staf', email: 'staf@sman1mojosari.sch.id', nama: 'Bambang Tri, A.Md', peran: ['staf'], ref_id: 'g_9', label: 'Staf TU' },
    { id: 'u_cs', username: 'calon', email: '', nama: 'Calon Siswa (SPMB)', peran: ['calon_siswa'], ref_id: 'cs_1', label: 'Calon Siswa' },
    { id: 'u_vk', username: 'kantin', email: '', nama: 'Stand Kantin Sehat', peran: ['vendor_kantin'], ref_id: 'vk_1', label: 'Vendor Kantin' }
  ];

  var LABEL_PERAN = {
    operator: 'Operator (Superadmin)', admin: 'Admin TU', kepsek: 'Kepala Sekolah',
    bendahara: 'Bendahara', staf: 'Staf TU / Pegawai',
    guru_mapel: 'Guru Mapel', wali_kelas: 'Wali Kelas', guru_bk: 'Guru BK',
    tim_tatib: 'Tim Tatib', siswa: 'Siswa', ortu: 'Orang Tua',
    calon_siswa: 'Calon Siswa (SPMB)', vendor_kantin: 'Vendor Kantin'
  };

  var DAFTAR_MODUL = [
    { key: 'siakad', nama: 'SIAKAD (Akademik)', grup: 'Akademik & Utama', deskripsi: 'Manajemen data akademik, kelas, mapel, jadwal pelajaran, nilai & rapor.', defaultAktif: true, kunciUtama: true },
    { key: 'lms', nama: 'LMS & E-Learning', grup: 'Pembelajaran & Ujian', deskripsi: 'Materi pembelajaran, tugas siswa, pengumpulan tugas, dan bahan ajar digital.', butuh: 'siakad', defaultAktif: true },
    { key: 'cbt', nama: 'CBT (Ujian Online)', grup: 'Pembelajaran & Ujian', deskripsi: 'Computer Based Test, bank soal, pelaksanaan ujian online, dan remedial.', butuh: 'siakad', defaultAktif: true },
    { key: 'attendance', nama: 'Presensi & Kehadiran Digital', grup: 'Operasional & Layanan', deskripsi: 'Presensi harian siswa & guru, jurnal mengajar, rekap agenda, dan izin/sakit.', butuh: 'siakad', defaultAktif: true },
    { key: 'bk', nama: 'Bimbingan Konseling & Poin', grup: 'Kesiswaan & SDM', deskripsi: 'Konseling siswa rahasia, pelanggaran, SP 1-3, tindak lanjut, dan minat bakat.', butuh: 'siakad', defaultAktif: true },
    { key: 'extracurricular', nama: 'Ekstrakurikuler & Projek', grup: 'Operasional & Layanan', deskripsi: 'Manajemen klub ekskul, pembina, anggota, projek P5, dan prestasi siswa.', butuh: 'siakad', defaultAktif: true },
    { key: 'wagateway', nama: 'WhatsApp Gateway & Broadcast', grup: 'Operasional & Layanan', deskripsi: 'Pengiriman notifikasi otomatis presensi, SP, OTP, dan broadcast pesan WhatsApp.', defaultAktif: true },
    { key: 'tahfidz', nama: 'Hafalan & Tahfidz Al-Qur\'an', grup: 'Keagamaan & Tahfidz', deskripsi: 'Manajemen halaqah, setoran harian (ziyadah & muroja\'ah), dan capaian juz.', butuh: 'siakad', defaultAktif: false },
    { key: 'library', nama: 'Perpustakaan & E-Book', grup: 'Pembelajaran & Ujian', deskripsi: 'Katalog buku fisik, peminjaman/sirkulasi, serta pembaca E-Book PDF.', defaultAktif: false },
    { key: 'sarpras', nama: 'Sarana & Prasarana (Sarpras)', grup: 'Operasional & Layanan', deskripsi: 'Inventaris aset QR/Barcode, peminjaman ruangan, mutasi, dan maintenance.', defaultAktif: false },
    { key: 'spmb', nama: 'SPMB (Pendaftaran Siswa Baru)', grup: 'Operasional & Layanan', deskripsi: 'Portal pendaftaran calon siswa baru online, gelombang, dan verifikasi berkas.', defaultAktif: false },
    { key: 'content', nama: 'CMS Website & Berita Sekolah', grup: 'Operasional & Layanan', deskripsi: 'Kelola berita/artikel, pengumuman sekolah, galeri kegiatan, dan profil publik.', defaultAktif: true },
    { key: 'financial', nama: 'Keuangan & SPP Sekolah', grup: 'Keuangan & SDM', deskripsi: 'Tagihan SPP, kasir pembayaran, verifikasi transfer, dan laporan keuangan.', defaultAktif: false },
    { key: 'canteen', nama: 'E-Kantin & POS Kasir', grup: 'Operasional & Layanan', deskripsi: 'Kasir digital kantin, menu makanan, saldo e-wallet siswa, dan omzet stand.', defaultAktif: false },
    { key: 'payroll', nama: 'Penggajian & Payroll Guru/Staf', grup: 'Keuangan & SDM', deskripsi: 'Struktur gaji, tunjangan, potongan/kasbon, dan cetak slip gaji QR.', defaultAktif: false },
    { key: 'student_pin', nama: 'PIN Keamanan Siswa', grup: 'Keamanan & Sistem', deskripsi: 'Otentikasi PIN 6-digit untuk transaksi kantin/saldo dan verifikasi akun.', defaultAktif: false },
    { key: 'pwa', nama: 'Aplikasi Web PWA', grup: 'Operasional & Layanan', deskripsi: 'Aplikasi mobile web yang dapat diinstal di Android/iOS dan Desktop.', defaultAktif: true }
  ];

  var DB = {
    kelas: [
      { id: 'k_1', nama: 'X-1', tingkat: 'X', jurusan: 'Umum', wali_id: 'g_5', wali_nama: 'Dewi Lestari, S.Pd', jumlah_siswa: 4, tahun_ajaran: '2026/2027' },
      { id: 'k_2', nama: 'XI-IPA-1', tingkat: 'XI', jurusan: 'IPA', wali_id: 'g_4', wali_nama: 'Andi Prasetyo, S.Pd', jumlah_siswa: 2, tahun_ajaran: '2026/2027' },
      { id: 'k_3', nama: 'XII-IPS-1', tingkat: 'XII', jurusan: 'IPS', wali_id: 'g_7', wali_nama: 'Agus Setiawan, S.Pd', jumlah_siswa: 1, tahun_ajaran: '2026/2027' }
    ],
    mapel: [
      { id: 'm_1', kode: 'MTK', nama: 'Matematika', tingkat: 'Semua', kktp: 75 },
      { id: 'm_2', kode: 'BIND', nama: 'Bahasa Indonesia', tingkat: 'Semua', kktp: 78 },
      { id: 'm_3', kode: 'BING', nama: 'Bahasa Inggris', tingkat: 'Semua', kktp: 75 },
      { id: 'm_4', kode: 'INF', nama: 'Informatika', tingkat: 'Semua', kktp: 78 },
      { id: 'm_5', kode: 'FIS', nama: 'Fisika', tingkat: 'XI', kktp: 75 }
    ],
    guru: [
      { id: 'g_4', nip: '198801122015011001', nama: 'Andi Prasetyo, S.Pd', email: 'guru.mtk@sman1mojosari.sch.id', no_hp: '081234567890', tugas_tambahan: 'Pembina Olimpiade' },
      { id: 'g_5', nip: '199004202016022003', nama: 'Dewi Lestari, S.Pd', email: 'wali.x1@sman1mojosari.sch.id', no_hp: '081298765432', tugas_tambahan: 'Wali Kelas X-1' },
      { id: 'g_6', nip: '199205112018012002', nama: 'Rina Kusuma, S.Psi', email: 'bk@sman1mojosari.sch.id', no_hp: '081355551234', tugas_tambahan: 'Koordinator BK' },
      { id: 'g_7', nip: '198711082014011004', nama: 'Agus Setiawan, S.Pd', email: 'tatib@sman1mojosari.sch.id', no_hp: '081344445678', tugas_tambahan: 'Tim Tatib' }
    ],
    siswa: [
      { id: 's_1', nis: '26001', nisn: '0091234501', tgl_lahir: '2010-05-12', nama: 'Ahmad Fauzi', jk: 'L', kelas_id: 'k_1', kelas_nama: 'X-1', status: 'Aktif', no_hp: '085611112222', alamat: 'Mojosari, Mojokerto', email: 'ahmad@sman1mojosari.sch.id', ortu_id: 'o_1' },
      { id: 's_2', nis: '26002', nisn: '0091234502', nama: 'Nabila Putri Azzahra', jk: 'P', kelas_id: 'k_1', kelas_nama: 'X-1', status: 'Aktif', no_hp: '085622223333', alamat: 'Pungging, Mojokerto', email: 'nabila@sman1mojosari.sch.id' },
      { id: 's_3', nis: '26003', nisn: '0091234503', nama: 'Rafi Ramadhan', jk: 'L', kelas_id: 'k_1', kelas_nama: 'X-1', status: 'Aktif', no_hp: '085633334444', alamat: 'Ngoro, Mojokerto', email: 'rafi@sman1mojosari.sch.id' },
      { id: 's_4', nis: '26004', nisn: '0091234504', nama: 'Zahra Amelia', jk: 'P', kelas_id: 'k_1', kelas_nama: 'X-1', status: 'Aktif', no_hp: '085644445555', alamat: 'Mojosari, Mojokerto', email: 'zahra@sman1mojosari.sch.id' },
      { id: 's_5', nis: '25011', nisn: '0089876501', nama: 'Dimas Arya Pratama', jk: 'L', kelas_id: 'k_2', kelas_nama: 'XI-IPA-1', status: 'Aktif', no_hp: '085711110000', alamat: 'Bangsal, Mojokerto' }
    ],
    ortu: [
      { id: 'o_1', nama: 'Bpk. Hidayat', kontak: '081230001111', email: '', siswa_ids: 's_1', pekerjaan: 'Wiraswasta', alamat: 'Mojosari' }
    ],
    penugasan: [
      { id: 'tgs_1', tahun_ajaran: '2026/2027', guru_id: 'g_4', guru_nama: 'Andi Prasetyo, S.Pd', jenis: 'mapel', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_1', mapel_nama: 'Matematika', aktif: 'true' },
      { id: 'tgs_2', tahun_ajaran: '2026/2027', guru_id: 'g_5', guru_nama: 'Dewi Lestari, S.Pd', jenis: 'wali', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: '', mapel_nama: '-', aktif: 'true' },
      { id: 'tgs_3', tahun_ajaran: '2026/2027', guru_id: 'g_6', guru_nama: 'Rina Kusuma, S.Psi', jenis: 'bk', kelas_id: '', kelas_nama: 'Semua', mapel_id: '', mapel_nama: '-', aktif: 'true' },
      { id: 'tgs_4', tahun_ajaran: '2026/2027', guru_id: 'g_7', guru_nama: 'Agus Setiawan, S.Pd', jenis: 'tatib', kelas_id: '', kelas_nama: 'Semua', mapel_id: '', mapel_nama: '-', aktif: 'true' }
    ],
    jadwal: [
      { id: 'j_1', hari: 'Senin', jam_ke: '1-2', jam_mulai: '07:00', jam_selesai: '08:30', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_1', mapel_nama: 'Matematika', guru_nama: 'Andi Prasetyo, S.Pd', ruang: 'R.101' },
      { id: 'j_2', hari: 'Senin', jam_ke: '3-4', jam_mulai: '08:30', jam_selesai: '10:00', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_4', mapel_nama: 'Informatika', guru_nama: 'Dewi Lestari, S.Pd', ruang: 'Lab TIK' },
      { id: 'j_3', hari: 'Selasa', jam_ke: '1-2', jam_mulai: '07:00', jam_selesai: '08:30', kelas_id: 'k_2', kelas_nama: 'XI-IPA-1', mapel_id: 'm_5', mapel_nama: 'Fisika', guru_nama: 'Andi Prasetyo, S.Pd', ruang: 'Lab IPA' }
    ],
    presensi: [
      { id: 'ps_1', tanggal: '2026-12-19', jam_ke: '1-2', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_1', mapel_nama: 'Matematika', guru_nama: 'Andi Prasetyo, S.Pd', total_siswa: 4, tidak_hadir: [{ siswa_id: 's_3', nama: 'Rafi Ramadhan', status: 'Sakit' }], jurnal: { id: 'j_1', materi: 'Fungsi Kuadrat & Grafik', capaian: 'Siswa mampu menentukan titik puncak', status_supervisi: 'Terverifikasi', supervisor_nama: 'Drs. Budi Santoso, M.Pd' } }
    ],
    materi: [
      { id: 'mtr_1', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_1', mapel_nama: 'Matematika', judul: 'Pengantar Fungsi Kuadrat', deskripsi: 'Pelajari sifat parabola dan diskriminan sebelum latihan kelas.', youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', dibuat: '2026-12-17' },
      { id: 'mtr_2', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_4', mapel_nama: 'Informatika', judul: 'Algoritma & Flowchart Dasar', deskripsi: 'Contoh penyusunan logika bercabang dan perulangan.', youtube_url: '', dibuat: '2026-12-18' }
    ],
    tugas: [
      { id: 'tg_1', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_1', mapel_nama: 'Matematika', judul: 'Latihan Soal Fungsi Kuadrat', instruksi: 'Kerjakan soal nomor 1–5 di buku lalu unggah tautan/foto jawaban.', tenggat: '2026-12-23', jumlah_kumpul: 2, daftar_kumpul: [] }
    ],
    nilai: [
      { id: 'n_1', siswa_id: 's_1', kelas_id: 'k_1', mapel_id: 'm_1', semester: 'Ganjil', jenis: 'Sumatif', label: 'SLM 1', nilai: 88, deskripsi: 'Sangat baik dalam pemecahan masalah.' },
      { id: 'n_2', siswa_id: 's_1', kelas_id: 'k_1', mapel_id: 'm_1', semester: 'Ganjil', jenis: 'SAS', label: 'SAS', nilai: 84 },
      { id: 'n_3', siswa_id: 's_2', kelas_id: 'k_1', mapel_id: 'm_1', semester: 'Ganjil', jenis: 'Sumatif', label: 'SLM 1', nilai: 92 },
      { id: 'n_4', siswa_id: 's_2', kelas_id: 'k_1', mapel_id: 'm_1', semester: 'Ganjil', jenis: 'SAS', label: 'SAS', nilai: 90 },
      { id: 'n_5', siswa_id: 's_1', kelas_id: 'k_1', mapel_id: 'm_2', semester: 'Ganjil', jenis: 'Sumatif', label: 'SLM 1', nilai: 86 },
      { id: 'n_6', siswa_id: 's_1', kelas_id: 'k_1', mapel_id: 'm_2', semester: 'Ganjil', jenis: 'SAS', label: 'SAS', nilai: 82 }
    ],
    katPoin: [
      { id: 'kp_1', jenis: 'pelanggaran', nama: 'Terlambat hadir tanpa alasan', poin: 5, aktif: 'true' },
      { id: 'kp_2', jenis: 'pelanggaran', nama: 'Tidak memakai seragam lengkap', poin: 10, aktif: 'true' },
      { id: 'kp_3', jenis: 'pelanggaran', nama: 'Membolos jam pelajaran', poin: 25, aktif: 'true' },
      { id: 'kp_4', jenis: 'prestasi', nama: 'Juara 1 Lomba Tingkat Kabupaten', poin: 50, aktif: 'true' },
      { id: 'kp_5', jenis: 'prestasi', nama: 'Aktif Pengurus OSIS / MPK', poin: 20, aktif: 'true' }
    ],
    poin: [
      { id: 'p_1', siswa_id: 's_2', siswa_nama: 'Nabila Putri Azzahra', kelas_nama: 'X-1', jenis: 'prestasi', nama_kategori: 'Juara 1 Lomba Tingkat Kabupaten', bobot: 50, tanggal: '2026-12-12', keterangan: 'Olimpiade Sains Kab. Mojokerto', pencatat_nama: 'Dewi Lestari, S.Pd' },
      { id: 'p_2', siswa_id: 's_1', siswa_nama: 'Ahmad Fauzi', kelas_nama: 'X-1', jenis: 'prestasi', nama_kategori: 'Aktif Pengurus OSIS / MPK', bobot: 20, tanggal: '2026-12-10', keterangan: 'Sekbid Teknologi Informasi', pencatat_nama: 'Agus Setiawan, S.Pd' },
      { id: 'p_3', siswa_id: 's_3', siswa_nama: 'Rafi Ramadhan', kelas_nama: 'X-1', jenis: 'pelanggaran', nama_kategori: 'Terlambat hadir tanpa alasan', bobot: 5, tanggal: '2026-12-16', keterangan: 'Datang pukul 07:15', pencatat_nama: 'Andi Prasetyo, S.Pd' }
    ],
    tatib: [
      { id: 'tl_1', siswa_id: 's_3', siswa_nama: 'Rafi Ramadhan', kelas_nama: 'X-1', status: 'Baru', tanggal: '2026-12-18', catatan: 'Pemantauan kedisiplinan pagi hari bersama wali kelas.', penangan: 'bk_tatib' }
    ],
    pembinaan: [
      { id: 'pmb_1', siswa_id: 's_1', siswa_nama: 'Ahmad Fauzi', tanggal: '2026-12-15', aspek: 'sikap', catatan: 'Menunjukkan kepemimpinan positif saat diskusi kelompok.', tindak_lanjut: 'Direkomendasikan ikut seleksi OSIS inti.' }
    ],
    konseling: [
      { id: 'ksl_1', siswa_id: 's_3', siswa_nama: 'Rafi Ramadhan', tanggal: '2026-12-18', kategori: 'Kedisiplinan', catatan: 'Diskusi rahasia terkait manajemen waktu tidur dan perjalanan sekolah.', tindak_lanjut: 'Evaluasi 2 minggu.', ringkasan_wali: 'Siswa sedang dalam pendampingan rutin manajemen waktu.', status: 'Proses' }
    ],
    programBk: [
      { id: 'pbk_1', jenis: 'bakat_minat', siswa_id: 's_2', siswa_nama: 'Nabila Putri Azzahra', rencana: 'Pengayaan Olimpiade Sains Nasional', kegiatan: 'Bimbingan intensif Selasa & Kamis', perkembangan: 'Sangat progresif', status: 'Aktif' }
    ],
    ekskul: [
      { id: 'ek_1', nama: 'Pramuka', pembina_nama: 'Agus Setiawan, S.Pd', hari: 'Jumat', jam: '14:30', anggota: ['s_1', 's_2'], jurnal: [], penilaian: { s_1: 'Sangat Baik' } },
      { id: 'ek_2', nama: 'KIR (Karya Ilmiah Remaja)', pembina_nama: 'Dewi Lestari, S.Pd', hari: 'Rabu', jam: '15:00', anggota: ['s_2'], jurnal: [], penilaian: {} }
    ],
    projek: [
      { id: 'prj_1', nama: 'Gaya Hidup Berkelanjutan', tema: 'Bank Sampah Digital Sekolah', fase: 'E', kelas_ids: 'X-1', deskripsi: 'Edukasi pemilahan sampah dan pencatatan digital antar kelas.', anggota: [], penilaian: {} }
    ],
    laporan: [
      { id: 'lap_1', jenis: 'wali', periode: '2026-12', pembuat_id: 'g_5', pembuat_nama: 'Dewi Lestari, S.Pd', kelas_id: 'k_1', kelas_nama: 'X-1', ringkasan: { sesiPresensi: 18, keterisianJurnal: 17, persenKehadiran: 96, nilaiTerkumpul: 24, poinPelanggaran: 1, poinPrestasi: 2, catatanPembinaan: 4 }, catatan_guru: 'Kondisi kelas X-1 kondusif.', status: 'Terkirim', disposisi: '', waktu_kirim: '2026-12-18 14:20' }
    ],
    pengumuman: [
      { id: 'pg_1', judul: 'Persiapan Pembagian Rapor Semester Ganjil 2026/2027', isi: 'Seluruh wali kelas dimohon menyelesaikan input deskripsi capaian dan laporan bulanan sebelum 22 Desember 2026.', target: 'semua', prioritas: 'tinggi', penulis_id: 'Kepala Sekolah', tanggal: '2026-12-19', berakhir: '2026-12-26' },
      { id: 'pg_2', judul: 'Pelatihan Digitalisasi Pembelajaran SMAN 1 Mojosari', isi: 'Workshop pemanfaatan fitur Materi & Tugas SmansaMozar Connect di Aula Utama pukul 13.00 WIB.', target: 'guru_mapel,wali_kelas', prioritas: 'normal', penulis_id: 'Operator', tanggal: '2026-12-17', berakhir: '2026-12-24' }
    ],
    kalender: [
      { id: 'kal_1', judul: 'Pembagian Rapor Ganjil', kategori: 'Akademik', tanggal_mulai: '2026-12-23', tanggal_selesai: '2026-12-23', keterangan: 'Pengambilan oleh orang tua/wali.' },
      { id: 'kal_2', judul: 'Libur Semester Ganjil', kategori: 'Libur', tanggal_mulai: '2026-12-24', tanggal_selesai: '2027-01-03', keterangan: 'Masuk kembali 4 Januari 2027.' }
    ],
    log: [
      { id: 'l_1', waktu: '2026-12-19 08:12:00', pelaku_nama: 'Hendra Wijaya', peran: 'operator', aksi: 'SIMPAN_PENUGASAN', modul: 'Penugasan', detail: '{"jenis":"wali","kelas":"X-1"}' }
    ],
    settings: {
      NAMA_SEKOLAH: 'SMAN 1 Mojosari', ALAMAT_SEKOLAH: 'Jl. Pemuda No. 55, Mojosari, Mojokerto',
      DOMAIN_SEKOLAH: 'sman1mojosari.sch.id', TAHUN_AJARAN: '2026/2027', SEMESTER: 'Ganjil',
      PRESET_BOBOT: 'A', BOBOT_FORMATIF: '0', BOBOT_SUMATIF: '70', BOBOT_SAS: '30',
      KKTP_MODE: 'global', KKTP_DEFAULT: '75', PEMBULATAN: 'bulat', PREDIKAT_AKTIF: 'ya',
      RAPOR_TAMPIL_KEHADIRAN: 'ya', RAPOR_TAMPIL_EKSKUL: 'ya', RAPOR_TAMPIL_KOKURIKULER: 'ya',
      RAPOR_TAMPIL_PRESTASI: 'ya', RAPOR_TAMPIL_CATATAN_WALI: 'ya',
      RAPOR_KERTAS: 'A4', RAPOR_KOP: 'PEMERINTAH PROVINSI JAWA TIMUR\nDINAS PENDIDIKAN\nSMA NEGERI 1 MOJOSARI',
      RAPOR_TEMPAT_TGL: 'Mojosari, 19 Desember 2026', RAPOR_PENANDA_TANGAN: 'Drs. Budi Santoso, M.Pd · NIP. -',
      TATIB_AMBANG_PERINGATAN: '25', TATIB_AMBANG_PANGGILAN: '50', KOLOM_WALI_EDIT: 'alamat,no_hp,email,tempat_lahir,tgl_lahir',
      MODUL_AKTIF_JSON: JSON.stringify({
        siakad: true, lms: true, cbt: true, attendance: true, bk: true,
        extracurricular: true, wagateway: true, content: true, pwa: true,
        tahfidz: false, library: false, sarpras: false, spmb: false,
        financial: false, canteen: false, payroll: false, student_pin: false
      })
    },
    waAntrian: [
      { id: 'wa_1', tujuan: '081230001111', subjek: 'Info Kehadiran Siswa', pesan: 'Ananda Ahmad Fauzi hadir tepat waktu.', status: 'Terkirim', terkirim: '2026-12-19 07:10' }
    ],
    kuis: [
      { id: 'kz_1', kelas_id: 'k_1', kelas_nama: 'X-1', mapel_id: 'm_1', mapel_nama: 'Matematika', bab: 'Bab 1', judul: 'Kuis Cepat Fungsi Kuadrat', xp: 50, jumlah_soal: 1, soal: [{ tanya: 'Bentuk umum fungsi kuadrat adalah?', opsi: ['ax + b', 'ax² + bx + c', 'a/x', 'log x'], kunci: 1 }] }
    ],
    lbLms: [{ siswa_id: 's_2', nama: 'Nabila Putri Azzahra', kelas: 'X-1', xp: 120, lencana: 'Rajin' }, { siswa_id: 's_1', nama: 'Ahmad Fauzi', kelas: 'X-1', xp: 50, lencana: 'Pemula' }],
    tahfidz: [
      { id: 'thf_1', siswa_id: 's_1', siswa_nama: 'Ahmad Fauzi', kelas_nama: 'X-1', tanggal: '2026-12-19', jenis: 'Ziyadah', juz: 30, surah_ayat: 'An-Naba 1–20', predikat: 'Mumtaz', catatan: 'Lancar dan tajwid baik.' }
    ],
    buku: [
      { id: 'bk_1', judul: 'Matematika Terapan SMA', penulis: 'Dr. Bambang S.', penerbit: 'Erlangga', isbn: '978-979-001', kategori: 'Pelajaran', stok_total: 10, stok_tersedia: 9, ebook_url: 'https://drive.google.com/' }
    ],
    pinjamBuku: [
      { id: 'pjb_1', buku_id: 'bk_1', buku_judul: 'Matematika Terapan SMA', siswa_id: 's_1', siswa_nama: 'Ahmad Fauzi', tgl_pinjam: '2026-12-18', tgl_kembali: '', status: 'Dipinjam' }
    ],
    aset: [
      { id: 'ast_1', kode_qr: 'AST-20261219-101', nama: 'Proyektor Epson EB-X500', kategori: 'Elektronik', lokasi: 'R.101', kondisi: 'Baik', jumlah: 1, status: 'Aktif' }
    ],
    logSarpras: [
      { id: 'lgs_1', aset_id: 'ast_1', aset_nama: 'Proyektor Epson EB-X500 (AST-20261219-101)', jenis: 'Maintenance', tanggal: '2026-12-15', keterangan: 'Pembersihan lensa & filter rutin.', petugas_id: 'Staf TU' }
    ]
  };

  function userFromToken(tok) {
    if (!tok) return DEMO_USERS[0];
    var id = tok.replace('demo_', '');
    return DEMO_USERS.filter(function (u) { return u.id === id; })[0] || DEMO_USERS[0];
  }

  function buildMenu(u) {
    var r = u.peran || [];
    var has = function (l) { return l.some(function (x) { return r.indexOf(x) > -1; }); };
    var ma = {};
    try { ma = JSON.parse(DB.settings.MODUL_AKTIF_JSON || '{}'); } catch (e) { }
    var on = function (k) { return ma[k] === undefined ? true : !!ma[k]; };
    var m = [{ id: 'dashboard', label: 'Beranda', ikon: 'home', grup: 'Utama' }];
    if (on('siakad') && has(['operator', 'admin', 'kepsek', 'guru_mapel', 'wali_kelas', 'siswa'])) m.push({ id: 'jadwal', label: 'Jadwal', ikon: 'calendar', grup: 'Akademik' });
    if (on('siakad') && has(['operator', 'admin', 'kepsek', 'guru_mapel', 'wali_kelas'])) m.push({ id: 'tp', label: 'TP & Perangkat Ajar', ikon: 'file-text', grup: 'Akademik' });
    if (on('attendance') && has(['operator', 'admin', 'kepsek', 'guru_mapel', 'wali_kelas', 'staf', 'siswa', 'ortu'])) m.push({ id: 'presensi', label: 'Presensi & Jurnal', ikon: 'check-square', grup: 'Akademik' });
    if (on('lms') && has(['operator', 'admin', 'guru_mapel', 'wali_kelas', 'siswa'])) m.push({ id: 'materi', label: 'Materi & Tugas', ikon: 'book-open', grup: 'Pembelajaran' });
    if (on('siakad') && has(['operator', 'admin', 'kepsek', 'guru_mapel', 'wali_kelas', 'siswa', 'ortu'])) m.push({ id: 'nilai', label: 'Nilai & Rapor', ikon: 'award', grup: 'Pembelajaran' });
    if (on('bk')) m.push({ id: 'poin', label: 'Tata Tertib & Poin', ikon: 'shield', grup: 'Kesiswaan' });
    if (on('siakad') && has(['operator', 'admin', 'kepsek', 'wali_kelas', 'guru_bk', 'tim_tatib'])) m.push({ id: 'siswa', label: 'Buku Induk Siswa', ikon: 'users', grup: 'Kesiswaan' });
    if (on('bk') && has(['guru_bk', 'kepsek'])) m.push({ id: 'bk', label: 'Ruang BK', ikon: 'heart', grup: 'Kesiswaan' });
    if (on('siakad') && has(['wali_kelas', 'kepsek', 'operator', 'admin'])) m.push({ id: 'pembinaan', label: 'Pembinaan Wali', ikon: 'compass', grup: 'Kesiswaan' });
    if (on('extracurricular') && has(['operator', 'admin', 'kepsek', 'guru_mapel', 'wali_kelas', 'siswa'])) m.push({ id: 'ekskul', label: 'Ekskul & Projek', ikon: 'star', grup: 'Kegiatan' });
    if (on('tahfidz') && has(['operator', 'admin', 'kepsek', 'guru_mapel', 'wali_kelas', 'siswa', 'ortu'])) m.push({ id: 'tahfidz', label: 'Hafalan & Tahfidz', ikon: 'book-open', grup: 'Keagamaan' });
    if (on('library') && has(['operator', 'admin', 'kepsek', 'staf', 'guru_mapel', 'wali_kelas', 'siswa'])) m.push({ id: 'perpus', label: 'Perpustakaan & E-Book', ikon: 'book-open', grup: 'Layanan' });
    if (on('sarpras') && has(['operator', 'admin', 'kepsek', 'staf', 'guru_mapel', 'wali_kelas'])) m.push({ id: 'sarpras', label: 'Sarpras & Aset', ikon: 'shield', grup: 'Layanan' });
    if (on('siakad') && has(['operator', 'admin', 'kepsek', 'guru_mapel', 'wali_kelas'])) m.push({ id: 'laporan', label: 'Laporan & Disposisi', ikon: 'file-text', grup: 'Laporan' });
    m.push({ id: 'info', label: 'Pengumuman & Agenda', ikon: 'bell', grup: 'Informasi' });
    if (on('cbt')) m.push({ id: 'cbt', label: 'Ujian CBT (Tahap 4)', ikon: 'cpu', grup: 'Pembelajaran' });
    if (on('wagateway') && has(['operator', 'admin', 'kepsek'])) m.push({ id: 'wagateway', label: 'WhatsApp Gateway', ikon: 'send', grup: 'Administrasi' });
    if (has(['operator', 'admin'])) {
      m.push({ id: 'master', label: 'Pengguna & Penugasan', ikon: 'settings', grup: 'Administrasi' });
      m.push({ id: 'sistem', label: 'Sistem, Modul & Rahasia', ikon: 'lock', grup: 'Administrasi' });
    }
    return m;
  }

  function exec(action, p, u) {
    switch (action) {
      case 'auth.config':
        return { ok: true, data: { appName: 'SmansaMozar Connect', sekolah: 'SMAN 1 Mojosari', domain: 'sman1mojosari.sch.id', tahunAjaran: '2026/2027', semester: 'Ganjil', googleClientId: '' } };
      case 'auth.login':
        var uname = String(p.username || '').toLowerCase();
        var match = DEMO_USERS.filter(function (x) { return x.username === uname || x.email.toLowerCase() === uname || x.id === p.demoId; })[0] || DEMO_USERS[0];
        return { ok: true, data: { token: 'demo_' + match.id, me: match } };
      case 'auth.loginOrtu':
        var swOrtu = DB.siswa.filter(function (s) { return s.nisn === String(p.nisn || '').trim() || s.nis === String(p.nisn || '').trim(); })[0];
        if (!swOrtu || (swOrtu.tgl_lahir && swOrtu.tgl_lahir !== String(p.tgl_lahir || '').slice(0, 10))) {
          return { ok: false, error: { code: 'AUTH_FAILED', message: 'NISN atau tanggal lahir siswa tidak cocok (Demo: 0091234501 / 2010-05-12).' } };
        }
        return { ok: true, data: { token: 'demo_u_ot', me: DEMO_USERS.filter(function (x) { return x.id === 'u_ot'; })[0] } };
      case 'auth.boot':
        var maBoot = {}; try { maBoot = JSON.parse(DB.settings.MODUL_AKTIF_JSON || '{}'); } catch (e) { }
        return { ok: true, data: { me: u, labelPeran: u.peran.map(function (r) { return LABEL_PERAN[r] || r; }), menu: buildMenu(u), daftarModul: DAFTAR_MODUL, modulAktif: maBoot, badge: { tatib: DB.tatib.filter(function (t) { return t.status === 'Baru'; }).length, laporan: DB.laporan.filter(function (l) { return l.status === 'Terkirim'; }).length }, branding: { appName: 'SmansaMozar Connect', sekolah: 'SMAN 1 Mojosari', tahunAjaran: DB.settings.TAHUN_AJARAN, semester: DB.settings.SEMESTER }, settingsPublik: DB.settings, notifBelum: DB.pengumuman.length, versi: '2.0.0-demo' } };
      case 'dash.data':
        return { ok: true, data: {
          tanggal: '2026-12-19',
          ringkasan: { totalSiswa: DB.siswa.length, totalGuru: DB.guru.length, totalKelas: DB.kelas.length, totalMapel: DB.mapel.length, persenHadirBulan: 96, totalJurnal: 17, totalTugas: DB.tugas.length },
          jadwalBerikut: DB.jadwal.slice(0, 3),
          mapelPopuler: DB.mapel.slice(0, 5),
          ekskulPopuler: DB.ekskul,
          leaderboardPrestasi: [{ nama: 'Nabila Putri Azzahra', kelas: 'X-1', poin: 50 }, { nama: 'Ahmad Fauzi', kelas: 'X-1', poin: 20 }],
          pengumuman: DB.pengumuman, agenda: DB.kalender,
          monitoring: { sesiHariIni: 8, jurnalHariIni: 7, kelasBelumIsi: ['XII-IPS-1'], jumlahKelasBelumIsi: 1, laporanMenunggu: 1, guruBelumLapor: ['Andi Prasetyo, S.Pd'], jumlahGuruBelumLapor: 1, kasusTatibAktif: 1 },
          trenKehadiran: [{ tgl: '12-13', persen: 94 }, { tgl: '12-14', persen: 97 }, { tgl: '12-15', persen: 95 }, { tgl: '12-16', persen: 98 }, { tgl: '12-17', persen: 96 }, { tgl: '12-18', persen: 97 }, { tgl: '12-19', persen: 96 }]
        } };
      case 'user.list': return { ok: true, data: DEMO_USERS.map(function (x) { return Object.assign({}, x, { peran: x.peran.join(','), sumber_akun: x.email ? 'google' : 'lokal', aktif: 'true' }); }) };
      case 'user.delete': return { ok: true, data: { pesan: 'Akun dihapus (Demo).' } };
      case 'user.import': return { ok: true, data: { tambah: (p.rows || []).length, ditolak: [] } };
      case 'user.resetSandi': return { ok: true, data: { sandiSementara: 'Smansa99#Demo' } };
      case 'guru.list': return { ok: true, data: DB.guru };
      case 'siswa.list': return { ok: true, data: DB.siswa.filter(function (s) { return !p.kelas_id || s.kelas_id === p.kelas_id; }) };
      case 'siswa.detail':
        var ss = DB.siswa.filter(function (x) { return x.id === p.id; })[0] || DB.siswa[0];
        return { ok: true, data: { siswa: ss, orangTua: DB.ortu[0], totalPelanggaran: 5, totalPrestasi: 20, riwayatPoin: DB.poin.filter(function (x) { return x.siswa_id === ss.id; }) } };
      case 'siswa.save':
        if (p.id) {
          DB.siswa.forEach(function (x) { if (x.id === p.id) Object.assign(x, p); });
        } else {
          DB.siswa.push(Object.assign({ id: 's_' + Date.now(), status: 'Aktif', kelas_nama: 'X-1' }, p));
        }
        return { ok: true, data: { pesan: 'Data siswa tersimpan (Demo).' } };
      case 'siswa.toggleBukuInduk': DB.settings.BUKU_INDUK_BUKA = p.buka ? 'ya' : 'tidak'; return { ok: true, data: { buka: !!p.buka, pesan: p.buka ? 'Buku Induk dibuka (Demo).' : 'Buku Induk ditutup (Demo).' } };
      case 'siswa.importPelengkap': return { ok: true, data: { updated: (p.rows || []).length, skipped: 0, ditolak: [] } };
      case 'ortu.list': return { ok: true, data: DB.ortu };
      case 'kelas.list': return { ok: true, data: DB.kelas };
      case 'mapel.list': return { ok: true, data: DB.mapel };
      case 'jadwal.list': return { ok: true, data: DB.jadwal };
      case 'jadwal.delete': DB.jadwal = DB.jadwal.filter(function (x) { return x.id !== p.id; }); return { ok: true, data: { pesan: 'Jadwal dihapus (Demo).' } };
      case 'tp.list': return { ok: true, data: [{ id: 'tp_1', mapel_id: 'm_1', kode: '1.1', fase: 'Fase E', deskripsi: 'Menganalisis fungsi kuadrat dan grafiknya', semester: 'Ganjil', jp: 6 }] };
      case 'tp.save': return { ok: true, data: { pesan: 'Tujuan Pembelajaran disimpan (Demo).' } };
      case 'tp.delete': return { ok: true, data: { pesan: 'TP dihapus (Demo).' } };
      case 'tp.importCsv': return { ok: true, data: { tambah: (p.rows || []).length, ditolak: [] } };
      case 'tp.promesData': return { ok: true, data: { tahunAjaran: '2026/2027', semester: 'Ganjil', jpPerMinggu: 3, dariJadwalCount: 1, mingguEfektif: 23, jpEfektif: 69, cadangan: 63, items: [{ tp_id: 'tp_1', kode: '1.1', fase: 'Fase E', deskripsi: 'Menganalisis fungsi kuadrat dan grafiknya', semester: '(aktif)', jp: 6 }] } };
      case 'tp.saveAlokasi': return { ok: true, data: { pesan: 'Alokasi JP Prota & Promes disimpan (Demo).' } };
      case 'perangkat.list': return { ok: true, data: [] };
      case 'perangkat.save': return { ok: true, data: { pesan: 'Dokumen perangkat ajar tersimpan (Demo).' } };
      case 'perangkat.delete': return { ok: true, data: { pesan: 'Dokumen dihapus (Demo).' } };
      case 'penugasan.list': return { ok: true, data: DB.penugasan };
      case 'penugasan.save': DB.penugasan.push(Object.assign({ id: 'tgs_' + Date.now(), aktif: 'true', guru_nama: 'Guru Baru', kelas_nama: 'X-1', mapel_nama: '-' }, p)); return { ok: true, data: { pesan: 'Penugasan disimpan (Demo).' } };
      case 'penugasan.saveMatriks': return { ok: true, data: { pesan: 'Matriks penugasan (' + (p.items || []).length + ' rombel×mapel) disimpan (Demo).' } };
      case 'penugasan.setWali': DB.kelas.forEach(function (k) { if (k.id === p.kelas_id) k.wali_id = p.guru_id; }); return { ok: true, data: { pesan: 'Wali kelas diperbarui (Demo).' } };
      case 'penugasan.import': return { ok: true, data: { tambah: (p.rows || []).length, ditolak: [] } };
      case 'presensi.list': return { ok: true, data: DB.presensi };
      case 'presensi.kirimWaTidakHadir': return { ok: true, data: { pesan: '1 notifikasi WhatsApp ketidakhadiran dimasukkan ke antrean (Demo).' } };
      case 'presensi.save':
        DB.presensi.unshift({ id: 'ps_' + Date.now(), tanggal: p.tanggal, jam_ke: p.jam_ke, kelas_id: p.kelas_id, kelas_nama: (DB.kelas.filter(function (k) { return k.id === p.kelas_id; })[0] || {}).nama || 'X-1', mapel_id: p.mapel_id, mapel_nama: (DB.mapel.filter(function (m) { return m.id === p.mapel_id; })[0] || {}).nama || 'Harian', guru_nama: u.nama, total_siswa: 4, tidak_hadir: p.tidak_hadir || [], jurnal: p.materi ? { id: 'j_' + Date.now(), materi: p.materi, capaian: p.capaian || '', status_supervisi: 'Menunggu' } : null });
        return { ok: true, data: { pesan: 'Presensi & jurnal tersimpan (Demo).' } };
      case 'jurnal.list':
        return { ok: true, data: DB.presensi.filter(function (x) { return x.jurnal; }).map(function (x) {
          return { id: (x.jurnal && x.jurnal.id) || x.id, tanggal: x.tanggal, jam_ke: x.jam_ke, kelas_nama: x.kelas_nama, mapel_nama: x.mapel_nama, guru_nama: x.guru_nama, materi: x.jurnal.materi, capaian: x.jurnal.capaian, total_siswa: x.total_siswa, jumlah_tidak_hadir: (x.tidak_hadir || []).length, status_supervisi: x.jurnal.status_supervisi || 'Menunggu', supervisor_nama: x.jurnal.supervisor_nama || '' };
        }) };
      case 'jurnal.verifikasi':
        DB.presensi.forEach(function (x) { if (x.jurnal && x.jurnal.id === p.id) { x.jurnal.status_supervisi = p.status || 'Terverifikasi'; x.jurnal.supervisor_nama = u.nama; } });
        return { ok: true, data: { pesan: 'Jurnal ditandai "' + (p.status || 'Terverifikasi') + '" (Demo).' } };
      case 'materi.list': return { ok: true, data: DB.materi };
      case 'materi.save':
        if (p.id) { DB.materi.forEach(function (x) { if (x.id === p.id) Object.assign(x, p); }); return { ok: true, data: { pesan: 'Materi diperbarui (Demo).' } }; }
        DB.materi.unshift(Object.assign({ id: 'mtr_' + Date.now(), kelas_nama: 'X-1', mapel_nama: 'Matematika', dibuat: '2026-12-19' }, p));
        return { ok: true, data: { pesan: 'Materi ditambahkan (Demo).' } };
      case 'materi.delete':
        DB.materi = DB.materi.filter(function (x) { return x.id !== p.id; });
        return { ok: true, data: { pesan: 'Materi dihapus (Demo).' } };
      case 'tugas.list': return { ok: true, data: DB.tugas };
      case 'tugas.save':
        if (p.id) { DB.tugas.forEach(function (x) { if (x.id === p.id) Object.assign(x, p); }); return { ok: true, data: { pesan: 'Tugas diperbarui (Demo).' } }; }
        DB.tugas.unshift(Object.assign({ id: 'tg_' + Date.now(), kelas_nama: 'X-1', mapel_nama: 'Matematika', jumlah_kumpul: 0 }, p));
        return { ok: true, data: { pesan: 'Tugas ditambahkan (Demo).' } };
      case 'tugas.delete':
        DB.tugas = DB.tugas.filter(function (x) { return x.id !== p.id; });
        return { ok: true, data: { pesan: 'Tugas dihapus (Demo).' } };
      case 'pengumpulan.submit': return { ok: true, data: { pesan: 'Tugas berhasil dikirim (Demo)!' } };
      case 'ekskul.list': return { ok: true, data: DB.ekskul };
      case 'ekskul.daftar': return { ok: true, data: { pesan: 'Berhasil mendaftar ekskul (Demo)!' } };
      case 'projek.list': return { ok: true, data: DB.projek };
      case 'nilai.list': return { ok: true, data: DB.nilai };
      case 'nilai.rekapMapel':
        return { ok: true, data: {
          semester: 'Ganjil', mapel: 'Matematika',
          rows: DB.siswa.filter(function (s) { return !p.kelas_id || s.kelas_id === p.kelas_id; }).map(function (s) {
            return { siswa_id: s.id, nis: s.nis, nama: s.nama, formatif: 85, sumatif: 88, sts: 84, sas: 86, akhir: 87, predikat: 'B', dikirim_wali: false };
          })
        } };
      case 'nilai.kirimWali': return { ok: true, data: { pesan: 'Nilai berhasil dikirim ke Wali Kelas (Demo).' } };
      case 'nilai.saveBatch':
        (p.items || []).forEach(function (it) {
          var ex = DB.nilai.filter(function (n) { return n.siswa_id === it.siswa_id && n.mapel_id === it.mapel_id && n.jenis === it.jenis; })[0];
          if (ex) ex.nilai = Number(it.nilai);
          else DB.nilai.push(Object.assign({ id: 'n_' + Date.now() + Math.random(), semester: 'Ganjil' }, it));
        });
        return { ok: true, data: { pesan: 'Nilai berhasil disimpan (Demo).' } };
      case 'leger.get':
        return { ok: true, data: {
          semester: 'Ganjil', settings: DB.settings, mapelList: DB.mapel.slice(0, 3),
          rows: DB.siswa.filter(function (s) { return !p.kelas_id || s.kelas_id === p.kelas_id; }).map(function (s) {
            var mp = {};
            DB.mapel.slice(0, 3).forEach(function (m) {
              var nl = DB.nilai.filter(function (n) { return n.siswa_id === s.id && n.mapel_id === m.id; });
              var avg = nl.length ? Math.round(nl.reduce(function (a, b) { return a + Number(b.nilai); }, 0) / nl.length) : 82;
              mp[m.id] = { akhir: avg, predikat: avg >= 90 ? 'A' : (avg >= 80 ? 'B' : 'C') };
            });
            return { siswa_id: s.id, nis: s.nis, nama: s.nama, mapel: mp, rataRata: 84 };
          })
        } };
      case 'rapor.get':
        var sw = DB.siswa.filter(function (s) { return s.id === (p.siswa_id || 's_1'); })[0] || DB.siswa[0];
        return { ok: true, data: {
          siswa: sw, wali: 'Dewi Lestari, S.Pd', waliNip: '199004202016022003',
          tahunAjaran: '2026/2027', semester: 'Ganjil', settings: DB.settings,
          tabelNilai: [
            { mapel: 'Matematika', kode: 'MTK', akhir: 87, predikat: 'B', kktp: 75, deskripsi: 'Menguasai fungsi kuadrat dengan baik.' },
            { mapel: 'Bahasa Indonesia', kode: 'BIND', akhir: 85, predikat: 'B', kktp: 78, deskripsi: 'Terampil menyusun teks eksposisi dan debat.' },
            { mapel: 'Informatika', kode: 'INF', akhir: 92, predikat: 'A', kktp: 78, deskripsi: 'Sangat baik dalam merancang algoritma dasar.' }
          ],
          kehadiran: { sakit: 1, izin: 0, alfa: 0, dispensasi: 1 },
          ekskul: [{ nama: 'Pramuka', nilai: 'Sangat Baik' }],
          prestasi: [{ nama_kategori: 'Aktif Pengurus OSIS / MPK', bobot: 20 }],
          catatanWali: 'Pertahankan semangat belajar, kedisiplinan, dan keaktifan dalam berorganisasi.',
          qrKode: sw.id + '.2026-2027-Ganjil.HMACDEMO987654321'
        } };
      case 'poin.kategoriList': return { ok: true, data: DB.katPoin };
      case 'poin.kategoriSave': DB.katPoin.push(Object.assign({ id: 'kp_' + Date.now(), aktif: 'true' }, p)); return { ok: true, data: { pesan: 'Kategori poin tersimpan (Demo).' } };
      case 'poin.kategoriImport': return { ok: true, data: { tambah: (p.rows || []).length, ditolak: [], pratinjau: (p.rows || []).slice(0, 5) } };
      case 'poin.list': return { ok: true, data: DB.poin };
      case 'poin.save':
        var sw2 = DB.siswa.filter(function (s) { return s.id === p.siswa_id; })[0] || DB.siswa[0];
        var kp = DB.katPoin.filter(function (k) { return k.id === p.kategori_id; })[0] || DB.katPoin[0];
        DB.poin.unshift({ id: 'p_' + Date.now(), siswa_id: sw2.id, siswa_nama: sw2.nama, kelas_nama: sw2.kelas_nama, jenis: kp.jenis, nama_kategori: kp.nama, bobot: kp.poin, tanggal: p.tanggal || '2026-12-19', keterangan: p.keterangan || '', pencatat_nama: u.nama });
        return { ok: true, data: { pesan: 'Catatan poin tersimpan (Demo).' } };
      case 'poin.delete':
        DB.poin = DB.poin.filter(function (x) { return x.id !== p.id; });
        return { ok: true, data: { pesan: 'Catatan poin dihapus (Demo).' } };
      case 'tatib.list': return { ok: true, data: DB.tatib };
      case 'tatib.update': DB.tatib.forEach(function (t) { if (t.id === p.id) Object.assign(t, p); }); return { ok: true, data: { pesan: 'Status tindak lanjut diperbarui (Demo).' } };
      case 'pembinaan.list': return { ok: true, data: DB.pembinaan };
      case 'pembinaan.save': DB.pembinaan.unshift(Object.assign({ id: 'pmb_' + Date.now(), siswa_nama: 'Ahmad Fauzi' }, p)); return { ok: true, data: { pesan: 'Catatan pembinaan tersimpan (Demo).' } };
      case 'bk.konselingList':
        if (u.peran.indexOf('guru_bk') === -1 && u.peran.indexOf('kepsek') === -1) return { ok: false, error: { code: 'FORBIDDEN', message: 'Catatan konseling rahasia hanya untuk Guru BK & Kepsek.' } };
        return { ok: true, data: DB.konseling };
      case 'bk.konselingSave': DB.konseling.unshift(Object.assign({ id: 'ksl_' + Date.now(), siswa_nama: 'Rafi Ramadhan', status: 'Proses' }, p)); return { ok: true, data: { pesan: 'Catatan konseling rahasia tersimpan (Demo).' } };
      case 'bk.programList': return { ok: true, data: DB.programBk };
      case 'bk.programSave': DB.programBk.unshift(Object.assign({ id: 'pbk_' + Date.now(), siswa_nama: 'Ahmad Fauzi', status: 'Aktif' }, p)); return { ok: true, data: { pesan: 'Program pembinaan BK tersimpan (Demo).' } };
      case 'bk.ringkasanWali': return { ok: true, data: [{ tanggal: '2026-12-18', siswa_nama: 'Rafi Ramadhan', ringkasan: 'Siswa sedang dalam pendampingan rutin manajemen waktu.' }] };
      case 'ortu.anak': return { ok: true, data: [{ siswa: DB.siswa[0], pelanggaran: 0, prestasi: 20, riwayatPoin: DB.poin.filter(function (x) { return x.siswa_id === 's_1'; }) }] };
      case 'laporan.list': return { ok: true, data: DB.laporan };
      case 'laporan.buatDraf': DB.laporan.unshift({ id: 'lap_' + Date.now(), jenis: p.jenis || 'wali', periode: p.periode || '2026-12', pembuat_nama: u.nama, kelas_nama: 'X-1', ringkasan: { sesiPresensi: 12, keterisianJurnal: 12, persenKehadiran: 97, nilaiTerkumpul: 18, poinPelanggaran: 0, poinPrestasi: 2, catatanPembinaan: 2 }, catatan_guru: p.catatan_guru || '', status: p.kirim ? 'Terkirim' : 'Draf', disposisi: '' }); return { ok: true, data: { pesan: 'Laporan berhasil disusun (Demo).' } };
      case 'laporan.disposisi': DB.laporan.forEach(function (l) { if (l.id === p.id) { l.disposisi = p.disposisi; l.status = 'Disetujui'; } }); return { ok: true, data: { pesan: 'Disposisi tersimpan (Demo).' } };
      case 'pengumuman.list': return { ok: true, data: DB.pengumuman };
      case 'pengumuman.save':
        if (p.id) { DB.pengumuman.forEach(function (x) { if (x.id === p.id) Object.assign(x, p); }); }
        else { DB.pengumuman.unshift(Object.assign({ id: 'pg_' + Date.now(), penulis_id: u.nama, tanggal: '2026-12-29', komentar: [] }, p)); }
        return { ok: true, data: { pesan: p.id ? 'Pengumuman diperbarui (Demo).' : 'Pengumuman diterbitkan (Demo).' } };
      case 'pengumuman.delete': DB.pengumuman = DB.pengumuman.filter(function (x) { return x.id !== p.id; }); return { ok: true, data: { pesan: 'Pengumuman dihapus (Demo).' } };
      case 'kalender.list': return { ok: true, data: DB.kalender };
      case 'kalender.save':
        if (p.id) { DB.kalender.forEach(function (x) { if (x.id === p.id) Object.assign(x, p); }); }
        else { DB.kalender.push(Object.assign({ id: 'kal_' + Date.now(), komentar: [] }, p)); }
        return { ok: true, data: { pesan: p.id ? 'Agenda diperbarui (Demo).' : 'Agenda tersimpan (Demo).' } };
      case 'kalender.delete': DB.kalender = DB.kalender.filter(function (x) { return x.id !== p.id; }); return { ok: true, data: { pesan: 'Agenda dihapus (Demo).' } };
      case 'info.komentarSave':
        var lst = p.jenis === 'kalender' ? DB.kalender : DB.pengumuman;
        lst.forEach(function (x) {
          if (x.id === p.id) {
            x.komentar = x.komentar || [];
            x.komentar.push({ id: 'km_' + Date.now(), penulis_id: u.id, penulis_nama: u.nama, isi: p.isi, waktu: 'Baru saja' });
          }
        });
        return { ok: true, data: { pesan: 'Komentar ditambahkan (Demo).' } };
      case 'info.komentarDelete':
        var lst2 = p.jenis === 'kalender' ? DB.kalender : DB.pengumuman;
        lst2.forEach(function (x) {
          if (x.id === p.id && x.komentar) x.komentar = x.komentar.filter(function (c) { return c.id !== p.komentar_id; });
        });
        return { ok: true, data: { pesan: 'Komentar dihapus (Demo).' } };
      case 'notif.inapp': return { ok: true, data: { pengumuman: DB.pengumuman.length, tatibBaru: 1, ts: Date.now() } };
      case 'sistem.pengaturanGet': return { ok: true, data: { settings: DB.settings, kunciSemester: [], daftarModul: DAFTAR_MODUL } };
      case 'wa.status': return { ok: true, data: { terhubung: false, tokenTersamar: '', totalAntri: 0, totalTerkirim: DB.waAntrian.length, totalGagal: 0, riwayat: DB.waAntrian } };
      case 'wa.testKirim': DB.waAntrian.unshift({ id: 'wa_' + Date.now(), tujuan: p.target, subjek: 'Uji Kirim', pesan: p.pesan, status: 'Terkirim', terkirim: 'Baru saja' }); return { ok: true, data: { pesan: 'Simulasi WA terkirim ke ' + p.target + ' (Demo).' } };
      case 'wa.broadcast': DB.waAntrian.unshift({ id: 'wa_' + Date.now(), tujuan: 'Target: ' + p.target, subjek: 'Broadcast', pesan: p.pesan, status: 'Antri', terkirim: '-' }); return { ok: true, data: { jumlah: 5, pesan: '5 pesan dimasukkan ke antrean WA (Demo).' } };
      case 'nilai.importCsv': return { ok: true, data: { tambah: (p.rows || []).length, ditolak: [], pratinjau: [] } };
      case 'lms.kuisList': return { ok: true, data: DB.kuis };
      case 'lms.kuisSave': DB.kuis.unshift(Object.assign({ id: 'kz_' + Date.now(), kelas_nama: 'X-1', mapel_nama: 'Umum', jumlah_soal: (p.soal || []).length }, p)); return { ok: true, data: { pesan: 'Kuis tersimpan (Demo).' } };
      case 'lms.kuisJawab': return { ok: true, data: { skor: 100, benar: 1, total: 1, xp_diperoleh: 50, pesan: 'Skor Anda: 100 (+50 XP Demo)!' } };
      case 'lms.leaderboard': return { ok: true, data: DB.lbLms };
      case 'tahfidz.list': return { ok: true, data: { rows: DB.tahfidz, ringkasan: [{ siswa_id: 's_1', nama: 'Ahmad Fauzi', kelas: 'X-1', total_setoran: DB.tahfidz.length, juz_tercapai: 1 }] } };
      case 'tahfidz.save': DB.tahfidz.unshift(Object.assign({ id: 'thf_' + Date.now(), siswa_nama: 'Ahmad Fauzi', kelas_nama: 'X-1' }, p)); return { ok: true, data: { pesan: 'Setoran tahfidz tersimpan (Demo).' } };
      case 'perpus.bukuList': return { ok: true, data: DB.buku };
      case 'perpus.bukuSave': DB.buku.unshift(Object.assign({ id: 'bk_' + Date.now(), stok_tersedia: Number(p.stok_total) || 1 }, p)); return { ok: true, data: { pesan: 'Buku ditambahkan (Demo).' } };
      case 'perpus.pinjamList': return { ok: true, data: DB.pinjamBuku };
      case 'perpus.pinjamSave': DB.pinjamBuku.unshift(Object.assign({ id: 'pjb_' + Date.now(), buku_judul: 'Matematika Terapan SMA', siswa_nama: 'Ahmad Fauzi', status: 'Dipinjam' }, p)); return { ok: true, data: { pesan: 'Peminjaman dicatat (Demo).' } };
      case 'perpus.kembalikan': DB.pinjamBuku.forEach(function (x) { if (x.id === p.id) x.status = 'Kembali'; }); return { ok: true, data: { pesan: 'Buku dikembalikan (Demo).' } };
      case 'sarpras.asetList': return { ok: true, data: DB.aset };
      case 'sarpras.asetSave': DB.aset.unshift(Object.assign({ id: 'ast_' + Date.now(), kode_qr: p.kode_qr || ('AST-' + Date.now()), status: 'Aktif' }, p)); return { ok: true, data: { pesan: 'Aset tersimpan (Demo).' } };
      case 'sarpras.logList': return { ok: true, data: DB.logSarpras };
      case 'sarpras.logSave': DB.logSarpras.unshift(Object.assign({ id: 'lgs_' + Date.now(), aset_nama: 'Aset', petugas_id: u.nama }, p)); return { ok: true, data: { pesan: 'Riwayat aset tercatat (Demo).' } };
      case 'sistem.pengaturanSave': Object.assign(DB.settings, p.settings || {}); return { ok: true, data: { pesan: 'Pengaturan tersimpan (Demo).' } };
      case 'sistem.rahasiaStatus': return { ok: true, data: { rahasia: [{ kunci: 'GOOGLE_CLIENT_ID', label: 'Google OAuth Client ID', ada: false, tersamar: '', publik: true }, { kunci: 'FONNTE_TOKEN', label: 'Token WhatsApp Fonnte', ada: false, tersamar: '' }, { kunci: 'SUPABASE_URL', label: 'Supabase URL (CBT)', ada: false, tersamar: '' }], spreadsheetMaster: true, spreadsheetTrans: true, spreadsheetBk: true } };
      case 'sistem.rahasiaSave': return { ok: true, data: { pesan: 'Kunci layanan diperbarui di Script Properties (Demo).' } };
      case 'sistem.logList': return { ok: true, data: DB.log };
      case 'sistem.bersihkanCache': return { ok: true, data: { pesan: 'Cache dibersihkan (Demo).' } };
      case 'sistem.uploadFile': return { ok: true, data: { file_id: 'demo_drive_' + Date.now(), file_nama: p.nama || 'dokumentasi.jpg', pesan: 'Berkas tersimpan (Demo).' } };
      case 'sistem.backupCreate': return { ok: true, data: { files: [], pesan: 'Backup 3 spreadsheet berhasil disimulasikan (Demo).' } };
      case 'sistem.cbtStatus': return { ok: true, data: { status: 'Tahap 4 — Terencana', supabaseSiap: false, fitur: ['Pilihan Ganda, PG Kompleks, Benar/Salah, dan Esai', 'Pengacakan soal & opsi + timer waktu server', 'Simpan otomatis & koreksi objektif otomatis', 'Pencatatan perpindahan tab sebagai indikator', 'Row Level Security (kunci jawaban tidak dikirim ke perangkat siswa)', 'Integrasi nilai akhir otomatis ke Buku Nilai SmansaMozar Connect'] } };
      case 'migrasi.pindai': return { ok: true, data: { dryRun: true, spreadsheetNama: 'Simulasi_Spreadsheet_Lama', report: [{ tab: 'Siswa', sourceFound: true, inserted: 120, updated: 4, skipped: 12 }, { tab: 'Guru', sourceFound: true, inserted: 15, updated: 0, skipped: 2 }] } };
      case 'search.global':
        var q = String(p.q || '').toLowerCase();
        return { ok: true, data: {
          siswa: DB.siswa.filter(function (s) { return s.nama.toLowerCase().indexOf(q) > -1; }),
          kelas: DB.kelas.filter(function (k) { return k.nama.toLowerCase().indexOf(q) > -1; }),
          mapel: DB.mapel.filter(function (m) { return m.nama.toLowerCase().indexOf(q) > -1; }),
          materi: DB.materi.filter(function (m) { return m.judul.toLowerCase().indexOf(q) > -1; }),
          pengumuman: DB.pengumuman.filter(function (x) { return x.judul.toLowerCase().indexOf(q) > -1; })
        } };
      default: return { ok: true, data: { pesan: 'OK (Demo)' } };
    }
  }

  window.DEMO_USERS = DEMO_USERS;
  window.DEMO_API = {
    handle: function (req) {
      return new Promise(function (resolve) {
        var t0 = Date.now();
        setTimeout(function () {
          var u = userFromToken(req.token);
          if (req.action === 'batch') {
            var calls = (req.payload && req.payload.calls) || [];
            resolve({ ok: true, data: calls.map(function (c) { return exec(c.action, c.payload || {}, u); }), ms: Date.now() - t0, v: '2.0.0-demo' });
            return;
          }
          var sesudah = req.payload && req.payload._sesudah;
          var r = exec(req.action, req.payload || {}, u);
          if (r.ok && sesudah) {
            var u2 = req.action === 'auth.login' ? r.data.me : u;
            r.sesudah = sesudah.map(function (c) { return exec(c[0], c[1] || {}, u2); });
          }
          r.ms = Date.now() - t0; r.v = '2.0.0-demo';
          resolve(r);
        }, 40);
      });
    }
  };
})();
