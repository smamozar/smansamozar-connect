/**
 * pages-utama.js — Beranda/Dashboard per Peran (§7.5), Info & Agenda, CBT Tahap 4, Profil & Ganti Sandi
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 */
(function () {
  'use strict';

  function ctaPerPeran() {
    if (Sesi.punyaPeran(['kepsek'])) return { label: 'Pantau Hari Ini', nav: 'laporan' };
    if (Sesi.punyaPeran(['guru_mapel', 'wali_kelas'])) return { label: 'Isi Presensi', nav: 'presensi' };
    if (Sesi.punyaPeran(['siswa'])) return { label: 'Lihat Tugas', nav: 'materi' };
    if (Sesi.punyaPeran(['ortu'])) return { label: 'Lihat Kehadiran', nav: 'presensi' };
    if (Sesi.punyaPeran(['guru_bk'])) return { label: 'Buka Ruang BK', nav: 'bk' };
    if (Sesi.punyaPeran(['tim_tatib'])) return { label: 'Catat Tatib', nav: 'poin' };
    return { label: 'Kelola Sekolah', nav: 'master' };
  }

  // 1. DASHBOARD / BERANDA (PRD §7.5)
  Router.daftar('dashboard', {
    judul: 'Beranda',
    muat: function () { return [['dash.data', {}]]; },
    render: function (ctx) {
      return Q('dash.data', {}).then(function (d) {
        if (ctx.basi() || !d) return;
        var me = Sesi.me || {};
        var cta = ctaPerPeran();
        var sapa = (new Date().getHours() < 11 ? 'Selamat pagi' : (new Date().getHours() < 15 ? 'Selamat siang' : (new Date().getHours() < 18 ? 'Selamat sore' : 'Selamat malam')));
        var mon = d.monitoring;
        var isPimpinan = Sesi.punyaPeran(['operator', 'admin', 'kepsek']) && mon;

        var jadwalHtml = (d.jadwalBerikut || []).length
          ? d.jadwalBerikut.map(function (j) {
              return '<div class="lb-item"><div class="lb-rank" style="background:var(--primary-soft);color:var(--primary)">' + esc(j.jam_ke || '1') + '</div>' +
                '<div class="info"><b>' + esc(j.mapel_nama) + '</b><span>' + esc(j.hari) + ' · ' + esc(j.kelas_nama) + ' · ' + esc(j.ruang || '-') + '</span></div>' +
                '<span class="badge info">' + esc(j.jam_mulai || '07:00') + '</span></div>';
            }).join('')
          : '<div class="empty-state" style="padding:18px">Belum ada jadwal aktif untuk hari ini.</div>';

        var lbHtml = (d.leaderboardPrestasi || []).length
          ? d.leaderboardPrestasi.map(function (x, i) {
              return '<li class="lb-item"><span class="lb-rank">' + (i + 1) + '</span>' +
                '<div class="info"><b>' + esc(x.nama) + '</b><span>Kelas ' + esc(x.kelas) + '</span></div>' +
                '<span class="lb-pts">+' + esc(x.poin) + '</span></li>';
            }).join('')
          : '<li class="empty-state" style="padding:12px">Belum ada catatan prestasi.</li>';

        var infoHtml = (d.pengumuman || []).slice(0, 3).map(function (pg) {
          return '<div style="padding:10px 0;border-bottom:1px solid var(--line)">' +
            '<div class="row" style="justify-content:space-between"><b>' + esc(pg.judul) + '</b>' +
            (pg.prioritas === 'tinggi' ? '<span class="badge bad">Penting</span>' : '') + '</div>' +
            '<div style="color:var(--muted);font-size:0.82rem;margin-top:2px">' + esc((pg.isi || '').slice(0, 90)) + '…</div></div>';
        }).join('') || '<div class="empty-state" style="padding:12px">Belum ada pengumuman.</div>';

        ctx.el.innerHTML =
          '<div class="dash-grid">' +
            '<div class="dash-main">' +
              '<section class="hero-banner">' +
                '<div class="hero-copy">' +
                  '<div class="eyebrow">SMAN 1 Mojosari · TA ' + esc((Sesi.boot && Sesi.boot.branding.tahunAjaran) || '2026/2027') + ' · Semester ' + esc((Sesi.boot && Sesi.boot.branding.semester) || 'Ganjil') + '</div>' +
                  '<h1>' + sapa + ', ' + esc((me.nama || 'Warga Sekolah').split(',')[0]) + '!</h1>' +
                  '<p>Satu pintu akademik, kesiswaan, dan pembelajaran yang ringan & cepat di HP maupun laptop.</p>' +
                  '<button class="hero-cta" data-go="' + cta.nav + '">' + esc(cta.label) + ' ' + ikon('arrowRight', 18) + '</button>' +
                '</div>' +
                '<div class="hero-visual"><img src="./assets/logo-sman1-mojosari.svg" alt="Logo"></div>' +
              '</section>' +

              // Ubin Aksi Cepat (Build Your Skills mapping §7.5)
              '<div class="tiles-4">' +
                '<button class="tile blue" data-go="presensi"><div class="t-ic">' + ikon('check-square', 20) + '</div><b>Presensi</b><span>&lt; 2 menit per kelas</span></button>' +
                '<button class="tile green" data-go="materi"><div class="t-ic">' + ikon('book-open', 20) + '</div><b>Materi & Tugas</b><span>' + esc(d.ringkasan.totalTugas) + ' tugas aktif</span></button>' +
                '<button class="tile yellow" data-go="nilai"><div class="t-ic">' + ikon('award', 20) + '</div><b>Nilai & Rapor</b><span>Leger & cetak PDF</span></button>' +
                '<button class="tile pink" data-go="poin"><div class="t-ic">' + ikon('shield', 20) + '</div><b>Poin & Tatib</b><span>Prestasi & pembinaan</span></button>' +
              '</div>' +

              // Monitoring Pimpinan
              (isPimpinan ? (
                '<div class="card">' +
                  '<div class="card-h"><h3>Monitoring Hari Ini (Pimpinan)</h3><small>' + UI.tglIndo(d.tanggal) + '</small></div>' +
                  '<div class="stats-row">' +
                    '<div class="stat"><div class="lbl">Siswa Aktif</div><div class="val">' + d.ringkasan.totalSiswa + '</div></div>' +
                    '<div class="stat"><div class="lbl">Sesi Presensi</div><div class="val" style="color:var(--primary)">' + mon.sesiHariIni + '</div></div>' +
                    '<div class="stat"><div class="lbl">Jurnal Terisi</div><div class="val" style="color:var(--logo-green)">' + mon.jurnalHariIni + '</div></div>' +
                    '<div class="stat"><div class="lbl">Laporan Masuk</div><div class="val" style="color:var(--purple-ink)">' + mon.laporanMenunggu + '</div></div>' +
                  '</div>' +
                  (mon.jumlahKelasBelumIsi > 0 ? '<div class="alert warn" style="margin-top:12px;margin-bottom:0">Kelas belum isi presensi hari ini: <b>' + esc(mon.kelasBelumIsi.join(', ')) + '</b></div>' : '') +
                  (mon.jumlahGuruBelumLapor > 0 ? '<div class="alert info" style="margin-top:8px;margin-bottom:0">' + mon.jumlahGuruBelumLapor + ' guru belum kirim laporan bulanan. <a href="#/laporan" style="text-decoration:underline">Tinjau</a></div>' : '') +
                '</div>'
              ) : '') +

              // Jadwal Berikutnya (Continue Learning)
              '<div class="card">' +
                '<div class="card-h"><h3>Jadwal & Kegiatan Berikutnya</h3><a class="btn sm soft" href="#/jadwal">Semua Jadwal</a></div>' +
                '<div style="display:grid;gap:8px">' + jadwalHtml + '</div>' +
              '</div>' +

              // Tren Kehadiran Grafik SVG + Mapel Populer
              '<div class="grid-2">' +
                '<div class="card"><div class="card-h"><h3>Tren Kehadiran</h3><small>7 sesi terakhir</small></div>' + UI.barChartSvg(d.trenKehadiran, '#0B6BF2') + '</div>' +
                '<div class="card"><div class="card-h"><h3>Mata Pelajaran & Ekskul</h3></div>' +
                  '<div class="pill-list" style="margin-bottom:12px">' + (d.mapelPopuler || []).map(function (m) { return '<span class="pill-tag">' + esc(m.nama) + '</span>'; }).join('') + '</div>' +
                  '<div class="pill-list">' + (d.ekskulPopuler || []).map(function (e) { return '<span class="pill-tag" style="background:var(--pink-soft);border-color:transparent;color:#9C224E">★ ' + esc(e.nama) + '</span>'; }).join('') + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +

            // Panel Kanan
            '<aside class="dash-side">' +
              '<div class="card">' +
                '<div class="card-h"><h3>Target Kehadiran Bulan Ini</h3></div>' +
                '<div class="ring-box">' + UI.ringSvg(d.ringkasan.persenHadirBulan, 86, '#22AB3E') +
                  '<div class="meta"><b>' + d.ringkasan.persenHadirBulan + '% Hadir</b><span>Dari ' + d.ringkasan.totalKelas + ' kelas aktif & ' + d.ringkasan.totalJurnal + ' jurnal terisi.</span></div>' +
                '</div>' +
              '</div>' +

              '<div class="card">' +
                '<div class="card-h"><h3>Papan Prestasi</h3><small>Prestasi saja</small></div>' +
                '<ul class="lb-list">' + lbHtml + '</ul>' +
                '<p style="font-size:0.75rem;color:var(--muted);margin:10px 0 0">Sesuai kebijakan sekolah, pelanggaran tata tertib tidak pernah diperingkat.</p>' +
              '</div>' +

              '<div class="card">' +
                '<div class="card-h"><h3>Pengumuman & Agenda</h3><a class="btn sm soft" href="#/info">Lihat</a></div>' +
                infoHtml +
              '</div>' +
            '</aside>' +
          '</div>';
      });
    },
    bind: function (el) {
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-go]');
        if (b) Router.pergi(b.getAttribute('data-go'));
      });
    }
  });

  // 2. PENGUMUMAN & KALENDER AKADEMIK (Mini-Blog ala Facebook: Thumbnail Drive/Link, Komentar, Edit & Hapus)
  function linkifyText(txt) {
    return esc(txt || '').replace(/(https?:\/\/[^\s<]+)/gi, function (u) {
      return '<a href="' + u + '" target="_blank" rel="noopener">' + u + '</a>';
    });
  }

  function resolveThumbClient(tautan, teks, custom) {
    if (custom) return custom;
    var url = tautan || ((String(teks || '').match(/https?:\/\/[^\s<>"']+/i) || [])[0] || '');
    if (!url) return '';
    var gd = url.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([A-Za-z0-9_-]{15,})/) || url.match(/docs\.google\.com\/(?:document|spreadsheets|presentation)\/d\/([A-Za-z0-9_-]{15,})/);
    if (gd) return 'https://drive.google.com/thumbnail?id=' + gd[1] + '&sz=w800';
    var yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/);
    if (yt) return 'https://img.youtube.com/vi/' + yt[1] + '/hqdefault.jpg';
    if (/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url)) return url;
    return '';
  }

  function renderKomentarBlock(jenis, item) {
    var km = item.komentar || [];
    var isSuper = Sesi.punyaPeran(['operator', 'admin']);
    var meId = Sesi.me ? Sesi.me.id : '';
    return '<div class="post-comments">' +
      km.map(function (c) {
        var ini = String(c.penulis_nama || 'W').slice(0, 2).toUpperCase();
        var canDel = isSuper || (c.penulis_id && c.penulis_id === meId);
        return '<div class="cmt-item"><div class="cmt-av">' + esc(ini) + '</div>' +
          '<div class="cmt-bubble"><div class="row" style="justify-content:space-between"><div><b>' + esc(c.penulis_nama) + '</b><small>' + esc(c.waktu || '') + '</small></div>' +
          (canDel ? '<button type="button" class="btn sm" style="min-height:24px;padding:2px 7px;color:var(--logo-red)" data-delcmt="' + esc(jenis + '|' + item.id + '|' + c.id) + '" title="Hapus komentar">×</button>' : '') +
          '</div><div>' + linkifyText(c.isi) + '</div></div></div>';
      }).join('') +
      '<form class="cmt-form" data-cmtform="' + esc(jenis + '|' + item.id) + '">' +
        '<input type="text" name="isi" placeholder="Tulis komentar atau balasan…" required>' +
        '<button class="btn sm primary" type="submit">Kirim</button>' +
      '</form>' +
    '</div>';
  }

  Router.daftar('info', {
    judul: 'Pengumuman & Agenda',
    muat: function () { return [['pengumuman.list', {}], ['kalender.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('pengumuman.list', {}), Q('kalender.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var pg = h[0] || [], kal = h[1] || [];
        var canAddPg = Sesi.punyaPeran(['operator', 'admin', 'kepsek', 'wali_kelas', 'guru_bk', 'tim_tatib']);
        var canEditKal = Sesi.punyaPeran(['operator', 'admin', 'kepsek']);
        var isSuperOrKs = Sesi.punyaPeran(['operator', 'admin', 'kepsek']);
        var meNama = Sesi.me ? Sesi.me.nama : '';

        var pgHtml = pg.length ? pg.map(function (x) {
          var ini = String(x.penulis_id || 'SM').split(' ').slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();
          var link = x.tautan || ((String(x.isi || '').match(/https?:\/\/[^\s<>"']+/i) || [])[0] || '');
          var thumb = resolveThumbClient(link, x.isi, x.thumbnail_url);
          var canEdit = isSuperOrKs || (canAddPg && x.penulis_id === meNama);
          return '<article class="post-card">' +
            '<div class="post-head">' +
              '<div class="post-av">' + esc(ini) + '</div>' +
              '<div class="post-meta"><b>' + esc(x.penulis_id || 'Admin') + '</b><span>' + UI.tglIndo(x.tanggal) + ' · Target: ' + esc(x.target || 'semua') + '</span></div>' +
              (x.prioritas === 'tinggi' ? '<span class="badge bad">Penting</span>' : '<span class="badge info">Info</span>') +
              (canEdit ? '<div class="row" style="gap:4px"><button class="btn sm" data-edpg="' + esc(x.id) + '" title="Edit">' + ikon('edit', 14) + '</button><button class="btn sm" style="color:var(--logo-red)" data-delpg="' + esc(x.id) + '" title="Hapus">' + ikon('trash', 14) + '</button></div>' : '') +
            '</div>' +
            '<div class="post-body"><h3 class="post-title">' + esc(x.judul) + '</h3><p class="post-text">' + linkifyText(x.isi) + '</p></div>' +
            (link ? '<a class="post-media" href="' + esc(link) + '" target="_blank" rel="noopener">' +
              (thumb ? '<img src="' + esc(thumb) + '" alt="Pratinjau lampiran" onerror="this.style.display=\'none\'">' : '') +
              '<div class="post-media-cap"><span>🔗 Lampiran / Tautan Tersemat</span><span style="color:var(--primary)">Buka Tautan ↗</span></div></a>' : '') +
            '<div class="post-bar"><span>💬 ' + ((x.komentar || []).length) + ' Komentar</span><span>' + (x.berakhir ? 'Berlaku s.d. ' + UI.tglIndo(x.berakhir) : 'Pengumuman Aktif') + '</span></div>' +
            renderKomentarBlock('pengumuman', x) +
          '</article>';
        }).join('') : '<div class="card empty-state">Belum ada pengumuman.</div>';

        var kalHtml = kal.length ? kal.map(function (k) {
          var linkK = k.tautan || ((String(k.keterangan || '').match(/https?:\/\/[^\s<>"']+/i) || [])[0] || '');
          var thumbK = resolveThumbClient(linkK, k.keterangan, k.thumbnail_url);
          return '<article class="post-card">' +
            '<div class="post-head">' +
              '<div class="post-av" style="background:var(--primary-soft);color:var(--primary);border-radius:12px;font-size:0.75rem;width:auto;padding:0 10px">' + esc(UI.tglIndo(k.tanggal_mulai)) + '</div>' +
              '<div class="post-meta"><b>' + esc(k.judul) + '</b><span>' + esc(k.kategori) + (k.tanggal_selesai && k.tanggal_selesai !== k.tanggal_mulai ? ' · s.d. ' + UI.tglIndo(k.tanggal_selesai) : '') + '</span></div>' +
              (canEditKal ? '<div class="row" style="gap:4px"><button class="btn sm" data-edkal="' + esc(k.id) + '" title="Edit">' + ikon('edit', 14) + '</button><button class="btn sm" style="color:var(--logo-red)" data-delkal="' + esc(k.id) + '" title="Hapus">' + ikon('trash', 14) + '</button></div>' : '') +
            '</div>' +
            (k.keterangan ? '<div class="post-body"><p class="post-text">' + linkifyText(k.keterangan) + '</p></div>' : '') +
            (linkK ? '<a class="post-media" href="' + esc(linkK) + '" target="_blank" rel="noopener">' +
              (thumbK ? '<img src="' + esc(thumbK) + '" alt="Thumbnail agenda" onerror="this.style.display=\'none\'">' : '') +
              '<div class="post-media-cap"><span>📅 Tautan Agenda</span><span style="color:var(--primary)">Buka ↗</span></div></a>' : '') +
            '<div class="post-bar"><span>💬 ' + ((k.komentar || []).length) + ' Komentar</span><span>' + esc(k.kategori) + '</span></div>' +
            renderKomentarBlock('kalender', k) +
          '</article>';
        }).join('') : '<div class="card empty-state">Belum ada agenda akademik.</div>';

        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Pengumuman & Agenda Sekolah</h1><p>Feed informasi interaktif dengan pratinjau tautan/Drive serta diskusi komentar warga sekolah.</p></div>' +
            '<div class="row">' +
              (canAddPg ? '<button class="btn primary" id="btnAddPg">' + ikon('plus', 18) + ' Buat Pengumuman</button>' : '') +
              (canEditKal ? '<button class="btn soft" id="btnAddKal">' + ikon('calendar', 18) + ' Tambah Agenda</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="feed-layout">' +
            '<div><h3 style="margin:0 0 12px">Feed Pengumuman</h3><div class="feed-list">' + pgHtml + '</div></div>' +
            '<div><h3 style="margin:0 0 12px">Agenda & Kalender Akademik</h3><div class="feed-list">' + kalHtml + '</div></div>' +
          '</div>';

        ctx.nanti(function (root) {
          var openPgModal = function (x) {
            UI.modal(x ? 'Edit Pengumuman' : 'Buat Pengumuman', '<form id="fPg">' +
              (x ? '<input type="hidden" name="id" value="' + esc(x.id) + '">' : '') +
              '<div class="field"><label>Judul</label><input name="judul" value="' + esc(x ? x.judul : '') + '" required></div>' +
              '<div class="field"><label>Isi Pengumuman</label><textarea name="isi" required>' + esc(x ? x.isi : '') + '</textarea></div>' +
              '<div class="field"><label>Tautan Lampiran / Google Drive / YouTube (opsional, thumbnail otomatis)</label><input name="tautan" value="' + esc(x ? (x.tautan || '') : '') + '" placeholder="https://drive.google.com/file/d/.../view"></div>' +
              '<div class="field"><label>URL Thumbnail Kustom (opsional)</label><input name="thumbnail_url" value="' + esc(x ? (x.thumbnail_url || '') : '') + '" placeholder="Kosongkan untuk otomatis dari Google Drive / YouTube"></div>' +
              '<div class="grid-3"><div class="field"><label>Target</label><select name="target"><option value="semua" ' + (!x || x.target === 'semua' ? 'selected' : '') + '>Semua Warga</option><option value="guru_mapel,wali_kelas" ' + (x && x.target === 'guru_mapel,wali_kelas' ? 'selected' : '') + '>Guru</option><option value="siswa" ' + (x && x.target === 'siswa' ? 'selected' : '') + '>Siswa</option><option value="ortu" ' + (x && x.target === 'ortu' ? 'selected' : '') + '>Orang Tua</option></select></div>' +
              '<div class="field"><label>Prioritas</label><select name="prioritas"><option value="normal" ' + (!x || x.prioritas === 'normal' ? 'selected' : '') + '>Normal</option><option value="tinggi" ' + (x && x.prioritas === 'tinggi' ? 'selected' : '') + '>Penting</option></select></div>' +
              '<div class="field"><label>Berlaku s.d.</label><input type="date" name="berakhir" value="' + esc(x ? (x.berakhir || '') : '') + '"></div></div>' +
              '<button class="btn primary" type="submit">' + (x ? 'Simpan Perubahan' : 'Publikasikan') + '</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fPg').onsubmit = function (e) {
                  e.preventDefault();
                  T('pengumuman.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };

          var openKalModal = function (k) {
            UI.modal(k ? 'Edit Agenda Kalender' : 'Tambah Agenda Kalender', '<form id="fKal">' +
              (k ? '<input type="hidden" name="id" value="' + esc(k.id) + '">' : '') +
              '<div class="field"><label>Judul Kegiatan</label><input name="judul" value="' + esc(k ? k.judul : '') + '" required></div>' +
              '<div class="grid-3"><div class="field"><label>Kategori</label><select name="kategori"><option ' + (!k || k.kategori === 'Akademik' ? 'selected' : '') + '>Akademik</option><option ' + (k && k.kategori === 'Kesiswaan' ? 'selected' : '') + '>Kesiswaan</option><option ' + (k && k.kategori === 'Libur' ? 'selected' : '') + '>Libur</option></select></div>' +
              '<div class="field"><label>Mulai</label><input type="date" name="tanggal_mulai" value="' + esc(k ? k.tanggal_mulai : '') + '" required></div>' +
              '<div class="field"><label>Selesai</label><input type="date" name="tanggal_selesai" value="' + esc(k ? (k.tanggal_selesai || '') : '') + '"></div></div>' +
              '<div class="field"><label>Keterangan</label><textarea name="keterangan">' + esc(k ? (k.keterangan || '') : '') + '</textarea></div>' +
              '<div class="field"><label>Tautan / Google Drive (opsional)</label><input name="tautan" value="' + esc(k ? (k.tautan || '') : '') + '" placeholder="https://drive.google.com/..."></div>' +
              '<button class="btn primary" type="submit">' + (k ? 'Simpan Perubahan' : 'Simpan Agenda') + '</button></form>', {
              onOpen: function (m, tutup) {
                m.querySelector('#fKal').onsubmit = function (e) {
                  e.preventDefault();
                  T('kalender.save', Object.fromEntries(new FormData(e.target))).then(function (r) {
                    UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
                  }).catch(function (er) { UI.toast(er.message, 'bad'); });
                };
              }
            });
          };

          var b1 = root.querySelector('#btnAddPg'); if (b1) b1.onclick = function () { openPgModal(null); };
          var b2 = root.querySelector('#btnAddKal'); if (b2) b2.onclick = function () { openKalModal(null); };

          root.addEventListener('click', function (ev) {
            var ep = ev.target.closest('[data-edpg]');
            if (ep) { openPgModal(pg.filter(function (x) { return x.id === ep.getAttribute('data-edpg'); })[0]); return; }
            var dp = ev.target.closest('[data-delpg]');
            if (dp) {
              if (!confirm('Hapus pengumuman ini?')) return;
              T('pengumuman.delete', { id: dp.getAttribute('data-delpg') }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
              return;
            }
            var ek = ev.target.closest('[data-edkal]');
            if (ek) { openKalModal(kal.filter(function (x) { return x.id === ek.getAttribute('data-edkal'); })[0]); return; }
            var dk = ev.target.closest('[data-delkal]');
            if (dk) {
              if (!confirm('Hapus agenda ini?')) return;
              T('kalender.delete', { id: dk.getAttribute('data-delkal') }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
              return;
            }
            var dc = ev.target.closest('[data-delcmt]');
            if (dc) {
              var pr = dc.getAttribute('data-delcmt').split('|');
              T('info.komentarDelete', { jenis: pr[0], id: pr[1], komentar_id: pr[2] }).then(function (r) { UI.toast(r.pesan, 'ok'); Router.muatUlang(); }).catch(function (er) { UI.toast(er.message, 'bad'); });
            }
          });

          root.addEventListener('submit', function (ev) {
            var cf = ev.target.closest('[data-cmtform]');
            if (!cf) return;
            ev.preventDefault();
            var pr = cf.getAttribute('data-cmtform').split('|');
            var inp = cf.querySelector('input[name="isi"]');
            T('info.komentarSave', { jenis: pr[0], id: pr[1], isi: inp.value }).then(function (r) {
              UI.toast(r.pesan, 'ok'); Router.muatUlang();
            }).catch(function (er) { UI.toast(er.message, 'bad'); });
          });
        });
      });
    }
  });
  });

  // 3. UJIAN CBT (TAHAP 4 — SUPABASE BRIDGE PLACEHOLDER)
  Router.daftar('cbt', {
    judul: 'Ujian CBT (Tahap 4)',
    muat: function () { return [['sistem.cbtStatus', {}]]; },
    render: function (ctx) {
      return Q('sistem.cbtStatus', {}).then(function (d) {
        if (ctx.basi()) return;
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Ujian Online (CBT)</h1><p>Modul Tahap 4 berbasis Supabase (terintegrasi satu pintu dengan SmansaMozar Connect).</p></div><span class="badge ' + (d.supabaseSiap ? 'ok' : 'warn') + '">' + (d.supabaseSiap ? 'Supabase Terhubung' : esc(d.status)) + '</span></div>' +
          '<div class="card">' +
            '<div class="alert info">Modul CBT dirancang terpisah menggunakan <b>Supabase + Row Level Security</b> agar kuat menampung ~1.500 siswa ujian serentak tanpa membebani kuota Google Apps Script.</div>' +
            '<h3 style="margin:0 0 10px">Cakupan Fitur Tahap 4 (sesuai PRD)</h3>' +
            '<ul style="margin:0;padding-left:20px;display:grid;gap:6px">' +
              (d.fitur || []).map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') +
            '</ul>' +
            '<p style="margin-top:16px;color:var(--muted);font-size:0.88rem">Operator dapat mengisi <code>SUPABASE_URL</code> dan <code>SUPABASE_ANON_KEY</code> lewat menu <b>Sistem, Rahasia & Migrasi</b> saat Tahap 4 siap diluncurkan.</p>' +
          '</div>';
      });
    }
  });

  // 4. PROFIL & GANTI SANDI
  Router.daftar('profil', {
    judul: 'Profil Saya',
    render: function (ctx) {
      var me = Sesi.me || {};
      ctx.el.innerHTML =
        '<div class="page-h"><div><h1>Profil & Keamanan Akun</h1><p>Informasi akun aktif dan pengaturan kata sandi.</p></div></div>' +
        '<div class="grid-2">' +
          '<div class="card"><h3>Identitas Akun</h3>' +
            '<p><b>Nama:</b> ' + esc(me.nama) + '</p>' +
            '<p><b>Email:</b> ' + esc(me.email || '-') + '</p>' +
            '<p><b>Username:</b> ' + esc(me.username || '-') + '</p>' +
            '<p><b>Peran:</b> ' + esc((me.peran || []).join(', ')) + '</p>' +
          '</div>' +
          '<div class="card"><h3>Ganti Kata Sandi</h3>' +
            '<form id="fPass">' +
              '<div class="field"><label>Kata Sandi Lama</label><input type="password" name="sandiLama" required></div>' +
              '<div class="field"><label>Kata Sandi Baru (min. 8 karakter)</label><input type="password" name="sandiBaru" minlength="8" required></div>' +
              '<button class="btn primary" type="submit">Simpan Sandi Baru</button>' +
            '</form>' +
          '</div>' +
        '</div>';
    },
    bind: function (el) {
      var f = el.querySelector('#fPass');
      if (f) f.onsubmit = function (e) {
        e.preventDefault();
        T('auth.gantiSandi', Object.fromEntries(new FormData(f))).then(function (r) {
          if (r.token) Sesi.simpanToken(r.token);
          UI.toast(r.pesan || 'Kata sandi diperbarui.', 'ok');
          f.reset();
        }).catch(function (er) { UI.toast(er.message, 'bad'); });
      };
    }
  });
})();
