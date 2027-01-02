/**
 * core.js — Mesin Performa Turbo2 Frontend (API, Data SWR, Batcher, Prefetch, Sesi, Router, UI)
 * SmansaMozar Connect v2 · SMAN 1 Mojosari
 * Standar: gas-scale-turbo2 §4 + gas-pro-api
 */

(function () {
  'use strict';

  var CFG = window.APP_CONFIG || {};
  function isDemoMode() {
    return !!CFG.USE_MOCK || !CFG.GAS_API_URL || CFG.GAS_API_URL.indexOf('TEMPEL_URL') === 0;
  }
  window.isDemoMode = isDemoMode;

  function debounce(fn, ms) {
    var t;
    return function () {
      var a = arguments, s = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(s, a); }, ms);
    };
  }
  window.debounce = debounce;

  function hashData(d) {
    var s = JSON.stringify(d || ''), h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return h;
  }
  window.hashData = hashData;

  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  window.esc = esc;

  // Daftar aksi BACA (aman diulang & digabung batch)
  var BACA = {};
  ('auth.config auth.boot dash.data search.global user.list guru.list siswa.list siswa.detail ' +
   'ortu.list kelas.list mapel.list jadwal.list penugasan.list presensi.list jurnal.list ' +
   'materi.list tugas.list ekskul.list projek.list nilai.list nilai.rekapMapel leger.get rapor.get ' +
   'poin.kategoriList poin.list tatib.list pembinaan.list bk.konselingList bk.programList ' +
   'bk.ringkasanWali ortu.anak laporan.list pengumuman.list kalender.list notif.inapp ' +
   'sistem.pengaturanGet sistem.rahasiaStatus sistem.logList sistem.cbtStatus migrasi.pindai ' +
   'tp.list tp.promesData perangkat.list'
  ).split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; });

  function ApiError(code, message, fields) {
    this.code = code || 'SERVER';
    this.message = message || 'Terjadi kesalahan.';
    this.fields = fields || null;
  }
  ApiError.prototype = Object.create(Error.prototype);
  window.ApiError = ApiError;

  // Bilah progres atas
  var _muatN = 0;
  var Muat = {
    mulai: function () {
      _muatN++;
      var el = document.getElementById('topbar-progres');
      if (el) el.hidden = false;
    },
    selesai: function () {
      _muatN = Math.max(0, _muatN - 1);
      if (_muatN === 0) {
        var el = document.getElementById('topbar-progres');
        if (el) el.hidden = true;
      }
    }
  };
  window.Muat = Muat;

  // ==================== API CLIENT (POST text/plain bebas CORS) ====================
  var API = {
    token: '', putus: false, lastMs: 0, versiServer: '',
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this;
      var req = { action: action, token: this.token, payload: Object.assign({}, payload || {}) };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      if (!o.diam) Muat.mulai();
      return this._kirim(req, o, 0).then(function (res) {
        if (!o.diam) Muat.selesai();
        if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) self.lastMs = res.ms;
        if (res.v) self.versiServer = res.v;
        if (res.nq > 0) kurasNotif();
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login' && action !== 'auth.google') {
            Sesi.berakhir(er.message);
          }
          throw new ApiError(er.code, er.message, er.fields);
        }
        if (!BACA[action] && action !== 'batch' && action !== 'auth.login' && action !== 'auth.google') {
          Data.setelahTulis(o.sesudah, res.sesudah);
        }
        return o.lengkap ? res : res.data;
      }, function (err) {
        if (!o.diam) Muat.selesai();
        throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
      });
    },
    _kirim: function (req, o, coba) {
      var self = this;
      // Mode Demo / Fallback instan
      if (isDemoMode() && window.DEMO_API) {
        return window.DEMO_API.handle(req);
      }
      var ctrl = window.AbortController ? new AbortController() : null;
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // WAJIB tanpa preflight OPTIONS
        body: JSON.stringify(req),
        redirect: 'follow',
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        clearTimeout(batas);
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (t) {
        try { return JSON.parse(t); }
        catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses "Siapa saja".'); }
      }).then(function (res) {
        self.putus = false;
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) {
          return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        }
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (bolehUlang && coba < 2) {
          return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        }
        self.putus = true;
        throw new ApiError('JARINGAN', err && err.name === 'AbortError'
          ? 'Server tidak merespons (batas waktu). Coba lagi.'
          : 'Tidak dapat terhubung ke server.');
      });
    },
    hangatkan: function (lingkup) {
      if (isDemoMode()) return;
      try {
        var k = 'warm_' + lingkup, t = +sessionStorage.getItem(k) || 0;
        if (Date.now() - t < 240000) return;
        sessionStorage.setItem(k, Date.now());
        fetch(CFG.GAS_API_URL + '?w=' + encodeURIComponent(lingkup), { mode: 'no-cors' }).catch(function () { });
      } catch (e) { }
    }
  };
  var kurasNotif = debounce(function () { API.panggil('notif.kuras', {}, { diam: true }).catch(function () { }); }, 600);
  window.API = API;

  // ==================== DATA LAYER (SWR + Dedupe + Epoch + Batcher + Prefetch) ====================
  var Data = {
    c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (a, p, o) {
      o = o || {};
      var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      if (e && !o.paksa && !e.tulis) {
        if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false);
    },
    _jaringan: function (a, p, k, latar) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k]) Router.segarkanDiam();
        return d;
      }, function (er) {
        delete self.inflight[k];
        if (latar) return null;
        throw er;
      });
      this.inflight[k] = pr;
      return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) {
          self.antre = [];
          setTimeout(function () { self._kirimAntre(); }, 0);
        }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        if (paket.length === 1) {
          var j = paket[0];
          API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal);
          continue;
        }
        (function (paket) {
          API.panggil('batch', {
            calls: paket.map(function (j) { return { action: j.a, payload: j.p }; })
          }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else {
                if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message);
                j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message));
              }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++;
      var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) {
        var q = minta && minta[i];
        if (r && r.ok && q) {
          self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) };
        }
      });
      this.simpanSesi();
    },
    hapusSemua: function () {
      this.c = {}; this.inflight = {}; this.epoch++;
      try { sessionStorage.removeItem('swr_' + Sesi.uid); } catch (e) { }
    },
    prefetch: function (daftar, segera) {
      var self = this;
      var f = function () {
        (daftar || []).forEach(function (x) {
          var k = self.kunci(x[0], x[1]);
          if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true);
        });
      };
      if (segera) f();
      else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2200 });
      else setTimeout(f, 700);
    },
    simpanSesi: debounce(function () {
      if (!Sesi.uid) return;
      try {
        var o = {};
        Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30)
          .forEach(function (k) { o[k] = Data.c[k]; });
        sessionStorage.setItem('swr_' + Sesi.uid, JSON.stringify(o));
      } catch (e) { }
    }, 800),
    pulihkanSesi: function () {
      if (!Sesi.uid) return;
      try {
        var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid) || '{}');
        Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; });
      } catch (e) { }
    }
  };
  window.Data = Data;
  window.Q = function (a, p, o) { return Data.ambil(a, p, o); };
  window.T = function (a, p, o) { return API.panggil(a, p, o); };

  // ==================== SESI (sessionStorage per tab — aman & F5 0-wait!) ====================
  var Sesi = {
    uid: '', me: null, boot: null,
    simpan: function (token, me) {
      API.token = token;
      this.me = me;
      this.uid = me ? me.id : '';
      try {
        sessionStorage.setItem('sm_tok', token);
        sessionStorage.setItem('sm_me', JSON.stringify(me));
      } catch (e) { }
    },
    simpanToken: function (token) {
      API.token = token;
      try { sessionStorage.setItem('sm_tok', token); } catch (e) { }
    },
    terapkanBoot: function (b) {
      this.boot = b;
      this.me = b.me;
      this.uid = b.me ? b.me.id : this.uid;
      try { sessionStorage.setItem('boot_' + this.uid, JSON.stringify(b)); } catch (e) { }
    },
    bootTersimpan: function () {
      if (!this.uid) return null;
      try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid) || 'null'); } catch (e) { return null; }
    },
    pulihkan: function () {
      try {
        var t = sessionStorage.getItem('sm_tok') || '';
        var m = JSON.parse(sessionStorage.getItem('sm_me') || 'null');
        if (t && m) { API.token = t; this.me = m; this.uid = m.id; return true; }
      } catch (e) { }
      return false;
    },
    hapus: function () {
      var oldUid = this.uid;
      Data.hapusSemua();
      API.token = ''; this.me = null; this.boot = null; this.uid = '';
      window.HST = {};
      try {
        sessionStorage.removeItem('sm_tok');
        sessionStorage.removeItem('sm_me');
        if (oldUid) sessionStorage.removeItem('boot_' + oldUid);
      } catch (e) { }
    },
    berakhir: function (pesan) {
      this.hapus();
      UI.toast(pesan || 'Sesi berakhir. Silakan masuk kembali.', 'bad');
      if (window.App && window.App.renderLogin) window.App.renderLogin();
    },
    punyaPeran: function (list) {
      if (!this.me || !this.me.peran) return false;
      var r = Array.isArray(this.me.peran) ? this.me.peran : String(this.me.peran).split(',');
      return list.some(function (x) { return r.indexOf(x) > -1; });
    }
  };
  window.Sesi = Sesi;

  // ==================== ROUTER INSTAN (seq guard + 90ms delayed skeleton + segarkanDiam) ====================
  window.HST = {};
  var Halaman = {};
  var Router = {
    aktif: 'dashboard', q: {}, seq: 0,
    daftar: function (id, def) { Halaman[id] = def; },
    get: function (id) { return Halaman[id]; },
    pergi: function (id, q) {
      var qs = '';
      if (q && Object.keys(q).length) {
        qs = '?' + Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&');
      }
      location.hash = '#/' + id + qs;
    },
    parseHash: function () {
      var raw = (location.hash || '#/dashboard').replace(/^#\/?/, '');
      var parts = raw.split('?');
      var id = parts[0] || 'dashboard';
      var q = {};
      if (parts[1]) {
        parts[1].split('&').forEach(function (kv) {
          var p = kv.split('=');
          if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
        });
      }
      return { id: id, q: q };
    },
    tampilkan: function (mode) {
      var target = this.parseHash();
      if (!Halaman[target.id]) target.id = 'dashboard';
      this.aktif = target.id;
      this.q = target.q;
      var def = Halaman[target.id];
      var mySeq = ++this.seq;
      var wadah = document.getElementById('page-root');
      if (!wadah) return;

      // Update menu aktif
      document.querySelectorAll('.sb-link, .bn-link').forEach(function (el) {
        el.classList.toggle('active', el.getAttribute('data-nav') === target.id);
      });

      var prevScroll = mode === 'diam' ? window.scrollY : 0;
      var tempEl = document.createElement('div');
      tempEl.className = 'isi-hal';
      var nantis = [];
      var ctx = {
        el: tempEl,
        q: target.q,
        basi: function () { return mySeq !== Router.seq; },
        nanti: function (fn) { nantis.push(fn); }
      };

      // Skeleton hanya bila render > 90 ms (data cache tampil tanpa kedip!)
      var selesai = false;
      var skelTimer = null;
      if (mode === 'muatUlang' && wadah.firstChild) {
        wadah.firstChild.classList.add('memuat-ulang');
      } else if (mode !== 'diam') {
        skelTimer = setTimeout(function () {
          if (!selesai && !ctx.basi()) {
            wadah.innerHTML = '<div class="skel-grid"><div class="skel" style="height:120px"></div><div class="skel" style="height:88px"></div><div class="skel" style="height:200px"></div></div>';
          }
        }, 90);
      }

      Data.dipakai = {};
      Promise.resolve(def.render(ctx)).then(function () {
        selesai = true;
        if (skelTimer) clearTimeout(skelTimer);
        if (ctx.basi()) return;
        wadah.innerHTML = '';
        wadah.appendChild(tempEl);
        if (def.bind) def.bind(tempEl, ctx);
        nantis.forEach(function (fn) { try { fn(tempEl); } catch (e) { console.error(e); } });
        if (mode === 'diam') window.scrollTo(0, prevScroll);
        else if (mode !== 'muatUlang') window.scrollTo(0, 0);
      }).catch(function (err) {
        selesai = true;
        if (skelTimer) clearTimeout(skelTimer);
        if (ctx.basi()) return;
        wadah.innerHTML = '<div class="card empty-state"><div style="color:var(--logo-red)">' + ikon('x', 32) + '</div><b>Gagal memuat halaman</b><p>' + esc(err && err.message || 'Terjadi gangguan.') + '</p><button class="btn primary" onclick="Router.tampilkan()">Coba Lagi</button></div>';
      });
    },
    segarkanDiam: debounce(function () { Router.tampilkan('diam'); }, 120),
    muatUlang: function () { Router.tampilkan('muatUlang'); }
  };
  window.Router = Router;
  window.Halaman = Halaman;

  // ==================== UI HELPERS, GRAFIK SVG & CSV ====================
  var UI = {
    toast: function (msg, jenis) {
      var root = document.getElementById('toast-root');
      if (!root) return;
      var el = document.createElement('div');
      el.className = 'toast ' + (jenis || '');
      el.textContent = msg;
      root.appendChild(el);
      setTimeout(function () { el.remove(); }, 3200);
    },
    modal: function (judul, bodyHtml, o) {
      o = o || {};
      var root = document.getElementById('modal-root');
      var wrap = document.createElement('div');
      wrap.className = 'modal-bg';
      wrap.innerHTML = '<div class="modal-box ' + (o.wide ? 'wide' : '') + '" role="dialog" aria-modal="true">' +
        '<div class="modal-h"><h3>' + esc(judul) + '</h3>' +
        '<button class="btn sm" type="button" data-close>' + ikon('x', 16) + '</button></div>' +
        '<div class="modal-b">' + bodyHtml + '</div></div>';
      var tutup = function () { wrap.remove(); };
      wrap.querySelector('[data-close]').onclick = tutup;
      wrap.addEventListener('click', function (e) { if (e.target === wrap) tutup(); });
      root.innerHTML = '';
      root.appendChild(wrap);
      if (o.onOpen) o.onOpen(wrap, tutup);
      return tutup;
    },
    tutupModal: function () {
      var root = document.getElementById('modal-root');
      if (root) root.innerHTML = '';
    },
    ringSvg: function (persen, size, color) {
      size = size || 84; color = color || '#0B6BF2';
      var r = 34, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, Number(persen) || 0));
      var off = c - (p / 100) * c;
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 84 84">' +
        '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="#DCEEFF" stroke-width="9"/>' +
        '<circle cx="42" cy="42" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '" transform="rotate(-90 42 42)"/>' +
        '<text x="42" y="47" text-anchor="middle" font-size="16" font-weight="800" fill="#0F1B3D">' + p + '%</text></svg>';
    },
    barChartSvg: function (items, color) {
      color = color || '#0B6BF2';
      if (!items || !items.length) return '<div class="empty-state" style="padding:18px">Belum ada data grafik.</div>';
      var w = 320, h = 130, pad = 24, bw = Math.max(16, Math.floor((w - pad * 2) / items.length) - 8);
      var bars = items.map(function (it, i) {
        var val = Math.max(0, Math.min(100, Number(it.persen || it.val || 0)));
        var bh = Math.round((val / 100) * (h - 42));
        var x = pad + i * (bw + 8);
        var y = h - 22 - bh;
        return '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="6" fill="' + color + '" opacity="0.88"/>' +
          '<text x="' + (x + bw / 2) + '" y="' + (y - 4) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#0F1B3D">' + val + '%</text>' +
          '<text x="' + (x + bw / 2) + '" y="' + (h - 6) + '" text-anchor="middle" font-size="9" fill="#52607A">' + esc(it.tgl || it.label || '') + '</text>';
      }).join('');
      return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:auto;display:block">' + bars + '</svg>';
    },
    qrSvg: function (kode) {
      // QR visual deterministik berbasis kode HMAC untuk pratinjau/cetak
      var cells = 15, size = 105, cs = size / cells, seed = Math.abs(hashData(kode));
      var rects = '';
      for (var y = 0; y < cells; y++) {
        for (var x = 0; x < cells; x++) {
          var finder = (x < 4 && y < 4) || (x >= cells - 4 && y < 4) || (x < 4 && y >= cells - 4);
          var bit = finder
            ? ((x === 0 || x === 3 || x === cells - 1 || x === cells - 4 || y === 0 || y === 3 || y === cells - 1 || y === cells - 4) || ((x === 1 || x === 2 || x === cells - 2 || x === cells - 3) && (y === 1 || y === 2 || y === cells - 2 || y === cells - 3)))
            : (((seed + x * 31 + y * 17 + x * y * 7) % 3) === 0);
          if (bit) rects += '<rect x="' + (x * cs) + '" y="' + (y * cs) + '" width="' + cs + '" height="' + cs + '" fill="#0F1B3D"/>';
        }
      }
      return '<svg width="96" height="96" viewBox="0 0 ' + size + ' ' + size + '" style="background:#fff;padding:4px;border:1px solid #DCE7F5;border-radius:8px">' + rects + '</svg>';
    },
    parseCsv: function (text) {
      var lines = String(text || '').replace(/\r/g, '').split('\n').filter(function (l) { return l.trim() !== ''; });
      if (lines.length < 2) return [];
      var sep = lines[0].indexOf(';') > -1 ? ';' : ',';
      var headers = lines[0].split(sep).map(function (h) { return h.trim().replace(/^"|"$/g, ''); });
      return lines.slice(1).map(function (line) {
        var vals = line.split(sep).map(function (v) { return v.trim().replace(/^"|"$/g, ''); });
        var o = {};
        headers.forEach(function (h, i) { o[h] = vals[i] !== undefined ? vals[i] : ''; });
        return o;
      });
    },
    exportCsv: function (filename, headers, rows) {
      var csv = [headers.join(',')].concat(rows.map(function (r) {
        return headers.map(function (h) {
          var v = String(r[h] === undefined || r[h] === null ? '' : r[h]).replace(/"/g, '""');
          return '"' + v + '"';
        }).join(',');
      })).join('\n');
      var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
    },
    tglIndo: function (s) {
      if (!s) return '-';
      var p = String(s).slice(0, 10).split('-');
      if (p.length !== 3) return s;
      var bln = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
      return p[2] + ' ' + (bln[Number(p[1]) - 1] || p[1]) + ' ' + p[0];
    },
    uploadDrive: function (file, folder) {
      if (!file) return Promise.resolve(null);
      if (file.size > 5 * 1024 * 1024) {
        return Promise.reject(new ApiError('VALIDATION', 'Ukuran berkas maksimal 5 MB.'));
      }
      return new Promise(function (resolve, reject) {
        var rd = new FileReader();
        rd.onload = function () {
          var b64 = String(rd.result || '').split(',')[1] || '';
          T('sistem.uploadFile', {
            nama: file.name,
            mime: file.type || 'application/octet-stream',
            base64: b64,
            folder: folder || 'foto'
          }).then(resolve, reject);
        };
        rd.onerror = function () { reject(new ApiError('JARINGAN', 'Gagal membaca berkas.')); };
        rd.readAsDataURL(file);
      });
    }
  };
  window.UI = UI;
})();
