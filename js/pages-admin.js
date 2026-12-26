/**
 * pages-admin.js — Pengguna & Penugasan, Impor Dapodik, Pengaturan Rapor/Bobot, Rahasia Script Properties, Backup, Log & Migrasi
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  // 1. PENGGUNA, PENUGASAN, GURU, KELAS, MAPEL & IMPOR MASSAL
  Router.daftar('master', {
    judul: 'Pengguna & Penugasan',
    muat: function () { return [['user.list', {}], ['penugasan.list', {}], ['guru.list', {}], ['kelas.list', {}], ['mapel.list', {}]]; },
    render: function (ctx) {
      var tab = (window.HST.masterTab = window.HST.masterTab || 'user');
      return Promise.all([
        Q('user.list', {}), Q('penugasan.list', {}), Q('guru.list', {}), Q('kelas.list', {}), Q('mapel.list', {})
      ]).then(function (h) {
        if (ctx.basi()) return;
        var users = h[0] || [], tgs = h[1] || [], guru = h[2] || [], kelas = h[3] || [], mapel = h[4] || [];
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Pengguna & Penugasan</h1><p>Kelola akun Google Workspace/Lokal, penugasan guru, data induk, dan impor Excel/CSV.</p></div></div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (tab === 'user' ? 'active' : '') + '" data-tab="user">Akun (' + users.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'penugasan' ? 'active' : '') + '" data-tab="penugasan">Penugasan (' + tgs.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'kelas' ? 'active' : '') + '" data-tab="kelas">Kelas & Mapel</button>' +
            '<button class="tab-btn ' + (tab === 'impor' ? 'active' : '') + '" data-tab="impor">Impor CSV/Dapodik</button>' +
          '</div><div id="mBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (b) {
            b.onclick = function () { window.HST.masterTab = b.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#mBody');

          if (tab === 'user') {
            body.innerHTML = '<div class="card"><div class="row" style="justify-content:flex-end;margin-bottom:12px"><button class="btn primary" id="btnAddUsr">' + ikon('plus', 16) + ' Tambah Akun</button></div>' +
              '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nama</th><th>Email / Username</th><th>Sumber</th><th>Peran</th><th>Status</th></tr></thead><tbody>' +
              users.map(function (u) {
                return '<tr><td><b>' + esc(u.nama) + '</b></td><td>' + esc(u.email || u.username) + '</td><td><span class="badge info">' + esc(u.sumber_akun) + '</span></td><td>' + esc(u.peran) + '</td><td><span class="badge ' + (u.aktif === 'false' ? 'bad' : 'ok') + '">' + (u.aktif === 'false' ? 'Nonaktif' : 'Aktif') + '</span></td></tr>';
              }).join('') + '</tbody></table></div></div>';
            body.querySelector('#btnAddUsr').onclick = function () {
              UI.modal('Tambah Akun Pengguna', '<form id="fUsr">' +
                '<div class="field"><label>Nama Lengkap</label><input name="nama" required></div>' +
                '<div class="grid-2"><div class="field"><label>Sumber Akun</label><select name="sumber_akun"><option value="google">Google Workspace</option><option value="lokal">Akun Lokal</option><option value="keduanya">Keduanya</option></select></div>' +
                '<div class="field"><label>Peran</label><select name="peran"><option value="guru_mapel">Guru Mapel</option><option value="wali_kelas">Wali Kelas</option><option value="guru_bk">Guru BK</option><option value="tim_tatib">Tim Tatib</option><option value="bendahara">Bendahara</option><option value="staf">Staf TU / Pegawai</option><option value="siswa">Siswa</option><option value="ortu">Orang Tua</option><option value="calon_siswa">Calon Siswa (SPMB)</option><option value="vendor_kantin">Vendor Kantin</option><option value="kepsek">Kepala Sekolah</option><option value="admin">Admin TU</option></select></div></div>' +
                '<div class="grid-2"><div class="field"><label>Email (@sman1mojosari.sch.id)</label><input name="email"></div><div class="field"><label>Username (lokal)</label><input name="username"></div></div>' +
                '<div class="field"><label>Sandi Awal (khusus lokal, min 6)</label><input type="password" name="password"></div>' +
                '<button class="btn primary" type="submit">Simpan Akun</button></form>', {
                onOpen: function (m, tutup) {
                  m.querySelector('#fUsr').onsubmit = function (e) {
                    e.preventDefault();
                    T('user.save', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                }
              });
            };
          }

          if (tab === 'penugasan') {
            body.innerHTML = '<div class="card"><div class="row" style="justify-content:flex-end;margin-bottom:12px"><button class="btn primary" id="btnAddTgs">' + ikon('plus', 16) + ' Tambah Penugasan</button></div>' +
              '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Guru</th><th>Jenis</th><th>Kelas</th><th>Mapel</th><th>Tahun Ajaran</th></tr></thead><tbody>' +
              tgs.map(function (x) {
                return '<tr><td><b>' + esc(x.guru_nama) + '</b></td><td><span class="badge info">' + esc(x.jenis) + '</span></td><td>' + esc(x.kelas_nama) + '</td><td>' + esc(x.mapel_nama) + '</td><td>' + esc(x.tahun_ajaran) + '</td></tr>';
              }).join('') + '</tbody></table></div></div>';
            body.querySelector('#btnAddTgs').onclick = function () {
              UI.modal('Atur Penugasan Guru', '<form id="fTgs">' +
                '<div class="field"><label>Guru</label><select name="guru_id">' + guru.map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(g.nama) + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Jenis Penugasan</label><select name="jenis"><option value="mapel">Guru Mapel</option><option value="wali">Wali Kelas</option><option value="bk">Guru BK</option><option value="tatib">Tim Tatib</option></select></div>' +
                '<div class="grid-2"><div class="field"><label>Kelas</label><select name="kelas_id"><option value="">Semua</option>' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '">' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Mapel</label><select name="mapel_id"><option value="">-</option>' + mapel.map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.nama) + '</option>'; }).join('') + '</select></div></div>' +
                '<button class="btn primary" type="submit">Simpan & Aktifkan</button></form>', {
                onOpen: function (m, tutup) {
                  m.querySelector('#fTgs').onsubmit = function (e) {
                    e.preventDefault();
                    T('penugasan.save', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                }
              });
            };
          }

          if (tab === 'kelas') {
            body.innerHTML = '<div class="grid-2">' +
              '<div class="card"><div class="card-h"><h3>Daftar Kelas</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kelas</th><th>Tingkat</th><th>Wali Kelas</th><th>Siswa</th></tr></thead><tbody>' +
                kelas.map(function (k) { return '<tr><td><b>' + esc(k.nama) + '</b></td><td>' + esc(k.tingkat) + '</td><td>' + esc(k.wali_nama) + '</td><td>' + esc(k.jumlah_siswa) + '</td></tr>'; }).join('') +
              '</tbody></table></div></div>' +
              '<div class="card"><div class="card-h"><h3>Mata Pelajaran</h3></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kode</th><th>Nama Mapel</th><th>KKTP</th></tr></thead><tbody>' +
                mapel.map(function (m) { return '<tr><td><span class="badge info">' + esc(m.kode) + '</span></td><td><b>' + esc(m.nama) + '</b></td><td>' + esc(m.kktp || 75) + '</td></tr>'; }).join('') +
              '</tbody></table></div></div></div>';
          }

          if (tab === 'impor') {
            body.innerHTML = '<div class="card"><h3>Impor Massal Siswa / Guru (CSV / Ekspor Dapodik)</h3>' +
              '<p style="color:var(--muted);font-size:0.9rem">Header siswa: <code>nis,nisn,nama,jk,kelas,email,no_hp</code> · Header guru: <code>nip,nama,email,no_hp,tugas_tambahan</code>. Data ganda otomatis ditolak.</p>' +
              '<div class="row"><select id="impJenis" style="padding:10px 14px;border:1.5px solid var(--line);border-radius:999px;background:#fff"><option value="siswa">Impor Siswa</option><option value="guru">Impor Guru</option></select>' +
              '<label class="btn primary" style="margin:0">' + ikon('upload', 16) + ' Pilih Berkas CSV<input type="file" id="inImpFile" accept=".csv,.txt" hidden></label></div>' +
              '<div id="impBox" style="margin-top:14px"></div></div>';
            body.querySelector('#inImpFile').onchange = function (ev) {
              var f = ev.target.files[0]; if (!f) return;
              var jenis = body.querySelector('#impJenis').value;
              var rd = new FileReader();
              rd.onload = function () {
                var rows = UI.parseCsv(rd.result);
                T('impor.massal', { jenis: jenis, rows: rows, dryRun: true }).then(function (r) {
                  var box = body.querySelector('#impBox');
                  box.innerHTML = '<div class="alert info">Pratinjau: <b>' + r.tambah + '</b> baru, <b>' + r.lewati + '</b> ganda dilewati, <b>' + (r.error || []).length + '</b> error. <button class="btn sm primary" id="btnImpGo" style="margin-left:8px">Jalankan Impor</button></div>';
                  box.querySelector('#btnImpGo').onclick = function () {
                    T('impor.massal', { jenis: jenis, rows: rows, dryRun: false }).then(function () {
                      UI.toast('Impor massal selesai!', 'ok');
                    }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                });
              };
              rd.readAsText(f);
            };
          }
        });
      });
    }
  });

  // 2. SISTEM, PENGATURAN RAPOR, RAHASIA SCRIPT PROPERTIES, BACKUP, LOG & MIGRASI
  Router.daftar('sistem', {
    judul: 'Sistem, Rahasia & Migrasi',
    muat: function () { return [['sistem.pengaturanGet', {}], ['sistem.logList', {}]]; },
    render: function (ctx) {
      var tab = (window.HST.sisTab = window.HST.sisTab || 'rapor');
      var isOp = Sesi.punyaPeran(['operator']);
      return Promise.all([
        Q('sistem.pengaturanGet', {}),
        Q('sistem.logList', {}),
        isOp ? Q('sistem.rahasiaStatus', {}) : Promise.resolve(null)
      ]).then(function (h) {
        if (ctx.basi()) return;
        var st = (h[0] && h[0].settings) || {}, daftarModul = (h[0] && h[0].daftarModul) || [], logs = h[1] || [], rah = h[2];
        var backendLama = !daftarModul.length;
        if (backendLama) {
          daftarModul = [
            { key: 'siakad', nama: 'SIAKAD (Akademik)', grup: 'Akademik & Utama', deskripsi: 'Manajemen data akademik, kelas, mapel, jadwal pelajaran, nilai & rapor.', defaultAktif: true, kunciUtama: true },
            { key: 'lms', nama: 'LMS & E-Learning', grup: 'Pembelajaran & Ujian', deskripsi: 'Materi pembelajaran, tugas siswa, kuis & gamifikasi.', butuh: 'siakad', defaultAktif: true },
            { key: 'cbt', nama: 'CBT (Ujian Online)', grup: 'Pembelajaran & Ujian', deskripsi: 'Computer Based Test, bank soal, ujian online & remedial.', butuh: 'siakad', defaultAktif: true },
            { key: 'attendance', nama: 'Presensi & Kehadiran Digital', grup: 'Operasional & Layanan', deskripsi: 'Presensi harian, jurnal mengajar, rekap agenda & izin.', butuh: 'siakad', defaultAktif: true },
            { key: 'bk', nama: 'Bimbingan Konseling & Poin', grup: 'Kesiswaan & SDM', deskripsi: 'Konseling rahasia, pelanggaran, SP 1-3 & minat bakat.', butuh: 'siakad', defaultAktif: true },
            { key: 'extracurricular', nama: 'Ekstrakurikuler & Projek', grup: 'Operasional & Layanan', deskripsi: 'Manajemen klub ekskul, pembina, projek P5 & prestasi.', butuh: 'siakad', defaultAktif: true },
            { key: 'wagateway', nama: 'WhatsApp Gateway & Broadcast', grup: 'Operasional & Layanan', deskripsi: 'Notifikasi otomatis presensi, SP & broadcast WhatsApp.', defaultAktif: true },
            { key: 'tahfidz', nama: 'Hafalan & Tahfidz Al-Qur\'an', grup: 'Keagamaan & Tahfidz', deskripsi: 'Setoran harian (ziyadah & muroja\'ah) dan capaian juz.', butuh: 'siakad', defaultAktif: false },
            { key: 'library', nama: 'Perpustakaan & E-Book', grup: 'Pembelajaran & Ujian', deskripsi: 'Katalog buku fisik, peminjaman & pembaca E-Book PDF.', defaultAktif: false },
            { key: 'sarpras', nama: 'Sarana & Prasarana (Sarpras)', grup: 'Operasional & Layanan', deskripsi: 'Inventaris aset QR, mutasi & maintenance.', defaultAktif: false },
            { key: 'spmb', nama: 'SPMB (Pendaftaran Siswa Baru)', grup: 'Operasional & Layanan', deskripsi: 'Portal pendaftaran calon siswa baru online.', defaultAktif: false },
            { key: 'content', nama: 'CMS Website & Berita Sekolah', grup: 'Operasional & Layanan', deskripsi: 'Berita/artikel, pengumuman & profil publik.', defaultAktif: true },
            { key: 'financial', nama: 'Keuangan & SPP Sekolah', grup: 'Keuangan & SDM', deskripsi: 'Tagihan SPP, kasir pembayaran & laporan keuangan.', defaultAktif: false },
            { key: 'canteen', nama: 'E-Kantin & POS Kasir', grup: 'Operasional & Layanan', deskripsi: 'Kasir digital kantin & saldo e-wallet siswa.', defaultAktif: false },
            { key: 'payroll', nama: 'Penggajian & Payroll Guru/Staf', grup: 'Keuangan & SDM', deskripsi: 'Struktur gaji, potongan & slip gaji QR.', defaultAktif: false },
            { key: 'student_pin', nama: 'PIN Keamanan Siswa', grup: 'Keamanan & Sistem', deskripsi: 'Otentikasi PIN 6-digit transaksi siswa.', defaultAktif: false },
            { key: 'pwa', nama: 'Aplikasi Web PWA', grup: 'Operasional & Layanan', deskripsi: 'Aplikasi mobile web Android/iOS/Desktop.', defaultAktif: true }
          ];
        }
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Sistem, Sakelar Modul & Keamanan</h1><p>Aktifkan/nonaktifkan modul sekolah, atur bobot rapor, kunci layanan Script Properties, backup, dan migrasi database.</p></div></div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (tab === 'rapor' ? 'active' : '') + '" data-tab="rapor">Bobot & Rapor</button>' +
            '<button class="tab-btn ' + (tab === 'modul' ? 'active' : '') + '" data-tab="modul">Sakelar Modul (' + daftarModul.length + ')</button>' +
            (isOp ? '<button class="tab-btn ' + (tab === 'rahasia' ? 'active' : '') + '" data-tab="rahasia">Rahasia & Kunci</button>' : '') +
            (isOp ? '<button class="tab-btn ' + (tab === 'migrasi' ? 'active' : '') + '" data-tab="migrasi">Migrasi DB</button>' : '') +
            '<button class="tab-btn ' + (tab === 'log' ? 'active' : '') + '" data-tab="log">Log & Backup</button>' +
          '</div><div id="sBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (b) {
            b.onclick = function () { window.HST.sisTab = b.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#sBody');

          if (tab === 'rapor') {
            body.innerHTML = '<div class="card"><form id="fSet">' +
              '<div class="grid-3"><div class="field"><label>Tahun Ajaran</label><input name="TAHUN_AJARAN" value="' + esc(st.TAHUN_AJARAN || '2026/2027') + '"></div>' +
              '<div class="field"><label>Semester</label><select name="SEMESTER"><option ' + (st.SEMESTER === 'Ganjil' ? 'selected' : '') + '>Ganjil</option><option ' + (st.SEMESTER === 'Genap' ? 'selected' : '') + '>Genap</option></select></div>' +
              '<div class="field"><label>KKTP Default</label><input type="number" name="KKTP_DEFAULT" value="' + esc(st.KKTP_DEFAULT || '75') + '"></div></div>' +
              '<div class="grid-3"><div class="field"><label>Bobot Formatif (%)</label><input type="number" name="BOBOT_FORMATIF" value="' + esc(st.BOBOT_FORMATIF || '0') + '"></div>' +
              '<div class="field"><label>Bobot Sumatif (%)</label><input type="number" name="BOBOT_SUMATIF" value="' + esc(st.BOBOT_SUMATIF || '70') + '"></div>' +
              '<div class="field"><label>Bobot SAS (%)</label><input type="number" name="BOBOT_SAS" value="' + esc(st.BOBOT_SAS || '30') + '"></div></div>' +
              '<div class="grid-2"><div class="field"><label>Ambang Peringatan Tatib (Poin)</label><input type="number" name="TATIB_AMBANG_PERINGATAN" value="' + esc(st.TATIB_AMBANG_PERINGATAN || '25') + '"></div>' +
              '<div class="field"><label>Ukuran Kertas Rapor</label><select name="RAPOR_KERTAS"><option>A4</option><option>F4</option></select></div></div>' +
              '<div class="row"><button class="btn primary" type="submit">Simpan Pengaturan</button>' +
              '<button class="btn soft" type="button" id="btnLockSem">Kunci Semester Ini</button></div></form></div>';
            body.querySelector('#fSet').onsubmit = function (e) {
              e.preventDefault();
              T('sistem.pengaturanSave', { settings: Object.fromEntries(new FormData(e.target)) }).then(function (r) { UI.toast(r.pesan, 'ok'); }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
            body.querySelector('#btnLockSem').onclick = function () {
              T('nilai.kunciSemester', { terkunci: true }).then(function (r) { UI.toast(r.pesan, 'ok'); }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
          }

          if (tab === 'modul') {
            var ma = {};
            try { ma = JSON.parse(st.MODUL_AKTIF_JSON || '{}'); } catch (e) { }
            var grups = [];
            daftarModul.forEach(function (m) { if (grups.indexOf(m.grup) === -1) grups.push(m.grup); });
            body.innerHTML = (backendLama ? '<div class="alert warn"><b>Perhatian:</b> Backend GAS masih mengembalikan respons versi lama (atau cache server belum dibersihkan). Pastikan di Google Apps Script sudah klik <b>Deploy &gt; Manage deployments &gt; Edit &gt; Version: New version &gt; Deploy</b>, lalu klik <b>Bersihkan Cache Server</b> di tab Log &amp; Backup dan Logout/Login ulang.</div>' : '') +
              '<div class="alert info">Aktifkan atau nonaktifkan fitur sesuai kebutuhan sekolah. Perubahan akan langsung mengatur menu navigasi seluruh pengguna setelah disimpan.</div>' +
              grups.map(function (g) {
                var items = daftarModul.filter(function (m) { return m.grup === g; });
                return '<div class="card" style="margin-bottom:14px"><div class="card-h"><h3>' + esc(g) + '</h3><small>' + items.length + ' Modul</small></div>' +
                  '<div class="grid-3">' + items.map(function (m) {
                    var on = ma[m.key] !== undefined ? !!ma[m.key] : !!m.defaultAktif;
                    return '<label style="display:flex;flex-direction:column;justify-content:space-between;gap:8px;padding:12px;border:1.5px solid var(--line);border-radius:12px;cursor:pointer;background:' + (on ? 'var(--bg)' : 'var(--surface)') + '">' +
                      '<div class="row" style="justify-content:space-between;align-items:flex-start"><div><b>' + esc(m.nama) + '</b><br><code style="font-size:0.74rem;color:var(--muted)">key: ' + esc(m.key) + '</code></div>' +
                      '<input type="checkbox" data-mod="' + esc(m.key) + '" ' + (on ? 'checked' : '') + (m.kunciUtama ? ' disabled' : '') + ' style="width:20px;height:20px"></div>' +
                      '<div style="font-size:0.8rem;color:var(--muted)">' + esc(m.deskripsi) + '</div>' +
                      (m.butuh ? '<small style="color:var(--warn)">Membutuhkan: ' + esc(m.butuh) + '</small>' : '') +
                    '</label>';
                  }).join('') + '</div></div>';
              }).join('') +
              '<div class="row"><button class="btn primary" id="btnSaveModul">Simpan Sakelar Modul</button></div>';

            body.querySelector('#btnSaveModul').onclick = function () {
              var next = {};
              body.querySelectorAll('[data-mod]').forEach(function (cb) { next[cb.getAttribute('data-mod')] = !!cb.checked; });
              T('sistem.pengaturanSave', { settings: { MODUL_AKTIF_JSON: JSON.stringify(next) } }).then(function (r) {
                UI.toast(r.pesan + ' Memuat ulang menu…', 'ok');
                API.panggil('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); location.reload(); });
              }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
          }

          if (tab === 'rahasia' && rah) {
            body.innerHTML = '<div class="card"><div class="alert ok">Semua token dan API key disimpan aman di <b>Script Properties</b> (tidak pernah di frontend, spreadsheet, atau log). Kosongkan input jika tidak ingin mengubah.</div>' +
              '<form id="fRah">' + rah.rahasia.map(function (r) {
                return '<div class="field"><label>' + esc(r.label) + ' <span class="badge ' + (r.ada ? 'ok' : 'gray') + '">' + (r.ada ? 'Terisi: ' + esc(r.tersamar) : 'Kosong') + '</span></label>' +
                  '<input name="' + esc(r.kunci) + '" placeholder="Isi nilai baru atau ketik __HAPUS__ untuk menghapus"></div>';
              }).join('') + '<button class="btn primary" type="submit">Simpan Kunci Layanan</button></form></div>';
            body.querySelector('#fRah').onsubmit = function (e) {
              e.preventDefault();
              T('sistem.rahasiaSave', { data: Object.fromEntries(new FormData(e.target)) }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
          }

          if (tab === 'migrasi' && isOp) {
            body.innerHTML = '<div class="card"><h3>Migrasi & Delta-Sync Database (Aman)</h3>' +
              '<p style="color:var(--muted);font-size:0.9rem">Spreadsheet lama hanya <b>dibaca</b> (tidak pernah disentuh). Jalankan <b>Pindai (Dry-Run)</b> dulu untuk melihat jumlah baris yang akan ditambah/diperbarui.</p>' +
              '<div class="field"><label>URL atau ID Spreadsheet Lama</label><input id="migSrc" placeholder="https://docs.google.com/spreadsheets/d/..."></div>' +
              '<div class="row"><button class="btn soft" id="btnMigScan">Pindai (Dry-Run)</button><button class="btn primary" id="btnMigRun">Jalankan Migrasi / Delta-Sync</button></div>' +
              '<div id="migOut" style="margin-top:14px"></div></div>';
            var renderMig = function (r) {
              body.querySelector('#migOut').innerHTML = '<div class="alert ' + (r.dryRun ? 'info' : 'ok') + '"><b>' + esc(r.spreadsheetNama) + '</b> (' + (r.dryRun ? 'Simulasi Dry-Run' : 'Selesai Dieksekusi') + ')</div>' +
                '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tab</th><th>Ditemukan</th><th>Tambah</th><th>Perbarui</th><th>Lewati</th></tr></thead><tbody>' +
                (r.report || []).map(function (x) {
                  return '<tr><td><b>' + esc(x.tab) + '</b></td><td>' + (x.sourceFound ? 'Ya' : 'Tidak ada') + '</td><td>' + x.inserted + '</td><td>' + x.updated + '</td><td>' + x.skipped + '</td></tr>';
                }).join('') + '</tbody></table></div>';
            };
            body.querySelector('#btnMigScan').onclick = function () {
              T('migrasi.pindai', { sourceIdOrUrl: body.querySelector('#migSrc').value }).then(renderMig).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
            body.querySelector('#btnMigRun').onclick = function () {
              T('migrasi.jalankan', { sourceIdOrUrl: body.querySelector('#migSrc').value }).then(function (r) { renderMig(r); UI.toast(r.pesan, 'ok'); }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
          }

          if (tab === 'log') {
            body.innerHTML = '<div class="card" style="margin-bottom:14px"><div class="row">' +
              '<button class="btn primary" id="btnBackup">' + ikon('download', 16) + ' Backup 3 Spreadsheet ke Drive</button>' +
              '<button class="btn soft" id="btnClrCache">' + ikon('refresh', 16) + ' Bersihkan Cache Server</button></div></div>' +
              '<div class="card"><div class="card-h"><h3>Audit Log (Redaksi Rahasia Otomatis)</h3></div>' +
              '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Waktu</th><th>Pelaku</th><th>Aksi</th><th>Modul</th><th>Detail</th></tr></thead><tbody>' +
              logs.map(function (l) { return '<tr><td style="white-space:nowrap">' + esc(l.waktu) + '</td><td>' + esc(l.pelaku_nama) + '</td><td><span class="badge info">' + esc(l.aksi) + '</span></td><td>' + esc(l.modul) + '</td><td style="font-size:0.78rem">' + esc(l.detail) + '</td></tr>'; }).join('') +
              '</tbody></table></div></div>';
            body.querySelector('#btnBackup').onclick = function () { T('sistem.backupCreate', {}).then(function (r) { UI.toast(r.pesan, 'ok'); }).catch(function (er) { UI.toast(er.message, 'bad'); }); };
            body.querySelector('#btnClrCache').onclick = function () { T('sistem.bersihkanCache', {}).then(function (r) { UI.toast(r.pesan, 'ok'); }).catch(function (er) { UI.toast(er.message, 'bad'); }); };
          }
        });
      });
    }
  });

  // 3. WHATSAPP GATEWAY & BROADCAST (FONNTE)
  Router.daftar('wagateway', {
    judul: 'WhatsApp Gateway',
    muat: function () { return [['wa.status', {}]]; },
    render: function (ctx) {
      return Q('wa.status', {}).then(function (w) {
        if (ctx.basi()) return;
        w = w || {};
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>WhatsApp Gateway (Fonnte)</h1><p>Notifikasi kehadiran siswa, surat SP BK/Tatib, dan broadcast pengumuman sekolah.</p></div>' +
            '<span class="badge ' + (w.terhubung ? 'ok' : 'warn') + '">' + (w.terhubung ? 'Fonnte Terhubung (' + esc(w.tokenTersamar) + ')' : 'Token Belum Diisi') + '</span>' +
          '</div>' +
          (!w.terhubung ? '<div class="alert warn">Operator dapat mengisi <code>FONNTE_TOKEN</code> pada menu <b>Sistem, Modul & Rahasia &gt; Rahasia & Kunci</b>.</div>' : '') +
          '<div class="stats-row" style="margin-bottom:14px">' +
            '<div class="stat"><div class="lbl">Dalam Antrean</div><div class="val">' + (w.totalAntri || 0) + '</div></div>' +
            '<div class="stat"><div class="lbl">Terkirim</div><div class="val">' + (w.totalTerkirim || 0) + '</div></div>' +
            '<div class="stat"><div class="lbl">Gagal</div><div class="val">' + (w.totalGagal || 0) + '</div></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="card"><h3>Broadcast Pengumuman Massal</h3>' +
              '<form id="fWaBc">' +
                '<div class="field"><label>Target Penerima</label><select name="target"><option value="ortu">Orang Tua / Wali Siswa</option><option value="siswa">Siswa Aktif</option><option value="guru">Guru & Staf</option><option value="semua">Semua (Guru, Siswa & Ortu)</option></select></div>' +
                '<div class="field"><label>Isi Pesan WhatsApp</label><textarea name="pesan" required placeholder="Yth. Bapak/Ibu Wali Murid SMAN 1 Mojosari..."></textarea></div>' +
                '<div class="row"><button class="btn primary" type="submit">' + ikon('send', 16) + ' Masukkan Antrean Broadcast</button><button class="btn soft" type="button" id="btnWaKuras">Proses Antrean Sekarang</button></div>' +
              '</form>' +
            '</div>' +
            '<div class="card"><h3>Uji Kirim Pesan (Test Gateway)</h3>' +
              '<form id="fWaTest">' +
                '<div class="field"><label>Nomor WhatsApp Tujuan</label><input name="target" placeholder="081234567890" required></div>' +
                '<div class="field"><label>Pesan Uji Coba</label><textarea name="pesan" required>Uji coba koneksi WhatsApp Gateway SmansaMozar Connect berhasil.</textarea></div>' +
                '<button class="btn soft" type="submit">Kirim Pesan Uji Coba</button>' +
              '</form>' +
            '</div>' +
          '</div>' +
          '<div class="card" style="margin-top:14px"><div class="card-h"><h3>Riwayat & Antrean Pengiriman WA</h3></div>' +
            '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tujuan</th><th>Subjek</th><th>Pesan</th><th>Status</th><th>Waktu</th></tr></thead><tbody>' +
              ((w.riwayat || []).length ? w.riwayat.map(function (r) {
                return '<tr><td><b>' + esc(r.tujuan) + '</b></td><td>' + esc(r.subjek || '-') + '</td><td style="font-size:0.82rem">' + esc((r.pesan || '').slice(0, 80)) + '</td><td><span class="badge ' + (r.status === 'Terkirim' ? 'ok' : (r.status === 'Gagal' ? 'bad' : 'warn')) + '">' + esc(r.status) + '</span></td><td>' + esc(r.terkirim || r.dibuat || '-') + '</td></tr>';
              }).join('') : '<tr><td colspan="5" class="empty-state">Belum ada riwayat pengiriman WhatsApp.</td></tr>') +
            '</tbody></table></div></div>';

        ctx.nanti(function (root) {
          root.querySelector('#fWaBc').onsubmit = function (e) {
            e.preventDefault();
            T('wa.broadcast', Object.fromEntries(new FormData(e.target))).then(function (r) {
              UI.toast(r.pesan, 'ok'); Router.muatUlang();
            }).catch(function (er) { UI.toast(er.message, 'bad'); });
          };
          root.querySelector('#fWaTest').onsubmit = function (e) {
            e.preventDefault();
            T('wa.testKirim', Object.fromEntries(new FormData(e.target))).then(function (r) {
              UI.toast(r.pesan, 'ok'); Router.muatUlang();
            }).catch(function (er) { UI.toast(er.message, 'bad'); });
          };
          root.querySelector('#btnWaKuras').onclick = function () {
            API.panggil('notif.kuras', {}).then(function (r) {
              UI.toast('Antrean diproses: ' + (r.diproses || 0) + ' pesan terkirim.', 'ok');
              Router.muatUlang();
            }).catch(function (er) { UI.toast(er.message, 'bad'); });
          };
        });
      });
    }
  });
})();
