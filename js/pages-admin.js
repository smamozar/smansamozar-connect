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
                '<div class="field"><label>Peran</label><select name="peran"><option value="guru_mapel">Guru Mapel</option><option value="wali_kelas">Wali Kelas</option><option value="guru_bk">Guru BK</option><option value="tim_tatib">Tim Tatib</option><option value="siswa">Siswa</option><option value="ortu">Orang Tua</option><option value="kepsek">Kepala Sekolah</option><option value="admin">Admin</option></select></div></div>' +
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
        var st = (h[0] && h[0].settings) || {}, logs = h[1] || [], rah = h[2];
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Sistem, Keamanan & Migrasi</h1><p>Pengaturan bobot nilai/rapor, kunci layanan Script Properties, backup, audit log, dan migrasi database.</p></div></div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (tab === 'rapor' ? 'active' : '') + '" data-tab="rapor">Bobot & Rapor</button>' +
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
})();
