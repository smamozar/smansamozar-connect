/**
 * pages-kesiswaan.js — Buku Induk Siswa, Tata Tertib & Poin, Ruang BK Terpisah, Pembinaan Wali, Laporan & Disposisi
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  // 1. BUKU INDUK SISWA
  Router.daftar('siswa', {
    judul: 'Buku Induk Siswa',
    muat: function () { return [['siswa.list', {}], ['kelas.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('siswa.list', {}), Q('kelas.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var rows = h[0] || [], kelas = h[1] || [];
        var isSuper = Sesi.punyaPeran(['operator', 'admin']);
        var isWali = Sesi.punyaPeran(['wali_kelas']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Buku Induk Siswa</h1><p>Profil lengkap, kontak orang tua, status mutasi, dan riwayat poin siswa.</p></div>' +
            '<div class="row">' +
              (isSuper ? '<button class="btn primary" id="btnAddSis">' + ikon('plus', 18) + ' Tambah Siswa</button>' : '') +
              '<button class="btn soft" id="btnExpSis">' + ikon('download', 16) + ' Ekspor CSV</button>' +
            '</div></div>' +
          '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>NIS</th><th>Nama Lengkap</th><th>JK</th><th>Kelas</th><th>No. HP</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
            (rows.length ? rows.map(function (s) {
              return '<tr><td>' + esc(s.nis) + '</td><td><b>' + esc(s.nama) + '</b><br><small style="color:var(--muted)">NISN ' + esc(s.nisn || '-') + '</small></td><td>' + esc(s.jk || '-') + '</td><td><span class="badge info">' + esc(s.kelas_nama) + '</span></td><td>' + esc(s.no_hp || '-') + '</td><td><span class="badge ' + (s.status === 'Aktif' ? 'ok' : 'warn') + '">' + esc(s.status || 'Aktif') + '</span></td>' +
                '<td><button class="btn sm soft" data-det="' + esc(s.id) + '">Detail</button>' +
                ((isSuper || isWali) ? ' <button class="btn sm" data-ed="' + esc(s.id) + '">Ubah</button>' : '') + '</td></tr>';
            }).join('') : '<tr><td colspan="7" class="empty-state">Belum ada data siswa.</td></tr>') +
          '</tbody></table></div></div>';

        ctx.nanti(function (root) {
          var be = root.querySelector('#btnExpSis');
          if (be) be.onclick = function () { UI.exportCsv('buku-induk-siswa.csv', ['nis', 'nisn', 'nama', 'jk', 'kelas_nama', 'no_hp', 'email', 'status'], rows); };

          var openForm = function (s) {
            UI.modal(s ? 'Ubah Data Siswa' : 'Tambah Siswa Baru', '<form id="fSis">' +
              (s ? '<input type="hidden" name="id" value="' + esc(s.id) + '">' : '') +
              (isSuper ? '<div class="grid-2"><div class="field"><label>NIS</label><input name="nis" value="' + esc(s ? s.nis : '') + '" required></div><div class="field"><label>NISN</label><input name="nisn" value="' + esc(s ? s.nisn : '') + '"></div></div>' +
                '<div class="field"><label>Nama Lengkap</label><input name="nama" value="' + esc(s ? s.nama : '') + '" required></div>' +
                '<div class="grid-3"><div class="field"><label>JK</label><select name="jk"><option value="L" ' + (s && s.jk === 'L' ? 'selected' : '') + '>L</option><option value="P" ' + (s && s.jk === 'P' ? 'selected' : '') + '>P</option></select></div>' +
                '<div class="field"><label>Kelas</label><select name="kelas_id">' + kelas.map(function (k) { return '<option value="' + esc(k.id) + '" ' + (s && s.kelas_id === k.id ? 'selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') + '</select></div>' +
                '<div class="field"><label>Status</label><select name="status"><option>Aktif</option><option>Mutasi</option><option>Lulus</option></select></div></div>' : '<div class="alert info">Wali Kelas hanya dapat mengubah data pribadi yang diizinkan di rombel perwalian.</div>') +
              '<div class="grid-2"><div class="field"><label>No. HP</label><input name="no_hp" value="' + esc(s ? s.no_hp : '') + '"></div><div class="field"><label>Email</label><input name="email" value="' + esc(s ? s.email : '') + '"></div></div>' +
              '<div class="field"><label>Alamat</label><input name="alamat" value="' + esc(s ? s.alamat : '') + '"></div>' +
              '<button class="btn primary" type="submit">Simpan Data</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fSis').onsubmit = function (e) {
                  e.preventDefault();
                  T('siswa.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };

          var ba = root.querySelector('#btnAddSis');
          if (ba) ba.onclick = function () { openForm(null); };

          root.addEventListener('click', function (ev) {
            var eb = ev.target.closest('[data-ed]');
            if (eb) { openForm(rows.filter(function (x) { return x.id === eb.getAttribute('data-ed'); })[0]); return; }
            var db = ev.target.closest('[data-det]');
            if (db) {
              Q('siswa.detail', { id: db.getAttribute('data-det') }).then(function (d) {
                UI.modal('Profil Siswa: ' + d.siswa.nama,
                  '<div class="grid-2"><div><p><b>NIS / NISN:</b> ' + esc(d.siswa.nis + ' / ' + (d.siswa.nisn || '-')) + '</p><p><b>Kelas:</b> ' + esc(d.siswa.kelas_nama) + '</p><p><b>Alamat:</b> ' + esc(d.siswa.alamat || '-') + '</p></div>' +
                  '<div><p><b>Poin Prestasi:</b> <span class="badge ok">+' + d.totalPrestasi + '</span></p><p><b>Poin Pelanggaran:</b> <span class="badge bad">' + d.totalPelanggaran + '</span></p><p><b>Orang Tua:</b> ' + esc(d.orangTua ? d.orangTua.nama + ' (' + d.orangTua.kontak + ')' : '-') + '</p></div></div>');
              });
            }
          });
        });
      });
    }
  });

  // 2. TATA TERTIB, KATEGORI POIN & TINDAK LANJUT
  Router.daftar('poin', {
    judul: 'Tata Tertib & Poin',
    muat: function () { return [['poin.list', {}], ['poin.kategoriList', {}]]; },
    render: function (ctx) {
      var stTab = (window.HST.poinTab = window.HST.poinTab || 'riwayat');
      var canRecord = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas', 'tim_tatib', 'guru_bk']);
      var canTl = Sesi.punyaPeran(['operator', 'admin', 'kepsek', 'guru_bk', 'tim_tatib', 'wali_kelas']);
      var canKat = Sesi.punyaPeran(['operator', 'admin', 'tim_tatib', 'guru_bk']);

      return Promise.all([
        Q('poin.list', {}),
        Q('poin.kategoriList', {}),
        canTl ? Q('tatib.list', {}) : Promise.resolve([]),
        canRecord ? Q('siswa.list', { untukTatib: true }) : Promise.resolve([])
      ]).then(function (h) {
        if (ctx.basi()) return;
        var list = h[0] || [], kat = h[1] || [], tl = h[2] || [], siswa = h[3] || [];

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Tata Tertib & Poin</h1><p>Pencatatan prestasi dan pelanggaran berbobot beserta tindak lanjut bersama BK & Tim Tatib.</p></div>' +
            (canRecord ? '<button class="btn primary" id="btnCatatPoin">' + ikon('plus', 18) + ' Catat Poin</button>' : '') +
          '</div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (stTab === 'riwayat' ? 'active' : '') + '" data-tab="riwayat">Riwayat Poin</button>' +
            (canTl ? '<button class="tab-btn ' + (stTab === 'tl' ? 'active' : '') + '" data-tab="tl">Tindak Lanjut (' + tl.length + ')</button>' : '') +
            (canKat ? '<button class="tab-btn ' + (stTab === 'kat' ? 'active' : '') + '" data-tab="kat">Daftar & Impor Kategori</button>' : '') +
          '</div><div id="poinBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (b) {
            b.onclick = function () { window.HST.poinTab = b.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#poinBody');

          if (stTab === 'riwayat') {
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Jenis</th><th>Kategori</th><th>Poin</th><th>Pencatat</th><th>Bukti</th></tr></thead><tbody>' +
              (list.length ? list.map(function (p) {
                return '<tr><td>' + UI.tglIndo(p.tanggal) + '</td><td><b>' + esc(p.siswa_nama) + '</b></td><td>' + esc(p.kelas_nama) + '</td>' +
                  '<td><span class="badge ' + (p.jenis === 'prestasi' ? 'ok' : 'bad') + '">' + esc(p.jenis) + '</span></td><td>' + esc(p.nama_kategori) + (p.keterangan ? '<br><small style="color:var(--muted)">' + esc(p.keterangan) + '</small>' : '') + '</td><td><b>' + (p.jenis === 'prestasi' ? '+' : '-') + esc(p.bobot) + '</b></td><td>' + esc(p.pencatat_nama || p.pencatat_id || '-') + '</td>' +
                  '<td>' + (p.foto_id ? '<a class="btn sm soft" href="https://drive.google.com/file/d/' + esc(p.foto_id) + '/view" target="_blank" rel="noopener">Lihat ↗</a>' : '-') + '</td></tr>';
              }).join('') : '<tr><td colspan="8" class="empty-state">Belum ada catatan poin.</td></tr>') +
            '</tbody></table></div></div>';
          }

          if (stTab === 'tl' && canTl) {
            var canUpdateTl = Sesi.punyaPeran(['guru_bk', 'tim_tatib', 'operator', 'admin']);
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Siswa</th><th>Kelas</th><th>Status</th><th>Surat SP</th><th>Catatan</th><th>Aksi</th></tr></thead><tbody>' +
              (tl.length ? tl.map(function (t) {
                var sp = t.surat_sp && t.surat_sp !== '-' ? '<span class="badge bad">' + esc(t.surat_sp) + '</span>' : '<span class="badge gray">-</span>';
                return '<tr><td>' + UI.tglIndo(t.tanggal) + '</td><td><b>' + esc(t.siswa_nama) + '</b></td><td>' + esc(t.kelas_nama) + '</td><td><span class="badge ' + (t.status === 'Selesai' ? 'ok' : 'warn') + '">' + esc(t.status) + '</span></td><td>' + sp + '</td><td>' + esc(t.catatan) + '</td>' +
                  '<td><div class="row">' +
                    (canUpdateTl ? '<button class="btn sm soft" data-tl="' + esc(t.id) + '">Perbarui</button>' : '') +
                    '<button class="btn sm" data-bap="' + esc(t.id) + '">Cetak BAP/SP</button>' +
                  '</div></td></tr>';
              }).join('') : '<tr><td colspan="7" class="empty-state">Tidak ada kasus tindak lanjut aktif.</td></tr>') +
            '</tbody></table></div></div>';
            body.addEventListener('click', function (ev) {
              var b = ev.target.closest('[data-tl]');
              if (b) {
                var cur = tl.filter(function (x) { return x.id === b.getAttribute('data-tl'); })[0] || {};
                UI.modal('Perbarui Tindak Lanjut & Surat Peringatan', '<form id="fTl">' +
                  '<input type="hidden" name="id" value="' + esc(cur.id) + '">' +
                  '<div class="grid-2"><div class="field"><label>Status</label><select name="status"><option>Baru</option><option>Diproses</option><option>Orang tua dipanggil</option><option>Selesai</option></select></div>' +
                  '<div class="field"><label>Terbitkan Surat Peringatan</label><select name="surat_sp"><option value="-">Tanpa SP</option><option value="SP-1">SP-1 (Peringatan 1)</option><option value="SP-2">SP-2 (Peringatan 2)</option><option value="SP-3">SP-3 (Panggilan Orang Tua)</option></select></div></div>' +
                  '<div class="field"><label>Nomor Surat (opsional)</label><input name="nomor_surat" value="' + esc(cur.nomor_surat || '') + '" placeholder="Contoh: 421.3/102/BK/2026"></div>' +
                  '<div class="field"><label>Catatan Penanganan / BAP</label><textarea name="catatan" required>' + esc(cur.catatan || '') + '</textarea></div>' +
                  '<button class="btn primary" type="submit">Simpan & Notifikasi WA (jika SP)</button></form>', {
                  onOpen: function (m, tutup) {
                    m.querySelector('#fTl').onsubmit = function (e) {
                      e.preventDefault();
                      T('tatib.update', Object.fromEntries(new FormData(e.target))).then(function (r) {
                        UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                      }).catch(function (er) { UI.toast(er.message, 'bad'); });
                    };
                  }
                });
                return;
              }
              var bp = ev.target.closest('[data-bap]');
              if (bp) {
                var item = tl.filter(function (x) { return x.id === bp.getAttribute('data-bap'); })[0];
                if (!item) return;
                var st = (Sesi.boot && Sesi.boot.settingsPublik) || {};
                var kop = String(st.RAPOR_KOP || 'SMAN 1 MOJOSARI').replace(/\n/g, '<br>');
                var judul = (item.surat_sp && item.surat_sp !== '-') ? ('SURAT PERINGATAN (' + item.surat_sp + ')') : 'BERITA ACARA PEMBINAAN (BAP)';
                UI.modal('Pratinjau Cetak ' + judul,
                  '<div style="padding:12px;border:1px solid var(--line);border-radius:10px;background:#fff">' +
                    '<div style="text-align:center;border-bottom:2px solid #000;padding-bottom:8px;margin-bottom:14px"><b>' + kop + '</b></div>' +
                    '<h3 style="text-align:center;margin:0 0 4px">' + esc(judul) + '</h3>' +
                    (item.nomor_surat ? '<p style="text-align:center;margin:0 0 14px;font-size:0.85rem">Nomor: ' + esc(item.nomor_surat) + '</p>' : '') +
                    '<p>Yang bertanda tangan di bawah ini menerangkan bahwa siswa:</p>' +
                    '<p><b>Nama:</b> ' + esc(item.siswa_nama) + '<br><b>Kelas:</b> ' + esc(item.kelas_nama) + '<br><b>Tanggal:</b> ' + UI.tglIndo(item.tanggal) + '<br><b>Status:</b> ' + esc(item.status) + '</p>' +
                    '<p><b>Uraian / Tindak Lanjut:</b><br>' + esc(item.catatan) + '</p>' +
                    '<div style="display:flex;justify-content:space-between;margin-top:28px;font-size:0.88rem"><div>Orang Tua/Wali,<br><br><br>( ........................ )</div><div>Guru BK / Tim Tatib,<br><br><br>( ' + esc(item.diubah_oleh || 'Petugas BK/Tatib') + ' )</div></div>' +
                  '</div><div class="row no-print" style="margin-top:14px;justify-content:flex-end"><button class="btn primary" id="btnDoPrintBap">' + ikon('printer', 16) + ' Cetak Sekarang</button></div>', {
                  wide: true,
                  onOpen: function (m) { m.querySelector('#btnDoPrintBap').onclick = function () { window.print(); }; }
                });
              }
            });
          }

          if (stTab === 'kat' && canKat) {
            body.innerHTML =
              '<div class="card" style="margin-bottom:14px"><div class="row" style="justify-content:space-between">' +
                '<div><b>Impor Daftar Pelanggaran (CSV 2 Kolom)</b><br><small style="color:var(--muted)">Format header: <code>Nama Pelanggaran,Poin</code></small></div>' +
                '<div class="row"><button class="btn soft" id="btnAddKat">' + ikon('plus', 16) + ' Tambah Kategori</button>' +
                '<label class="btn primary" style="margin:0">' + ikon('upload', 16) + ' Pilih CSV<input type="file" id="inCsvPoin" accept=".csv,.txt" hidden></label></div></div>' +
                '<div id="impPoinRes" style="margin-top:10px"></div></div>' +
              '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Jenis</th><th>Nama Kategori</th><th>Poin</th></tr></thead><tbody>' +
                kat.map(function (k) {
                  return '<tr><td><span class="badge ' + (k.jenis === 'prestasi' ? 'ok' : 'bad') + '">' + esc(k.jenis) + '</span></td><td><b>' + esc(k.nama) + '</b></td><td>' + esc(k.poin) + '</td></tr>';
                }).join('') +
              '</tbody></table></div></div>';
            body.querySelector('#btnAddKat').onclick = function () {
              UI.modal('Tambah Kategori Poin', '<form id="fKat">' +
                '<div class="grid-2"><div class="field"><label>Jenis</label><select name="jenis"><option value="pelanggaran">Pelanggaran</option><option value="prestasi">Prestasi</option></select></div>' +
                '<div class="field"><label>Poin (bulat positif)</label><input type="number" min="1" name="poin" required></div></div>' +
                '<div class="field"><label>Nama Kategori</label><input name="nama" required></div>' +
                '<button class="btn primary" type="submit">Simpan</button></form>', {
                onOpen: function (m, tutup) {
                  m.querySelector('#fKat').onsubmit = function (e) {
                    e.preventDefault();
                    var fd = Object.fromEntries(new FormData(e.target)); fd.poin = Number(fd.poin);
                    T('poin.kategoriSave', fd).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                  };
                }
              });
            };
            body.querySelector('#inCsvPoin').onchange = function (ev) {
              var f = ev.target.files[0]; if (!f) return;
              var rd = new FileReader();
              rd.onload = function () {
                var rows = UI.parseCsv(rd.result);
                T('poin.kategoriImport', { rows: rows, dryRun: true }).then(function (r) {
                  var box = body.querySelector('#impPoinRes');
                  box.innerHTML = '<div class="alert info">Pratinjau: <b>' + r.tambah + '</b> kategori siap diimpor, <b>' + (r.ditolak || []).length + '</b> ditolak. <button class="btn sm primary" id="btnCommitPoin" style="margin-left:10px">Impor Sekarang</button></div>';
                  box.querySelector('#btnCommitPoin').onclick = function () {
                    T('poin.kategoriImport', { rows: rows, dryRun: false }).then(function () {
                      UI.toast('Impor daftar poin berhasil!', 'ok'); Router.muatUlang();
                    });
                  };
                });
              };
              rd.readAsText(f);
            };
          }

          var bc = root.querySelector('#btnCatatPoin');
          if (bc) bc.onclick = function () {
            UI.modal('Catat Pelanggaran / Prestasi', '<form id="fPn">' +
              '<div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' (' + s.kelas_nama + ')') + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Kategori Poin</label><select name="kategori_id">' + kat.map(function (k) { return '<option value="' + esc(k.id) + '">[' + esc(k.jenis) + '] ' + esc(k.nama) + ' (' + esc(k.poin) + ')</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Tanggal</label><input type="date" name="tanggal" value="' + new Date().toISOString().slice(0, 10) + '"></div>' +
              '<div class="field"><label>Keterangan</label><textarea name="keterangan"></textarea></div>' +
              '<div class="field"><label>Dokumentasi Bukti (Foto / PDF ke Google Drive, maks 5 MB)</label><input type="file" id="inPoinFoto" accept="image/*,.pdf"></div>' +
              '<button class="btn primary" type="submit">Simpan Catatan</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPn').onsubmit = function (e) {
                  e.preventDefault();
                  var btn = e.target.querySelector('[type="submit"]');
                  btn.disabled = true; btn.textContent = 'Menyimpan…';
                  var fd = Object.fromEntries(new FormData(e.target));
                  var fileFoto = m.querySelector('#inPoinFoto').files[0];
                  UI.uploadDrive(fileFoto, 'foto').then(function (up) {
                    if (up && up.file_id) fd.foto_id = up.file_id;
                    return T('poin.save', fd);
                  }).then(function (r) {
                    UI.toast(r.peringatan || r.pesan, r.peringatan ? 'bad' : 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) {
                    btn.disabled = false; btn.textContent = 'Simpan Catatan';
                    UI.toast(er.message, 'bad');
                  });
                };
              }
            });
          };
        });
      });
    }
  });

  // 3. RUANG BK (TERPISAH & RAHASIA)
  Router.daftar('bk', {
    judul: 'Ruang BK',
    muat: function () { return [['bk.konselingList', {}], ['bk.programList', {}], ['siswa.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('bk.konselingList', {}), Q('bk.programList', {}), Q('siswa.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var ksl = h[0] || [], prg = h[1] || [], siswa = h[2] || [];
        var isBk = Sesi.punyaPeran(['guru_bk']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Ruang Konseling & Program BK</h1><p>Tersimpan pada spreadsheet BK terpisah. Hanya Guru BK dan Kepala Sekolah yang dapat membuka.</p></div>' +
            (isBk ? '<div class="row"><button class="btn soft" id="btnAddPrg">' + ikon('plus', 18) + ' Minat Bakat / ABK</button><button class="btn primary" id="btnAddKsl">' + ikon('plus', 18) + ' Catatan Konseling</button></div>' : '') +
          '</div>' +
          '<div class="alert warn">Data konseling dan siswa berkebutuhan khusus bersifat rahasia (mengacu UU 27/2022 PDP). Operator & Admin tidak memiliki akses lewat aplikasi.</div>' +
          '<div class="grid-2">' +
            '<div class="card"><div class="card-h"><h3>Catatan Konseling</h3></div>' +
              (ksl.length ? ksl.map(function (k) {
                return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><div class="row" style="justify-content:space-between"><b>' + esc(k.siswa_nama) + '</b><span class="badge info">' + esc(k.kategori) + '</span></div>' +
                  '<p style="margin:6px 0;font-size:0.88rem">' + esc(k.catatan) + '</p><small style="color:var(--muted)">Ringkasan Wali: ' + esc(k.ringkasan_wali || '-') + '</small></div>';
              }).join('') : '<div class="empty-state">Belum ada catatan konseling.</div>') +
            '</div>' +
            '<div class="card"><div class="card-h"><h3>Program Bakat Minat & ABK</h3></div>' +
              (prg.length ? prg.map(function (p) {
                return '<div style="padding:12px 0;border-bottom:1px solid var(--line)"><b>' + esc(p.siswa_nama) + '</b> <span class="badge pink">' + esc(p.jenis) + '</span><p style="margin:6px 0;font-size:0.88rem">' + esc(p.rencana) + ' — ' + esc(p.perkembangan || '') + '</p></div>';
              }).join('') : '<div class="empty-state">Belum ada program BK.</div>') +
            '</div>' +
          '</div>';
        ctx.nanti(function (root) {
          var bp = root.querySelector('#btnAddPrg');
          if (bp) bp.onclick = function () {
            UI.modal('Tambah Program Bakat Minat / ABK', '<form id="fPrg">' +
              '<div class="grid-2"><div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Jenis Program</label><select name="jenis"><option value="bakat_minat">Asesmen Bakat & Minat</option><option value="berkebutuhan_khusus">Pendampingan ABK</option></select></div></div>' +
              '<div class="field"><label>Rencana / Pemetaan Minat Karier</label><input name="rencana" required placeholder="Contoh: Pengayaan Olimpiade / Peminatan Teknik"></div>' +
              '<div class="field"><label>Kegiatan & Perkembangan</label><textarea name="perkembangan" placeholder="Catatan progres siswa"></textarea></div>' +
              '<button class="btn primary" type="submit">Simpan Program BK</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPrg').onsubmit = function (e) {
                  e.preventDefault();
                  T('bk.programSave', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
          var b = root.querySelector('#btnAddKsl');
          if (b) b.onclick = function () {
            UI.modal('Tambah Catatan Konseling (Rahasia)', '<form id="fKsl">' +
              '<div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="grid-2"><div class="field"><label>Tanggal</label><input type="date" name="tanggal" value="' + new Date().toISOString().slice(0, 10) + '"></div><div class="field"><label>Kategori</label><select name="kategori"><option>Pribadi</option><option>Belajar</option><option>Sosial</option><option>Karier</option><option>Kedisiplinan</option></select></div></div>' +
              '<div class="field"><label>Catatan Konseling (Rahasia)</label><textarea name="catatan" required></textarea></div>' +
              '<div class="field"><label>Ringkasan Aman untuk Wali Kelas</label><input name="ringkasan_wali" placeholder="Opsional — tanpa membuka detail rahasia"></div>' +
              '<button class="btn primary" type="submit">Simpan ke Berkas BK</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fKsl').onsubmit = function (e) {
                  e.preventDefault();
                  T('bk.konselingSave', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
        });
      });
    }
  });

  // 4. PEMBINAAN WALI KELAS
  Router.daftar('pembinaan', {
    judul: 'Pembinaan Wali',
    muat: function () { return [['pembinaan.list', {}], ['siswa.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('pembinaan.list', {}), Q('siswa.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var list = h[0] || [], siswa = h[1] || [];
        var isWali = Sesi.punyaPeran(['wali_kelas']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Pembinaan Sikap & Perilaku</h1><p>Catatan pembinaan wali kelas dan tindak lanjut perkembangan siswa rombel perwalian.</p></div>' +
            (isWali ? '<button class="btn primary" id="btnAddPmb">' + ikon('plus', 18) + ' Tambah Catatan</button>' : '') +
          '</div>' +
          '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Siswa</th><th>Aspek</th><th>Catatan</th><th>Tindak Lanjut</th></tr></thead><tbody>' +
            (list.length ? list.map(function (b) {
              return '<tr><td>' + UI.tglIndo(b.tanggal) + '</td><td><b>' + esc(b.siswa_nama) + '</b></td><td><span class="badge info">' + esc(b.aspek) + '</span></td><td>' + esc(b.catatan) + '</td><td>' + esc(b.tindak_lanjut || '-') + '</td></tr>';
            }).join('') : '<tr><td colspan="5" class="empty-state">Belum ada catatan pembinaan.</td></tr>') +
          '</tbody></table></div></div>';
        ctx.nanti(function (root) {
          var b = root.querySelector('#btnAddPmb');
          if (b) b.onclick = function () {
            UI.modal('Catatan Pembinaan Wali', '<form id="fPmb">' +
              '<div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama) + '</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Aspek</label><select name="aspek"><option value="sikap">Sikap</option><option value="perilaku">Perilaku</option><option value="akademik">Akademik</option></select></div>' +
              '<div class="field"><label>Catatan</label><textarea name="catatan" required></textarea></div>' +
              '<div class="field"><label>Tindak Lanjut</label><input name="tindak_lanjut"></div>' +
              '<button class="btn primary" type="submit">Simpan</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPmb').onsubmit = function (e) {
                  e.preventDefault();
                  T('pembinaan.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
        });
      });
    }
  });

  // 5. LAPORAN OTOMATIS KE KEPALA SEKOLAH & DISPOSISI
  Router.daftar('laporan', {
    judul: 'Laporan & Disposisi',
    muat: function () { return [['laporan.list', {}]]; },
    render: function (ctx) {
      return Q('laporan.list', {}).then(function (list) {
        if (ctx.basi()) return;
        list = list || [];
        var isGuru = Sesi.punyaPeran(['guru_mapel', 'wali_kelas']);
        var isKepsek = Sesi.punyaPeran(['kepsek']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Laporan Otomatis & Disposisi</h1><p>Sistem menyusun draf dari presensi, jurnal, nilai, dan poin secara otomatis.</p></div>' +
            (isGuru ? '<button class="btn primary" id="btnBuatLap">' + ikon('plus', 18) + ' Susun Laporan</button>' : '') +
          '</div>' +
          '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Periode</th><th>Pembuat</th><th>Jenis</th><th>Ringkasan Data</th><th>Status</th><th>Disposisi</th></tr></thead><tbody>' +
            (list.length ? list.map(function (l) {
              var rg = l.ringkasan || {};
              return '<tr><td><b>' + esc(l.periode) + '</b></td><td>' + esc(l.pembuat_nama) + '<br><small style="color:var(--muted)">' + esc(l.kelas_nama || '') + '</small></td><td><span class="badge info">' + esc(l.jenis) + '</span></td>' +
                '<td style="font-size:0.8rem">Hadir ' + (rg.persenKehadiran || 0) + '% · Jurnal ' + (rg.keterisianJurnal || 0) + ' · Nilai ' + (rg.nilaiTerkumpul || 0) + '</td>' +
                '<td><span class="badge ' + (l.status === 'Disetujui' ? 'ok' : (l.status === 'Terkirim' ? 'warn' : 'gray')) + '">' + esc(l.status) + '</span></td>' +
                '<td>' + (l.disposisi ? esc(l.disposisi) : (isKepsek ? '<button class="btn sm primary" data-disp="' + esc(l.id) + '">Beri Disposisi</button>' : '-')) + '</td></tr>';
            }).join('') : '<tr><td colspan="6" class="empty-state">Belum ada laporan.</td></tr>') +
          '</tbody></table></div></div>';
        ctx.nanti(function (root) {
          var bl = root.querySelector('#btnBuatLap');
          if (bl) bl.onclick = function () {
            UI.modal('Susun Laporan Otomatis', '<form id="fLap">' +
              '<div class="grid-2"><div class="field"><label>Jenis</label><select name="jenis"><option value="wali">Wali Kelas</option><option value="mapel">Guru Mapel</option></select></div>' +
              '<div class="field"><label>Periode (YYYY-MM)</label><input name="periode" value="' + new Date().toISOString().slice(0, 7) + '"></div></div>' +
              '<div class="field"><label>Catatan Tambahan Guru</label><textarea name="catatan_guru"></textarea></div>' +
              '<div class="row"><button class="btn primary" type="submit">Susun & Kirim ke Kepsek</button></div></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fLap').onsubmit = function (e) {
                  e.preventDefault();
                  var fd = Object.fromEntries(new FormData(e.target)); fd.kirim = true;
                  T('laporan.buatDraf', fd).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
          root.addEventListener('click', function (ev) {
            var db = ev.target.closest('[data-disp]'); if (!db) return;
            UI.modal('Disposisi Kepala Sekolah', '<form id="fDisp">' +
              '<input type="hidden" name="id" value="' + esc(db.getAttribute('data-disp')) + '">' +
              '<div class="field"><label>Isi Disposisi / Arahan</label><textarea name="disposisi" required></textarea></div>' +
              '<button class="btn primary" type="submit">Simpan Disposisi</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fDisp').onsubmit = function (e) {
                  e.preventDefault();
                  T('laporan.disposisi', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          });
        });
      });
    }
  });
})();
