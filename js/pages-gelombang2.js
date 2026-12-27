/**
 * pages-gelombang2.js — Modul Tahfidz Al-Qur'an, Perpustakaan Digital & E-Book, Sarpras & Aset QR
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  // 1. HAFALAN & TAHFIDZ AL-QUR'AN
  Router.daftar('tahfidz', {
    judul: 'Hafalan & Tahfidz',
    muat: function () { return [['tahfidz.list', {}]]; },
    render: function (ctx) {
      var canAdd = Sesi.punyaPeran(['operator', 'admin', 'guru_mapel', 'wali_kelas']);
      return Promise.all([
        Q('tahfidz.list', {}),
        canAdd ? Q('siswa.list', {}) : Promise.resolve([])
      ]).then(function (h) {
        if (ctx.basi()) return;
        var res = h[0] || { rows: [], ringkasan: [] };
        var rows = res.rows || [], ringkasan = res.ringkasan || [], siswa = h[1] || [];

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Hafalan & Tahfidz Al-Qur\'an</h1><p>Catat setoran Ziyadah & Muroja\'ah serta pantau capaian juz secara transparan untuk orang tua.</p></div>' +
            (canAdd ? '<button class="btn primary" id="btnAddThf">' + ikon('plus', 18) + ' Catat Setoran</button>' : '') +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="card"><div class="card-h"><h3>Capaian Juz Siswa</h3><small>Maks. 30 Juz</small></div>' +
              (ringkasan.length ? ringkasan.map(function (x) {
                var pct = Math.min(100, Math.round((x.juz_tercapai / 30) * 100));
                return '<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b>' + esc(x.nama) + ' <small style="color:var(--muted)">(' + esc(x.kelas) + ')</small></b><span><b>' + x.juz_tercapai + '/30</b> Juz · ' + x.total_setoran + ' setoran</span></div>' +
                  '<div style="height:8px;background:var(--line);border-radius:999px;overflow:hidden;margin-top:4px"><div style="height:100%;width:' + Math.max(4, pct) + '%;background:var(--primary);border-radius:999px"></div></div></div>';
              }).join('') : '<div class="empty-state">Belum ada capaian hafalan tercatat.</div>') +
            '</div>' +
            '<div class="card"><div class="card-h"><h3>Riwayat Setoran Terakhir</h3></div>' +
              '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Siswa</th><th>Jenis</th><th>Juz / Surah</th><th>Predikat</th></tr></thead><tbody>' +
                (rows.length ? rows.map(function (r) {
                  return '<tr><td>' + UI.tglIndo(r.tanggal) + '</td><td><b>' + esc(r.siswa_nama) + '</b><br><small style="color:var(--muted)">' + esc(r.kelas_nama) + '</small></td>' +
                    '<td><span class="badge ' + (r.jenis === 'Ziyadah' ? 'ok' : 'info') + '">' + esc(r.jenis) + '</span></td>' +
                    '<td>Juz ' + esc(r.juz) + ' · ' + esc(r.surah_ayat) + '</td><td><span class="badge warn">' + esc(r.predikat) + '</span></td></tr>';
                }).join('') : '<tr><td colspan="5" class="empty-state">Belum ada setoran tahfidz.</td></tr>') +
              '</tbody></table></div></div>' +
          '</div>';

        ctx.nanti(function (root) {
          var b = root.querySelector('#btnAddThf');
          if (!b) return;
          b.onclick = function () {
            UI.modal('Catat Setoran Tahfidz', '<form id="fThf">' +
              '<div class="field"><label>Siswa</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' (' + s.kelas_nama + ')') + '</option>'; }).join('') + '</select></div>' +
              '<div class="grid-3"><div class="field"><label>Tanggal</label><input type="date" name="tanggal" value="' + new Date().toISOString().slice(0, 10) + '" required></div>' +
              '<div class="field"><label>Jenis</label><select name="jenis"><option value="Ziyadah">Ziyadah (Baru)</option><option value="Murojaah">Muroja\'ah (Ulang)</option></select></div>' +
              '<div class="field"><label>Juz (1–30)</label><input type="number" min="1" max="30" name="juz" value="30" required></div></div>' +
              '<div class="grid-2"><div class="field"><label>Surah & Ayat</label><input name="surah_ayat" placeholder="Contoh: Al-Mulk 1–10" required></div>' +
              '<div class="field"><label>Predikat Kualitas</label><select name="predikat"><option>Mumtaz</option><option>Jayyid Jiddan</option><option>Jayyid</option><option>Maqbul</option></select></div></div>' +
              '<div class="field"><label>Catatan Pembimbing</label><textarea name="catatan" placeholder="Catatan tajwid / kelancaran"></textarea></div>' +
              '<button class="btn primary" type="submit">Simpan Setoran</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fThf').onsubmit = function (e) {
                  e.preventDefault();
                  T('tahfidz.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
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

  // 2. PERPUSTAKAAN DIGITAL & SIRKULASI BUKU
  Router.daftar('perpus', {
    judul: 'Perpustakaan & E-Book',
    muat: function () { return [['perpus.bukuList', {}], ['perpus.pinjamList', {}]]; },
    render: function (ctx) {
      var tab = (window.HST.perpusTab = window.HST.perpusTab || 'katalog');
      var isStaff = Sesi.punyaPeran(['operator', 'admin', 'staf']);
      return Promise.all([
        Q('perpus.bukuList', {}),
        Q('perpus.pinjamList', {}),
        isStaff ? Q('siswa.list', {}) : Promise.resolve([])
      ]).then(function (h) {
        if (ctx.basi()) return;
        var buku = h[0] || [], pinjam = h[1] || [], siswa = h[2] || [];

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Perpustakaan Digital & E-Book</h1><p>Katalog buku fisik, sirkulasi peminjaman, serta E-Book PDF yang bisa langsung dibuka di browser.</p></div>' +
            (isStaff ? '<div class="row"><button class="btn soft" id="btnAddPinjam">' + ikon('plus', 16) + ' Pinjamkan</button><button class="btn primary" id="btnAddBuku">' + ikon('plus', 18) + ' Tambah Buku</button></div>' : '') +
          '</div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (tab === 'katalog' ? 'active' : '') + '" data-tab="katalog">Katalog & E-Book (' + buku.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'sirkulasi' ? 'active' : '') + '" data-tab="sirkulasi">Peminjaman & Sirkulasi (' + pinjam.length + ')</button>' +
          '</div><div id="perpusBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (tb) {
            tb.onclick = function () { window.HST.perpusTab = tb.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#perpusBody');

          if (tab === 'katalog') {
            body.innerHTML = buku.length ? '<div class="buku-grid">' + buku.map(function (b) {
              var thumbHtml = b.thumbnail_url
                ? '<img src="' + esc(b.thumbnail_url) + '" alt="Sampul ' + esc(b.judul) + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">' +
                  '<div class="buku-thumb-ph" style="display:none">' + ikon('book-open', 36) + '<span>' + esc(b.judul) + '</span></div>'
                : '<div class="buku-thumb-ph">' + ikon('book-open', 36) + '<span>' + esc(b.judul) + '</span></div>';
              return '<article class="buku-card">' +
                '<div class="buku-thumb">' + thumbHtml + '</div>' +
                '<div class="buku-body">' +
                  '<span class="badge info" style="width:fit-content">' + esc(b.kategori) + '</span>' +
                  '<b>' + esc(b.judul) + '</b>' +
                  '<small style="color:var(--muted)">' + esc(b.penulis) + (b.penerbit && b.penerbit !== '-' ? ' · ' + esc(b.penerbit) : '') + '</small>' +
                  '<div class="buku-foot">' +
                    '<span class="badge ' + (Number(b.stok_tersedia) > 0 ? 'ok' : 'bad') + '">' + esc(b.stok_tersedia) + '/' + esc(b.stok_total) + '</span>' +
                    (b.ebook_url ? '<a class="btn sm primary" href="' + esc(b.ebook_url) + '" target="_blank" rel="noopener">Baca PDF ↗</a>' : '<span class="badge gray">Fisik</span>') +
                  '</div>' +
                '</div>' +
              '</article>';
            }).join('') + '</div>' : '<div class="card empty-state">Belum ada koleksi buku.</div>';
          } else {
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Buku</th><th>Peminjam</th><th>Tgl Pinjam</th><th>Tgl Kembali</th><th>Status</th>' + (isStaff ? '<th>Aksi</th>' : '') + '</tr></thead><tbody>' +
              (pinjam.length ? pinjam.map(function (pj) {
                return '<tr><td><b>' + esc(pj.buku_judul) + '</b></td><td>' + esc(pj.siswa_nama) + '</td><td>' + UI.tglIndo(pj.tgl_pinjam) + '</td><td>' + (pj.tgl_kembali ? UI.tglIndo(pj.tgl_kembali) : '-') + '</td>' +
                  '<td><span class="badge ' + (pj.status === 'Kembali' ? 'ok' : 'warn') + '">' + esc(pj.status) + '</span></td>' +
                  (isStaff ? '<td>' + (pj.status === 'Dipinjam' ? '<button class="btn sm primary" data-kmb="' + esc(pj.id) + '">Kembalikan</button>' : '-') + '</td>' : '') + '</tr>';
              }).join('') : '<tr><td colspan="6" class="empty-state">Belum ada transaksi peminjaman.</td></tr>') +
            '</tbody></table></div></div>';
            body.addEventListener('click', function (ev) {
              var kb = ev.target.closest('[data-kmb]'); if (!kb) return;
              T('perpus.kembalikan', { id: kb.getAttribute('data-kmb') }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
            });
          }

          var bb = root.querySelector('#btnAddBuku');
          if (bb) bb.onclick = function () {
            UI.modal('Tambah Buku / E-Book', '<form id="fBuku">' +
              '<div class="field"><label>Judul Buku</label><input name="judul" required></div>' +
              '<div class="grid-2"><div class="field"><label>Penulis</label><input name="penulis" required></div><div class="field"><label>Penerbit</label><input name="penerbit"></div></div>' +
              '<div class="grid-3"><div class="field"><label>ISBN</label><input name="isbn"></div><div class="field"><label>Kategori</label><select name="kategori"><option>Pelajaran</option><option>Fiksi</option><option>Sains & Teknologi</option><option>Agama</option><option>Referensi</option></select></div><div class="field"><label>Stok Fisik</label><input type="number" min="0" name="stok_total" value="5"></div></div>' +
              '<div class="field"><label>Tautan PDF E-Book / Google Drive (Thumbnail Hal. 1 Otomatis)</label><input name="ebook_url" id="inEbookUrl" placeholder="https://drive.google.com/file/d/.../view"></div>' +
              '<div class="field"><label>URL Thumbnail Kustom (opsional — kosongkan untuk otomatis dari Drive)</label><input name="thumbnail_url" placeholder="Otomatis terisi dari halaman 1 PDF Google Drive"></div>' +
              '<button class="btn primary" type="submit">Simpan Koleksi</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fBuku').onsubmit = function (e) {
                  e.preventDefault();
                  T('perpus.bukuSave', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };

          var bp = root.querySelector('#btnAddPinjam');
          if (bp) bp.onclick = function () {
            UI.modal('Catat Peminjaman Buku', '<form id="fPjm">' +
              '<div class="field"><label>Pilih Buku</label><select name="buku_id">' + buku.filter(function (b) { return Number(b.stok_tersedia) > 0; }).map(function (b) { return '<option value="' + esc(b.id) + '">' + esc(b.judul) + ' (sisa ' + b.stok_tersedia + ')</option>'; }).join('') + '</select></div>' +
              '<div class="field"><label>Peminjam (Siswa)</label><select name="siswa_id">' + siswa.map(function (s) { return '<option value="' + esc(s.id) + '">' + esc(s.nama + ' (' + s.kelas_nama + ')') + '</option>'; }).join('') + '</select></div>' +
              '<div class="grid-2"><div class="field"><label>Tgl Pinjam</label><input type="date" name="tgl_pinjam" value="' + new Date().toISOString().slice(0, 10) + '"></div><div class="field"><label>Catatan</label><input name="catatan"></div></div>' +
              '<button class="btn primary" type="submit">Catat Peminjaman</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPjm').onsubmit = function (e) {
                  e.preventDefault();
                  T('perpus.pinjamSave', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
        });
      });
    }
  });

  // 3. SARPRAS & ASET SEKOLAH (INVENTARIS QR, MAINTENANCE & MUTASI)
  Router.daftar('sarpras', {
    judul: 'Sarpras & Aset',
    muat: function () { return [['sarpras.asetList', {}], ['sarpras.logList', {}]]; },
    render: function (ctx) {
      var tab = (window.HST.srpTab = window.HST.srpTab || 'aset');
      var isStaff = Sesi.punyaPeran(['operator', 'admin', 'staf']);
      return Promise.all([Q('sarpras.asetList', {}), Q('sarpras.logList', {})]).then(function (h) {
        if (ctx.basi()) return;
        var aset = h[0] || [], logs = h[1] || [];

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Sarpras & Inventaris Aset</h1><p>Pendataan aset ber-QR per ruangan, riwayat maintenance, mutasi, hingga penghapusan aset.</p></div>' +
            (isStaff ? '<button class="btn primary" id="btnAddAset">' + ikon('plus', 18) + ' Tambah Aset</button>' : '') +
          '</div>' +
          '<div class="tabs">' +
            '<button class="tab-btn ' + (tab === 'aset' ? 'active' : '') + '" data-tab="aset">Daftar Aset (' + aset.length + ')</button>' +
            '<button class="tab-btn ' + (tab === 'log' ? 'active' : '') + '" data-tab="log">Riwayat Maintenance & Mutasi (' + logs.length + ')</button>' +
          '</div><div id="srpBody"></div>';

        ctx.nanti(function (root) {
          root.querySelectorAll('.tab-btn').forEach(function (tb) {
            tb.onclick = function () { window.HST.srpTab = tb.getAttribute('data-tab'); Router.tampilkan('muatUlang'); };
          });
          var body = root.querySelector('#srpBody');

          if (tab === 'aset') {
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Kode QR</th><th>Nama Aset</th><th>Lokasi</th><th>Kondisi</th><th>Jml</th><th>Status</th><th>Aksi</th></tr></thead><tbody>' +
              (aset.length ? aset.map(function (a) {
                return '<tr><td><code>' + esc(a.kode_qr) + '</code></td><td><b>' + esc(a.nama) + '</b><br><small style="color:var(--muted)">' + esc(a.kategori) + '</small></td><td>' + esc(a.lokasi) + '</td>' +
                  '<td><span class="badge ' + (a.kondisi === 'Baik' ? 'ok' : (a.kondisi === 'Rusak Ringan' ? 'warn' : 'bad')) + '">' + esc(a.kondisi) + '</span></td>' +
                  '<td>' + esc(a.jumlah) + '</td><td><span class="badge ' + (a.status === 'Aktif' ? 'info' : 'gray') + '">' + esc(a.status) + '</span></td>' +
                  '<td><div class="row"><button class="btn sm soft" data-qr="' + esc(a.id) + '">QR</button>' + (isStaff ? '<button class="btn sm" data-lg="' + esc(a.id) + '">Mutasi/Servis</button>' : '') + '</div></td></tr>';
              }).join('') : '<tr><td colspan="7" class="empty-state">Belum ada inventaris aset.</td></tr>') +
            '</tbody></table></div></div>';

            body.addEventListener('click', function (ev) {
              var qb = ev.target.closest('[data-qr]');
              if (qb) {
                var a = aset.filter(function (x) { return x.id === qb.getAttribute('data-qr'); })[0];
                if (!a) return;
                UI.modal('Label QR Aset: ' + a.nama,
                  '<div style="text-align:center;padding:16px">' + UI.qrSvg(a.kode_qr) + '<div style="margin-top:10px"><b>' + esc(a.nama) + '</b><br><code>' + esc(a.kode_qr) + '</code><br><small>' + esc(a.lokasi) + '</small></div></div>' +
                  '<div class="row no-print" style="justify-content:center"><button class="btn primary" onclick="window.print()">' + ikon('printer', 16) + ' Cetak Label</button></div>');
                return;
              }
              var lb = ev.target.closest('[data-lg]');
              if (lb) {
                var a2 = aset.filter(function (x) { return x.id === lb.getAttribute('data-lg'); })[0];
                UI.modal('Catat Maintenance / Mutasi: ' + a2.nama, '<form id="fLgSrp">' +
                  '<input type="hidden" name="aset_id" value="' + esc(a2.id) + '">' +
                  '<div class="grid-2"><div class="field"><label>Jenis Tindakan</label><select name="jenis"><option>Maintenance</option><option>Mutasi</option><option>Penghapusan</option></select></div>' +
                  '<div class="field"><label>Tanggal</label><input type="date" name="tanggal" value="' + new Date().toISOString().slice(0, 10) + '"></div></div>' +
                  '<div class="grid-2"><div class="field"><label>Lokasi Baru (bila Mutasi)</label><input name="lokasi_baru" placeholder="' + esc(a2.lokasi) + '"></div>' +
                  '<div class="field"><label>Kondisi Baru (opsional)</label><select name="kondisi_baru"><option value="">Tetap</option><option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option></select></div></div>' +
                  '<div class="field"><label>Keterangan</label><textarea name="keterangan" required></textarea></div>' +
                  '<button class="btn primary" type="submit">Simpan Riwayat</button></form>', {
                  onOpen: function (m, tutup) {
                    m.querySelector('#fLgSrp').onsubmit = function (e) {
                      e.preventDefault();
                      T('sarpras.logSave', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                    };
                  }
                });
              }
            });
          } else {
            body.innerHTML = '<div class="card"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Aset</th><th>Jenis</th><th>Keterangan</th><th>Petugas</th></tr></thead><tbody>' +
              (logs.length ? logs.map(function (l) {
                return '<tr><td>' + UI.tglIndo(l.tanggal) + '</td><td><b>' + esc(l.aset_nama) + '</b></td><td><span class="badge info">' + esc(l.jenis) + '</span></td><td>' + esc(l.keterangan) + '</td><td>' + esc(l.petugas_id) + '</td></tr>';
              }).join('') : '<tr><td colspan="5" class="empty-state">Belum ada riwayat aset.</td></tr>') +
            '</tbody></table></div></div>';
          }

          var ba = root.querySelector('#btnAddAset');
          if (ba) ba.onclick = function () {
            UI.modal('Tambah Aset Sarpras', '<form id="fAset">' +
              '<div class="field"><label>Nama Barang / Aset</label><input name="nama" required placeholder="Contoh: Proyektor Epson EB-X500"></div>' +
              '<div class="grid-3"><div class="field"><label>Kategori</label><select name="kategori"><option>Elektronik</option><option>Mebel</option><option>Lab & Praktik</option><option>Olahraga</option><option>Lainnya</option></select></div>' +
              '<div class="field"><label>Lokasi Ruangan</label><input name="lokasi" required placeholder="R.101 / Lab TIK"></div>' +
              '<div class="field"><label>Jumlah</label><input type="number" min="1" name="jumlah" value="1"></div></div>' +
              '<div class="grid-2"><div class="field"><label>Kondisi</label><select name="kondisi"><option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option></select></div>' +
              '<div class="field"><label>Kode QR (kosongkan = otomatis)</label><input name="kode_qr" placeholder="AST-..."></div></div>' +
              '<button class="btn primary" type="submit">Simpan Aset</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fAset').onsubmit = function (e) {
                  e.preventDefault();
                  T('sarpras.asetSave', Object.fromEntries(new FormData(e.target))).then(function (r) { UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };
        });
      });
    }
  });
})();
