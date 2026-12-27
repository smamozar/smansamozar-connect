/**
 * app.js — Bootstrap SmansaMozar Connect v2, Login 2 Pintu, Shell Responsif, PWA & Turbo2 Prefetch
 * SMAN 1 Mojosari
 */
(function () {
  'use strict';

  var installPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    installPrompt = e;
    var btn = document.getElementById('btnInstallPwa');
    if (btn) btn.hidden = false;
  });

  // 1. Registrasi Service Worker PWA (GitHub Pages)
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () { });
    });
  }

  // 2. Render Layar Login (2 Pintu: Google Workspace + Akun Lokal + Demo Instan)
  function renderLogin() {
    API.hangatkan('login');
    var root = document.getElementById('app');
    var demo = isDemoMode();
    root.innerHTML =
      '<div class="login-page">' +
        '<div class="login-card">' +
          '<section class="login-hero">' +
            '<div class="login-brand">' +
              '<img src="./assets/logo-sman1-mojosari.svg" alt="Logo SMAN 1 Mojosari">' +
              '<div><b>SmansaMozar Connect</b><span>SMAN 1 Mojosari</span></div>' +
            '</div>' +
            '<div class="login-hero-copy">' +
              '<h1>Satu Pintu Akademik, Kesiswaan & Pembelajaran</h1>' +
              '<p>Presensi cepat, jurnal mengajar, nilai & rapor ber-QR, poin tata tertib, ruang BK terpisah, serta portal orang tua dalam satu aplikasi PWA ringan.</p>' +
            '</div>' +
            '<div class="login-badges"><span>TA 2026/2027</span><span>Semester Ganjil</span><span>@sman1mojosari.sch.id</span></div>' +
          '</section>' +
          '<section class="login-form-box">' +
            '<h2>Masuk ke Aplikasi</h2>' +
            '<p class="sub">Pilih portal Siswa/Staf atau Portal Orang Tua (NISN & Tanggal Lahir).</p>' +
            '<div class="tabs" style="margin-bottom:12px">' +
              '<button type="button" class="tab-btn active" data-ltab="staf">Siswa & Staf</button>' +
              '<button type="button" class="tab-btn" data-ltab="ortu">Orang Tua / Wali</button>' +
            '</div>' +
            (demo ? '<div class="demo-banner">⚡ Mode Demo Interaktif Aktif — URL GAS belum diisi di <code>js/config.js</code>. Klik salah satu peran di bawah untuk langsung mencoba semua fitur!</div>' +
              '<div class="demo-roles">' + (window.DEMO_USERS || []).map(function (u) {
                return '<button type="button" class="demo-role-btn" data-demo="' + esc(u.id) + '">' + esc(u.label) + '</button>';
              }).join('') + '</div><div class="divider-txt">atau masuk manual</div>' : '') +
            '<div id="loginBoxStaf">' +
              '<div id="gBtnWrap" style="display:flex;justify-content:center"></div>' +
              '<form id="fLogin">' +
                '<div class="field"><label for="lgUser">NIS / NIP / Username</label><input id="lgUser" name="username" autocomplete="username" placeholder="Contoh: operator / NIS / NIP" required></div>' +
                '<div class="field"><label for="lgPass">Kata Sandi</label><input id="lgPass" name="password" type="password" autocomplete="current-password" placeholder="Masukkan kata sandi" required></div>' +
                '<button class="btn primary" style="width:100%" type="submit" id="btnLoginSubmit">Masuk Sekarang</button>' +
              '</form>' +
            '</div>' +
            '<div id="loginBoxOrtu" hidden>' +
              '<form id="fLoginOrtu">' +
                '<div class="field"><label for="lgNisn">NISN / NIS Putra-Putri</label><input id="lgNisn" name="nisn" placeholder="Contoh: 0091234501" required></div>' +
                '<div class="field"><label for="lgTgl">Tanggal Lahir Siswa</label><input id="lgTgl" name="tgl_lahir" type="date" required></div>' +
                '<button class="btn primary" style="width:100%" type="submit">Masuk Portal Orang Tua</button>' +
              '</form>' +
            '</div>' +
            '<p style="font-size:0.78rem;color:var(--muted);margin:0;text-align:center">Akun darurat Operator hanya untuk kondisi pemulihan. Data rahasia dilindungi Script Properties.</p>' +
          '</section>' +
        '</div>' +
      '</div>';

    // Tombol Google Workspace (jika Client ID disetel)
    if (!demo) {
      API.panggil('auth.config', {}, { diam: true }).then(function (cfg) {
        if (cfg && cfg.googleClientId && window.google && google.accounts && google.accounts.id) {
          google.accounts.id.initialize({
            client_id: cfg.googleClientId,
            callback: function (resp) {
              masukDengan({ action: 'auth.google', payload: { idToken: resp.credential } });
            }
          });
          google.accounts.id.renderButton(document.getElementById('gBtnWrap'), { theme: 'outline', size: 'large', shape: 'pill', width: 320 });
        }
      }).catch(function () { });
    }

    // Login cepat demo
    root.querySelectorAll('[data-demo]').forEach(function (b) {
      b.onclick = function () {
        masukDengan({ action: 'auth.login', payload: { username: 'demo', password: 'x', demoId: b.getAttribute('data-demo') } });
      };
    });

    // Tab Login Siswa/Staf vs Orang Tua
    root.querySelectorAll('[data-ltab]').forEach(function (tb) {
      tb.onclick = function () {
        root.querySelectorAll('[data-ltab]').forEach(function (x) { x.classList.remove('active'); });
        tb.classList.add('active');
        var isOrtu = tb.getAttribute('data-ltab') === 'ortu';
        root.querySelector('#loginBoxStaf').hidden = isOrtu;
        root.querySelector('#loginBoxOrtu').hidden = !isOrtu;
      };
    });

    // Submit form lokal
    document.getElementById('fLogin').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      masukDengan({ action: 'auth.login', payload: { username: fd.get('username'), password: fd.get('password') } });
    };

    // Submit form Portal Orang Tua (NISN + Tanggal Lahir Siswa)
    document.getElementById('fLoginOrtu').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      masukDengan({ action: 'auth.loginOrtu', payload: { nisn: fd.get('nisn'), tgl_lahir: fd.get('tgl_lahir') } });
    };
  }

  // Turbo2 §4.3: Login → Dashboard dalam 1 PANGGILAN (_sesudah)!
  function masukDengan(req) {
    Data.hapusSemua();
    var tujuan = 'dashboard';
    var muat = (Halaman[tujuan] && Halaman[tujuan].muat) ? Halaman[tujuan].muat({}) : [];
    T(req.action, req.payload, {
      lengkap: true,
      sesudah: [['auth.boot', {}]].concat(muat)
    }).then(function (res) {
      Sesi.simpan(res.data.token, res.data.me);
      var boot = res.sesudah && res.sesudah[0];
      if (boot && boot.ok) {
        Sesi.terapkanBoot(boot.data);
        // Isi cache SWR dari _sesudah (0 panggilan tambahan!)
        muat.forEach(function (q, i) {
          var r = res.sesudah[i + 1];
          if (r && r.ok) Data.c[Data.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
        });
        renderShell();
        Router.tampilkan();
        mulaiPrefetchPeran();
      } else {
        API.panggil('auth.boot', {}).then(function (b) {
          Sesi.terapkanBoot(b);
          renderShell();
          Router.tampilkan();
          mulaiPrefetchPeran();
        });
      }
      if (res.data.me && res.data.me.wajib_ganti_sandi) {
        UI.toast('Demi keamanan, silakan ganti kata sandi awal Anda di menu Profil.', 'bad');
        Router.pergi('profil');
      }
    }).catch(function (er) {
      UI.toast(er.message || 'Gagal masuk.', 'bad');
    });
  }

  // 3. Render App Shell (Sidebar Kiri + Topbar Pencarian + Area Halaman + Bottom Nav Mobile)
  function renderShell() {
    var b = Sesi.boot || {};
    var me = Sesi.me || {};
    var menu = b.menu || [];
    var badge = b.badge || {};
    var inisial = String(me.nama || 'S').split(' ').slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();

    var lastGrup = '';
    var navHtml = menu.map(function (m) {
      var hdr = '';
      if (m.grup && m.grup !== lastGrup) {
        lastGrup = m.grup;
        hdr = '<div class="sb-group">' + esc(m.grup) + '</div>';
      }
      var bdg = (m.id === 'poin' && badge.tatib > 0) ? '<span class="sb-badge">' + badge.tatib + '</span>'
        : ((m.id === 'laporan' && badge.laporan > 0) ? '<span class="sb-badge">' + badge.laporan + '</span>' : '');
      return hdr + '<a class="sb-link" href="#/' + esc(m.id) + '" data-nav="' + esc(m.id) + '">' + ikon(m.ikon, 19) + '<span>' + esc(m.label) + '</span>' + bdg + '</a>';
    }).join('');

    var bnItems = menu.slice(0, 5);
    var bnHtml = bnItems.map(function (m) {
      return '<a class="bn-link" href="#/' + esc(m.id) + '" data-nav="' + esc(m.id) + '">' + ikon(m.ikon, 20) + '<span>' + esc(m.label.split(' ')[0]) + '</span></a>';
    }).join('');

    document.getElementById('app').innerHTML =
      '<div class="shell">' +
        '<div class="sb-backdrop" id="sbBackdrop"></div>' +
        '<aside class="sidebar" id="mainSidebar" aria-label="Menu utama">' +
          '<div class="sb-brand">' +
            '<div class="sb-logo"><img src="./assets/logo-sman1-mojosari.svg" alt="Logo SMAN 1 Mojosari"></div>' +
            '<div><b>SmansaMozar</b><span>SMAN 1 Mojosari</span></div>' +
            '<button class="sb-close" type="button" id="btnCloseSb" aria-label="Tutup menu">' + ikon('x', 18) + '</button>' +
          '</div>' +
          '<nav class="sb-nav">' + navHtml + '</nav>' +
          '<div class="sb-profile">' +
            '<div class="avatar">' + esc(inisial) + '</div>' +
            '<div class="meta"><b>' + esc(me.nama || '-') + '</b><span>' + esc((b.labelPeran || [])[0] || '') + '</span></div>' +
            '<button class="btn sm" type="button" id="btnLogout" title="Keluar">' + ikon('logout', 16) + '</button>' +
          '</div>' +
        '</aside>' +
        '<div class="main-area">' +
          '<header class="topbar">' +
            '<button class="btn-menu-mob" type="button" id="btnOpenSb" aria-label="Buka semua menu">' + ikon('menu', 20) + '</button>' +
            '<div class="mobile-brand"><img src="./assets/logo-sman1-mojosari.svg" alt="Logo"><span>SmansaMozar</span></div>' +
            '<div class="search-box">' + ikon('search', 18) + '<input id="globalSearch" type="search" placeholder="Cari siswa, kelas, mapel, atau materi…" autocomplete="off"></div>' +
            '<div class="topbar-right">' +
              (isDemoMode() ? '<span class="chip-info chip-demo">Mode Demo</span>' : '<span class="chip-info hide-sm">TA ' + esc((b.branding && b.branding.tahunAjaran) || '2026/2027') + '</span>') +
              '<button class="btn sm soft" id="btnInstallPwa" type="button" hidden>' + ikon('smartphone', 16) + ' Pasang</button>' +
              '<a class="btn sm" href="#/profil" title="Profil & Ganti Sandi">' + ikon('user', 16) + '</a>' +
            '</div>' +
          '</header>' +
          '<main class="isi-wrap" id="page-root"></main>' +
        '</div>' +
        '<nav class="bottom-nav" aria-label="Menu bawah">' + bnHtml + '</nav>' +
      '</div>';

    document.getElementById('btnLogout').onclick = function () {
      Sesi.hapus();
      renderLogin();
    };
    var sb = document.getElementById('mainSidebar');
    var bd = document.getElementById('sbBackdrop');
    var toggleSb = function (buka) {
      if (sb) sb.classList.toggle('open', buka);
      if (bd) bd.classList.toggle('open', buka);
    };
    var bOpen = document.getElementById('btnOpenSb');
    var bClose = document.getElementById('btnCloseSb');
    if (bOpen) bOpen.onclick = function () { toggleSb(true); };
    if (bClose) bClose.onclick = function () { toggleSb(false); };
    if (bd) bd.onclick = function () { toggleSb(false); };
    if (sb) sb.addEventListener('click', function (e) {
      if (e.target.closest('.sb-link')) toggleSb(false);
    });
    var bi = document.getElementById('btnInstallPwa');
    if (bi) {
      if (installPrompt) bi.hidden = false;
      bi.onclick = function () {
        if (!installPrompt) return;
        installPrompt.prompt();
        installPrompt.userChoice.then(function () { bi.hidden = true; installPrompt = null; });
      };
    }

    // Pencarian global cepat (debounced)
    var gs = document.getElementById('globalSearch');
    if (gs) {
      gs.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        var q = gs.value.trim(); if (q.length < 2) return;
        Q('search.global', { q: q }).then(function (r) {
          var html = '';
          if (r.siswa && r.siswa.length) html += '<p><b>Siswa:</b></p>' + r.siswa.map(function (s) { return '<div class="lb-item" style="margin-bottom:6px"><b>' + esc(s.nama) + '</b> (NIS ' + esc(s.nis) + ')</div>'; }).join('');
          if (r.kelas && r.kelas.length) html += '<p><b>Kelas:</b> ' + r.kelas.map(function (k) { return esc(k.nama); }).join(', ') + '</p>';
          if (r.mapel && r.mapel.length) html += '<p><b>Mapel:</b> ' + r.mapel.map(function (m) { return esc(m.nama); }).join(', ') + '</p>';
          if (r.materi && r.materi.length) html += '<p><b>Materi:</b> ' + r.materi.map(function (m) { return esc(m.judul); }).join(', ') + '</p>';
          UI.modal('Hasil Pencarian: "' + q + '"', html || '<div class="empty-state">Tidak ditemukan hasil yang cocok.</div>');
        });
      });
    }
  }

  // Turbo2 §4.4: Prefetch per peran (idle) + per niat (mouseover/touchstart/focusin)
  function mulaiPrefetchPeran() {
    var menu = (Sesi.boot && Sesi.boot.menu) || [];
    var daftar = [];
    menu.slice(0, 5).forEach(function (m) {
      var d = Halaman[m.id];
      if (d && d.muat) daftar = daftar.concat(d.muat({}));
    });
    Data.prefetch(daftar, false);
  }

  var niatTerakhir = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"]');
      if (!a) return;
      var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0];
      var d = Halaman[id];
      if (!d || !d.muat || Date.now() - (niatTerakhir[id] || 0) < 30000) return;
      niatTerakhir[id] = Date.now();
      Data.prefetch(d.muat({}), true);
    }, { passive: true });
  });

  // Turbo2 §4.6: Polling adaptif ringan (hanya saat tab terlihat)
  var lastAktif = Date.now();
  ['mousemove', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, function () { lastAktif = Date.now(); }, { passive: true });
  });
  setInterval(function () {
    if (document.hidden || !Sesi.me || isDemoMode()) return;
    var diam = Date.now() - lastAktif > 120000;
    if (diam && Math.random() > 0.35) return;
    API.panggil('notif.inapp', {}, { diam: true }).catch(function () { });
  }, 60000);

  window.addEventListener('hashchange', function () {
    if (Sesi.me) Router.tampilkan();
  });

  // Bootstrap Awal — F5 TANPA MENUNGGU (Turbo2 §4.3)!
  window.App = { renderLogin: renderLogin };
  if (Sesi.pulihkan()) {
    var bootLama = Sesi.bootTersimpan();
    if (bootLama) {
      Sesi.terapkanBoot(bootLama);
      Data.pulihkanSesi();
      renderShell();
      Router.tampilkan(); // 0 ms menunggu!
      API.panggil('auth.boot', {}, { diam: true }).then(function (b) {
        if (hashData(b) !== hashData(bootLama)) {
          Sesi.terapkanBoot(b);
          renderShell();
          Router.segarkanDiam();
        }
        mulaiPrefetchPeran();
      }).catch(function (er) {
        if (er.code === 'AUTH_REQUIRED') Sesi.berakhir(er.message);
      });
    } else {
      API.panggil('auth.boot', {}).then(function (b) {
        Sesi.terapkanBoot(b);
        renderShell();
        Router.tampilkan();
        mulaiPrefetchPeran();
      }).catch(function () { renderLogin(); });
    }
  } else {
    renderLogin();
  }
})();
