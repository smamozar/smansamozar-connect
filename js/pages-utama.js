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

  // 2. PENGUMUMAN & KALENDER AKADEMIK
  Router.daftar('info', {
    judul: 'Pengumuman & Agenda',
    muat: function () { return [['pengumuman.list', {}], ['kalender.list', {}]]; },
    render: function (ctx) {
      return Promise.all([Q('pengumuman.list', {}), Q('kalender.list', {})]).then(function (h) {
        if (ctx.basi()) return;
        var pg = h[0] || [], kal = h[1] || [];
        var canAdd = Sesi.punyaPeran(['operator', 'admin', 'kepsek', 'wali_kelas', 'guru_bk', 'tim_tatib']);
        ctx.el.innerHTML =
          '<div class="page-h"><div><h1>Pengumuman & Kalender</h1><p>Informasi bertarget warga sekolah dan agenda akademik.</p></div>' +
            (canAdd ? '<div class="row"><button class="btn primary" id="btnAddPg">' + ikon('plus', 18) + ' Pengumuman</button><button class="btn soft" id="btnAddKal">' + ikon('calendar', 18) + ' Agenda</button></div>' : '') +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="card"><div class="card-h"><h3>Pengumuman Aktif</h3></div>' +
              (pg.length ? pg.map(function (x) {
                return '<div style="padding:12px 0;border-bottom:1px solid var(--line)">' +
                  '<div class="row" style="justify-content:space-between"><b>' + esc(x.judul) + '</b><span class="badge ' + (x.prioritas === 'tinggi' ? 'bad' : 'info') + '">' + esc(x.target || 'semua') + '</span></div>' +
                  '<p style="margin:6px 0;font-size:0.9rem">' + esc(x.isi) + '</p>' +
                  '<small style="color:var(--muted)">' + esc(x.penulis_id) + ' · ' + UI.tglIndo(x.tanggal) + '</small></div>';
              }).join('') : '<div class="empty-state">Belum ada pengumuman.</div>') +
            '</div>' +
            '<div class="card"><div class="card-h"><h3>Kalender Akademik</h3></div>' +
              (kal.length ? kal.map(function (k) {
                return '<div class="lb-item" style="margin-bottom:8px"><div class="lb-rank" style="background:var(--primary-soft);color:var(--primary);width:auto;padding:0 10px;border-radius:10px">' + esc(UI.tglIndo(k.tanggal_mulai)) + '</div>' +
                  '<div class="info"><b>' + esc(k.judul) + '</b><span>' + esc(k.kategori) + ' · ' + esc(k.keterangan || '') + '</span></div></div>';
              }).join('') : '<div class="empty-state">Belum ada agenda akademik.</div>') +
            '</div>' +
          '</div>';
      });
    },
    bind: function (el) {
      var b1 = el.querySelector('#btnAddPg');
      if (b1) b1.onclick = function () {
        UI.modal('Buat Pengumuman', '<form id="fPg">' +
          '<div class="field"><label>Judul</label><input name="judul" required></div>' +
          '<div class="field"><label>Isi Pengumuman</label><textarea name="isi" required></textarea></div>' +
          '<div class="grid-2"><div class="field"><label>Target</label><select name="target"><option value="semua">Semua Warga</option><option value="guru_mapel,wali_kelas">Guru</option><option value="siswa">Siswa</option><option value="ortu">Orang Tua</option></select></div>' +
          '<div class="field"><label>Prioritas</label><select name="prioritas"><option value="normal">Normal</option><option value="tinggi">Penting</option></select></div></div>' +
          '<button class="btn primary" type="submit">Publikasikan</button></form>', {
          onOpen: function (m, tutup) {
            m.querySelector('#fPg').onsubmit = function (e) {
              e.preventDefault();
              var fd = new FormData(e.target);
              T('pengumuman.save', Object.fromEntries(fd)).then(function (r) {
                UI.toast(r.pesan, 'ok'); tutup(); Router.muatUlang();
              }).catch(function (er) { UI.toast(er.message, 'bad'); });
            };
          }
        });
      };
      var b2 = el.querySelector('#btnAddKal');
      if (b2) b2.onclick = function () {
        UI.modal('Tambah Agenda Kalender', '<form id="fKal">' +
          '<div class="field"><label>Judul Kegiatan</label><input name="judul" required></div>' +
          '<div class="grid-2"><div class="field"><label>Mulai</label><input type="date" name="tanggal_mulai" required></div><div class="field"><label>Selesai</label><input type="date" name="tanggal_selesai"></div></div>' +
          '<div class="field"><label>Keterangan</label><input name="keterangan"></div>' +
          '<button class="btn primary" type="submit">Simpan Agenda</button></form>', {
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
    }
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
