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
          '<div class="page-h"><div><h1>Pengguna & Penugasan</h1><p>Kelola akun Google Workspace/Lokal, matriks penugasan guru, wali kelas, dan impor CSV/Excel.</p></div></div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (tab === 'user' ? 'active' : '') + '" data-tab="user">Akun (' + users.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'penugasan' ? 'active' : '') + '" data-tab="penugasan">Penugasan (' + tgs.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'wali' ? 'active' : '') + '" data-tab="wali">Wali Kelas (' + kelas.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'kelas' ? 'active' : '') + '" data-tab="kelas">Kelas & Mapel</button>' +
            '<button class="tab-btn ' + (tab === 'impor' ? 'active' : '') + '" data-tab="impor">Impor Siswa/Guru</button>' +
          '</div><div id="mBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (b) {
            b.onclick = function () { window.HST.masterTab = b.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#mBody');

          if (tab === 'user') {
            body.innerHTML =
              '<div class="card">' +
                '<div class="row" style="justify-content:space-between;margin-bottom:14px">' +
                  '<div class="row">' +
                    '<button class="btn primary" id="btnAddUsr">' + ikon('plus', 16) + ' Pengguna</button>' +
                    '<label class="btn soft" style="margin:0">' + ikon('upload', 16) + ' Impor Akun (CSV)<input type="file" id="inImpUsr" accept=".csv,.txt" hidden></label>' +
                    '<button class="btn sm" id="btnTplUsr">' + ikon('download', 15) + ' Template CSV</button>' +
                  '</div>' +
                '</div>' +
                '<div id="impUsrBox"></div>' +
                '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nama</th><th>Email / Username</th><th>Sumber</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
                users.map(function (u) {
                  return '<tr><td><b>' + esc(u.nama) + '</b></td><td>' + esc(u.email || u.username) + '</td><td><span class="badge info">' + esc(u.sumber_akun) + '</span></td><td>' + esc(u.peran) + '</td>' +
                    '<td><span class="badge ' + (u.aktif === 'false' ? 'bad' : 'ok') + '">' + (u.aktif === 'false' ? 'Nonaktif' : 'Aktif') + '</span></td>' +
                    '<td><div class="row">' +
                      '<button class="btn sm" title="Edit Akun" data-edusr="' + esc(u.id) + '">' + ikon('edit', 15) + '</button>' +
                      '<button class="btn sm soft" title="Reset Password" data-rstusr="' + esc(u.id) + '">' + ikon('key', 15) + '</button>' +
                      '<button class="btn sm" style="color:var(--logo-red)" title="Hapus Akun" data-delusr="' + esc(u.id) + '">' + ikon('trash', 15) + '</button>' +
                    '</div></td></tr>';
                }).join('') + '</tbody></table></div></div>';

            var openUserModal = function (u) {
              UI.modal(u ? 'Edit Akun: ' + u.nama : 'Tambah Akun Pengguna', '<form id="fUsr">' +
                (u ? '<input type="hidden" name="id" value="' + esc(u.id) + '">' : '') +
                '<div class="field"><label>Nama Lengkap</label><input name="nama" value="' + esc(u ? u.nama : '') + '" required></div>' +
                '<div class="grid-2"><div class="field"><label>Sumber Akun</label><select name="sumber_akun"><option value="google" ' + (u && u.sumber_akun === 'google' ? 'selected' : '') + '>Google Workspace</option><option value="lokal" ' + (u && u.sumber_akun === 'lokal' ? 'selected' : '') + '>Akun Lokal</option><option value="keduanya" ' + (u && u.sumber_akun === 'keduanya' ? 'selected' : '') + '>Keduanya</option></select></div>' +
                '<div class="field"><label>Peran (pisahkan koma jika ganda)</label><input name="peran" value="' + esc(u ? u.peran : 'guru_mapel') + '" placeholder="guru_mapel,wali_kelas" required></div></div>' +
                '<div class="grid-2"><div class="field"><label>Email (@sman1mojosari.sch.id)</label><input name="email" value="' + esc(u ? u.email : '') + '"></div><div class="field"><label>Username (lokal)</label><input name="username" value="' + esc(u ? u.username : '') + '"></div></div>' +
                '<div class="grid-2"><div class="field"><label>' + (u ? 'Sandi Baru (kosongkan jika tetap)' : 'Sandi Awal (khusus lokal, min 6)') + '</label><input type="password" name="password"></div>' +
                '<div class="field"><label>Status</label><select name="aktif"><option value="true" ' + (!u || u.aktif !== 'false' ? 'selected' : '') + '>Aktif</option><option value="false" ' + (u && u.aktif === 'false' ? 'selected' : '') + '>Nonaktif</option></select></div></div>' +
                '<button class="btn primary" type="submit">Simpan Akun</button></form>', {
                onOpen: function (m, tutup) {
                  m.querySelector('#fUsr').onsubmit = function (e) {
                    e.preventDefault();
                    T('user.save', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                }
              });
            };
            body.querySelector('#btnAddUsr').onclick = function () { openUserModal(null); };
            body.querySelector('#btnTplUsr').onclick = function () {
              UI.exportCsv('template-impor-akun.csv', ['nama', 'email', 'username', 'peran', 'sumber_akun', 'password'], [
                { nama: 'Budi Santoso', email: 'budi@sman1mojosari.sch.id', username: 'budi', peran: 'guru_mapel', sumber_akun: 'keduanya', password: '' },
                { nama: 'Ahmad Fauzi', email: 'ahmad@sman1mojosari.sch.id', username: '26001', peran: 'siswa', sumber_akun: 'google', password: '' }
              ]);
            };
            body.querySelector('#inImpUsr').onchange = function (ev) {
              var f = ev.target.files[0]; if (!f) return;
              var rd = new FileReader();
              rd.onload = function () {
                var rows = UI.parseCsv(rd.result);
                if (!rows.length) { UI.toast('Berkas CSV kosong atau format tidak sesuai.', 'bad'); return; }
                var box = body.querySelector('#impUsrBox');
                box.innerHTML = '<div class="alert info">Memindai ' + rows.length + ' baris…</div>';
                T('user.import', { rows: rows, dryRun: true }, { batasMs: 90000 }).then(function (r) {
                  box.innerHTML = '<div class="alert info">Pratinjau Impor Akun: <b>' + r.tambah + '</b> siap ditambahkan, <b>' + (r.ditolak || []).length + '</b> ditolak. ' +
                    (r.tambah > 0 ? '<button class="btn sm primary" id="btnGoImpUsr" style="margin-left:8px">Impor Sekarang (' + rows.length + ' baris)</button>' : '') + '</div>';
                  var go = box.querySelector('#btnGoImpUsr');
                  if (go) go.onclick = function () {
                    go.disabled = true;
                    var CHUNK = 250, total = rows.length, done = 0, totTambah = 0, totTolak = 0;
                    function kirimBatch(idx) {
                      if (idx >= total) {
                        UI.toast('Impor selesai: ' + totTambah + ' akun ditambahkan!', 'ok');
                        Router.muatUlang();
                        return;
                      }
                      var slice = rows.slice(idx, idx + CHUNK);
                      box.innerHTML = '<div class="alert info">Mengimpor batch ' + (idx + 1) + '–' + Math.min(idx + CHUNK, total) + ' dari ' + total + ' baris…</div>';
                      T('user.import', { rows: slice, dryRun: false }, { batasMs: 90000 }).then(function (res) {
                        done += slice.length;
                        totTambah += (res.tambah || 0);
                        totTolak += (res.ditolak || []).length;
                        kirimBatch(idx + CHUNK);
                      }).catch(function (er) {
                        box.innerHTML = '<div class="alert bad">Terhenti di baris ' + (idx + 1) + ': ' + esc(er.message) + ' (' + totTambah + ' berhasil disimpan).</div>';
                        UI.toast(er.message || 'Gagal mengimpor batch.', 'bad');
                      });
                    }
                    kirimBatch(0);
                  };
                }).catch(function (er) {
                  box.innerHTML = '<div class="alert bad">' + esc(er.message) + '</div>';
                  UI.toast(er.message, 'bad');
                });
              };
              rd.readAsText(f);
            };
            body.addEventListener('click', function (ev) {
              var eb = ev.target.closest('[data-edusr]');
              if (eb) { openUserModal(users.filter(function (x) { return x.id === eb.getAttribute('data-edusr'); })[0]); return; }
              var rb = ev.target.closest('[data-rstusr]');
              if (rb) {
                var u = users.filter(function (x) { return x.id === rb.getAttribute('data-rstusr'); })[0];
                if (!u || !confirm('Reset kata sandi untuk ' + u.nama + '?')) return;
                T('user.resetSandi', { id: u.id }).then(function (r) {
                  UI.modal('Kata Sandi Sementara', '<p>Kata sandi baru untuk <b>' + esc(u.nama) + '</b>:</p><div class="alert ok" style="font-size:1.15rem;text-align:center"><code>' + esc(r.sandiSementara) + '</code></div><p style="color:var(--muted)">Pengguna wajib mengganti kata sandi saat login berikutnya.</p>');
                }).catch(function (er) { UI.toast(er.message, 'bad'); });
                return;
              }
              var db = ev.target.closest('[data-delusr]');
              if (db) {
                var u2 = users.filter(function (x) { return x.id === db.getAttribute('data-delusr'); })[0];
                if (!u2 || !confirm('Hapus akun ' + u2.nama + ' secara permanen?')) return;
                T('user.delete', { id: u2.id }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
              }
            });
          }

          if (tab === 'penugasan') {
            var curGuruId = window.HST.tgsGuruId || (guru[0] && guru[0].id) || '';
            body.innerHTML =
              '<div class="card">' +
                '<div class="row" style="justify-content:space-between;margin-bottom:14px">' +
                  '<div class="row">' +
                    '<label class="btn soft" style="margin:0">' + ikon('upload', 16) + ' Impor Penugasan & Wali (CSV)<input type="file" id="inImpTgs" accept=".csv,.txt" hidden></label>' +
                    '<button class="btn sm" id="btnTplTgs">' + ikon('download', 15) + ' Template CSV</button>' +
                  '</div>' +
                  '<button class="btn primary" id="btnSaveMatriks">Simpan Matriks Penugasan</button>' +
                '</div>' +
                '<div id="impTgsBox"></div>' +
                '<div class="field"><label>Guru</label><select id="selTgsGuru">' +
                  guru.map(function (g) { return '<option value="' + esc(g.id) + '" ' + (g.id === curGuruId ? 'selected' : '') + '>' + esc(g.nama + (g.email ? ' (' + g.email + ')' : '')) + '</option>'; }).join('') +
                '</select></div>' +
                '<p style="color:var(--muted);font-size:0.86rem;margin:0 0 10px">Centang kombinasi <b>rombel × mapel</b> yang diampu guru ini.</p>' +
                '<div class="matriks-wrap"><table class="tbl"><thead><tr><th>Rombel</th>' +
                  mapel.map(function (m) { return '<th style="text-align:center">' + esc(m.kode || m.nama) + '</th>'; }).join('') +
                '</tr></thead><tbody id="matriksBody"></tbody></table></div>' +
              '</div>';

            var drawMatriks = function () {
              var gid = body.querySelector('#selTgsGuru').value;
              window.HST.tgsGuruId = gid;
              var cekMap = {};
              tgs.forEach(function (x) { if (x.guru_id === gid && x.jenis === 'mapel') cekMap[x.kelas_id + '|' + x.mapel_id] = true; });
              body.querySelector('#matriksBody').innerHTML = kelas.map(function (k) {
                return '<tr><td><b>' + esc(k.nama) + '</b></td>' + mapel.map(function (m) {
                  var checked = cekMap[k.id + '|' + m.id] ? 'checked' : '';
                  return '<td style="text-align:center"><input type="checkbox" data-km="' + esc(k.id + '|' + m.id) + '" ' + checked + ' style="width:19px;height:19px;accent-color:var(--primary);cursor:pointer"></td>';
                }).join('') + '</tr>';
              }).join('');
            };
            body.querySelector('#selTgsGuru').onchange = drawMatriks;
            drawMatriks();

            body.querySelector('#btnSaveMatriks').onclick = function () {
              var gid = body.querySelector('#selTgsGuru').value;
              var items = [];
              body.querySelectorAll('#matriksBody input[type="checkbox"]:checked').forEach(function (cb) {
                var p = cb.getAttribute('data-km').split('|');
                items.push({ kelas_id: p[0], mapel_id: p[1] });
              });
              T('penugasan.saveMatriks', { guru_id: gid, items: items }).then(function (r) {
                UI.toast(r.pesan, 'ok'); Router.muatUlang();
              }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
            body.querySelector('#btnTplTgs').onclick = function () {
              UI.exportCsv('template-penugasan-wali.csv', ['email_guru', 'nama_guru', 'jenis', 'kelas', 'mapel'], [
                { email_guru: 'guru.mtk@sman1mojosari.sch.id', nama_guru: 'Andi Prasetyo, S.Pd', jenis: 'mapel', kelas: 'X-1', mapel: 'MTK' },
                { email_guru: 'wali.x1@sman1mojosari.sch.id', nama_guru: 'Dewi Lestari, S.Pd', jenis: 'wali', kelas: 'X-1', mapel: '' }
              ]);
            };
            body.querySelector('#inImpTgs').onchange = function (ev) {
              var f = ev.target.files[0]; if (!f) return;
              var rd = new FileReader();
              rd.onload = function () {
                var rows = UI.parseCsv(rd.result);
                T('penugasan.import', { rows: rows, dryRun: true }).then(function (r) {
                  var box = body.querySelector('#impTgsBox');
                  box.innerHTML = '<div class="alert info">Pratinjau: <b>' + r.tambah + '</b> penugasan siap diimpor, <b>' + (r.ditolak || []).length + '</b> ditolak. <button class="btn sm primary" id="btnGoTgs">Impor</button></div>';
                  box.querySelector('#btnGoTgs').onclick = function () {
                    T('penugasan.import', { rows: rows, dryRun: false }).then(function () { UI.toast('Impor penugasan selesai!', 'ok'); Router.muatUlang(); });
                  };
                });
              };
              rd.readAsText(f);
            };
          }

          if (tab === 'wali') {
            body.innerHTML =
              '<div class="card">' +
                '<div class="row" style="justify-content:space-between;margin-bottom:14px">' +
                  '<div style="color:var(--muted);font-size:0.88rem">Pilih wali kelas untuk masing-masing rombel melalui dropdown di sebelah kanan. Perubahan tersimpan otomatis.</div>' +
                '</div>' +
                '<div style="display:grid;gap:10px">' +
                kelas.map(function (k) {
                  return '<div class="lb-item" style="justify-content:space-between;padding:12px 14px">' +
                    '<div class="row" style="gap:12px"><div class="lb-rank" style="background:var(--primary-soft);color:var(--primary);width:38px;height:38px">' + esc(k.tingkat || 'K') + '</div>' +
                    '<div><b>' + esc(k.nama) + '</b><div style="font-size:0.78rem;color:var(--muted)">Wali kelas</div></div></div>' +
                    '<select data-wk="' + esc(k.id) + '" style="min-width:220px;max-width:100%;padding:9px 12px;border:1.5px solid var(--line);border-radius:10px;background:#fff">' +
                      '<option value="">— Belum Ditentukan —</option>' +
                      guru.map(function (g) { return '<option value="' + esc(g.id) + '" ' + (k.wali_id === g.id ? 'selected' : '') + '>' + esc(g.nama) + '</option>'; }).join('') +
                    '</select></div>';
                }).join('') +
                '</div>' +
              '</div>';
            body.querySelectorAll('[data-wk]').forEach(function (sel) {
              sel.onchange = function () {
                T('penugasan.setWali', { kelas_id: sel.getAttribute('data-wk'), guru_id: sel.value }).then(function (r) {
                  UI.toast(r.pesan, 'ok');
                }).catch(function (er) { UI.toast(er.message, 'bad'); });
              };
            });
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
