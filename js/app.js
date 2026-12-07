/* ==========================================================================
   app.js — Pengendali SPA Zero-Latency TB. Kian Jaya (12 Menu + 6 Tab Setelan)
   0ms Client-Side Router • Optimistic UI • Multi-Satuan • Parallel Bills •
   Thermal 58/80mm • Tagihan 1-Bukti • WA Fonnte & CRM • QR HMAC • Migrasi DB
   ========================================================================== */
(function (global) {
  'use strict';

  const Store = global.ApiStore;
  const Printer = global.StrukPrinter;

  // ------------------------------------------------------------------------
  // STATE UI LOKAL (Filter, Tab Aktif & Preferensi Perangkat)
  // ------------------------------------------------------------------------
  const UI = {
    page: 'beranda',
    stokTab: 'masuk',          // masuk | keluar | opname | supplier
    piutangTab: 'piutang',     // piutang | titipan | tagihan
    pelangganTab: 'master',    // master | crm
    absensiTab: 'absensi',     // absensi | gaji
    settingsTab: 'toko',       // toko | akses | pengingat | karyawan | migrasi | cadangan
    dropdownKey: 'opsi_kategori',

    // Filter halaman
    barangQ: '',
    barangKat: '',
    barangStok: '',
    barangLok: '',
    selectedBarangIds: {},

    posQ: '',
    posKat: 'SEMUA',
    selectedUnitByBarang: {},  // { [BarangID]: { satuan, isi, harga } }
    mobileCartOpen: false,

    riwayatQ: '',
    riwayatStatus: 'SEMUA',
    riwayatMetode: '',
    riwayatTglDari: '',
    riwayatTglSampai: '',

    kendaraanFilter: 'SEMUA',
    kendaraanQ: '',
    selectedKendaraanId: '',

    migrasiSourceUrl: '',
    migrasiResult: null,
    deferredInstallPrompt: null
  };

  // ------------------------------------------------------------------------
  // IKON SVG RINGKAS & KONSISTEN (ui-ux-pro-max: tanpa emoji acak di navigasi)
  // ------------------------------------------------------------------------
  const ICONS = {
    beranda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>',
    barang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
    kasir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M6 16h12"/></svg>',
    riwayat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    pelanggan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    stok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    pengeluaran: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>',
    piutang: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    kendaraan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
    absensi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    persetujuan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
    pengaturan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    lainnya: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="5" cy="12" r="1.5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>'
  };

  const MENU_DEFS = [
    { id: 'beranda', label: 'Beranda', group: 'MENU', icon: ICONS.beranda },
    { id: 'barang', label: 'Barang', group: 'MENU', icon: ICONS.barang },
    { id: 'kasir', label: 'Kasir', group: 'MENU', icon: ICONS.kasir },
    { id: 'riwayat', label: 'Riwayat', group: 'MENU', icon: ICONS.riwayat, perm: 'perm_riwayat_lihat' },
    { id: 'pelanggan', label: 'Pelanggan', group: 'LAINNYA', icon: ICONS.pelanggan },
    { id: 'stok', label: 'Stok', group: 'LAINNYA', icon: ICONS.stok },
    { id: 'pengeluaran', label: 'Pengeluaran', group: 'LAINNYA', icon: ICONS.pengeluaran },
    { id: 'piutang', label: 'Piutang & Titipan', group: 'LAINNYA', icon: ICONS.piutang },
    { id: 'kendaraan', label: 'Kendaraan', group: 'LAINNYA', icon: ICONS.kendaraan, perm: 'perm_kendaraan_lihat' },
    { id: 'absensi', label: 'Absensi & Gaji', group: 'LAINNYA', icon: ICONS.absensi },
    { id: 'persetujuan', label: 'Persetujuan', group: 'LAINNYA', icon: ICONS.persetujuan, adminOnly: true },
    { id: 'pengaturan', label: 'Pengaturan', group: 'LAINNYA', icon: ICONS.pengaturan, adminOnly: true }
  ];

  // ------------------------------------------------------------------------
  // HELPER FORMAT & DOM
  // ------------------------------------------------------------------------
  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function rp(n) {
    return 'Rp ' + Math.round(Number(n || 0)).toLocaleString('id-ID');
  }

  function num(n) {
    return Number(n || 0).toLocaleString('id-ID');
  }

  function toNum(v) {
    if (typeof v === 'number') return isNaN(v) ? 0 : v;
    const n = Number(String(v || '').replace(/[^\d.-]/g, ''));
    return isNaN(n) ? 0 : n;
  }

  function fmtDate(iso) {
    if (!iso) return '-';
    const s = String(iso);
    const d = s.slice(0, 10).split('-');
    if (d.length !== 3) return s;
    const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return `${d[2]} ${bln[Math.max(0, Number(d[1]) - 1)] || d[1]} ${d[0]}`;
  }

  function fmtDateTime(iso) {
    if (!iso) return '-';
    const s = String(iso);
    const jam = s.indexOf('T') > -1 ? s.split('T')[1].slice(0, 5) : s.slice(11, 16);
    return fmtDate(s) + (jam ? ' • ' + jam : '');
  }

  function todayStr() {
    const d = new Date();
    const pad = (x) => String(x).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function parseJsonList(raw, fallback) {
    try {
      const arr = typeof raw === 'string' ? JSON.parse(raw || '[]') : raw;
      return Array.isArray(arr) ? arr : (fallback || []);
    } catch (e) {
      return fallback || [];
    }
  }

  function getUnitsForBarang(b) {
    const base = { satuan: b.Satuan || 'Pcs', isi: 1, harga: toNum(b.HargaJual) };
    const extras = parseJsonList(b.Konversi, []).map(u => ({
      satuan: u.satuan || u.Satuan || 'Pak',
      isi: toNum(u.isi || u.Isi || 1),
      harga: toNum(u.harga || u.Harga || Math.round(toNum(b.HargaJual) * toNum(u.isi || 1)))
    })).filter(u => u.satuan && u.isi > 0);
    return [base].concat(extras);
  }

  function toast(msg, type) {
    const stack = $('toast-stack');
    if (!stack) return;
    const item = document.createElement('div');
    item.className = 'toast-item ' + (type || 'info');
    item.innerHTML = `<span>${esc(msg)}</span>`;
    stack.appendChild(item);
    setTimeout(() => { item.remove(); }, 3400);
  }

  function openModal(title, bodyHtml, footHtml, large) {
    const root = $('modal-root');
    root.hidden = false;
    root.innerHTML = `
      <div class="modal-backdrop" id="active-modal-backdrop">
        <div class="modal-box ${large ? 'lg' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
          <div class="modal-head">
            <h3>${esc(title)}</h3>
            <button type="button" class="icon-btn" onclick="App.closeModal()" aria-label="Tutup dialog">✕</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}
        </div>
      </div>
    `;
    $('active-modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'active-modal-backdrop') closeModal();
    });
  }

  function closeModal() {
    const root = $('modal-root');
    root.hidden = true;
    root.innerHTML = '';
  }

  function exportCsv(filename, headers, rows2d) {
    const csv = [headers].concat(rows2d).map(row =>
      row.map(v => `"${String(v === undefined || v === null ? '' : v).replace(/"/g, '""')}"`).join(',')
    ).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function isAdmin() {
    return !!(Store.session && Store.session.user && (Store.session.user.Role === 'Admin' || Store.session.user.isAdmin));
  }

  function canAccessMenu(def) {
    if (def.adminOnly && !isAdmin()) return false;
    if (def.perm && !isAdmin()) {
      const s = (Store.data && Store.data.pengaturan) || {};
      if (s[def.perm] === '0') return false;
    }
    return true;
  }

  // Pertahankan posisi scroll tab & pusatkan tab aktif (PRD 5.15)
  function centerActiveTab() {
    requestAnimationFrame(() => {
      document.querySelectorAll('.tab-bar .tab-btn.active').forEach(btn => {
        const bar = btn.parentElement;
        if (!bar) return;
        const targetScroll = btn.offsetLeft - (bar.clientWidth / 2) + (btn.clientWidth / 2);
        bar.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
      });
    });
  }

  // ------------------------------------------------------------------------
  // ROUTER SPA 0ms (Anti-Reload, 100% Aman di Iframe & PWA)
  // ------------------------------------------------------------------------
  function navigateTo(pageId, opts) {
    opts = opts || {};
    if (pageId !== 'lainnya') {
      const def = MENU_DEFS.find(m => m.id === pageId);
      if (def && !canAccessMenu(def)) {
        toast('Akses dibatasi untuk peran Anda.', 'warning');
        return;
      }
    }
    UI.page = pageId;
    UI.mobileCartOpen = false;
    if (opts.stokFilter !== undefined) UI.barangStok = opts.stokFilter;
    if (opts.stokTab) UI.stokTab = opts.stokTab;
    if (opts.piutangTab) UI.piutangTab = opts.piutangTab;
    if (opts.settingsTab) UI.settingsTab = opts.settingsTab;

    renderChrome();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // ------------------------------------------------------------------------
  // RENDER CHROME (Sidebar, Topbar, Sync Pill, Mobile Bottom Nav)
  // ------------------------------------------------------------------------
  function renderChrome() {
    if (!Store.session || !Store.data) return;
    const u = Store.session.user;
    const s = Store.data.pengaturan || {};
    const storeName = s.toko_nama || 'TB. Kian Jaya';
    const initials = String(u.Nama || 'AT').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();

    $('sidebar-store-name').textContent = storeName;
    $('topbar-store-name').textContent = storeName;
    $('sidebar-avatar').textContent = initials;
    $('topbar-avatar').textContent = initials;
    $('sidebar-user-name').textContent = u.Nama;
    $('sidebar-user-role').textContent = isAdmin() ? 'Administrator (Owner)' : 'Karyawan Kasir';
    $('topbar-role').textContent = isAdmin() ? 'ADMIN TOKO (OWNER)' : 'KASIR COUNTER';

    const hm = new Date().toTimeString().slice(0, 5);
    const isSore = hm >= (s.shift_sore || '15:00');
    $('topbar-shift').textContent = isSore
      ? `Shift Sore (${s.shift_sore || '15:00'}–${s.shift_selesai || '21:00'})`
      : `Shift Pagi (${s.shift_pagi || '07:00'}–${s.shift_sore || '15:00'})`;

    const curDef = MENU_DEFS.find(m => m.id === UI.page);
    $('topbar-page-title').textContent = UI.page === 'lainnya' ? 'Pusat Operasional' : (curDef ? curDef.label : 'Beranda');

    // Status Sinkronisasi & Offline Banner
    const pill = $('sync-status-pill');
    const pillTxt = $('sync-status-text');
    const banner = $('offline-banner');
    const qLen = Store.queue.length;

    if (!Store.isOnline) {
      pill.className = 'sync-pill offline';
      pillTxt.textContent = qLen > 0 ? `Offline (${qLen} antrean)` : 'Mode Offline';
      banner.hidden = false;
      $('offline-banner-text').textContent = `⚡ Mode Offline Aktif — ${qLen} transaksi/perubahan tersimpan aman di perangkat dan akan disinkronkan otomatis saat online.`;
    } else if (Store.isDemoMode) {
      pill.className = 'sync-pill syncing';
      pillTxt.textContent = 'Mode Lokal / Pratinjau';
      banner.hidden = true;
    } else if (qLen > 0) {
      pill.className = 'sync-pill syncing';
      pillTxt.textContent = `Menyinkronkan (${qLen})...`;
      banner.hidden = false;
      $('offline-banner-text').textContent = `🔄 Mengirim ${qLen} antrean offline ke Google Sheets...`;
    } else {
      pill.className = 'sync-pill';
      pillTxt.textContent = 'Tersinkron';
      banner.hidden = true;
    }

    // Hitung badge persetujuan & pengingat
    const pendingAcc = (Store.data.persetujuan || []).filter(x => x.Status === 'Menunggu').length;
    const dueReminders = getDueReminders().length;
    $('notif-bell-dot').hidden = (pendingAcc + dueReminders) === 0;

    // Sidebar Menu Render
    let navHtml = '';
    let lastGroup = '';
    MENU_DEFS.filter(canAccessMenu).forEach(m => {
      if (m.group !== lastGroup) {
        navHtml += `<div class="nav-group-label">${m.group}</div>`;
        lastGroup = m.group;
      }
      const badge = (m.id === 'persetujuan' && pendingAcc > 0)
        ? `<span class="nav-badge">${pendingAcc}</span>` : '';
      navHtml += `
        <button type="button" class="nav-btn ${UI.page === m.id ? 'active' : ''}" onclick="App.navigateTo('${m.id}')" title="${esc(m.label)}">
          ${m.icon}
          <span class="nav-label">${esc(m.label)}</span>
          ${badge}
        </button>
      `;
    });
    $('sidebar-nav').innerHTML = navHtml;

    // Mobile Bottom Pill Nav (5 Items)
    const mobItems = [
      { id: 'beranda', label: 'Beranda', icon: ICONS.beranda },
      { id: 'barang', label: 'Barang', icon: ICONS.barang },
      { id: 'kasir', label: 'Kasir', icon: ICONS.kasir },
      { id: 'riwayat', label: 'Riwayat', icon: ICONS.riwayat },
      { id: 'lainnya', label: 'Lainnya', icon: ICONS.lainnya }
    ];
    const inPrimary4 = ['beranda', 'barang', 'kasir', 'riwayat'].indexOf(UI.page) > -1;
    $('mobile-bottom-nav').innerHTML = mobItems.map(it => {
      const act = it.id === UI.page || (it.id === 'lainnya' && !inPrimary4);
      return `
        <button type="button" class="mob-nav-item ${act ? 'active' : ''}" onclick="App.navigateTo('${it.id}')">
          ${it.icon}
          <span>${it.label}</span>
        </button>
      `;
    }).join('');
  }

  function getDueReminders() {
    const d = Store.data || {};
    const batas = toNum((d.pengaturan && d.pengaturan.pengingat_hari_sebelum) || 14);
    const nowMs = Date.now();
    return (d.jadwalPengingat || []).filter(j => {
      if (j.Status !== 'Aktif') return false;
      const t = Date.parse(j.JatuhTempo || '');
      if (isNaN(t)) return false;
      return Math.ceil((t - nowMs) / 86400000) <= batas;
    });
  }

  // ------------------------------------------------------------------------
  // DISPATCHER VIEW UTAMA
  // ------------------------------------------------------------------------
  function renderCurrentView() {
    const vc = $('view-container');
    if (!vc || !Store.data) return;
    vc.classList.toggle('flush-pos', UI.page === 'kasir');

    switch (UI.page) {
      case 'beranda':     vc.innerHTML = viewBeranda(); break;
      case 'barang':      vc.innerHTML = viewBarang(); break;
      case 'kasir':       vc.innerHTML = viewKasir(); break;
      case 'riwayat':     vc.innerHTML = viewRiwayat(); break;
      case 'pelanggan':   vc.innerHTML = viewPelanggan(); break;
      case 'stok':        vc.innerHTML = viewStok(); centerActiveTab(); break;
      case 'pengeluaran': vc.innerHTML = viewPengeluaran(); break;
      case 'piutang':     vc.innerHTML = viewPiutang(); centerActiveTab(); break;
      case 'kendaraan':   vc.innerHTML = viewKendaraan(); break;
      case 'absensi':     vc.innerHTML = viewAbsensi(); centerActiveTab(); break;
      case 'persetujuan': vc.innerHTML = viewPersetujuan(); break;
      case 'pengaturan':  vc.innerHTML = viewPengaturan(); centerActiveTab(); updateLiveStrukPreview(); break;
      case 'lainnya':     vc.innerHTML = viewPusatOperasional(); break;
      default:            vc.innerHTML = viewBeranda();
    }
  }

  // ========================================================================
  // VIEW 1: BERANDA DASHBOARD (screen (01).png)
  // ========================================================================
  function viewBeranda() {
    const d = Store.data;
    const today = todayStr();
    const txToday = (d.transaksi || []).filter(t => String(t.Tanggal || '').startsWith(today) && t.Status !== 'Batal');
    const omsetToday = txToday.reduce((a, t) => a + toNum(t.Total), 0);
    const piutangAktif = (d.piutang || []).filter(p => p.Status !== 'Lunas' && p.Status !== 'Batal');
    const totalPiutang = piutangAktif.reduce((a, p) => a + toNum(p.Sisa), 0);

    const lowStock = (d.barang || []).filter(b => toNum(b.Stok) <= toNum(b.StokMin));
    const habisCount = lowStock.filter(b => toNum(b.Stok) <= 0).length;
    const menipisCount = lowStock.length - habisCount;

    const pendingAcc = (d.persetujuan || []).filter(p => p.Status === 'Menunggu');
    const kndMap = {};
    (d.kendaraan || []).forEach(k => { kndMap[k.ID] = k; });
    const reminders = (d.jadwalPengingat || []).filter(j => j.Status === 'Aktif').slice(0, 4);
    const recentTx = (d.transaksi || []).slice().sort((a, b) => String(b.Tanggal).localeCompare(String(a.Tanggal))).slice(0, 6);

    return `
      ${isAdmin() && pendingAcc.length > 0 ? `
        <div class="admin-alert-bar">
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            <span class="badge badge-warning">ADMIN ONLY</span>
            <span><b>${pendingAcc.length} permintaan perubahan/opname</b> menunggu persetujuan Admin</span>
          </div>
          <button type="button" class="btn btn-sm" style="background:#fff;color:#0F172A;" onclick="App.navigateTo('persetujuan')">Tinjau Sekarang &rarr;</button>
        </div>
      ` : ''}

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">Total Penjualan Hari Ini</span><span class="kpi-icon">${ICONS.pengeluaran}</span></div>
          <div class="kpi-value tnum">${rp(omsetToday)}</div>
          <div class="kpi-sub"><span class="text-success fw-600">${txToday.length} transaksi aktif</span><span>Rata-rata ${rp(txToday.length ? omsetToday / txToday.length : 0)}</span></div>
        </div>
        <div class="kpi-card clickable" onclick="App.navigateTo('riwayat')">
          <div class="kpi-top"><span class="kpi-label">Jumlah Transaksi</span><span class="kpi-icon">${ICONS.riwayat}</span></div>
          <div class="kpi-value tnum">${txToday.length} <small style="font-size:15px;font-weight:600;color:var(--text-muted);">Nota</small></div>
          <div class="kpi-sub"><span>Total arsip: ${(d.transaksi || []).length} nota</span><span class="text-primary-blue fw-600">Riwayat &rarr;</span></div>
        </div>
        <div class="kpi-card clickable" onclick="App.navigateTo('piutang')">
          <div class="kpi-top"><span class="kpi-label">Piutang Belum Lunas</span><span class="kpi-icon" style="background:var(--danger-bg);color:var(--danger);">${ICONS.piutang}</span></div>
          <div class="kpi-value tnum">${rp(totalPiutang)}</div>
          <div class="kpi-sub"><span class="badge badge-danger">${piutangAktif.length} Nota Tempo</span><span>Klik kelola piutang</span></div>
        </div>
        <div class="kpi-card clickable ${lowStock.length ? 'alert-border' : ''}" onclick="App.navigateTo('barang', { stokFilter: 'MENIPIS_HABIS' })" title="Klik untuk membuka Barang dengan filter stok menipis">
          <div class="kpi-top"><span class="kpi-label">Stok Menipis (Klik Filter)</span><span class="kpi-icon" style="background:var(--warning-bg);color:var(--warning);">${ICONS.barang}</span></div>
          <div class="kpi-value tnum">${lowStock.length} <small style="font-size:15px;font-weight:600;color:var(--text-muted);">Material</small></div>
          <div class="kpi-sub">
            <span><span class="badge badge-danger">${habisCount} Habis</span> <span class="badge badge-warning">${menipisCount} Menipis</span></span>
            <span class="text-primary-blue fw-600">&rarr;</span>
          </div>
        </div>
      </div>

      <div class="grid-2col" style="margin-bottom:18px;">
        <div class="card">
          <div class="card-head">
            <div><h3>Barang Stok Menipis</h3><p>Material di bawah batas minimum gudang</p></div>
            <button type="button" class="btn btn-sm" onclick="App.navigateTo('barang', { stokFilter: 'MENIPIS_HABIS' })">Lihat Semua (${lowStock.length})</button>
          </div>
          ${lowStock.length === 0 ? `<p class="text-muted">Seluruh stok material berada di atas batas aman.</p>` : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${lowStock.slice(0, 4).map(b => {
                const st = toNum(b.Stok), mn = Math.max(1, toNum(b.StokMin));
                const pct = Math.min(100, Math.max(4, Math.round((st / mn) * 100)));
                const habis = st <= 0;
                return `
                  <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:var(--r-md);background:var(--bg-elevated);">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <div><b>${esc(b.Nama)}</b> <small class="text-muted">${esc(b.Kode)}</small></div>
                      <span class="badge ${habis ? 'badge-danger' : 'badge-warning'}">${habis ? 'Habis Total' : 'Menipis'}</span>
                    </div>
                    <div style="font-size:12.5px;color:var(--text-secondary);margin-top:3px;" class="tnum">
                      Sisa <b>${num(st)} ${esc(b.Satuan)}</b> (Batas Min: ${num(b.StokMin)} ${esc(b.Satuan)})
                    </div>
                    <div class="stock-bar" style="max-width:none;"><i style="width:${habis ? 0 : pct}%;background:${habis ? 'var(--danger)' : '#D97706'};"></i></div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
          <div style="margin-top:14px;display:flex;justify-content:flex-end;">
            <button type="button" class="btn btn-primary btn-sm" onclick="App.navigateTo('stok', { stokTab: 'masuk' })">+ Catat Stok Masuk</button>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Pengingat Pajak &amp; Servis Armada</h3><p>Jadwal Pajak STNK, KIR &amp; Ganti Oli</p></div>
            <button type="button" class="btn btn-sm" onclick="App.navigateTo('kendaraan')">Kelola Armada</button>
          </div>
          ${reminders.length === 0 ? `<p class="text-muted">Belum ada jadwal pengingat pajak atau servis aktif.</p>` : `
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${reminders.map(j => {
                const k = kndMap[j.KendaraanID] || {};
                const days = Math.ceil((Date.parse(j.JatuhTempo) - Date.now()) / 86400000);
                const cls = days <= 7 ? 'badge-danger' : (days <= 21 ? 'badge-warning' : 'badge-success');
                return `
                  <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:var(--r-md);display:flex;justify-content:space-between;align-items:center;gap:10px;">
                    <div>
                      <div class="fw-600">${esc(k.Nama || j.KendaraanID)} <small class="text-muted">• ${esc(k.NoPolisi || '-')}</small></div>
                      <div style="font-size:12.5px;color:var(--text-secondary);">${esc(j.Judul)} — <b>${fmtDate(j.JatuhTempo)}</b></div>
                    </div>
                    <span class="badge ${cls}">${isNaN(days) ? '-' : (days < 0 ? 'Lewat ' + Math.abs(days) + ' hr' : days + ' Hari Lagi')}</span>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>
      </div>

      <div class="table-card">
        <div style="padding:16px 18px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;border-bottom:1px solid var(--border-subtle);">
          <div><h3 style="font-size:17px;">Transaksi Terbaru</h3><small class="text-muted">Klik nomor transaksi untuk membuka detail &amp; cetak struk</small></div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-sm" onclick="App.navigateTo('riwayat')">Lihat Semua Riwayat</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="App.navigateTo('kasir')">+ Buka Kasir</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>No. Transaksi</th><th>Waktu</th><th>Pelanggan</th><th>Kasir</th><th class="text-right">Total Belanja</th><th>Metode</th><th>Status</th><th class="text-right">Aksi</th></tr>
            </thead>
            <tbody>
              ${recentTx.length === 0 ? `<tr><td colspan="8" class="text-center text-muted">Belum ada transaksi.</td></tr>` : recentTx.map(t => `
                <tr>
                  <td><button type="button" class="tx-link" onclick="App.openReceiptModal('${esc(t.No)}')">#${esc(t.No)}</button></td>
                  <td>${fmtDateTime(t.Tanggal)}</td>
                  <td class="fw-600">${esc(t.Pelanggan)}</td>
                  <td>${esc(t.Kasir)}</td>
                  <td class="text-right fw-700 tnum">${rp(t.Total)}</td>
                  <td><span class="badge badge-neutral">${esc(t.Metode)}</span></td>
                  <td>${renderTxStatusBadge(t.Status)}</td>
                  <td class="text-right">
                    <button type="button" class="btn btn-sm" onclick="App.openReceiptModal('${esc(t.No)}')">Nota / Cetak</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderTxStatusBadge(st) {
    if (st === 'Selesai') return '<span class="badge badge-success">● Selesai</span>';
    if (st === 'Piutang') return '<span class="badge badge-warning">● Piutang Tempo</span>';
    if (st === 'Menunggu Persetujuan') return '<span class="badge badge-warning">● Menunggu Acc</span>';
    if (st === 'Batal') return '<span class="badge badge-danger">● Void / Batal</span>';
    return `<span class="badge badge-neutral">${esc(st)}</span>`;
  }

  // ========================================================================
  // VIEW 2: KATALOG & MANAJEMEN STOK BARANG (screen.png)
  // ========================================================================
  function viewBarang() {
    const d = Store.data;
    const s = d.pengaturan || {};
    const kategoris = parseJsonList(s.opsi_kategori, []);
    const lokasis = parseJsonList(s.opsi_lokasi, []);
    const q = UI.barangQ.toLowerCase().trim();

    const filtered = (d.barang || []).filter(b => {
      if (q && !(String(b.Nama).toLowerCase().includes(q) || String(b.Kode).toLowerCase().includes(q) || String(b.Barcode).includes(q))) return false;
      if (UI.barangKat && b.Kategori !== UI.barangKat) return false;
      if (UI.barangLok && b.Lokasi !== UI.barangLok) return false;
      const st = toNum(b.Stok), mn = toNum(b.StokMin);
      if (UI.barangStok === 'TERSEDIA' && st <= mn) return false;
      if (UI.barangStok === 'MENIPIS' && !(st > 0 && st <= mn)) return false;
      if (UI.barangStok === 'HABIS' && st > 0) return false;
      if (UI.barangStok === 'MENIPIS_HABIS' && st > mn) return false;
      return true;
    });

    const selectedCount = Object.keys(UI.selectedBarangIds).filter(k => UI.selectedBarangIds[k]).length;

    return `
      <div class="page-header">
        <div>
          <h1>Katalog &amp; Manajemen Stok Barang</h1>
          <p>Kelola daftar material bangunan, multi-satuan bertingkat, harga modal &amp; markup jual, serta foto barang.</p>
        </div>
        <div class="header-actions">
          ${isAdmin() ? `<button type="button" class="btn" onclick="App.openBulkBarangModal()">✎ Ubah Massal ${selectedCount ? '(' + selectedCount + ')' : ''}</button>` : ''}
          <button type="button" class="btn" onclick="App.exportBarangCsv()">⬇ Ekspor CSV</button>
          ${isAdmin() ? `<button type="button" class="btn btn-primary" onclick="App.openBarangModal()">+ Tambah Barang</button>` : ''}
        </div>
      </div>

      <div class="filter-bar">
        <div class="search-box">
          ${ICONS.search}
          <input id="search-barang-input" class="input" type="search" placeholder="Cari nama barang, kode SKU, atau scan barcode..." value="${esc(UI.barangQ)}" oninput="App.setFilter('barangQ', this.value)">
          <span class="kbd-hint">F2</span>
        </div>
        <select class="input" style="width:auto;min-width:165px;" onchange="App.setFilter('barangKat', this.value)">
          <option value="">Semua Kategori</option>
          ${kategoris.map(k => `<option value="${esc(k)}" ${UI.barangKat === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}
        </select>
        <select class="input" style="width:auto;min-width:165px;" onchange="App.setFilter('barangStok', this.value)">
          <option value="" ${UI.barangStok === '' ? 'selected' : ''}>Semua Status Stok</option>
          <option value="TERSEDIA" ${UI.barangStok === 'TERSEDIA' ? 'selected' : ''}>Tersedia Aman</option>
          <option value="MENIPIS_HABIS" ${UI.barangStok === 'MENIPIS_HABIS' ? 'selected' : ''}>Menipis &amp; Habis</option>
          <option value="MENIPIS" ${UI.barangStok === 'MENIPIS' ? 'selected' : ''}>Menipis Saja</option>
          <option value="HABIS" ${UI.barangStok === 'HABIS' ? 'selected' : ''}>Habis (0)</option>
        </select>
        <select class="input" style="width:auto;min-width:165px;" onchange="App.setFilter('barangLok', this.value)">
          <option value="">Semua Lokasi Rak</option>
          ${lokasis.map(l => `<option value="${esc(l)}" ${UI.barangLok === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}
        </select>
      </div>

      <div class="table-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                ${isAdmin() ? `<th style="width:36px;"><input type="checkbox" aria-label="Pilih semua" onchange="App.toggleAllBarang(this.checked)"></th>` : ''}
                <th>Barang &amp; Kode/Barcode</th>
                <th>Satuan &amp; Konversi</th>
                ${isAdmin() ? `<th class="text-right">Harga Beli</th>` : ''}
                <th class="text-right">Harga Jual</th>
                <th>Stok Fisik</th>
                <th>Status</th>
                ${isAdmin() ? `<th class="text-right">Aksi</th>` : ''}
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `<tr><td colspan="8" class="text-center text-muted">Tidak ada barang yang cocok dengan filter.</td></tr>` : filtered.map(b => {
                const st = toNum(b.Stok), mn = toNum(b.StokMin);
                const konv = parseJsonList(b.Konversi, []);
                const beli = toNum(b.HargaBeli), jual = toNum(b.HargaJual);
                const markup = beli > 0 ? (((jual - beli) / beli) * 100).toFixed(1) : null;
                const statusBadge = st <= 0
                  ? '<span class="badge badge-danger">Habis</span>'
                  : (st <= mn ? '<span class="badge badge-warning">Menipis</span>' : '<span class="badge badge-success">Tersedia</span>');
                const barPct = st <= 0 ? 0 : Math.min(100, Math.round((st / Math.max(1, mn * 3)) * 100));
                const barCol = st <= 0 ? 'var(--danger)' : (st <= mn ? '#D97706' : '#16A34A');

                return `
                  <tr>
                    ${isAdmin() ? `<td><input type="checkbox" ${UI.selectedBarangIds[b.ID] ? 'checked' : ''} onchange="App.toggleSelectBarang('${esc(b.ID)}', this.checked)" aria-label="Pilih ${esc(b.Nama)}"></td>` : ''}
                    <td>
                      <div style="display:flex;align-items:center;gap:10px;">
                        ${b.Foto ? `<img src="${esc(b.Foto)}" alt="" class="prod-thumb">` : ''}
                        <div>
                          <div class="fw-700">${esc(b.Nama)}</div>
                          <small class="text-muted" style="font-family:var(--font-mono);">${esc(b.Kode)}${b.Barcode ? ' • ' + esc(b.Barcode) : ''}${b.Lokasi ? ' • ' + esc(b.Lokasi) : ''}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div class="fw-600">${esc(b.Satuan)}</div>
                      <small class="text-muted">${konv.length ? konv.map(k => `1 ${esc(k.satuan)} = ${k.isi} ${esc(b.Satuan)}`).join(', ') : 'Satuan Tunggal'}</small>
                    </td>
                    ${isAdmin() ? `<td class="text-right tnum fw-600">${rp(beli)}</td>` : ''}
                    <td class="text-right tnum">
                      <div class="fw-700">${rp(jual)}</div>
                      ${isAdmin() && markup !== null ? `<small class="text-success fw-600">+${markup}%</small>` : ''}
                    </td>
                    <td class="tnum">
                      <div style="display:flex;justify-content:space-between;max-width:150px;font-size:13px;">
                        <b class="${st <= 0 ? 'text-danger' : (st <= mn ? 'text-warning' : '')}">${num(st)} ${esc(b.Satuan)}</b>
                        <small class="text-muted">Min: ${num(mn)}</small>
                      </div>
                      <div class="stock-bar"><i style="width:${barPct}%;background:${barCol};"></i></div>
                    </td>
                    <td>${statusBadge}</td>
                    ${isAdmin() ? `
                      <td class="text-right">
                        <div style="display:inline-flex;gap:4px;">
                          <button type="button" class="btn btn-sm" title="Ubah Barang" onclick="App.openBarangModal('${esc(b.ID)}')">✎</button>
                          <button type="button" class="btn btn-sm" title="Salin Barang (Varian Baru)" onclick="App.openBarangModal('${esc(b.ID)}', true)">❐</button>
                          <button type="button" class="btn btn-danger btn-sm" title="Hapus Barang" onclick="App.hapusBarang('${esc(b.ID)}')">🗑</button>
                        </div>
                      </td>
                    ` : ''}
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
        <div style="padding:10px 16px;border-top:1px solid var(--border-subtle);font-size:12.5px;color:var(--text-muted);">
          Menampilkan ${filtered.length} dari ${(d.barang || []).length} barang
        </div>
      </div>
    `;
  }

  // ========================================================================
  // VIEW 3: KASIR POS COUNTER & BILL PARALEL (screen (03).png & (02).png)
  // ========================================================================
  function getActiveBill() {
    if (!Store.bills.length) Store.bills = [Store.newEmptyBill('Bill 1')];
    if (Store.activeBillIndex >= Store.bills.length) Store.activeBillIndex = 0;
    return Store.bills[Store.activeBillIndex] || Store.bills[0];
  }

  function calcBillTotals(bill) {
    const subtotal = (bill.items || []).reduce((acc, it) => {
      return acc + Math.max(0, Math.round(toNum(it.Qty) * toNum(it.HargaSatuan) - toNum(it.Diskon)));
    }, 0);
    const diskon = Math.min(subtotal, toNum(bill.diskonNota));
    const dpp = Math.max(0, subtotal - diskon);
    const ppnPersen = toNum(bill.ppnPersen);
    const ppn = Math.round(dpp * (ppnPersen / 100));
    const ongkir = toNum(bill.ongkir);
    const total = Math.max(0, dpp + ppn + ongkir);
    return { subtotal, diskon, ppnPersen, ppn, ongkir, total };
  }

  function viewKasir() {
    const d = Store.data;
    const kategoris = parseJsonList((d.pengaturan || {}).opsi_kategori, []);
    const q = UI.posQ.toLowerCase().trim();
    const bill = getActiveBill();
    const totals = calcBillTotals(bill);

    const products = (d.barang || []).filter(b => {
      if (UI.posKat !== 'SEMUA' && b.Kategori !== UI.posKat) return false;
      if (q && !(String(b.Nama).toLowerCase().includes(q) || String(b.Kode).toLowerCase().includes(q) || String(b.Barcode).includes(q))) return false;
      return true;
    });

    return `
      <div class="pos-layout">
        <!-- ZONA KIRI: KATALOG & SCANNER -->
        <div class="pos-catalog">
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <div class="search-box" style="margin:0;">
              ${ICONS.search}
              <input id="pos-search-input" class="input" type="search" placeholder="Scan barcode (Enter otomatis tambah), ketik SKU atau nama barang..." value="${esc(UI.posQ)}" oninput="App.onPosSearchInput(this.value)" onkeydown="App.onPosSearchKey(event)">
              <span class="kbd-hint">F2</span>
            </div>
          </div>

          <div class="chip-row">
            <button type="button" class="chip ${UI.posKat === 'SEMUA' ? 'active' : ''}" onclick="App.setPosKat('SEMUA')">Semua (${(d.barang || []).length})</button>
            ${kategoris.map(k => `<button type="button" class="chip ${UI.posKat === k ? 'active' : ''}" onclick="App.setPosKat('${esc(k)}')">${esc(k)}</button>`).join('')}
          </div>

          <div class="product-grid" id="pos-product-grid">
            ${products.length === 0 ? `<div class="card text-muted">Barang tidak ditemukan.</div>` : products.map(b => renderPosProductCard(b)).join('')}
          </div>
        </div>

        <!-- ZONA KANAN: KERANJANG & BILL PARALEL -->
        <aside class="pos-cart ${UI.mobileCartOpen ? 'mobile-open' : ''}" id="pos-cart-drawer">
          <div class="bill-tabs">
            ${Store.bills.map((bl, idx) => `
              <button type="button" class="bill-tab ${idx === Store.activeBillIndex ? 'active' : ''}" onclick="App.switchBill(${idx})">
                <span>${esc(bl.label)}</span>
                ${idx !== Store.activeBillIndex && bl.items.length > 0 ? '<span class="bill-dot" title="Bill ditahan"></span>' : ''}
              </button>
            `).join('')}
            <button type="button" class="bill-tab" onclick="App.addParallelBill()" title="Tambah Bill Paralel Baru">+</button>
            <div style="flex:1;"></div>
            ${UI.mobileCartOpen ? `<button type="button" class="btn btn-sm" style="margin-bottom:4px;" onclick="App.toggleMobileCart(false)">Tutup ✕</button>` : ''}
            <button type="button" class="btn btn-sm" style="border:none;color:var(--danger);margin-bottom:4px;" onclick="App.clearActiveBill()">Kosongkan</button>
          </div>

          <div class="cart-customer-bar">
            <select class="input" style="min-height:38px;padding:4px 10px;" onchange="App.setBillCustomer(this.value)" aria-label="Pilih pelanggan">
              <option value="Umum / Walk-in" ${bill.pelanggan === 'Umum / Walk-in' ? 'selected' : ''}>Umum / Walk-in</option>
              ${(d.pelanggan || []).map(p => `<option value="${esc(p.Nama)}" ${bill.pelanggan === p.Nama ? 'selected' : ''}>${esc(p.Nama)}</option>`).join('')}
            </select>
            <button type="button" class="btn btn-sm" style="background:var(--primary-soft);color:var(--primary);border-color:var(--primary-border);" onclick="App.openPelangganModal(null, true)">+ Pelanggan</button>
          </div>

          <div class="cart-items">
            ${bill.items.length === 0 ? `
              <div style="margin:auto;text-align:center;color:var(--text-muted);padding:32px 12px;">
                <div style="font-weight:600;margin-bottom:4px;">Keranjang ${esc(bill.label)} Kosong</div>
                <small>Klik kartu barang atau scan barcode untuk menambahkan item.</small>
              </div>
            ` : bill.items.map((it, idx) => {
              const sub = Math.max(0, Math.round(toNum(it.Qty) * toNum(it.HargaSatuan) - toNum(it.Diskon)));
              return `
                <div class="cart-item">
                  <div class="cart-item-top">
                    <div>
                      <div class="fw-700" style="font-size:13.5px;">${esc(it.Nama)}</div>
                      <small class="text-muted tnum">${rp(it.HargaSatuan)} / ${esc(it.Satuan)}${it.Isi !== 1 ? ' (Isi ' + it.Isi + ')' : ''}</small>
                    </div>
                    <div style="text-align:right;">
                      <div class="fw-700 tnum">${rp(sub)}</div>
                      <button type="button" style="border:none;background:none;color:var(--danger);font-size:11.5px;cursor:pointer;padding:0;" onclick="App.removeCartItem(${idx})">Hapus</button>
                    </div>
                  </div>
                  <div class="cart-item-controls">
                    <div class="stepper">
                      <button type="button" onclick="App.stepCartQty(${idx}, -1)" aria-label="Kurangi">−</button>
                      <input type="number" step="any" min="0.01" class="tnum" value="${it.Qty}" onchange="App.setCartQty(${idx}, this.value)" aria-label="Jumlah">
                      <button type="button" onclick="App.stepCartQty(${idx}, 1)" aria-label="Tambah">+</button>
                    </div>
                    <div style="display:flex;align-items:center;gap:5px;font-size:12px;color:var(--text-muted);">
                      <span>Diskon:</span>
                      <input type="number" min="0" class="sum-input-inline tnum" style="width:86px;" value="${it.Diskon || 0}" onchange="App.setCartItemDiscount(${idx}, this.value)" aria-label="Diskon item">
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="cart-summary">
            <div class="sum-row"><span>Subtotal (${bill.items.length} baris)</span><b class="tnum">${rp(totals.subtotal)}</b></div>
            <div class="sum-row">
              <span>Diskon Nota (Rp)</span>
              <input type="number" min="0" class="sum-input-inline tnum" value="${bill.diskonNota || 0}" onchange="App.updateBillMeta('diskonNota', this.value)" aria-label="Diskon transaksi">
            </div>
            <div class="sum-row">
              <span>PPN (%)</span>
              <div style="display:flex;align-items:center;gap:6px;">
                <input type="number" min="0" max="100" class="sum-input-inline tnum" style="width:60px;" value="${bill.ppnPersen || 0}" onchange="App.updateBillMeta('ppnPersen', this.value)" aria-label="Persen PPN">
                <span class="tnum" style="min-width:80px;text-align:right;">${rp(totals.ppn)}</span>
              </div>
            </div>
            <div class="sum-row">
              <span>Ongkir (Rp)</span>
              <input type="number" min="0" class="sum-input-inline tnum" value="${bill.ongkir || 0}" onchange="App.updateBillMeta('ongkir', this.value)" aria-label="Ongkos kirim">
            </div>
            <div class="sum-total-row">
              <span class="sum-total-label">TOTAL</span>
              <span class="sum-total-val tnum">${rp(totals.total)}</span>
            </div>
            <button type="button" class="btn btn-primary btn-lg btn-block" ${bill.items.length === 0 ? 'disabled' : ''} onclick="App.openCheckoutModal()">
              💳 Bayar Sekarang
            </button>
          </div>
        </aside>
      </div>

      <!-- Sticky Floating Mobile Cart Bar (screen (02).png) -->
      <div class="mobile-cart-bar" onclick="App.toggleMobileCart(true)">
        <div>
          <div style="font-size:12px;opacity:0.9;">${esc(bill.label)} • ${bill.items.length} Item</div>
          <div class="fw-700 tnum" style="font-size:18px;">${rp(totals.total)}</div>
        </div>
        <button type="button" class="btn btn-sm" style="background:#fff;color:var(--primary);border:none;">
          Keranjang &amp; Bayar &rarr;
        </button>
      </div>
    `;
  }

  function renderPosProductCard(b) {
    const st = toNum(b.Stok), mn = toNum(b.StokMin);
    const units = getUnitsForBarang(b);
    const chosen = UI.selectedUnitByBarang[b.ID] || units[0];
    const stBadge = st <= 0
      ? `<span class="badge badge-danger">Habis: 0</span>`
      : (st <= mn ? `<span class="badge badge-warning">Sisa: ${num(st)}</span>` : `<span class="badge badge-success">Stok: ${num(st)}</span>`);

    return `
      <div class="prod-card ${st <= 0 ? 'out-of-stock' : ''}">
        <div>
          <div class="prod-top">
            <span class="prod-sku">${esc(b.Kode)}</span>
            ${stBadge}
          </div>
          <div style="display:flex;gap:8px;align-items:center;margin-top:4px;">
            ${b.Foto ? `<img src="${esc(b.Foto)}" alt="" class="prod-thumb">` : ''}
            <div class="prod-title" onclick="App.addBarangToCart('${esc(b.ID)}')">${esc(b.Nama)}</div>
          </div>
        </div>

        <div>
          <div class="unit-pills" style="margin-bottom:8px;">
            ${units.map((u, idx) => `
              <button type="button" class="unit-pill ${chosen.satuan === u.satuan ? 'active' : ''}" onclick="App.selectProdUnit('${esc(b.ID)}', ${idx})">${esc(u.satuan)}</button>
            `).join('')}
          </div>
          <div class="prod-bottom">
            <div class="prod-price tnum">${rp(chosen.harga)} <small>/${esc(chosen.satuan)}</small></div>
            <button type="button" class="btn btn-primary btn-sm" onclick="App.addBarangToCart('${esc(b.ID)}')">+ Tambah</button>
          </div>
        </div>
      </div>
    `;
  }

  // ========================================================================
  // VIEW 4: RIWAYAT TRANSAKSI & LAPORAN (screen (08).png)
  // ========================================================================
  function viewRiwayat() {
    const d = Store.data;
    const riwayatHari = toNum((d.pengaturan || {}).riwayat_hari);
    const q = UI.riwayatQ.toLowerCase().trim();

    const list = (d.transaksi || []).slice().sort((a, b) => String(b.Tanggal).localeCompare(String(a.Tanggal))).filter(t => {
      if (UI.riwayatStatus !== 'SEMUA' && t.Status !== UI.riwayatStatus) return false;
      if (UI.riwayatMetode && t.Metode !== UI.riwayatMetode) return false;
      const tgl = String(t.Tanggal || '').slice(0, 10);
      if (UI.riwayatTglDari && tgl < UI.riwayatTglDari) return false;
      if (UI.riwayatTglSampai && tgl > UI.riwayatTglSampai) return false;
      if (q && !(String(t.No).toLowerCase().includes(q) || String(t.Pelanggan).toLowerCase().includes(q) || String(t.Kasir).toLowerCase().includes(q))) return false;
      return true;
    });

    const aktifList = list.filter(t => t.Status !== 'Batal');
    const omsetFilter = aktifList.reduce((a, t) => a + toNum(t.Total), 0);

    return `
      <div class="page-header">
        <div>
          <h1>Riwayat Transaksi &amp; Laporan Penjualan</h1>
          <p>Arsip penjualan langsung, faktur tempo proyek, cetak ulang struk, dan ekspor laporan.</p>
        </div>
        <div class="header-actions">
          ${riwayatHari > 0 ? `<button type="button" class="btn" onclick="App.loadAllHistory()">⏳ Muat Lebih Lama</button>` : ''}
          <button type="button" class="btn" onclick="App.exportRiwayatCsv()">⬇ Ekspor CSV</button>
          <button type="button" class="btn btn-primary" onclick="App.navigateTo('kasir')">+ Transaksi Baru</button>
        </div>
      </div>

      <div class="chip-row" style="margin-bottom:12px;">
        ${[
          { k: 'SEMUA', l: 'Semua (' + (d.transaksi || []).length + ')' },
          { k: 'Selesai', l: 'Selesai / Lunas' },
          { k: 'Piutang', l: 'Piutang / Tempo' },
          { k: 'Menunggu Persetujuan', l: 'Menunggu Acc' },
          { k: 'Batal', l: 'Void / Batal' }
        ].map(c => `<button type="button" class="chip ${UI.riwayatStatus === c.k ? 'active' : ''}" onclick="App.setFilter('riwayatStatus', '${c.k}')">${c.l}</button>`).join('')}
      </div>

      <div class="filter-bar">
        <div class="search-box">
          ${ICONS.search}
          <input class="input" type="search" placeholder="Cari No. Transaksi, Pelanggan, atau Kasir..." value="${esc(UI.riwayatQ)}" oninput="App.setFilter('riwayatQ', this.value)">
        </div>
        <input class="input" type="date" style="width:auto;" value="${esc(UI.riwayatTglDari)}" onchange="App.setFilter('riwayatTglDari', this.value)" title="Dari Tanggal">
        <input class="input" type="date" style="width:auto;" value="${esc(UI.riwayatTglSampai)}" onchange="App.setFilter('riwayatTglSampai', this.value)" title="Sampai Tanggal">
        <select class="input" style="width:auto;" onchange="App.setFilter('riwayatMetode', this.value)">
          <option value="">Semua Metode</option>
          ${['Tunai', 'Transfer', 'QRIS', 'Kombinasi', 'Piutang'].map(m => `<option value="${m}" ${UI.riwayatMetode === m ? 'selected' : ''}>${m}</option>`).join('')}
        </select>
      </div>

      <div class="table-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>No. Transaksi (Klik)</th><th>Tanggal &amp; Waktu</th><th>Pelanggan</th><th class="text-right">Total</th><th>Metode</th><th>Kasir / Shift</th><th>Status</th><th class="text-right">Aksi</th></tr>
            </thead>
            <tbody>
              ${list.length === 0 ? `<tr><td colspan="8" class="text-center text-muted">Tidak ada transaksi pada filter ini.</td></tr>` : list.map(t => `
                <tr>
                  <td><button type="button" class="tx-link" onclick="App.openReceiptModal('${esc(t.No)}')">#${esc(t.No)}</button></td>
                  <td>${fmtDateTime(t.Tanggal)}</td>
                  <td>
                    <div class="fw-600">${esc(t.Pelanggan)}</div>
                    ${t.Catatan ? `<small class="text-muted">${esc(t.Catatan)}</small>` : ''}
                  </td>
                  <td class="text-right fw-700 tnum">${rp(t.Total)}</td>
                  <td><span class="badge badge-neutral">${esc(t.Metode)}</span></td>
                  <td>${esc(t.Kasir)} <small class="text-muted">(${esc(t.Shift || 'Pagi')})</small></td>
                  <td>${renderTxStatusBadge(t.Status)}</td>
                  <td class="text-right">
                    <div style="display:inline-flex;gap:4px;">
                      <button type="button" class="btn btn-sm" onclick="App.openReceiptModal('${esc(t.No)}')">👁 Nota</button>
                      ${t.Status !== 'Batal' ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.voidTransaksi('${esc(t.No)}')" title="${isAdmin() ? 'Batalkan Transaksi' : 'Ajukan Pembatalan ke Admin'}">Void</button>` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div style="padding:12px 18px;border-top:1px solid var(--border-subtle);background:var(--bg-elevated);display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13.5px;">
          <span>Menampilkan <b>${list.length}</b> transaksi</span>
          <span class="tnum">Total Terhitung (Non-Void): <b class="text-primary-blue">${rp(omsetFilter)}</b></span>
        </div>
      </div>
    `;
  }

  // ========================================================================
  // VIEW 5: PELANGGAN & CRM KONTAK WA (gas-notifikasi-wa-crm)
  // ========================================================================
  function viewPelanggan() {
    const d = Store.data;
    return `
      <div class="page-header">
        <div>
          <h1>Pelanggan &amp; CRM WhatsApp</h1>
          <p>Kelola buku kontak pembeli, kontraktor proyek, serta kirim broadcast / pengingat WhatsApp.</p>
        </div>
        <div class="header-actions">
          ${isAdmin() && UI.pelangganTab === 'crm' ? `
            <button type="button" class="btn" onclick="App.syncCrm()">🔄 Sinkronkan CRM</button>
            <button type="button" class="btn btn-primary" onclick="App.openBlastWaModal()">📣 Kirim Broadcast WA</button>
          ` : `
            <button type="button" class="btn btn-primary" onclick="App.openPelangganModal()">+ Tambah Pelanggan</button>
          `}
        </div>
      </div>

      ${isAdmin() ? `
        <div class="tab-bar">
          <button type="button" class="tab-btn ${UI.pelangganTab === 'master' ? 'active' : ''}" onclick="App.setSubTab('pelangganTab', 'master')">Daftar Pelanggan (${(d.pelanggan || []).length})</button>
          <button type="button" class="tab-btn ${UI.pelangganTab === 'crm' ? 'active' : ''}" onclick="App.setSubTab('pelangganTab', 'crm')">CRM Kontak &amp; Opt-Out WA (${(d.crmKontak || []).length})</button>
        </div>
      ` : ''}

      ${UI.pelangganTab === 'crm' && isAdmin() ? `
        <div class="table-card">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Nama Kontak</th><th>No. WhatsApp</th><th>Segmen / Sumber</th><th>Opt-Out Broadcast</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${(d.crmKontak || []).length === 0 ? `<tr><td colspan="6" class="text-center text-muted">Klik "Sinkronkan CRM" untuk menarik data Pelanggan &amp; Supplier.</td></tr>` : (d.crmKontak || []).map(c => `
                  <tr>
                    <td class="fw-700">${esc(c.Nama)}</td>
                    <td class="tnum">${esc(c.NoWA || '-')}</td>
                    <td><span class="badge badge-info">${esc(c.Segmen)}</span> <small class="text-muted">(${esc(c.Sumber)})</small></td>
                    <td><span class="badge ${c.OptOut === 'YA' ? 'badge-danger' : 'badge-success'}">${c.OptOut === 'YA' ? 'Opt-Out (Berhenti)' : 'Aktif Menerima'}</span></td>
                    <td>${esc(c.Catatan || '-')}</td>
                    <td class="text-right">
                      <button type="button" class="btn btn-sm" onclick="App.toggleCrmOptOut('${esc(c.KontakID)}')">${c.OptOut === 'YA' ? 'Aktifkan' : 'Set Opt-Out'}</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : `
        <div class="table-card">
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Nama Pelanggan</th><th>Tipe</th><th>WhatsApp</th><th>Alamat</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${(d.pelanggan || []).length === 0 ? `<tr><td colspan="6" class="text-center text-muted">Belum ada pelanggan terdaftar.</td></tr>` : (d.pelanggan || []).map(p => `
                  <tr>
                    <td class="fw-700">${esc(p.Nama)}</td>
                    <td><span class="badge badge-info">${esc(p.Tipe || 'Eceran')}</span></td>
                    <td class="tnum">${p.WhatsApp ? `<a href="https://wa.me/${esc(p.WhatsApp.replace(/^0/, '62'))}" target="_blank" rel="noopener">${esc(p.WhatsApp)} ↗</a>` : '-'}</td>
                    <td>${esc(p.Alamat || '-')}</td>
                    <td>${esc(p.Catatan || '-')}</td>
                    <td class="text-right">
                      <button type="button" class="btn btn-sm" onclick="App.openPelangganModal('${esc(p.ID)}')">✎ Ubah</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `}
    `;
  }

  // ========================================================================
  // VIEW 6: MANAJEMEN STOK & SUPPLIER (screen (09).png)
  // ========================================================================
  function viewStok() {
    const d = Store.data;
    const totalHutang = (d.hutangSupplier || []).filter(h => h.Status !== 'Lunas').reduce((a, h) => a + toNum(h.Sisa), 0);
    const opPending = (d.stokOpname || []).filter(o => o.Status === 'Menunggu');

    return `
      <div class="page-header">
        <div>
          <h1>Manajemen Stok &amp; Supplier</h1>
          <p>Catat barang masuk dari supplier, stok keluar/rusak, stok opname fisik, serta hutang &amp; konsinyasi.</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" onclick="App.openStokMasukModal()">+ Catat Stok Masuk</button>
          <button type="button" class="btn" onclick="App.openStokKeluarModal()">− Catat Stok Keluar</button>
          <button type="button" class="btn" onclick="App.openOpnameModal()">📋 Input Opname</button>
        </div>
      </div>

      <div class="tab-bar">
        <button type="button" class="tab-btn ${UI.stokTab === 'masuk' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'masuk')">Stok Masuk (${(d.stokMasuk || []).length})</button>
        <button type="button" class="tab-btn ${UI.stokTab === 'keluar' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'keluar')">Stok Keluar (${(d.stokKeluar || []).length})</button>
        <button type="button" class="tab-btn ${UI.stokTab === 'opname' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'opname')">Stok Opname ${opPending.length ? '(' + opPending.length + ' Menunggu)' : ''}</button>
        ${isAdmin() ? `<button type="button" class="tab-btn ${UI.stokTab === 'supplier' ? 'active' : ''}" onclick="App.setSubTab('stokTab', 'supplier')">Supplier &amp; Hutang (${rp(totalHutang)})</button>` : ''}
      </div>

      ${UI.stokTab === 'masuk' ? `
        <div class="table-card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal</th><th>Barang &amp; Satuan</th><th class="text-right">Qty Masuk</th><th class="text-right">Harga Beli</th><th>Supplier</th><th>Status Hutang</th><th>Pencatat</th></tr></thead>
          <tbody>
            ${(d.stokMasuk || []).slice().reverse().map(sm => `
              <tr>
                <td>${fmtDateTime(sm.Tanggal)}</td>
                <td class="fw-700">${esc(sm.Barang)} (${esc(sm.Satuan)})</td>
                <td class="text-right text-success fw-700 tnum">+${num(sm.Qty)} ${esc(sm.Satuan)}</td>
                <td class="text-right tnum">${rp(sm.HargaBeli)}</td>
                <td>${esc(sm.Supplier || '-')}</td>
                <td>${sm.HutangID ? `<span class="badge badge-warning">Tertaut ${esc(sm.HutangID)}</span>` : '<span class="badge badge-success">Lunas</span>'}</td>
                <td>${esc(sm.Pencatat)}</td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center text-muted">Belum ada catatan stok masuk.</td></tr>'}
          </tbody>
        </table></div></div>
      ` : ''}

      ${UI.stokTab === 'keluar' ? `
        <div class="table-card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal</th><th>Barang</th><th class="text-right">Qty Keluar</th><th>Alasan</th><th>Catatan</th><th>Pencatat</th></tr></thead>
          <tbody>
            ${(d.stokKeluar || []).slice().reverse().map(sk => `
              <tr>
                <td>${fmtDateTime(sk.Tanggal)}</td>
                <td class="fw-700">${esc(sk.Barang)}</td>
                <td class="text-right text-danger fw-700 tnum">-${num(sk.Qty)} ${esc(sk.Satuan)}</td>
                <td><span class="badge badge-warning">${esc(sk.Alasan)}</span></td>
                <td>${esc(sk.Catatan || '-')}</td>
                <td>${esc(sk.Pencatat)}</td>
              </tr>
            `).join('') || '<tr><td colspan="6" class="text-center text-muted">Belum ada catatan stok keluar.</td></tr>'}
          </tbody>
        </table></div></div>
      ` : ''}

      ${UI.stokTab === 'opname' ? `
        <div class="table-card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal / Batch</th><th>Barang</th><th class="text-right">Stok Sistem</th><th class="text-right">Stok Fisik</th><th class="text-right">Selisih</th><th>Status</th><th>Pengaju</th></tr></thead>
          <tbody>
            ${(d.stokOpname || []).slice().reverse().map(op => `
              <tr>
                <td><div>${fmtDate(op.Tanggal)}</div><small class="text-muted">${esc(op.Batch)}</small></td>
                <td class="fw-600">${esc(op.Barang)}</td>
                <td class="text-right tnum">${num(op.StokSistem)}</td>
                <td class="text-right fw-700 tnum">${num(op.StokFisik)}</td>
                <td class="text-right fw-700 tnum ${toNum(op.Selisih) < 0 ? 'text-danger' : 'text-success'}">${toNum(op.Selisih) > 0 ? '+' : ''}${num(op.Selisih)}</td>
                <td><span class="badge ${op.Status === 'Disetujui' ? 'badge-success' : (op.Status === 'Ditolak' ? 'badge-danger' : 'badge-warning')}">${esc(op.Status)}</span></td>
                <td>${esc(op.Pengaju)}</td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center text-muted">Belum ada riwayat stok opname.</td></tr>'}
          </tbody>
        </table></div></div>
      ` : ''}

      ${UI.stokTab === 'supplier' && isAdmin() ? `
        <div class="grid-2col">
          <div class="card">
            <div class="card-head">
              <h3>Hutang &amp; Konsinyasi Supplier</h3>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Supplier &amp; Ref</th><th class="text-right">Total</th><th class="text-right">Sisa</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
                <tbody>
                  ${(d.hutangSupplier || []).map(h => `
                    <tr>
                      <td><div class="fw-700">${esc(h.Supplier)}</div><small class="text-muted">${esc(h.Referensi)} • Tempo ${fmtDate(h.JatuhTempo)}</small></td>
                      <td class="text-right tnum">${rp(h.Total)}</td>
                      <td class="text-right fw-700 tnum text-danger">${rp(h.Sisa)}</td>
                      <td><span class="badge ${h.Status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${esc(h.Status)}</span></td>
                      <td class="text-right">${toNum(h.Sisa) > 0 ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.openBayarHutangModal('${esc(h.ID)}')">Cicil / Bayar</button>` : '✓'}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="5" class="text-center text-muted">Tidak ada hutang supplier.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <h3>Master Supplier</h3>
              <button type="button" class="btn btn-sm btn-primary" onclick="App.openSupplierModal()">+ Supplier</button>
            </div>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Nama Supplier</th><th>Telepon</th><th>Alamat</th></tr></thead>
                <tbody>
                  ${(d.supplier || []).map(s => `
                    <tr>
                      <td class="fw-700">${esc(s.Nama)}</td>
                      <td class="tnum">${esc(s.Telepon || '-')}</td>
                      <td>${esc(s.Alamat || '-')}</td>
                    </tr>
                  `).join('') || '<tr><td colspan="3" class="text-center text-muted">Belum ada supplier.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ` : ''}
    `;
  }

  // ========================================================================
  // VIEW 7: PENGELUARAN OPERASIONAL (PRD 5.9)
  // ========================================================================
  function viewPengeluaran() {
    const list = (Store.data.pengeluaran || []).slice().reverse();
    const total = list.reduce((a, x) => a + toNum(x.Jumlah), 0);

    return `
      <div class="page-header">
        <div>
          <h1>Pengeluaran Operasional Toko</h1>
          <p>Catat biaya BBM pengiriman, bongkar muat, listrik, konsumsi, dan operasional harian.</p>
        </div>
        <div class="header-actions">
          <button type="button" class="btn btn-primary" onclick="App.openPengeluaranModal()">+ Catat Pengeluaran</button>
        </div>
      </div>

      <div class="table-card">
        <div style="padding:14px 18px;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;">
          <span>Total Tercatat (${list.length} item)</span>
          <b class="tnum text-danger">${rp(total)}</b>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Tanggal</th><th>Kategori</th><th>Keterangan</th><th class="text-right">Nominal</th><th>Pencatat</th></tr></thead>
            <tbody>
              ${list.map(e => `
                <tr>
                  <td>${fmtDateTime(e.Tanggal)}</td>
                  <td><span class="badge badge-neutral">${esc(e.Kategori)}</span></td>
                  <td class="fw-600">${esc(e.Keterangan)}</td>
                  <td class="text-right fw-700 tnum text-danger">${rp(e.Jumlah)}</td>
                  <td>${esc(e.Pencatat)}</td>
                </tr>
              `).join('') || '<tr><td colspan="5" class="text-center text-muted">Belum ada catatan pengeluaran.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ========================================================================
  // VIEW 8: PIUTANG, TITIPAN & TAGIHAN PROYEK (gas-tagihan-pembayaran)
  // ========================================================================
  function viewPiutang() {
    const d = Store.data;
    const today = todayStr();
    const pendingGroups = {};
    (d.pembayaran || []).filter(p => p.Status === 'Menunggu').forEach(p => {
      const g = p.GrupBayar || p.PembayaranID;
      if (!pendingGroups[g]) pendingGroups[g] = { grup: g, items: [], total: 0, metode: p.Metode, bukti: p.BuktiURL, tgl: p.TanggalBayar };
      pendingGroups[g].items.push(p);
      pendingGroups[g].total += toNum(p.Jumlah);
    });
    const pendingList = Object.values(pendingGroups);

    return `
      <div class="page-header">
        <div>
          <h1>Piutang, Titipan &amp; Tagihan Proyek</h1>
          <p>Kelola cicilan nota tempo kasir, pengambilan titipan material, serta tagihan proyek ber-kwitansi QR.</p>
        </div>
        <div class="header-actions">
          ${UI.piutangTab === 'piutang' ? `<button type="button" class="btn btn-primary" onclick="App.openPiutangManualModal()">+ Catat Piutang</button>` : ''}
          ${UI.piutangTab === 'titipan' ? `<button type="button" class="btn btn-primary" onclick="App.openTitipanModal()">+ Catat Titipan</button>` : ''}
          ${UI.piutangTab === 'tagihan' && isAdmin() ? `<button type="button" class="btn btn-primary" onclick="App.openTerbitTagihanModal()">+ Terbitkan Tagihan Proyek</button>` : ''}
        </div>
      </div>

      <div class="tab-bar">
        <button type="button" class="tab-btn ${UI.piutangTab === 'piutang' ? 'active' : ''}" onclick="App.setSubTab('piutangTab', 'piutang')">Piutang Nota Kasir (${(d.piutang || []).length})</button>
        <button type="button" class="tab-btn ${UI.piutangTab === 'titipan' ? 'active' : ''}" onclick="App.setSubTab('piutangTab', 'titipan')">Titipan Barang (${(d.titipan || []).length})</button>
        <button type="button" class="tab-btn ${UI.piutangTab === 'tagihan' ? 'active' : ''}" onclick="App.setSubTab('piutangTab', 'tagihan')">Tagihan &amp; Verifikasi Bukti ${pendingList.length ? '(' + pendingList.length + ' Antrean)' : ''}</button>
      </div>

      ${UI.piutangTab === 'piutang' ? `
        <div class="table-card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>No. Nota</th><th>Pelanggan</th><th class="text-right">Total</th><th class="text-right">Sudah Dibayar</th><th class="text-right">Sisa Piutang</th><th>Jatuh Tempo</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
          <tbody>
            ${(d.piutang || []).map(pt => {
              const overdue = pt.Status !== 'Lunas' && pt.JatuhTempo && String(pt.JatuhTempo).slice(0, 10) < today;
              return `
                <tr>
                  <td class="fw-700" style="font-family:var(--font-mono);">${esc(pt.No)}</td>
                  <td class="fw-700">${esc(pt.Pelanggan)}</td>
                  <td class="text-right tnum">${rp(pt.Jumlah)}</td>
                  <td class="text-right tnum text-success">${rp(pt.SudahDibayar)}</td>
                  <td class="text-right fw-700 tnum text-danger">${rp(pt.Sisa)}</td>
                  <td>${fmtDate(pt.JatuhTempo)} ${overdue ? '<span class="badge badge-danger">Lewat Tempo</span>' : ''}</td>
                  <td><span class="badge ${pt.Status === 'Lunas' ? 'badge-success' : 'badge-warning'}">${esc(pt.Status)}</span></td>
                  <td class="text-right">
                    ${toNum(pt.Sisa) > 0 ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.openBayarPiutangModal('${esc(pt.ID)}')">Bayar Cicilan</button>` : `<button type="button" class="btn btn-sm" onclick="App.cetakKwitansiPiutang('${esc(pt.ID)}')">🧾 Kwitansi QR</button>`}
                  </td>
                </tr>
              `;
            }).join('') || '<tr><td colspan="8" class="text-center text-muted">Belum ada piutang pelanggan.</td></tr>'}
          </tbody>
        </table></div></div>
      ` : ''}

      ${UI.piutangTab === 'titipan' ? `
        <div class="table-card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal</th><th>Pelanggan</th><th>Barang Titipan</th><th class="text-right">Jumlah</th><th>Status</th><th>Catatan</th><th class="text-right">Aksi</th></tr></thead>
          <tbody>
            ${(d.titipan || []).map(tp => `
              <tr>
                <td>${fmtDate(tp.Tanggal)}</td>
                <td class="fw-700">${esc(tp.Pelanggan)}</td>
                <td>${esc(tp.Barang)}</td>
                <td class="text-right fw-700 tnum">${num(tp.Jumlah)} ${esc(tp.Satuan)}</td>
                <td><span class="badge ${tp.Status === 'Sudah Diambil' ? 'badge-success' : 'badge-warning'}">${esc(tp.Status)}</span></td>
                <td>${esc(tp.Catatan || '-')}</td>
                <td class="text-right">
                  ${tp.Status !== 'Sudah Diambil' ? `<button type="button" class="btn btn-primary btn-sm" onclick="App.ambilTitipan('${esc(tp.ID)}')">Serahkan / Ambil</button>` : '✓ Selesai'}
                </td>
              </tr>
            `).join('') || '<tr><td colspan="7" class="text-center text-muted">Belum ada titipan barang.</td></tr>'}
          </tbody>
        </table></div></div>
      ` : ''}

      ${UI.piutangTab === 'tagihan' ? `
        ${isAdmin() && pendingList.length > 0 ? `
          <div class="card" style="margin-bottom:16px;border-color:var(--primary);">
            <div class="card-head"><h3>Antrean Verifikasi Bukti Transfer (1-Klik Semua-atau-Tidak)</h3></div>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${pendingList.map(g => `
                <div style="padding:12px;border:1px solid var(--border-color);border-radius:var(--r-md);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                  <div>
                    <b>Grup Bukti ${esc(g.grup)}</b> (${g.items.length} tagihan sekaligus) — <b class="text-primary-blue tnum">${rp(g.total)}</b>
                    <div class="text-muted" style="font-size:12px;">Metode: ${esc(g.metode)} • ${fmtDateTime(g.tgl)}</div>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <button type="button" class="btn btn-success btn-sm" onclick="App.verifikasiGrupTagihan('${esc(g.grup)}', true)">✓ Verifikasi &amp; Terbit Kwitansi</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="App.verifikasiGrupTagihan('${esc(g.grup)}', false)">✕ Tolak</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        <div class="table-card">
          <div style="padding:12px 16px;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="fw-600">Daftar Tagihan Pelanggan Proyek / Bulanan</span>
            <button type="button" class="btn btn-sm btn-primary" onclick="App.openBayarMultiTagihanModal()">📤 Bayar 1 Bukti untuk Banyak Tagihan</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Kode / Periode</th><th>Pelanggan</th><th>Nama Tagihan</th><th class="text-right">Tagihan Bersih</th><th>Jatuh Tempo</th><th>Status</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${(d.tagihan || []).filter(t => t.Status !== 'Dibatalkan').map(tg => `
                  <tr>
                    <td style="font-family:var(--font-mono);">${esc(tg.KodeTagihan)}</td>
                    <td class="fw-700">${esc(tg.NamaPelanggan)}</td>
                    <td>${esc(tg.NamaTagihan)} ${toNum(tg.Potongan) > 0 ? `<small class="text-success">(Diskon ${rp(tg.Potongan)})</small>` : ''}</td>
                    <td class="text-right fw-700 tnum">${rp(tg.Jumlah)}</td>
                    <td>${fmtDate(tg.JatuhTempo)}</td>
                    <td><span class="badge ${tg.Status === 'Lunas' ? 'badge-success' : (tg.Status === 'Menunggu Verifikasi' ? 'badge-info' : 'badge-warning')}">${esc(tg.Status)}</span></td>
                    <td class="text-right">
                      ${tg.Status === 'Lunas' ? `<button type="button" class="btn btn-sm" onclick="App.cetakKwitansiTagihan('${esc(tg.TagihanID)}')">🧾 Kwitansi QR</button>` : (isAdmin() && tg.Status === 'Belum Bayar' ? `<button type="button" class="btn btn-danger btn-sm" onclick="App.batalTagihan('${esc(tg.TagihanID)}')">Batal</button>` : '')}
                    </td>
                  </tr>
                `).join('') || '<tr><td colspan="7" class="text-center text-muted">Belum ada tagihan proyek yang diterbitkan.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  }

  // ========================================================================
  // VIEW 9: MANAJEMEN KENDARAAN, PAJAK & SERVIS (screen (04).png)
  // ========================================================================
  function viewKendaraan() {
    const d = Store.data;
    const list = d.kendaraan || [];
    if (!UI.selectedKendaraanId && list.length) UI.selectedKendaraanId = list[0].ID;
    const selected = list.find(k => k.ID === UI.selectedKendaraanId) || list[0] || null;
    const due = getDueReminders();
    const estimasiBulan = (d.jadwalPengingat || []).filter(j => j.Status === 'Aktif').reduce((a, j) => a + toNum(j.Estimasi), 0);

    const q = UI.kendaraanQ.toLowerCase().trim();
    const filteredKnd = list.filter(k => {
      if (q && !(String(k.Nama).toLowerCase().includes(q) || String(k.NoPolisi).toLowerCase().includes(q) || String(k.Pengemudi).toLowerCase().includes(q))) return false;
      return true;
    });

    return `
      <div class="page-header">
        <div>
          <h1>Manajemen Kendaraan &amp; Pengingat Operasional</h1>
          <p>Pantau kelaikan armada pengiriman material, jadwal pajak STNK, servis berkala, dan ganti oli.</p>
        </div>
        ${isAdmin() ? `
          <div class="header-actions">
            <button type="button" class="btn" onclick="App.openServisModal()">🔧 Catat Servis / Oli</button>
            <button type="button" class="btn" onclick="App.openPengingatModal()">🔔 + Pengingat Pajak/Servis</button>
            <button type="button" class="btn btn-primary" onclick="App.openKendaraanModal()">+ Tambah Kendaraan</button>
          </div>
        ` : ''}
      </div>

      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Total Armada Aktif</span></div><div class="kpi-value tnum">${list.length} Unit</div><div class="kpi-sub"><span>Siap kirim material</span></div></div>
        <div class="kpi-card ${due.length ? 'alert-border' : ''}"><div class="kpi-top"><span class="kpi-label">Perlu Tindakan Segera</span></div><div class="kpi-value tnum text-danger">${due.length} Jadwal</div><div class="kpi-sub"><span>Pajak STNK &amp; Servis</span></div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Riwayat Servis</span></div><div class="kpi-value tnum text-success">${(d.catatanServis || []).length} Catatan</div><div class="kpi-sub"><span>Buku servis digital</span></div></div>
        <div class="kpi-card"><div class="kpi-top"><span class="kpi-label">Estimasi Anggaran</span></div><div class="kpi-value tnum">${rp(estimasiBulan)}</div><div class="kpi-sub"><span>Jadwal aktif terdaftar</span></div></div>
      </div>

      <!-- Filter Jenis berada di baris sendiri agar tidak menutupi pencarian di ponsel (PRD 5.10) -->
      <div class="chip-row" style="margin-bottom:10px;">
        ${['SEMUA', 'Truk Engkel', 'Pick Up', 'Motor Kurir'].map(f => `
          <button type="button" class="chip ${UI.kendaraanFilter === f ? 'active' : ''}" onclick="App.setFilter('kendaraanFilter', '${f}')">${f === 'SEMUA' ? 'Semua Armada (' + list.length + ')' : f}</button>
        `).join('')}
      </div>

      <div class="filter-bar">
        <div class="search-box">
          ${ICONS.search}
          <input class="input" type="search" placeholder="Cari plat nomor, nama kendaraan, atau supir..." value="${esc(UI.kendaraanQ)}" oninput="App.setFilter('kendaraanQ', this.value)">
        </div>
      </div>

      <div class="grid-2col">
        <div style="display:grid;gap:12px;align-content:start;">
          ${filteredKnd.filter(k => UI.kendaraanFilter === 'SEMUA' || k.Jenis === UI.kendaraanFilter).map(k => {
            const jadwalKnd = (d.jadwalPengingat || []).filter(j => j.KendaraanID === k.ID && j.Status === 'Aktif');
            const isSel = selected && selected.ID === k.ID;
            return `
              <div class="card" style="cursor:pointer;border-color:${isSel ? 'var(--primary)' : 'var(--border-color)'};" onclick="App.selectKendaraan('${esc(k.ID)}')">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                  <div>
                    <div class="fw-700" style="font-size:16px;">${esc(k.Nama)} ${isSel ? '<span class="badge badge-info">Dipilih</span>' : ''}</div>
                    <div style="font-family:var(--font-mono);color:var(--text-muted);font-size:12.5px;">${esc(k.NoPolisi)} • ${esc(k.Jenis)}</div>
                  </div>
                  <span class="badge badge-success">Laik Jalan</span>
                </div>
                <div style="display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid var(--border-subtle);font-size:13px;">
                  <span>Supir: <b>${esc(k.Pengemudi)}</b></span>
                  <span>Kapasitas: <b>${esc(k.Kapasitas)}</b></span>
                </div>
                ${jadwalKnd.map(j => `
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:12.5px;">
                    <span>${esc(j.Judul)} (${fmtDate(j.JatuhTempo)})</span>
                    ${isAdmin() ? `<button type="button" class="btn btn-sm" onclick="event.stopPropagation();App.selesaikanPengingat('${esc(j.ID)}')">✓ Tandai Selesai</button>` : ''}
                  </div>
                `).join('')}
              </div>
            `;
          }).join('') || '<div class="card text-muted">Armada tidak ditemukan.</div>'}
        </div>

        ${selected ? `
          <div class="card">
            <div class="card-head">
              <div>
                <small class="text-primary-blue fw-700">DETAIL OPERATIONAL ARMADA</small>
                <h3>${esc(selected.Nama)} (${esc(selected.NoPolisi)})</h3>
              </div>
              ${isAdmin() ? `<button type="button" class="btn btn-sm" onclick="App.openKendaraanModal('${esc(selected.ID)}')">✎ Ubah</button>` : ''}
            </div>

            <div style="padding:14px;border-radius:var(--r-md);background:var(--bg-elevated);border:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
              <div>
                <div class="text-muted" style="font-size:12px;">Odometer Terakhir</div>
                <div class="fw-700 tnum" style="font-size:22px;">${num(selected.Odometer)} km</div>
              </div>
              ${isAdmin() ? `<button type="button" class="btn btn-sm" onclick="App.openServisModal('${esc(selected.ID)}')">+ Catat Servis / Update KM</button>` : ''}
            </div>

            <h4 style="margin-bottom:8px;">Riwayat Servis &amp; Ganti Oli</h4>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${(d.catatanServis || []).filter(s => s.KendaraanID === selected.ID).slice().reverse().map(sv => `
                <div style="padding:10px 12px;border:1px solid var(--border-subtle);border-radius:var(--r-md);font-size:13px;">
                  <div style="display:flex;justify-content:space-between;"><b>${esc(sv.Jenis)}</b><b class="tnum">${rp(sv.Biaya)}</b></div>
                  <div class="text-muted">${fmtDate(sv.Tanggal)} • KM ${num(sv.Odometer)} • ${esc(sv.Bengkel)}</div>
                  ${sv.BerikutTanggal || sv.BerikutKm ? `<div class="text-primary-blue" style="font-size:12px;margin-top:2px;">Jadwal Berikutnya: ${sv.BerikutTanggal ? fmtDate(sv.BerikutTanggal) : ''} ${sv.BerikutKm ? ' / ' + num(sv.BerikutKm) + ' km' : ''}</div>` : ''}
                </div>
              `).join('') || '<p class="text-muted">Belum ada catatan servis untuk armada ini.</p>'}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ========================================================================
  // VIEW 10: ABSENSI & GAJI KARYAWAN (PRD 5.11)
  // ========================================================================
  function viewAbsensi() {
    const d = Store.data;
    const u = Store.session.user;
    const today = todayStr();
    const myToday = (d.absensi || []).find(a => String(a.Tanggal).slice(0, 10) === today && a.Karyawan === u.Nama);

    return `
      <div class="page-header">
        <div>
          <h1>Absensi Shift &amp; ${isAdmin() ? 'Gaji Karyawan' : 'Kehadiran'}</h1>
          <p>Presensi masuk &amp; pulang harian karyawan toko.</p>
        </div>
        <div class="header-actions">
          ${!myToday ? `<button type="button" class="btn btn-primary" onclick="App.catatAbsensi('masuk')">▶ Absen Masuk Sekarang</button>` : ''}
          ${myToday && !myToday.JamPulang ? `<button type="button" class="btn btn-success" onclick="App.catatAbsensi('pulang')">⏹ Absen Pulang Sekarang</button>` : ''}
          ${isAdmin() && UI.absensiTab === 'gaji' ? `<button type="button" class="btn btn-primary" onclick="App.openGajiModal()">+ Atur Gaji</button>` : ''}
        </div>
      </div>

      ${isAdmin() ? `
        <div class="tab-bar">
          <button type="button" class="tab-btn ${UI.absensiTab === 'absensi' ? 'active' : ''}" onclick="App.setSubTab('absensiTab', 'absensi')">Log Kehadiran (${(d.absensi || []).length})</button>
          <button type="button" class="tab-btn ${UI.absensiTab === 'gaji' ? 'active' : ''}" onclick="App.setSubTab('absensiTab', 'gaji')">Master Gaji Karyawan (Khusus Admin)</button>
        </div>
      ` : ''}

      ${UI.absensiTab === 'gaji' && isAdmin() ? `
        <div class="table-card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Nama Karyawan</th><th>Skema Gaji</th><th class="text-right">Nominal</th><th>Berlaku Mulai</th><th>Diubah Oleh</th></tr></thead>
          <tbody>
            ${(d.gaji || []).map(g => `
              <tr>
                <td class="fw-700">${esc(g.Karyawan)}</td>
                <td><span class="badge badge-info">${esc(g.Jenis)}</span></td>
                <td class="text-right fw-700 tnum">${rp(g.Nominal)}</td>
                <td>${fmtDate(g.BerlakuMulai)}</td>
                <td>${esc(g.DiubahOleh)}</td>
              </tr>
            `).join('') || '<tr><td colspan="5" class="text-center text-muted">Belum ada pengaturan gaji.</td></tr>'}
          </tbody>
        </table></div></div>
      ` : `
        <div class="table-card"><div class="table-wrap"><table class="data-table">
          <thead><tr><th>Tanggal</th><th>Nama Karyawan</th><th>Jam Masuk</th><th>Jam Pulang</th><th>Keterangan</th></tr></thead>
          <tbody>
            ${(d.absensi || []).slice().reverse().map(a => `
              <tr>
                <td>${fmtDate(a.Tanggal)}</td>
                <td class="fw-700">${esc(a.Karyawan)}</td>
                <td class="tnum text-success fw-600">${esc(a.JamMasuk || '-')}</td>
                <td class="tnum">${esc(a.JamPulang || 'Belum pulang')}</td>
                <td>${esc(a.Keterangan || '-')}</td>
              </tr>
            `).join('') || '<tr><td colspan="5" class="text-center text-muted">Belum ada data absensi.</td></tr>'}
          </tbody>
        </table></div></div>
      `}
    `;
  }

  // ========================================================================
  // VIEW 11: PERSETUJUAN ADMIN (PRD 5.11)
  // ========================================================================
  function viewPersetujuan() {
    const list = (Store.data.persetujuan || []).slice().reverse();
    return `
      <div class="page-header">
        <div>
          <h1>Persetujuan Perubahan &amp; Opname</h1>
          <p>Tinjau permintaan pembatalan/koreksi nota dari Kasir serta hasil Stok Opname fisik sebelum mengubah stok sistem.</p>
        </div>
      </div>

      <div class="table-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Waktu</th><th>Jenis</th><th>Target</th><th>Pengaju &amp; Alasan</th><th>Rincian Perubahan</th><th>Status</th><th class="text-right">Keputusan</th></tr></thead>
            <tbody>
              ${list.map(p => `
                <tr>
                  <td>${fmtDateTime(p.Tanggal)}</td>
                  <td><span class="badge badge-info">${esc(p.Jenis)}</span></td>
                  <td class="fw-700" style="font-family:var(--font-mono);">${esc(p.Target)}</td>
                  <td><b>${esc(p.Pengaju)}</b><div class="text-muted" style="font-size:12px;">${esc(p.Alasan)}</div></td>
                  <td><small style="font-family:var(--font-mono);word-break:break-all;">${esc(String(p.DataSesudah || '').slice(0, 140))}</small></td>
                  <td><span class="badge ${p.Status === 'Disetujui' ? 'badge-success' : (p.Status === 'Ditolak' ? 'badge-danger' : 'badge-warning')}">${esc(p.Status)}</span></td>
                  <td class="text-right">
                    ${p.Status === 'Menunggu' ? `
                      <div style="display:inline-flex;gap:6px;">
                        <button type="button" class="btn btn-success btn-sm" onclick="App.prosesPersetujuan('${esc(p.ID)}', true)">✓ Setujui</button>
                        <button type="button" class="btn btn-danger btn-sm" onclick="App.prosesPersetujuan('${esc(p.ID)}', false)">✕ Tolak</button>
                      </div>
                    ` : 'Selesai'}
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="7" class="text-center text-muted">Tidak ada permintaan persetujuan.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ========================================================================
  // VIEW 12: PENGATURAN BERTAB 6 (screen (06).png & PRD 5.13)
  // ========================================================================
  function viewPengaturan() {
    const d = Store.data;
    const s = d.pengaturan || {};
    const prefs = Printer.getDevicePrefs(s);

    const tabs = [
      { id: 'toko', label: 'Toko & Nota' },
      { id: 'akses', label: 'Hak Akses & Shift' },
      { id: 'pengingat', label: 'Pengingat & API Rahasia' },
      { id: 'karyawan', label: 'Akun Karyawan' },
      { id: 'migrasi', label: 'Migrasi Database' },
      { id: 'cadangan', label: 'Cadangan & Log' }
    ];

    return `
      <div class="page-header">
        <div>
          <h1>Pengaturan Aplikasi</h1>
          <p>Kelola identitas toko, format struk thermal, hak akses kasir, token rahasia Script Properties, migrasi, serta cadangan database.</p>
        </div>
      </div>

      <div class="tab-bar">
        ${tabs.map(t => `<button type="button" class="tab-btn ${UI.settingsTab === t.id ? 'active' : ''}" onclick="App.setSubTab('settingsTab', '${t.id}')">${esc(t.label)}</button>`).join('')}
      </div>

      ${UI.settingsTab === 'toko' ? `
        <div class="grid-2col">
          <form class="card" onsubmit="App.saveSettingsForm(event)">
            <div class="card-head"><div><h3>Informasi Toko &amp; Nota</h3><p>Detail ini dicetak otomatis pada kepala dan kaki struk transaksi kasir.</p></div></div>
            <div class="form-group"><label>Nama Toko</label><input name="toko_nama" class="input" value="${esc(s.toko_nama || '')}" required></div>
            <div class="form-group"><label>Alamat Toko</label><textarea name="toko_alamat" class="input">${esc(s.toko_alamat || '')}</textarea></div>
            <div class="form-group"><label>Nomor WhatsApp Toko</label><input name="toko_wa" class="input" value="${esc(s.toko_wa || '')}"></div>
            <div class="form-group"><label>Catatan Kaki Struk</label><textarea name="nota_kaki" id="inp-nota-kaki" class="input" oninput="App.updateLiveStrukPreview()">${esc(s.nota_kaki || '')}</textarea></div>
            <div class="form-row">
              <div class="form-group"><label>Riwayat dimuat awal (hari, 0 = semua)</label><input name="riwayat_hari" type="number" min="0" class="input tnum" value="${esc(s.riwayat_hari || '0')}"></div>
              <div class="form-group"><label>PPN Bawaan Kasir (%)</label><input name="ppn_default" type="number" min="0" max="100" class="input tnum" value="${esc(s.ppn_default || '0')}"></div>
            </div>
            <button type="submit" class="btn btn-primary">💾 Simpan Informasi Toko</button>
          </form>

          <div class="card">
            <div class="card-head">
              <div><h3>Printer &amp; Nota</h3><p>Atur lebar kertas thermal per perangkat &amp; pratinjau hasil cetak tajam.</p></div>
              <span class="badge badge-neutral">ESC/POS &amp; PNG Ready</span>
            </div>
            <div class="form-group">
              <label>Ukuran Kertas Thermal</label>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <button type="button" class="btn ${prefs.kertas === '58' ? 'btn-primary' : ''}" onclick="App.setPrinterPref('kertas', '58')">🧾 58 mm (384 titik)</button>
                <button type="button" class="btn ${prefs.kertas === '80' ? 'btn-primary' : ''}" onclick="App.setPrinterPref('kertas', '80')">🧾 80 mm (576 titik)</button>
              </div>
            </div>
            <div class="form-group">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <label>Ukuran Huruf Pratinjau &amp; Cetak (%)</label>
                <span class="badge badge-info tnum" id="lbl-huruf-pct">${prefs.huruf}%</span>
              </div>
              <input type="range" min="50" max="200" step="5" value="${prefs.huruf}" oninput="App.setPrinterPref('huruf', this.value)" style="width:100%;accent-color:var(--primary);">
              <div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--text-muted);">
                <span>50% (Padat)</span><span>100% (Standar)</span><span>200% (Besar)</span>
              </div>
            </div>

            <div id="live-struk-preview" class="thermal-preview-stage" style="margin:12px 0;"></div>

            <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn" onclick="App.cetakTesStruk()">🖨 Cetak Tes</button>
            </div>
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'akses' ? `
        <div class="grid-2col">
          <form class="card" onsubmit="App.saveAksesForm(event)">
            <div class="card-head"><div><h3>Hak Akses Karyawan Kasir &amp; Jam Shift</h3><p>Divalidasi langsung di server Google Apps Script.</p></div></div>
            ${[
              { k: 'perm_piutang_tambah', l: 'Izinkan Kasir menambah transaksi Piutang / Tempo' },
              { k: 'perm_titipan_tambah', l: 'Izinkan Kasir mencatat Titipan Barang pelanggan' },
              { k: 'perm_opname_input', l: 'Izinkan Kasir menginput Stok Opname fisik' },
              { k: 'perm_riwayat_lihat', l: 'Izinkan Kasir melihat Riwayat Transaksi penuh' },
              { k: 'perm_kendaraan_lihat', l: 'Izinkan Kasir melihat jadwal Kendaraan & Armada' }
            ].map(p => `
              <label style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-subtle);cursor:pointer;">
                <input type="checkbox" name="${p.k}" value="1" ${s[p.k] !== '0' ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary);">
                <span>${esc(p.l)}</span>
              </label>
            `).join('')}

            <div class="form-row-3" style="margin-top:14px;">
              <div class="form-group"><label>Shift Pagi Mulai</label><input type="time" name="shift_pagi" class="input" value="${esc(s.shift_pagi || '07:00')}"></div>
              <div class="form-group"><label>Shift Sore Mulai</label><input type="time" name="shift_sore" class="input" value="${esc(s.shift_sore || '15:00')}"></div>
              <div class="form-group"><label>Jam Tutup Toko</label><input type="time" name="shift_selesai" class="input" value="${esc(s.shift_selesai || '21:00')}"></div>
            </div>
            <button type="submit" class="btn btn-primary">💾 Simpan Hak Akses &amp; Shift</button>
          </form>

          <div class="card">
            <div class="card-head"><div><h3>Kelola Pilihan Dropdown</h3><p>Ganti nama otomatis memperbarui data barang/transaksi terkait.</p></div></div>
            <div class="form-group">
              <label>Pilih Daftar</label>
              <select class="input" onchange="App.setSubTab('dropdownKey', this.value)">
                <option value="opsi_kategori" ${UI.dropdownKey === 'opsi_kategori' ? 'selected' : ''}>Kategori Barang</option>
                <option value="opsi_satuan" ${UI.dropdownKey === 'opsi_satuan' ? 'selected' : ''}>Satuan Barang</option>
                <option value="opsi_lokasi" ${UI.dropdownKey === 'opsi_lokasi' ? 'selected' : ''}>Lokasi Rak / Gudang</option>
                <option value="opsi_pengeluaran" ${UI.dropdownKey === 'opsi_pengeluaran' ? 'selected' : ''}>Kategori Pengeluaran</option>
                <option value="opsi_alasan_keluar" ${UI.dropdownKey === 'opsi_alasan_keluar' ? 'selected' : ''}>Alasan Stok Keluar</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;margin-bottom:12px;">
              <input id="inp-opsi-baru" class="input" placeholder="Ketik pilihan baru...">
              <button type="button" class="btn btn-primary" onclick="App.kelolaOpsi('add')">+ Tambah</button>
            </div>
            <div style="max-height:300px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
              ${parseJsonList(s[UI.dropdownKey], []).map(item => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border-subtle);border-radius:var(--r-md);">
                  <span class="fw-600">${esc(item)}</span>
                  <div style="display:flex;gap:4px;">
                    <button type="button" class="btn btn-sm" onclick="App.renameOpsi('${esc(item)}')">Ganti Nama</button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="App.hapusOpsi('${esc(item)}')">✕</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'pengingat' ? `
        <div class="grid-2col">
          <form class="card" onsubmit="App.saveSettingsForm(event)">
            <div class="card-head"><div><h3>Pengingat Pajak &amp; Servis Harian</h3><p>Dikirim otomatis via Email &amp; WhatsApp sesuai batas hari sebelum jatuh tempo.</p></div></div>
            <div class="form-row">
              <div class="form-group"><label>Ingatkan H- (hari sebelum tempo)</label><input type="number" name="pengingat_hari_sebelum" class="input tnum" value="${esc(s.pengingat_hari_sebelum || '14')}"></div>
              <div class="form-group"><label>Jam Pemeriksaan Harian (WIB)</label><input type="number" min="0" max="23" name="pengingat_jam" class="input tnum" value="${esc(s.pengingat_jam || '7')}"></div>
            </div>
            <div class="form-group"><label>Daftar Penerima Email (pisahkan koma)</label><input name="pengingat_email" class="input" placeholder="owner@kianjaya.co.id" value="${esc(s.pengingat_email || '')}"></div>
            <div class="form-group"><label>Daftar Nomor WhatsApp Penerima Pengingat</label><input name="pengingat_wa" class="input" placeholder="081288994455" value="${esc(s.pengingat_wa || '')}"></div>
            <button type="submit" class="btn btn-primary">💾 Simpan Jadwal Pengingat</button>
          </form>

          <div class="card">
            <div class="card-head">
              <div><h3>Kredensial &amp; Token API Rahasia (Fonnte)</h3><p>Diamankan 100% di Script Properties server — tidak pernah dikirim ke browser.</p></div>
              <span class="badge ${s.fonnte_ada === '1' ? 'badge-success' : 'badge-neutral'}">${s.fonnte_ada === '1' ? 'Token Terpasang' : 'Belum Ada Token'}</span>
            </div>
            ${s.fonnte_mask ? `<div style="padding:10px 12px;background:var(--bg-elevated);border-radius:var(--r-md);margin-bottom:12px;font-family:var(--font-mono);font-size:13px;">Token Aktif: <b>${esc(s.fonnte_mask)}</b></div>` : ''}
            <div class="form-group">
              <label>Pasang / Ganti Token Fonnte Baru</label>
              <input id="inp-fonnte-token" type="password" class="input" placeholder="Tempel token API dari dashboard Fonnte..." autocomplete="off">
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" onclick="App.simpanTokenFonnte()">🔐 Simpan ke Script Properties</button>
              <button type="button" class="btn" onclick="App.tesKirimFonnte()">📲 Kirim WA Uji</button>
              ${s.fonnte_ada === '1' ? `<button type="button" class="btn btn-danger" onclick="App.hapusTokenFonnte()">Hapus Token</button>` : ''}
            </div>
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'karyawan' ? `
        <div class="table-card">
          <div style="padding:14px 18px;border-bottom:1px solid var(--border-subtle);display:flex;justify-content:space-between;align-items:center;">
            <h3 style="font-size:16px;">Daftar Akun Admin &amp; Karyawan Kasir</h3>
            <button type="button" class="btn btn-primary btn-sm" onclick="App.openKaryawanModal()">+ Tambah Akun</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Nama Lengkap</th><th>Email Login</th><th>Peran</th><th>Status</th><th>PIN</th><th class="text-right">Aksi</th></tr></thead>
              <tbody>
                ${(d.karyawan || []).map(k => `
                  <tr>
                    <td class="fw-700">${esc(k.Nama)}</td>
                    <td>${esc(k.Email)}</td>
                    <td><span class="badge ${k.Role === 'Admin' ? 'badge-info' : 'badge-neutral'}">${esc(k.Role)}</span></td>
                    <td><span class="badge ${k.Aktif === 'Tidak' ? 'badge-danger' : 'badge-success'}">${k.Aktif === 'Tidak' ? 'Nonaktif' : 'Aktif'}</span></td>
                    <td class="text-muted">•••••• (Hash HMAC)</td>
                    <td class="text-right">
                      <button type="button" class="btn btn-sm" onclick="App.openKaryawanModal('${esc(k.ID)}')">✎ Ubah / Reset PIN</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}

      ${UI.settingsTab === 'migrasi' ? `
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Migrasi &amp; Delta-Sync Database dari Spreadsheet Lama</h3>
              <p>Spreadsheet lama hanya dibaca (tidak disentuh). Pencocokan berbasis nama header, idempoten tanpa duplikat, dan tidak menimpa data baru.</p>
            </div>
          </div>
          <div class="form-group">
            <label>URL atau ID Google Spreadsheet Lama (harus di akun Google yang sama)</label>
            <input id="inp-migrasi-url" class="input" placeholder="https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz.../edit" value="${esc(UI.migrasiSourceUrl)}">
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
            <button type="button" class="btn" onclick="App.jalankanMigrasi(true)">🔍 1. Pindai Simulasi (Dry-Run)</button>
            <button type="button" class="btn btn-primary" onclick="App.jalankanMigrasi(false)">🚀 2. Eksekusi Impor / Delta-Sync</button>
          </div>
          ${UI.migrasiResult ? `
            <div style="padding:12px;border-radius:var(--r-md);background:var(--bg-elevated);margin-bottom:12px;">
              <b>Hasil ${UI.migrasiResult.dryRun ? 'Simulasi Pindai (Dry-Run)' : 'Eksekusi Migrasi'}</b> dari <i>${esc(UI.migrasiResult.sourceTitle)}</i>:
              Sumber <b>${num(UI.migrasiResult.ringkasan.sumber)}</b> baris •
              Baru <b class="text-success">+${num(UI.migrasiResult.ringkasan.baru)}</b> •
              Dilengkapi <b class="text-primary-blue">${num(UI.migrasiResult.ringkasan.dilengkapi)}</b> •
              Dilewati <b>${num(UI.migrasiResult.ringkasan.dilewati)}</b>
            </div>
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>Nama Sheet</th><th class="text-right">Baris Sumber</th><th class="text-right">Baris Baru</th><th class="text-right">Sel Dilengkapi</th><th class="text-right">Dilewati</th></tr></thead>
              <tbody>
                ${(UI.migrasiResult.detail || []).map(r => `
                  <tr>
                    <td class="fw-600">${esc(r.sheet)} ${!r.adaDiSumber ? '<small class="text-muted">(tidak ada di sumber)</small>' : ''}</td>
                    <td class="text-right tnum">${num(r.sumber)}</td>
                    <td class="text-right tnum text-success fw-700">+${num(r.baru)}</td>
                    <td class="text-right tnum">${num(r.dilengkapi)}</td>
                    <td class="text-right tnum text-muted">${num(r.dilewati)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table></div>
          ` : ''}
        </div>
      ` : ''}

      ${UI.settingsTab === 'cadangan' ? `
        <div class="grid-2col" style="margin-bottom:16px;">
          <div class="card">
            <div class="card-head"><div><h3>Cadangan Database Google Drive</h3><p>Mode "Satu Berkas" menimpa <code>Backup_Kasir_Terbaru</code> agar Drive tidak penuh.</p></div></div>
            <div class="form-group">
              <label>Mode Pencadangan Otomatis</label>
              <select id="sel-backup-mode" class="input" onchange="App.ubahModeBackup(this.value)">
                <option value="satu" ${s.backup_mode === 'satu' ? 'selected' : ''}>Satu Berkas Terbaru (Backup_Kasir_Terbaru — Disarankan)</option>
                <option value="harian" ${s.backup_mode === 'harian' ? 'selected' : ''}>Salinan Harian Bertanggal</option>
                <option value="mati" ${s.backup_mode === 'mati' ? 'selected' : ''}>Nonaktif</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" onclick="App.cadangkanSekarang()">☁ Cadangkan Sekarang</button>
              <button type="button" class="btn" onclick="App.openGantiPinModal()">🔑 Ganti PIN Saya</button>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><div><h3>Status Sinkronisasi &amp; Ketahanan</h3><p>Telemetri koneksi REST API &amp; antrean mutasi lokal.</p></div></div>
            <div style="display:grid;gap:8px;font-size:13.5px;margin-bottom:14px;">
              <div style="display:flex;justify-content:space-between;"><span>Status Jaringan</span><b>${Store.isOnline ? '🟢 Online' : '🟠 Offline'}</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Mode Backend</span><b>${Store.isDemoMode ? 'Sandbox Lokal (GAS_URL kosong)' : 'Google Apps Script REST API'}</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Antrean Offline</span><b class="tnum">${Store.queue.length} mutasi</b></div>
              <div style="display:flex;justify-content:space-between;"><span>Respons Server Terakhir</span><b class="tnum">${Store.lastSyncMs || 0} ms</b></div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn" onclick="App.forceSync()">🔄 Sinkronkan Paksa</button>
              <button type="button" class="btn btn-danger" onclick="window.ApiStore.clearCacheAndReload()">Hapus Cache Lokal</button>
            </div>
          </div>
        </div>

        <div class="table-card">
          <div style="padding:14px 18px;border-bottom:1px solid var(--border-subtle);"><h3 style="font-size:16px;">Log Aktivitas Terbaru (Teredaksi Otomatis)</h3></div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Waktu</th><th>Pengguna</th><th>Aksi</th><th>Rincian</th></tr></thead>
              <tbody>
                ${(d.logAktivitas || []).slice(0, 50).map(l => `
                  <tr>
                    <td style="white-space:nowrap;">${fmtDateTime(l.Waktu)}</td>
                    <td class="fw-600">${esc(l.Pengguna)}</td>
                    <td><span class="badge badge-neutral">${esc(l.Aksi)}</span></td>
                    <td><small style="font-family:var(--font-mono);word-break:break-all;">${esc(l.Data)}</small></td>
                  </tr>
                `).join('') || '<tr><td colspan="4" class="text-center text-muted">Belum ada log aktivitas.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      ` : ''}
    `;
  }

  // ========================================================================
  // VIEW 13: PUSAT OPERASIONAL MOBILE ("Lainnya" — screen (07).png)
  // ========================================================================
  function viewPusatOperasional() {
    const u = Store.session.user;
    const items = MENU_DEFS.filter(m => ['beranda','barang','kasir','riwayat'].indexOf(m.id) === -1 && canAccessMenu(m));
    return `
      <div class="page-header">
        <div><h1>Pusat Operasional</h1><p>${esc(u.Nama)} • ${isAdmin() ? 'Administrator Toko' : 'Kasir Operasional'}</p></div>
      </div>
      <div class="ops-hub-grid" style="margin-bottom:18px;">
        ${items.map(m => `
          <button type="button" class="ops-card" onclick="App.navigateTo('${m.id}')">
            <span class="kpi-icon">${m.icon}</span>
            <b style="font-size:15px;">${esc(m.label)}</b>
            <small class="text-primary-blue fw-600">Buka Modul &rarr;</small>
          </button>
        `).join('')}
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:10px;">
        <button type="button" class="btn btn-block" onclick="App.forceSync()">🔄 Sinkronkan Database Google Sheets</button>
        <button type="button" class="btn btn-block" onclick="App.cetakTesStruk()">🖨 Tes Kertas Thermal Struk (58mm/80mm)</button>
        <button type="button" class="btn btn-danger btn-block" onclick="App.logout()">⎋ Keluar / Ganti Akun Kasir</button>
      </div>
    `;
  }

  // ========================================================================
  // AKSI INTERAKTIF KASIR POS, CHECKOUT & NOTA STRUK
  // ========================================================================
  function selectProdUnit(barangId, unitIdx) {
    const b = (Store.data.barang || []).find(x => x.ID === barangId);
    if (!b) return;
    const units = getUnitsForBarang(b);
    UI.selectedUnitByBarang[barangId] = units[unitIdx] || units[0];
    renderCurrentView();
  }

  function addBarangToCart(barangId) {
    const b = (Store.data.barang || []).find(x => x.ID === barangId);
    if (!b) return;
    const units = getUnitsForBarang(b);
    const chosen = UI.selectedUnitByBarang[b.ID] || units[0];
    const bill = getActiveBill();

    const existing = bill.items.find(it => it.BarangID === b.ID && it.Satuan === chosen.satuan);
    if (existing) {
      existing.Qty = Number((toNum(existing.Qty) + 1).toFixed(4));
    } else {
      bill.items.push({
        BarangID: b.ID,
        Nama: b.Nama,
        Satuan: chosen.satuan,
        Isi: chosen.isi,
        HargaSatuan: chosen.harga,
        Qty: 1,
        Diskon: 0
      });
    }
    Store.saveBills();
    renderCurrentView();
  }

  function stepCartQty(idx, delta) {
    const bill = getActiveBill();
    if (!bill.items[idx]) return;
    const next = Number((toNum(bill.items[idx].Qty) + delta).toFixed(4));
    if (next <= 0) bill.items.splice(idx, 1);
    else bill.items[idx].Qty = next;
    Store.saveBills();
    renderCurrentView();
  }

  function setCartQty(idx, val) {
    const bill = getActiveBill();
    if (!bill.items[idx]) return;
    const n = toNum(val);
    if (n <= 0) bill.items.splice(idx, 1);
    else bill.items[idx].Qty = n;
    Store.saveBills();
    renderCurrentView();
  }

  function setCartItemDiscount(idx, val) {
    const bill = getActiveBill();
    if (!bill.items[idx]) return;
    bill.items[idx].Diskon = Math.max(0, toNum(val));
    Store.saveBills();
    renderCurrentView();
  }

  function removeCartItem(idx) {
    const bill = getActiveBill();
    bill.items.splice(idx, 1);
    Store.saveBills();
    renderCurrentView();
  }

  function updateBillMeta(key, val) {
    const bill = getActiveBill();
    bill[key] = Math.max(0, toNum(val));
    Store.saveBills();
    renderCurrentView();
  }

  function setBillCustomer(nama) {
    const bill = getActiveBill();
    bill.pelanggan = nama;
    const plg = (Store.data.pelanggan || []).find(p => p.Nama === nama);
    bill.waPelanggan = plg ? (plg.WhatsApp || '') : '';
    Store.saveBills();
  }

  function addParallelBill() {
    const nextNum = Store.bills.length + 1;
    Store.bills.push(Store.newEmptyBill('Bill ' + nextNum));
    Store.activeBillIndex = Store.bills.length - 1;
    Store.saveBills();
    toast('Bill paralel baru siap digunakan. Bill sebelumnya tetap tersimpan.', 'info');
    renderCurrentView();
  }

  function switchBill(idx) {
    Store.activeBillIndex = idx;
    Store.saveBills();
    renderCurrentView();
  }

  function clearActiveBill() {
    const bill = getActiveBill();
    if (Store.bills.length > 1) {
      Store.bills.splice(Store.activeBillIndex, 1);
      Store.activeBillIndex = Math.max(0, Store.activeBillIndex - 1);
    } else {
      Store.bills[0] = Store.newEmptyBill('Bill 1');
    }
    Store.saveBills();
    renderCurrentView();
  }

  function openCheckoutModal() {
    const bill = getActiveBill();
    if (!bill.items.length) return;
    const totals = calcBillTotals(bill);

    // Cek apakah menyebabkan stok menjadi minus (PRD 5.3)
    const minusItems = [];
    bill.items.forEach(it => {
      const b = (Store.data.barang || []).find(x => x.ID === it.BarangID);
      if (b) {
        const butuhDasar = toNum(it.Qty) * toNum(it.Isi || 1);
        if (toNum(b.Stok) - butuhDasar < 0) {
          minusItems.push(`${b.Nama} (Stok: ${b.Stok} ${b.Satuan}, Dijual: ${butuhDasar} ${b.Satuan})`);
        }
      }
    });

    const in30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    openModal('Pembayaran Kasir — ' + bill.label, `
      ${minusItems.length > 0 ? `
        <div style="padding:10px 12px;border-radius:var(--r-md);background:var(--warning-bg);border:1px solid var(--warning-border);color:var(--warning);margin-bottom:14px;font-size:13px;">
          <b>⚠ Perhatian: Stok Menjadi Minus!</b><br>
          ${minusItems.map(esc).join('<br>')}
          <div style="margin-top:6px;"><label style="display:flex;align-items:center;gap:6px;font-weight:700;cursor:pointer;"><input type="checkbox" id="chk-konfirmasi-minus"> Saya konfirmasi tetap lanjutkan penjualan ini</label></div>
        </div>
      ` : ''}

      <div style="padding:14px;border-radius:var(--r-lg);background:var(--primary-soft);border:1px solid var(--primary-border);display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <div><div style="font-size:12px;color:var(--text-secondary);">Total Tagihan (${esc(bill.pelanggan)})</div><div class="fw-700 tnum text-primary-blue" style="font-size:26px;">${rp(totals.total)}</div></div>
        <span class="badge badge-info">${bill.items.length} Baris</span>
      </div>

      <div class="form-row">
        <div class="form-group">
          <label>Metode Pembayaran</label>
          <select id="co-metode" class="input" onchange="App.onCheckoutMetodeChange()">
            <option value="Tunai">Tunai (Cash)</option>
            <option value="Transfer">Transfer Bank</option>
            <option value="QRIS">QRIS</option>
            <option value="Kombinasi">Kombinasi Tunai + Transfer</option>
            <option value="Piutang">Piutang / Tempo Proyek</option>
          </select>
        </div>
        <div class="form-group">
          <label id="lbl-co-bayar">Nominal Diterima (Rp)</label>
          <input id="co-bayar" type="number" min="0" class="input tnum fw-700" value="${totals.total}" oninput="App.updateCheckoutKembalian(${totals.total})">
        </div>
      </div>

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(${totals.total}, ${totals.total})">Uang Pas</button>
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(0, ${totals.total})">Rp 0 (Full Tempo)</button>
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(${Math.ceil(totals.total / 50000) * 50000}, ${totals.total})">${rp(Math.ceil(totals.total / 50000) * 50000)}</button>
        <button type="button" class="btn btn-sm" onclick="App.setQuickCash(${Math.ceil(totals.total / 100000) * 100000}, ${totals.total})">${rp(Math.ceil(totals.total / 100000) * 100000)}</button>
      </div>

      <div id="co-tempo-wrap" class="form-group" hidden>
        <label>Tanggal Jatuh Tempo Piutang</label>
        <input id="co-tempo-tgl" type="date" class="input" value="${in30}">
      </div>

      <div id="co-kembali-box" style="padding:10px 14px;border-radius:var(--r-md);background:var(--bg-elevated);display:flex;justify-content:space-between;margin-bottom:12px;">
        <span>Kembalian</span><b id="co-kembali-val" class="tnum text-success">Rp 0</b>
      </div>

      <div class="form-group">
        <label>Catatan Nota / Alamat Pengiriman (Opsional)</label>
        <input id="co-catatan" class="input" placeholder="Misal: Kirim sore pakai Elf ke proyek..." value="${esc(bill.catatan || '')}">
      </div>

      <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
        <input type="checkbox" id="co-titipan" style="width:17px;height:17px;accent-color:var(--primary);">
        <span>Tandai sebagai <b>Barang Titipan Pelanggan</b> (belum dibawa sekarang)</span>
      </label>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary btn-lg" onclick="App.submitCheckout(${minusItems.length > 0})">✓ Selesaikan &amp; Cetak Nota</button>
    `);
  }

  function onCheckoutMetodeChange() {
    const m = $('co-metode').value;
    $('co-tempo-wrap').hidden = m !== 'Piutang';
    const bill = getActiveBill();
    const totals = calcBillTotals(bill);
    if (m === 'Piutang') $('co-bayar').value = 0;
    else $('co-bayar').value = totals.total;
    updateCheckoutKembalian(totals.total);
  }

  function setQuickCash(val, total) {
    $('co-bayar').value = val;
    if (val < total) {
      $('co-metode').value = 'Piutang';
      $('co-tempo-wrap').hidden = false;
    }
    updateCheckoutKembalian(total);
  }

  function updateCheckoutKembalian(total) {
    const bayar = toNum($('co-bayar').value);
    const m = $('co-metode').value;
    const box = $('co-kembali-box');
    if (bayar >= total) {
      box.innerHTML = `<span>Kembalian</span><b class="tnum text-success">${rp(bayar - total)}</b>`;
    } else {
      box.innerHTML = `<span>${m === 'Piutang' ? 'Sisa Masuk Piutang' : 'Kurang Bayar'}</span><b class="tnum text-danger">${rp(total - bayar)}</b>`;
    }
  }

  async function submitCheckout(hasMinusWarning) {
    if (hasMinusWarning) {
      const chk = $('chk-konfirmasi-minus');
      if (!chk || !chk.checked) {
        toast('Centang konfirmasi "Stok Menjadi Minus" terlebih dahulu.', 'warning');
        return;
      }
    }

    const bill = getActiveBill();
    const totals = calcBillTotals(bill);
    const metode = $('co-metode').value;
    const bayar = toNum($('co-bayar').value);
    if (metode !== 'Piutang' && bayar < totals.total) {
      toast('Nominal bayar kurang dari total! Pilih metode "Piutang" jika pembayaran tempo.', 'danger');
      return;
    }

    const now = new Date().toISOString().slice(0, 19);
    const tglCompact = todayStr().replace(/-/g, '');
    const urut = String(((Store.data.transaksi || []).length + 1)).padStart(4, '0');
    const noNota = 'TRX-' + tglCompact + '-' + urut;
    const clientId = 'CLI-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);

    const payload = {
      No: noNota,
      Tanggal: now,
      ClientID: clientId,
      Pelanggan: bill.pelanggan,
      waPelanggan: bill.waPelanggan,
      items: bill.items.map(it => Object.assign({}, it, {
        Subtotal: Math.max(0, Math.round(toNum(it.Qty) * toNum(it.HargaSatuan) - toNum(it.Diskon)))
      })),
      Diskon: totals.diskon,
      PPNPersen: totals.ppnPersen,
      Ongkir: totals.ongkir,
      Metode: metode,
      Bayar: bayar,
      TempoTanggal: metode === 'Piutang' ? ($('co-tempo-tgl').value || todayStr()) : '',
      Catatan: $('co-catatan').value.trim(),
      isTitipan: $('co-titipan').checked
    };

    const txLocal = {
      No: noNota,
      Tanggal: now,
      Pelanggan: payload.Pelanggan,
      Subtotal: totals.subtotal,
      Diskon: totals.diskon,
      Total: totals.total,
      Bayar: bayar,
      Kembalian: Math.max(0, bayar - totals.total),
      Metode: metode,
      Kasir: Store.session.user.Nama,
      Status: (metode === 'Piutang' && bayar < totals.total) ? 'Piutang' : 'Selesai',
      Catatan: payload.Catatan,
      ClientID: clientId,
      Shift: $('topbar-shift').textContent.indexOf('Sore') > -1 ? 'Sore' : 'Pagi',
      TempoTanggal: payload.TempoTanggal,
      Ongkir: totals.ongkir,
      PPNPersen: totals.ppnPersen,
      PPN: totals.ppn,
      qrToken: noNota + '.LOCALQR'
    };

    // Optimistic UI 0ms: langsung potong stok lokal, simpan transaksi, bersihkan bill & tampilkan nota!
    closeModal();
    clearActiveBill();

    const res = await Store.enqueueOrSend('transaksi.simpan', payload, (snap) => {
      snap.transaksi = [txLocal].concat(snap.transaksi || []);
      payload.items.forEach(it => {
        snap.detailTransaksi.push(Object.assign({ No: noNota }, it));
        const b = (snap.barang || []).find(x => x.ID === it.BarangID);
        if (b) b.Stok = Number((toNum(b.Stok) - toNum(it.Qty) * toNum(it.Isi || 1)).toFixed(4));
      });
      if (metode === 'Piutang' && totals.total > bayar) {
        snap.piutang.unshift({
          ID: 'PTG-' + Date.now(), No: noNota, Pelanggan: payload.Pelanggan, Tanggal: now,
          Jumlah: totals.total, SudahDibayar: bayar, Sisa: totals.total - bayar,
          JatuhTempo: payload.TempoTanggal, Status: 'Belum Lunas', Catatan: payload.Catatan
        });
      }
      if (payload.isTitipan) {
        payload.items.forEach(it => {
          snap.titipan.unshift({
            ID: 'TTP-' + Date.now(), Pelanggan: payload.Pelanggan, Barang: it.Nama,
            Jumlah: it.Qty, Satuan: it.Satuan, Tanggal: now, Status: 'Dititipkan', Catatan: payload.Catatan, No: noNota
          });
        });
      }
    });

    if (res && res.data && res.data.transaksi) {
      // Perbarui nomor nota & token HMAC QR resmi dari server bila online
      const srvTx = res.data.transaksi;
      const idx = (Store.data.transaksi || []).findIndex(t => t.ClientID === clientId);
      if (idx > -1) {
        Store.data.transaksi[idx] = srvTx;
        Store.saveSnapshot();
      }
      openReceiptModal(srvTx.No);
    } else {
      openReceiptModal(noNota);
    }
    toast(res && res.offlineQueued ? 'Transaksi disimpan di antrean Offline!' : 'Transaksi berhasil disimpan!', 'success');
    renderCurrentView();
  }

  // Modal Detail Transaksi & Cetak/Bagikan Struk (PRD 5.4 & 5.5)
  function openReceiptModal(noTx) {
    const d = Store.data;
    const tx = (d.transaksi || []).find(t => String(t.No) === String(noTx));
    if (!tx) { toast('Transaksi tidak ditemukan.', 'danger'); return; }
    const details = (d.detailTransaksi || []).filter(dt => String(dt.No) === String(noTx));
    const prefs = Printer.getDevicePrefs(d.pengaturan);
    const strukData = Printer.mapTransaksiToStruk(tx, details, d.pengaturan);
    const previewHtml = Printer.renderPreviewHtml(strukData, prefs);

    const plg = (d.pelanggan || []).find(p => p.Nama === tx.Pelanggan);
    const waDefault = plg ? plg.WhatsApp : '';

    openModal('Nota Transaksi #' + tx.No, `
      <div class="thermal-preview-stage" style="margin-bottom:14px;">${previewHtml}</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;">
        <button type="button" class="btn btn-primary" onclick="App.doReceiptAction('print', '${esc(tx.No)}')">🖨 Cetak Struk (${prefs.kertas}mm)</button>
        <button type="button" class="btn btn-success" onclick="App.doReceiptAction('wa_png', '${esc(tx.No)}', '${esc(waDefault)}')">📲 Bagikan PNG WhatsApp</button>
        <button type="button" class="btn" onclick="App.doReceiptAction('png', '${esc(tx.No)}')">⬇ Unduh Gambar PNG</button>
        <button type="button" class="btn" onclick="App.doReceiptAction('bt', '${esc(tx.No)}')">🔵 Bluetooth ESC/POS</button>
        <button type="button" class="btn" onclick="App.doReceiptAction('rawbt', '${esc(tx.No)}')">🤖 RawBT Android</button>
        <button type="button" class="btn" onclick="App.openFonnteNotaModal('${esc(tx.No)}', '${esc(waDefault)}')">⚡ Kirim WA Otomatis</button>
        <button type="button" class="btn" onclick="App.cetakSuratJalan('${esc(tx.No)}')">📄 Surat Jalan Ber-QR</button>
      </div>
    `, `<button type="button" class="btn" onclick="App.closeModal()">Tutup</button>`, true);
  }

  async function doReceiptAction(mode, noTx, waPhone) {
    const d = Store.data;
    const tx = (d.transaksi || []).find(t => String(t.No) === String(noTx));
    if (!tx) return;
    const details = (d.detailTransaksi || []).filter(dt => String(dt.No) === String(noTx));
    const prefs = Printer.getDevicePrefs(d.pengaturan);
    const strukData = Printer.mapTransaksiToStruk(tx, details, d.pengaturan);

    try {
      if (mode === 'print') Printer.printBrowser(strukData, prefs);
      else if (mode === 'png') { await Printer.downloadPng(strukData, prefs); toast('Gambar nota PNG diunduh.', 'success'); }
      else if (mode === 'wa_png') {
        const r = await Printer.shareWhatsAppPng(strukData, prefs, waPhone);
        toast(r.message, 'success');
      } else if (mode === 'bt') {
        await Printer.printWebBluetooth(strukData, prefs);
        toast('Terkirim ke printer Bluetooth!', 'success');
      } else if (mode === 'rawbt') {
        Printer.printRawBt(strukData, prefs);
      }
    } catch (e) {
      toast(e.message || 'Gagal memproses struk.', 'danger');
    }
  }

  function openFonnteNotaModal(noTx, waDefault) {
    openModal('Kirim Nota Otomatis via Fonnte WA', `
      <div class="form-group">
        <label>Nomor WhatsApp Pelanggan (pisahkan koma jika lebih dari satu)</label>
        <input id="inp-wa-otomatis" class="input" placeholder="0812..." value="${esc(waDefault || '')}">
      </div>
    `, `
      <button type="button" class="btn" onclick="App.openReceiptModal('${esc(noTx)}')">Kembali</button>
      <button type="button" class="btn btn-primary" onclick="App.kirimNotaFonnte('${esc(noTx)}')">⚡ Kirim Sekarang</button>
    `);
  }

  async function kirimNotaFonnte(noTx) {
    const tujuan = $('inp-wa-otomatis').value.trim();
    if (!tujuan) { toast('Masukkan nomor WhatsApp pelanggan.', 'warning'); return; }
    const tx = (Store.data.transaksi || []).find(t => String(t.No) === String(noTx));
    const details = (Store.data.detailTransaksi || []).filter(d => String(d.No) === String(noTx));
    const s = Store.data.pengaturan || {};
    const pesan = `*${s.toko_nama || 'TB. Kian Jaya'}*\nNo: *${tx.No}*\nPelanggan: ${tx.Pelanggan}\n`
      + details.map(d => `- ${d.Nama} (${d.Qty} ${d.Satuan} x ${rp(d.HargaSatuan)})`).join('\n')
      + `\n*TOTAL: ${rp(tx.Total)}* (${tx.Status})\n${Printer.buildVerifyUrl(tx.qrToken || tx.No)}`;

    const res = await Store.callServer('wa.kirim', { tujuan, pesan, refId: noTx });
    if (res && (res.ok || res.success)) {
      toast('Nota berhasil dikirim otomatis via Fonnte!', 'success');
      closeModal();
    } else {
      toast((res && res.pesan) || 'Gagal kirim WA. Pastikan Token Fonnte sudah diisi di Pengaturan.', 'danger');
    }
  }

  function cetakSuratJalan(noTx) {
    const tx = (Store.data.transaksi || []).find(t => String(t.No) === String(noTx));
    const details = (Store.data.detailTransaksi || []).filter(d => String(d.No) === String(noTx));
    const s = Store.data.pengaturan || {};
    if (!tx) return;
    Printer.printDokumenResmi({
      tokoNama: s.toko_nama,
      tokoAlamat: s.toko_alamat,
      tokoWa: s.toko_wa,
      judul: 'SURAT JALAN & FAKTUR MATERIAL',
      nomor: tx.No,
      tanggal: fmtDateTime(tx.Tanggal),
      subjek: tx.Pelanggan,
      keterangan: details.map(d => `${d.Nama} (${d.Qty} ${d.Satuan})`).join(', '),
      nominal: tx.Total,
      metode: tx.Metode + ' • ' + tx.Status,
      qrToken: tx.qrToken || tx.No,
      oleh: tx.Kasir
    });
  }

  // ========================================================================
  // MODAL CRUD BARANG (Multi-Satuan, Markup %, Salin Barang & Foto Kamera)
  // ========================================================================
  let _tempKonversi = [];
  let _tempFotoUrl = '';

  function openBarangModal(id, isCopy) {
    const d = Store.data;
    const s = d.pengaturan || {};
    const src = id ? (d.barang || []).find(b => b.ID === id) : null;
    _tempKonversi = src ? parseJsonList(src.Konversi, []) : [];
    _tempFotoUrl = (src && !isCopy) ? (src.Foto || '') : '';

    const kategoris = parseJsonList(s.opsi_kategori, []);
    const satuans = parseJsonList(s.opsi_satuan, []);
    const lokasis = parseJsonList(s.opsi_lokasi, []);

    const beli = src ? toNum(src.HargaBeli) : 0;
    const jual = src ? toNum(src.HargaJual) : 0;
    const pct = beli > 0 ? (((jual - beli) / beli) * 100).toFixed(1) : '15';

    openModal(isCopy ? 'Salin Barang (Varian Baru)' : (src ? 'Ubah Data Barang' : 'Tambah Barang Baru'), `
      <form id="form-barang" onsubmit="App.submitBarangForm(event, '${src && !isCopy ? esc(src.ID) : ''}')">
        <div class="form-row">
          <div class="form-group"><label>Nama Barang / Material *</label><input id="brg-nama" class="input" required value="${esc(src ? (isCopy ? src.Nama + ' (Varian)' : src.Nama) : '')}"></div>
          <div class="form-group"><label>Kode SKU</label><input id="brg-kode" class="input" value="${esc(src && !isCopy ? src.Kode : 'SKU-' + Math.floor(1000 + Math.random() * 9000))}"></div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>Kategori</label>
            <select id="brg-kat" class="input">${kategoris.map(k => `<option value="${esc(k)}" ${src && src.Kategori === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>
          </div>
          <div class="form-group">
            <label>Satuan Dasar</label>
            <select id="brg-sat" class="input">${satuans.map(st => `<option value="${esc(st)}" ${src && src.Satuan === st ? 'selected' : ''}>${esc(st)}</option>`).join('')}</select>
          </div>
          <div class="form-group">
            <label>Lokasi Rak / Gudang</label>
            <select id="brg-lok" class="input"><option value="">- Pilih -</option>${lokasis.map(l => `<option value="${esc(l)}" ${src && src.Lokasi === l ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>
          </div>
        </div>

        <div class="form-row-3">
          <div class="form-group"><label>Harga Beli / Modal (Rp)</label><input id="brg-beli" type="number" min="0" class="input tnum" value="${beli}" oninput="App.syncMarkupFromHarga()"></div>
          <div class="form-group"><label>Markup Keuntungan (%)</label><input id="brg-markup" type="number" step="0.1" class="input tnum" value="${pct}" oninput="App.hitungHargaDariMarkup()"></div>
          <div class="form-group"><label>Harga Jual Dasar (Rp) *</label><input id="brg-jual" type="number" min="0" class="input tnum fw-700" required value="${jual}" oninput="App.syncMarkupFromHarga()"></div>
        </div>

        <div class="form-row-3">
          <div class="form-group"><label>Stok Fisik (Satuan Dasar)</label><input id="brg-stok" type="number" step="any" class="input tnum" value="${src ? toNum(src.Stok) : 0}"></div>
          <div class="form-group"><label>Batas Stok Minimum</label><input id="brg-min" type="number" step="any" class="input tnum" value="${src ? toNum(src.StokMin) : 10}"></div>
          <div class="form-group"><label>Barcode EAN / Scanner</label><input id="brg-barcode" class="input" value="${esc(src && !isCopy ? (src.Barcode || '') : '')}"></div>
        </div>

        <!-- Multi Satuan Bertingkat (PRD 5.2) -->
        <div style="padding:12px;border:1px solid var(--border-color);border-radius:var(--r-md);background:var(--bg-elevated);margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div><b>Multi-Satuan Bertingkat (Konversi)</b><div class="text-muted" style="font-size:12px;">Contoh: Paku dasar Kg &rarr; tambah Kotak (isi 25, harga 485000), Ons (isi 0.1, harga 2500)</div></div>
            <button type="button" class="btn btn-sm" onclick="App.addKonversiRow()">+ Satuan Jual</button>
          </div>
          <div id="konversi-rows"></div>
        </div>

        <!-- Foto Barang Opsional (Berkas / Kamera Ponsel) -->
        <div class="form-group">
          <label>Foto Barang (Opsional — dari Berkas atau Kamera)</label>
          <input type="file" accept="image/*" capture="environment" class="input" onchange="App.handleFotoBarangFile(event)">
          <div id="foto-preview-box" style="margin-top:6px;">${_tempFotoUrl ? `<img src="${esc(_tempFotoUrl)}" alt="Foto" style="height:64px;border-radius:8px;">` : ''}</div>
        </div>
      </form>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="submit" form="form-barang" class="btn btn-primary">💾 Simpan Barang</button>
    `, true);

    renderKonversiRows();
  }

  function renderKonversiRows() {
    const box = $('konversi-rows');
    if (!box) return;
    if (!_tempKonversi.length) {
      box.innerHTML = '<small class="text-muted">Belum ada satuan tambahan (hanya memakai satuan dasar).</small>';
      return;
    }
    box.innerHTML = _tempKonversi.map((k, i) => `
      <div style="display:grid;grid-template-columns:1.2fr 0.8fr 1fr auto;gap:8px;margin-bottom:6px;align-items:center;">
        <input class="input" style="min-height:36px;" placeholder="Nama Satuan (mis. Dus)" value="${esc(k.satuan)}" oninput="App.editKonv(${i}, 'satuan', this.value)">
        <input type="number" step="any" class="input tnum" style="min-height:36px;" placeholder="Isi thd dasar" value="${k.isi}" oninput="App.editKonv(${i}, 'isi', this.value)">
        <input type="number" class="input tnum" style="min-height:36px;" placeholder="Harga Jual" value="${k.harga}" oninput="App.editKonv(${i}, 'harga', this.value)">
        <button type="button" class="btn btn-danger btn-sm" onclick="App.removeKonv(${i})">✕</button>
      </div>
    `).join('');
  }

  function addKonversiRow() {
    _tempKonversi.push({ satuan: '', isi: 1, harga: 0 });
    renderKonversiRows();
  }

  function editKonv(i, key, val) {
    if (!_tempKonversi[i]) return;
    _tempKonversi[i][key] = key === 'satuan' ? val : toNum(val);
  }

  function removeKonv(i) {
    _tempKonversi.splice(i, 1);
    renderKonversiRows();
  }

  function hitungHargaDariMarkup() {
    const beli = toNum($('brg-beli').value);
    const pct = toNum($('brg-markup').value);
    if (beli > 0) $('brg-jual').value = Math.round(beli * (1 + pct / 100));
  }

  function syncMarkupFromHarga() {
    const beli = toNum($('brg-beli').value);
    const jual = toNum($('brg-jual').value);
    if (beli > 0) $('brg-markup').value = (((jual - beli) / beli) * 100).toFixed(1);
  }

  function handleFotoBarangFile(ev) {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = async () => {
        const cv = document.createElement('canvas');
        const maxSide = 480;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        cv.width = Math.round(img.width * scale);
        cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        const compressed = cv.toDataURL('image/jpeg', 0.78);
        _tempFotoUrl = compressed;
        if ($('foto-preview-box')) $('foto-preview-box').innerHTML = `<img src="${compressed}" alt="Foto" style="height:64px;border-radius:8px;">`;
        if (!Store.isDemoMode && Store.isOnline) {
          const up = await Store.callServer('barang.foto', { base64: compressed });
          if (up && up.data && up.data.url) _tempFotoUrl = up.data.url;
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  async function submitBarangForm(ev, existingId) {
    ev.preventDefault();
    const id = existingId || ('BRG-' + Date.now());
    const cleanKonv = _tempKonversi.filter(k => String(k.satuan).trim() && toNum(k.isi) > 0);
    const row = {
      ID: id,
      Nama: $('brg-nama').value.trim(),
      Kode: $('brg-kode').value.trim(),
      Kategori: $('brg-kat').value,
      Satuan: $('brg-sat').value,
      Lokasi: $('brg-lok').value,
      HargaBeli: toNum($('brg-beli').value),
      HargaJual: toNum($('brg-jual').value),
      Stok: toNum($('brg-stok').value),
      StokMin: toNum($('brg-min').value),
      Barcode: $('brg-barcode').value.trim(),
      Konversi: JSON.stringify(cleanKonv),
      Foto: _tempFotoUrl,
      Diubah: new Date().toISOString().slice(0, 19)
    };

    closeModal();
    await Store.enqueueOrSend('barang.simpan', row, (snap) => {
      const idx = (snap.barang || []).findIndex(b => b.ID === id);
      if (idx > -1) snap.barang[idx] = row;
      else snap.barang.unshift(row);
    });
    toast('Barang "' + row.Nama + '" berhasil disimpan!', 'success');
    renderCurrentView();
  }

  async function hapusBarang(id) {
    const b = (Store.data.barang || []).find(x => x.ID === id);
    if (!b || !confirm('Hapus barang "' + b.Nama + '"?')) return;
    await Store.enqueueOrSend('barang.hapus', { ID: id, Nama: b.Nama }, (snap) => {
      snap.barang = (snap.barang || []).filter(x => x.ID !== id);
    });
    toast('Barang dihapus.', 'info');
    renderCurrentView();
  }

  function openBulkBarangModal() {
    const ids = Object.keys(UI.selectedBarangIds).filter(k => UI.selectedBarangIds[k]);
    if (!ids.length) { toast('Centang minimal 1 barang di tabel terlebih dahulu.', 'warning'); return; }
    const s = Store.data.pengaturan || {};
    const kategoris = parseJsonList(s.opsi_kategori, []);
    openModal(`Ubah Massal (${ids.length} Barang Terpilih)`, `
      <div class="form-group"><label>Pindahkan ke Kategori (kosongkan jika tidak diubah)</label><select id="blk-kat" class="input"><option value="">-- Tetap --</option>${kategoris.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}</select></div>
      <div class="form-group"><label>Set Harga Jual dari Markup Modal (%)</label><input id="blk-markup" type="number" step="0.1" class="input tnum" placeholder="Misal: 18 (berarti modal + 18%)"></div>
      <div class="form-group"><label>Atau Naikkan/Turunkan Harga Jual Saat Ini (%)</label><input id="blk-naik" type="number" step="0.1" class="input tnum" placeholder="Misal: 5 atau -5"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBulkBarang()">Terapkan ke ${ids.length} Barang</button>
    `);
  }

  async function submitBulkBarang() {
    const ids = Object.keys(UI.selectedBarangIds).filter(k => UI.selectedBarangIds[k]);
    const kat = $('blk-kat').value;
    const markupPersen = $('blk-markup').value;
    const naikPersen = $('blk-naik').value;
    closeModal();

    await Store.enqueueOrSend('barang.bulk', { ids, Kategori: kat, markupPersen, naikPersen }, (snap) => {
      (snap.barang || []).forEach(b => {
        if (ids.indexOf(b.ID) === -1) return;
        if (kat) b.Kategori = kat;
        if (markupPersen !== '') b.HargaJual = Math.round(toNum(b.HargaBeli) * (1 + toNum(markupPersen) / 100));
        else if (naikPersen !== '') b.HargaJual = Math.round(toNum(b.HargaJual) * (1 + toNum(naikPersen) / 100));
      });
    });
    UI.selectedBarangIds = {};
    toast('Perubahan massal berhasil diterapkan!', 'success');
    renderCurrentView();
  }

  // ========================================================================
  // MODAL OPERASIONAL LAINNYA (Pelanggan, Stok, Piutang, Tagihan, Armada, Setelan)
  // ========================================================================
  function openPelangganModal(id, fromPos) {
    const p = id ? (Store.data.pelanggan || []).find(x => x.ID === id) : null;
    openModal(p ? 'Ubah Pelanggan' : 'Tambah Pelanggan Baru', `
      <div class="form-group"><label>Nama Lengkap / Nama Proyek *</label><input id="plg-nama" class="input" value="${esc(p ? p.Nama : '')}" required></div>
      <div class="form-row">
        <div class="form-group"><label>Nomor WhatsApp</label><input id="plg-wa" class="input" placeholder="0812..." value="${esc(p ? p.WhatsApp : '')}"></div>
        <div class="form-group"><label>Tipe Pelanggan</label><select id="plg-tipe" class="input">${['Eceran','Kontraktor','Proyek','Toko Binaan'].map(t => `<option value="${t}" ${p && p.Tipe === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label>Alamat</label><input id="plg-alamat" class="input" value="${esc(p ? p.Alamat : '')}"></div>
      <div class="form-group"><label>Catatan</label><input id="plg-cat" class="input" value="${esc(p ? p.Catatan : '')}"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPelanggan('${p ? esc(p.ID) : ''}', ${!!fromPos})">Simpan Pelanggan</button>
    `);
  }

  async function submitPelanggan(existingId, fromPos) {
    const nama = $('plg-nama').value.trim();
    if (!nama) { toast('Nama pelanggan wajib diisi.', 'warning'); return; }
    const row = {
      ID: existingId || ('PLG-' + Date.now()),
      Nama: nama,
      WhatsApp: $('plg-wa').value.trim(),
      Tipe: $('plg-tipe').value,
      Alamat: $('plg-alamat').value.trim(),
      Catatan: $('plg-cat').value.trim()
    };
    closeModal();
    await Store.enqueueOrSend('pelanggan.simpan', row, (snap) => {
      const idx = (snap.pelanggan || []).findIndex(x => x.ID === row.ID);
      if (idx > -1) snap.pelanggan[idx] = row;
      else snap.pelanggan.push(row);
    });
    if (fromPos) setBillCustomer(row.Nama);
    toast('Pelanggan disimpan.', 'success');
    renderCurrentView();
  }

  function openStokMasukModal() {
    const d = Store.data;
    openModal('Catat Stok Masuk Gudang', `
      <div class="form-group">
        <label>Pilih Barang *</label>
        <select id="sm-brg" class="input">${(d.barang || []).map(b => `<option value="${esc(b.ID)}">${esc(b.Nama)} (Stok: ${b.Stok} ${esc(b.Satuan)})</option>`).join('')}</select>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Qty Masuk (Satuan Dasar) *</label><input id="sm-qty" type="number" step="any" min="0.01" class="input tnum" value="10"></div>
        <div class="form-group"><label>Harga Beli per Satuan (Rp)</label><input id="sm-harga" type="number" min="0" class="input tnum" placeholder="Kosongkan = harga lama"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Supplier</label><input id="sm-sup" class="input" list="list-sup" placeholder="Nama Supplier"><datalist id="list-sup">${(d.supplier || []).map(s => `<option value="${esc(s.Nama)}">`).join('')}</datalist></div>
        <div class="form-group"><label>Status Pembayaran Supplier</label><select id="sm-tipe" class="input"><option value="Lunas">Lunas</option><option value="Hutang">Hutang Supplier (Tempo)</option><option value="Konsinyasi">Barang Titipan / Konsinyasi</option></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Jatuh Tempo (bila Hutang)</label><input id="sm-tempo" type="date" class="input"></div>
        <div class="form-group"><label>No. Surat Jalan / Referensi</label><input id="sm-ref" class="input" placeholder="SJ-001"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitStokMasuk()">Simpan Stok Masuk</button>
    `);
  }

  async function submitStokMasuk() {
    const brgId = $('sm-brg').value;
    const qty = toNum($('sm-qty').value);
    if (!brgId || qty <= 0) return;
    const b = (Store.data.barang || []).find(x => x.ID === brgId);
    const harga = toNum($('sm-harga').value) || toNum(b.HargaBeli);
    const tipeBayar = $('sm-tipe').value;
    const sup = $('sm-sup').value.trim() || '-';
    const payload = {
      BarangID: brgId, Qty: qty, Satuan: b.Satuan, Isi: 1, HargaBeli: harga,
      Supplier: sup, tipeBayar: tipeBayar, JatuhTempo: $('sm-tempo').value, Referensi: $('sm-ref').value
    };
    closeModal();
    await Store.enqueueOrSend('stok.masuk', payload, (snap) => {
      const target = (snap.barang || []).find(x => x.ID === brgId);
      if (target) { target.Stok = toNum(target.Stok) + qty; target.HargaBeli = harga; }
      const hId = (tipeBayar === 'Hutang' || tipeBayar === 'Konsinyasi') ? ('HTG-' + Date.now()) : '';
      snap.stokMasuk.push({
        ID: 'SM-' + Date.now(), Tanggal: new Date().toISOString().slice(0, 19),
        Barang: b.Nama, Satuan: b.Satuan, Qty: qty, HargaBeli: harga, Supplier: sup,
        Catatan: payload.Referensi, Pencatat: Store.session.user.Nama, HutangID: hId
      });
      if (hId) {
        snap.hutangSupplier.push({
          ID: hId, Tanggal: new Date().toISOString().slice(0, 19), Supplier: sup,
          Referensi: payload.Referensi || hId, Total: qty * harga, Dibayar: 0, Sisa: qty * harga,
          JatuhTempo: payload.JatuhTempo, Status: tipeBayar === 'Konsinyasi' ? 'Konsinyasi' : 'Belum Lunas'
        });
      }
    });
    toast('Stok masuk berhasil ditambahkan!', 'success');
    renderCurrentView();
  }

  function openStokKeluarModal() {
    const d = Store.data;
    const alasans = parseJsonList((d.pengaturan || {}).opsi_alasan_keluar, ['Rusak / Pecah Gudang']);
    openModal('Catat Stok Keluar (Non-Penjualan)', `
      <div class="form-group"><label>Pilih Barang</label><select id="sk-brg" class="input">${(d.barang || []).map(b => `<option value="${esc(b.ID)}">${esc(b.Nama)} (Stok: ${b.Stok} ${esc(b.Satuan)})</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Qty Keluar</label><input id="sk-qty" type="number" step="any" min="0.01" class="input tnum" value="1"></div>
        <div class="form-group"><label>Alasan</label><select id="sk-alasan" class="input">${alasans.map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join('')}</select></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="sk-cat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitStokKeluar()">Simpan Stok Keluar</button>
    `);
  }

  async function submitStokKeluar() {
    const brgId = $('sk-brg').value;
    const qty = toNum($('sk-qty').value);
    const alasan = $('sk-alasan').value;
    const cat = $('sk-cat').value.trim();
    const b = (Store.data.barang || []).find(x => x.ID === brgId);
    if (!b || qty <= 0) return;
    closeModal();
    await Store.enqueueOrSend('stok.keluar', { BarangID: brgId, Qty: qty, Satuan: b.Satuan, Isi: 1, Alasan: alasan, Catatan: cat }, (snap) => {
      const target = (snap.barang || []).find(x => x.ID === brgId);
      if (target) target.Stok = toNum(target.Stok) - qty;
      snap.stokKeluar.push({
        ID: 'SK-' + Date.now(), Tanggal: new Date().toISOString().slice(0, 19),
        Barang: b.Nama, Satuan: b.Satuan, Qty: qty, Alasan: alasan, Catatan: cat, Pencatat: Store.session.user.Nama
      });
    });
    toast('Stok keluar tercatat.', 'info');
    renderCurrentView();
  }

  function openOpnameModal() {
    const d = Store.data;
    openModal('Input Stok Opname Fisik Gudang', `
      <p class="text-muted" style="margin-top:0;">Isi stok fisik nyata pada barang yang ingin disesuaikan (kosongkan yang tidak diperiksa).</p>
      <div style="max-height:340px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
        ${(d.barang || []).map(b => `
          <div style="display:grid;grid-template-columns:1fr 100px 110px;gap:8px;align-items:center;padding-bottom:6px;border-bottom:1px solid var(--border-subtle);">
            <div><b>${esc(b.Nama)}</b><div class="text-muted" style="font-size:12px;">Sistem: ${b.Stok} ${esc(b.Satuan)}</div></div>
            <span class="badge badge-neutral">${esc(b.Satuan)}</span>
            <input type="number" step="any" class="input tnum opname-inp" style="min-height:36px;" data-brg-id="${esc(b.ID)}" placeholder="Fisik...">
          </div>
        `).join('')}
      </div>
      ${isAdmin() ? `<label style="display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;"><input type="checkbox" id="opn-auto" checked> <span>Langsung terapkan perubahan ke stok sistem (Admin)</span></label>` : ''}
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitOpname()">Kirim Hasil Opname</button>
    `, true);
  }

  async function submitOpname() {
    const items = [];
    document.querySelectorAll('.opname-inp').forEach(inp => {
      if (inp.value !== '') {
        items.push({ BarangID: inp.getAttribute('data-brg-id'), StokFisik: toNum(inp.value) });
      }
    });
    if (!items.length) { toast('Isi minimal 1 stok fisik barang.', 'warning'); return; }
    const langsung = isAdmin() && $('opn-auto') && $('opn-auto').checked;
    closeModal();
    await Store.enqueueOrSend('opname.ajukan', { items, langsungSetujui: langsung }, (snap) => {
      const batch = 'OPN-' + Date.now();
      items.forEach(it => {
        const b = (snap.barang || []).find(x => x.ID === it.BarangID);
        if (!b) return;
        snap.stokOpname.push({
          ID: 'OPI-' + Math.random(), Batch: batch, Tanggal: new Date().toISOString().slice(0, 19),
          Barang: b.Nama + ' [' + b.ID + ']', StokSistem: b.Stok, StokFisik: it.StokFisik,
          Selisih: it.StokFisik - toNum(b.Stok), Status: langsung ? 'Disetujui' : 'Menunggu', Pengaju: Store.session.user.Nama
        });
        if (langsung) b.Stok = it.StokFisik;
      });
    });
    toast(langsung ? 'Stok opname langsung diterapkan!' : 'Stok opname menunggu persetujuan Admin.', 'success');
    renderCurrentView();
  }

  function openSupplierModal() {
    openModal('Tambah Supplier Baru', `
      <div class="form-group"><label>Nama Supplier *</label><input id="sup-nama" class="input"></div>
      <div class="form-group"><label>Telepon / WA</label><input id="sup-telp" class="input"></div>
      <div class="form-group"><label>Alamat</label><input id="sup-alamat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitSupplier()">Simpan</button>
    `);
  }

  async function submitSupplier() {
    const Nama = $('sup-nama').value.trim();
    if (!Nama) return;
    const row = { ID: 'SUP-' + Date.now(), Nama, Telepon: $('sup-telp').value.trim(), Alamat: $('sup-alamat').value.trim(), Catatan: '' };
    closeModal();
    await Store.enqueueOrSend('supplier.simpan', row, (snap) => { snap.supplier.push(row); });
    toast('Supplier ditambahkan.', 'success');
    renderCurrentView();
  }

  function openBayarHutangModal(id) {
    const h = (Store.data.hutangSupplier || []).find(x => x.ID === id);
    if (!h) return;
    openModal('Bayar Cicilan Hutang — ' + h.Supplier, `
      <p>Sisa Hutang Saat Ini: <b class="text-danger tnum">${rp(h.Sisa)}</b></p>
      <div class="form-group"><label>Nominal Pembayaran (Rp)</label><input id="htg-bayar" type="number" class="input tnum" value="${h.Sisa}"></div>
      <div class="form-group"><label>Catatan / Ref Transfer</label><input id="htg-cat" class="input" placeholder="Transfer BCA"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBayarHutang('${esc(h.ID)}')">Simpan Pembayaran</button>
    `);
  }

  async function submitBayarHutang(id) {
    const jml = toNum($('htg-bayar').value);
    if (jml <= 0) return;
    const cat = $('htg-cat').value.trim();
    closeModal();
    await Store.enqueueOrSend('hutang.bayar', { ID: id, Jumlah: jml, Catatan: cat }, (snap) => {
      const h = (snap.hutangSupplier || []).find(x => x.ID === id);
      if (h) {
        h.Dibayar = toNum(h.Dibayar) + jml;
        h.Sisa = Math.max(0, toNum(h.Total) - h.Dibayar);
        h.Status = h.Sisa <= 0 ? 'Lunas' : 'Belum Lunas';
      }
    });
    toast('Pembayaran hutang supplier tercatat.', 'success');
    renderCurrentView();
  }

  function openPengeluaranModal() {
    const kats = parseJsonList((Store.data.pengaturan || {}).opsi_pengeluaran, ['Operasional']);
    openModal('Catat Pengeluaran Toko', `
      <div class="form-group"><label>Kategori</label><select id="exp-kat" class="input">${kats.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('')}</select></div>
      <div class="form-group"><label>Keterangan Pengeluaran *</label><input id="exp-ket" class="input" placeholder="Misal: Solar Truk Elf"></div>
      <div class="form-group"><label>Nominal (Rp) *</label><input id="exp-jml" type="number" min="1" class="input tnum"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPengeluaran()">Simpan</button>
    `);
  }

  async function submitPengeluaran() {
    const ket = $('exp-ket').value.trim();
    const jml = toNum($('exp-jml').value);
    if (!ket || jml <= 0) return;
    const row = { ID: 'EXP-' + Date.now(), Tanggal: new Date().toISOString().slice(0, 19), Kategori: $('exp-kat').value, Keterangan: ket, Jumlah: jml, Pencatat: Store.session.user.Nama };
    closeModal();
    await Store.enqueueOrSend('pengeluaran.simpan', row, (snap) => { snap.pengeluaran.push(row); });
    toast('Pengeluaran tercatat.', 'success');
    renderCurrentView();
  }

  // Piutang, Titipan & Tagihan (gas-tagihan-pembayaran)
  function openPiutangManualModal() {
    openModal('Catat Piutang Pelanggan', `
      <div class="form-group"><label>Nama Pelanggan *</label><input id="ptg-plg" class="input"></div>
      <div class="form-row">
        <div class="form-group"><label>Jumlah Piutang (Rp) *</label><input id="ptg-jml" type="number" class="input tnum"></div>
        <div class="form-group"><label>Jatuh Tempo</label><input id="ptg-tempo" type="date" class="input" value="${todayStr()}"></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="ptg-cat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPiutangManual()">Simpan</button>
    `);
  }

  async function submitPiutangManual() {
    const Pelanggan = $('ptg-plg').value.trim();
    const Jumlah = toNum($('ptg-jml').value);
    if (!Pelanggan || Jumlah <= 0) return;
    const row = { ID: 'PTG-' + Date.now(), No: 'INV-' + Date.now().toString().slice(-5), Pelanggan, Tanggal: new Date().toISOString().slice(0, 19), Jumlah, SudahDibayar: 0, Sisa: Jumlah, JatuhTempo: $('ptg-tempo').value, Status: 'Belum Lunas', Catatan: $('ptg-cat').value };
    closeModal();
    await Store.enqueueOrSend('piutang.tambah', row, (snap) => { snap.piutang.unshift(row); });
    toast('Piutang dicatat.', 'success');
    renderCurrentView();
  }

  function openBayarPiutangModal(id) {
    const pt = (Store.data.piutang || []).find(x => x.ID === id);
    if (!pt) return;
    openModal('Terima Pembayaran Piutang — ' + pt.Pelanggan, `
      <p>Sisa Tagihan Nota <b>${esc(pt.No)}</b>: <b class="text-danger tnum">${rp(pt.Sisa)}</b></p>
      <div class="form-row">
        <div class="form-group"><label>Nominal Diterima (Rp)</label><input id="byr-ptg-jml" type="number" class="input tnum" value="${pt.Sisa}"></div>
        <div class="form-group"><label>Metode</label><select id="byr-ptg-met" class="input"><option>Transfer</option><option>Tunai</option></select></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="byr-ptg-cat" class="input" placeholder="Cicilan / Pelunasan"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBayarPiutang('${esc(pt.ID)}')">Simpan &amp; Terbitkan Kwitansi QR</button>
    `);
  }

  async function submitBayarPiutang(id) {
    const jml = toNum($('byr-ptg-jml').value);
    if (jml <= 0) return;
    const met = $('byr-ptg-met').value;
    const cat = $('byr-ptg-cat').value.trim();
    closeModal();
    const res = await Store.enqueueOrSend('piutang.bayar', { ID: id, Jumlah: jml, Metode: met, Catatan: cat }, (snap) => {
      const p = (snap.piutang || []).find(x => x.ID === id);
      if (p) {
        p.SudahDibayar = toNum(p.SudahDibayar) + jml;
        p.Sisa = Math.max(0, toNum(p.Jumlah) - p.SudahDibayar);
        p.Status = p.Sisa <= 0 ? 'Lunas' : 'Belum Lunas';
        p._lastKw = 'KW-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6);
      }
    });
    toast('Pembayaran piutang berhasil dicatat!', 'success');
    renderCurrentView();
    if (res && res.data && res.data.noKwitansi) {
      const pt = (Store.data.piutang || []).find(x => x.ID === id);
      if (pt) pt._lastKw = res.data.qrToken || res.data.noKwitansi;
    }
  }

  function cetakKwitansiPiutang(id) {
    const pt = (Store.data.piutang || []).find(x => x.ID === id);
    const s = Store.data.pengaturan || {};
    if (!pt) return;
    const nomor = (pt._lastKw || ('KW-' + pt.No)).split('.')[0];
    Printer.printDokumenResmi({
      tokoNama: s.toko_nama, tokoAlamat: s.toko_alamat, tokoWa: s.toko_wa,
      judul: 'KWITANSI PELUNASAN PIUTANG',
      nomor: nomor, tanggal: fmtDate(todayStr()), subjek: pt.Pelanggan,
      keterangan: 'Pembayaran Nota ' + pt.No + ' (Sisa: ' + rp(pt.Sisa) + ')',
      nominal: pt.SudahDibayar, metode: pt.Status, qrToken: pt._lastKw || nomor, oleh: Store.session.user.Nama
    });
  }

  function openTitipanModal() {
    openModal('Catat Barang Titipan Pelanggan', `
      <div class="form-group"><label>Nama Pelanggan *</label><input id="ttp-plg" class="input"></div>
      <div class="form-row">
        <div class="form-group"><label>Nama Barang *</label><input id="ttp-brg" class="input" placeholder="Semen Gresik 50kg"></div>
        <div class="form-group"><label>Jumlah &amp; Satuan</label><div style="display:flex;gap:6px;"><input id="ttp-jml" type="number" class="input tnum" value="10"><input id="ttp-sat" class="input" value="Sak"></div></div>
      </div>
      <div class="form-group"><label>Catatan</label><input id="ttp-cat" class="input"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitTitipan()">Simpan</button>
    `);
  }

  async function submitTitipan() {
    const Pelanggan = $('ttp-plg').value.trim();
    const Barang = $('ttp-brg').value.trim();
    const Jumlah = toNum($('ttp-jml').value);
    if (!Pelanggan || !Barang || Jumlah <= 0) return;
    const row = { ID: 'TTP-' + Date.now(), Pelanggan, Barang, Jumlah, Satuan: $('ttp-sat').value || 'Sak', Tanggal: new Date().toISOString().slice(0, 19), Status: 'Dititipkan', Catatan: $('ttp-cat').value, No: '-' };
    closeModal();
    await Store.enqueueOrSend('titipan.simpan', row, (snap) => { snap.titipan.unshift(row); });
    toast('Titipan barang dicatat.', 'success');
    renderCurrentView();
  }

  async function ambilTitipan(id) {
    const tp = (Store.data.titipan || []).find(x => x.ID === id);
    if (!tp) return;
    const ambil = prompt(`Berapa ${tp.Satuan} "${tp.Barang}" yang diambil oleh ${tp.Pelanggan}? (Maks ${tp.Jumlah})`, tp.Jumlah);
    if (ambil === null) return;
    const qty = toNum(ambil);
    if (qty <= 0) return;
    await Store.enqueueOrSend('titipan.ambil', { ID: id, JumlahAmbil: qty }, (snap) => {
      const t = (snap.titipan || []).find(x => x.ID === id);
      if (t) {
        const sisa = Math.max(0, toNum(t.Jumlah) - qty);
        t.Status = sisa <= 0 ? 'Sudah Diambil' : `Diambil Sebagian (Sisa ${sisa} ${t.Satuan})`;
        if (sisa > 0) t.Jumlah = sisa;
      }
    });
    toast('Pengambilan titipan diperbarui.', 'success');
    renderCurrentView();
  }

  // Modul Tagihan Proyek & 1 Bukti Banyak Tagihan (gas-tagihan-pembayaran)
  function openTerbitTagihanModal() {
    const d = Store.data;
    const ym = todayStr().slice(0, 7);
    openModal('Terbitkan Tagihan Proyek / Kontraktor', `
      <div class="form-group"><label>Pelanggan / Kontraktor *</label><input id="tg-plg" class="input" list="tg-plg-list" placeholder="CV Bangun Mandiri"><datalist id="tg-plg-list">${(d.pelanggan || []).map(p => `<option value="${esc(p.Nama)}">`).join('')}</datalist></div>
      <div class="form-row">
        <div class="form-group"><label>Jenis Tagihan</label><select id="tg-jenis" class="input"><option value="Bulanan">Bulanan (Multi-Periode)</option><option value="Sekali">Sekali Bayar (Termin Proyek)</option></select></div>
        <div class="form-group"><label>Periode (pisahkan koma untuk multi-bulan)</label><input id="tg-per" class="input" value="${ym}" placeholder="2026-12, 2027-01"></div>
      </div>
      <div class="form-group"><label>Judul Tagihan</label><input id="tg-judul" class="input" value="Suplai Material Proyek"></div>
      <div class="form-row-3">
        <div class="form-group"><label>Nominal Asal (Rp)</label><input id="tg-asal" type="number" class="input tnum" value="2500000"></div>
        <div class="form-group"><label>Potongan / Diskon (Rp)</label><input id="tg-pot" type="number" class="input tnum" value="0"></div>
        <div class="form-group"><label>Jatuh Tempo</label><input id="tg-tempo" type="date" class="input" value="${todayStr()}"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitTerbitTagihan()">Terbitkan Tagihan</button>
    `);
  }

  async function submitTerbitTagihan() {
    const NamaPelanggan = $('tg-plg').value.trim();
    const JumlahAsal = toNum($('tg-asal').value);
    const Potongan = toNum($('tg-pot').value);
    if (!NamaPelanggan || JumlahAsal <= 0) return;
    const Periodes = $('tg-per').value.split(',').map(s => s.trim()).filter(Boolean);
    const Jenis = $('tg-jenis').value;
    const NamaTagihan = $('tg-judul').value.trim();
    const JatuhTempo = $('tg-tempo').value;
    closeModal();

    await Store.enqueueOrSend('billing.terbit', { NamaPelanggan, Jenis, Periodes, NamaTagihan, JumlahAsal, Potongan, JatuhTempo }, (snap) => {
      Periodes.forEach(per => {
        snap.tagihan.unshift({
          TagihanID: 'TGH-' + Date.now() + Math.random().toString(36).slice(2, 4),
          SubjekID: NamaPelanggan, NamaPelanggan, Jenis, Periode: per, KodeTagihan: per,
          NamaTagihan: NamaTagihan + ' (' + per + ')', JumlahAsal, Potongan, Jumlah: Math.max(0, JumlahAsal - Potongan),
          Status: 'Belum Bayar', TanggalTerbit: new Date().toISOString().slice(0, 19), JatuhTempo
        });
      });
    });
    toast('Tagihan berhasil diterbitkan!', 'success');
    renderCurrentView();
  }

  function openBayarMultiTagihanModal() {
    const unpaid = (Store.data.tagihan || []).filter(t => t.Status === 'Belum Bayar');
    if (!unpaid.length) { toast('Tidak ada tagihan berstatus Belum Bayar.', 'info'); return; }
    openModal('1 Bukti Transfer untuk Banyak Tagihan (GrupBayar)', `
      <p class="text-muted" style="margin-top:0;">Centang satu atau beberapa tagihan yang dilunasi sekaligus dalam 1 bukti transfer:</p>
      <div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
        ${unpaid.map(t => `
          <label style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border-subtle);border-radius:var(--r-md);cursor:pointer;">
            <span><input type="checkbox" class="chk-multi-tg" value="${esc(t.TagihanID)}" checked> <b>${esc(t.NamaPelanggan)}</b> — ${esc(t.NamaTagihan)}</span>
            <b class="tnum">${rp(t.Jumlah)}</b>
          </label>
        `).join('')}
      </div>
      <div class="form-row">
        <div class="form-group"><label>Metode Pembayaran</label><select id="mtg-met" class="input"><option>Transfer Bank</option><option>Tunai</option><option>QRIS</option></select></div>
        <div class="form-group"><label>No. Referensi / Bukti</label><input id="mtg-ref" class="input" placeholder="TRF-BCA-001"></div>
      </div>
      ${isAdmin() ? `<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="mtg-auto" checked> <span>Langsung verifikasi Lunas &amp; terbitkan Kwitansi (Admin)</span></label>` : ''}
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitMultiTagihan()">Kirim Pembayaran</button>
    `, true);
  }

  async function submitMultiTagihan() {
    const ids = Array.from(document.querySelectorAll('.chk-multi-tg:checked')).map(c => c.value);
    if (!ids.length) { toast('Pilih minimal 1 tagihan.', 'warning'); return; }
    const Metode = $('mtg-met').value;
    const NoReferensi = $('mtg-ref').value.trim();
    const langsungVerifikasi = isAdmin() && $('mtg-auto') && $('mtg-auto').checked;
    closeModal();

    await Store.enqueueOrSend('billing.submitProof', { tagihanIds: ids, Metode, NoReferensi, langsungVerifikasi }, (snap) => {
      const grp = 'GRP-' + Date.now();
      const kw = langsungVerifikasi ? ('KW-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6)) : '';
      (snap.tagihan || []).forEach(t => {
        if (ids.indexOf(t.TagihanID) === -1) return;
        t.Status = langsungVerifikasi ? 'Lunas' : 'Menunggu Verifikasi';
        snap.pembayaran.push({
          PembayaranID: 'PBY-' + Math.random(), TagihanID: t.TagihanID, SubjekID: t.SubjekID,
          Jumlah: t.Jumlah, Metode, NoReferensi, Status: langsungVerifikasi ? 'Terverifikasi' : 'Menunggu',
          TanggalBayar: new Date().toISOString().slice(0, 19), GrupBayar: grp, NoKwitansi: kw
        });
      });
    });
    toast(langsungVerifikasi ? 'Tagihan Lunas & Kwitansi terbit!' : 'Bukti masuk antrean verifikasi.', 'success');
    renderCurrentView();
  }

  async function verifikasiGrupTagihan(grupBayar, terima) {
    await Store.enqueueOrSend('billing.verify', { GrupBayar: grupBayar, terima }, (snap) => {
      const kw = terima ? ('KW-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6)) : '';
      const tgIds = [];
      (snap.pembayaran || []).forEach(p => {
        if ((p.GrupBayar || p.PembayaranID) === grupBayar) {
          p.Status = terima ? 'Terverifikasi' : 'Ditolak';
          p.NoKwitansi = kw;
          tgIds.push(p.TagihanID);
        }
      });
      (snap.tagihan || []).forEach(t => {
        if (tgIds.indexOf(t.TagihanID) > -1) t.Status = terima ? 'Lunas' : 'Belum Bayar';
      });
    });
    toast(terima ? 'Pembayaran diverifikasi & Kwitansi diterbitkan!' : 'Bukti ditolak.', terima ? 'success' : 'warning');
    renderCurrentView();
  }

  async function batalTagihan(id) {
    if (!confirm('Batalkan tagihan ini?')) return;
    await Store.enqueueOrSend('billing.batal', { TagihanID: id }, (snap) => {
      const t = (snap.tagihan || []).find(x => x.TagihanID === id);
      if (t) t.Status = 'Dibatalkan';
    });
    toast('Tagihan dibatalkan.', 'info');
    renderCurrentView();
  }

  function cetakKwitansiTagihan(tagihanId) {
    const tg = (Store.data.tagihan || []).find(t => t.TagihanID === tagihanId);
    const pb = (Store.data.pembayaran || []).find(p => p.TagihanID === tagihanId && p.Status === 'Terverifikasi');
    const s = Store.data.pengaturan || {};
    if (!tg) return;
    const kw = (pb && pb.NoKwitansi) || ('KW-' + tg.TagihanID);
    Printer.printDokumenResmi({
      tokoNama: s.toko_nama, tokoAlamat: s.toko_alamat, tokoWa: s.toko_wa,
      judul: 'KWITANSI TAGIHAN PROYEK', nomor: kw, tanggal: fmtDate(tg.TanggalLunas || todayStr()),
      subjek: tg.NamaPelanggan, keterangan: tg.NamaTagihan, nominal: tg.Jumlah,
      metode: (pb && pb.Metode) || 'Terverifikasi', qrToken: (pb && pb.qrToken) || kw, oleh: Store.session.user.Nama
    });
  }

  // Kendaraan, Servis & Pengingat
  function openKendaraanModal(id) {
    const k = id ? (Store.data.kendaraan || []).find(x => x.ID === id) : null;
    openModal(k ? 'Ubah Armada Kendaraan' : 'Tambah Armada Kendaraan', `
      <div class="form-row">
        <div class="form-group"><label>Nama Kendaraan *</label><input id="knd-nama" class="input" value="${esc(k ? k.Nama : '')}" placeholder="Isuzu Elf 120 PS"></div>
        <div class="form-group"><label>Nomor Polisi *</label><input id="knd-nopol" class="input" value="${esc(k ? k.NoPolisi : '')}" placeholder="B 9142 TDA"></div>
      </div>
      <div class="form-row-3">
        <div class="form-group"><label>Jenis</label><select id="knd-jenis" class="input">${['Truk Engkel','Pick Up','Dump Truck','Motor Kurir'].map(j => `<option value="${j}" ${k && k.Jenis === j ? 'selected' : ''}>${j}</option>`).join('')}</select></div>
        <div class="form-group"><label>Pengemudi</label><input id="knd-supir" class="input" value="${esc(k ? k.Pengemudi : '')}"></div>
        <div class="form-group"><label>Kapasitas</label><input id="knd-kap" class="input" value="${esc(k ? k.Kapasitas : '4.5 Ton')}"></div>
      </div>
      <div class="form-group"><label>Odometer Saat Ini (KM)</label><input id="knd-odo" type="number" class="input tnum" value="${k ? toNum(k.Odometer) : 0}"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitKendaraan('${k ? esc(k.ID) : ''}')">Simpan</button>
    `);
  }

  async function submitKendaraan(existingId) {
    const Nama = $('knd-nama').value.trim();
    const NoPolisi = $('knd-nopol').value.trim().toUpperCase();
    if (!Nama || !NoPolisi) return;
    const row = { ID: existingId || ('KND-' + Date.now()), Nama, NoPolisi, Jenis: $('knd-jenis').value, Pengemudi: $('knd-supir').value.trim(), Kapasitas: $('knd-kap').value.trim(), Odometer: toNum($('knd-odo').value) };
    closeModal();
    await Store.enqueueOrSend('kendaraan.simpan', row, (snap) => {
      const i = (snap.kendaraan || []).findIndex(x => x.ID === row.ID);
      if (i > -1) snap.kendaraan[i] = row; else snap.kendaraan.push(row);
    });
    UI.selectedKendaraanId = row.ID;
    toast('Data kendaraan disimpan.', 'success');
    renderCurrentView();
  }

  function openServisModal(kndId) {
    const list = Store.data.kendaraan || [];
    openModal('Catat Riwayat Servis & Ganti Oli', `
      <div class="form-group"><label>Pilih Armada</label><select id="srv-knd" class="input">${list.map(k => `<option value="${esc(k.ID)}" ${k.ID === kndId ? 'selected' : ''}>${esc(k.Nama)} (${esc(k.NoPolisi)})</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Jenis Servis</label><input id="srv-jenis" class="input" value="Servis Rutin & Ganti Oli"></div>
        <div class="form-group"><label>Odometer Saat Servis (KM)</label><input id="srv-odo" type="number" class="input tnum" value="143000"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Biaya Servis (Rp)</label><input id="srv-biaya" type="number" class="input tnum" value="650000"></div>
        <div class="form-group"><label>Nama Bengkel</label><input id="srv-bengkel" class="input" placeholder="Bengkel Resmi"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Jadwal Servis Berikutnya (Tanggal)</label><input id="srv-next-tgl" type="date" class="input"></div>
        <div class="form-group"><label>Target Odometer Berikutnya (KM)</label><input id="srv-next-km" type="number" class="input tnum" placeholder="148000"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitServis()">Simpan Catatan Servis</button>
    `);
  }

  async function submitServis() {
    const KendaraanID = $('srv-knd').value;
    if (!KendaraanID) return;
    const row = {
      ID: 'SRV-' + Date.now(), KendaraanID, Tanggal: todayStr(), Jenis: $('srv-jenis').value.trim(),
      Odometer: toNum($('srv-odo').value), Biaya: toNum($('srv-biaya').value), Bengkel: $('srv-bengkel').value.trim(),
      BerikutTanggal: $('srv-next-tgl').value, BerikutKm: toNum($('srv-next-km').value), Pencatat: Store.session.user.Nama
    };
    closeModal();
    await Store.enqueueOrSend('servis.simpan', row, (snap) => {
      snap.catatanServis.push(row);
      const k = (snap.kendaraan || []).find(x => x.ID === KendaraanID);
      if (k && row.Odometer > toNum(k.Odometer)) k.Odometer = row.Odometer;
    });
    toast('Riwayat servis berhasil dicatat!', 'success');
    renderCurrentView();
  }

  function openPengingatModal() {
    const list = Store.data.kendaraan || [];
    openModal('Buat Pengingat Pajak STNK / KIR / Servis', `
      <div class="form-group"><label>Armada Kendaraan</label><select id="png-knd" class="input">${list.map(k => `<option value="${esc(k.ID)}">${esc(k.Nama)} (${esc(k.NoPolisi)})</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Jenis</label><select id="png-jenis" class="input"><option>Pajak STNK</option><option>Uji KIR</option><option>Servis &amp; Oli</option></select></div>
        <div class="form-group"><label>Tanggal Jatuh Tempo *</label><input id="png-tempo" type="date" class="input" value="${todayStr()}"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Judul Pengingat *</label><input id="png-judul" class="input" placeholder="Pajak Tahunan STNK"></div>
        <div class="form-group"><label>Estimasi Biaya (Rp)</label><input id="png-est" type="number" class="input tnum" value="1500000"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitPengingat()">Simpan Jadwal</button>
    `);
  }

  async function submitPengingat() {
    const Judul = $('png-judul').value.trim();
    if (!Judul) return;
    const row = { ID: 'PNG-' + Date.now(), KendaraanID: $('png-knd').value, Jenis: $('png-jenis').value, Judul, JatuhTempo: $('png-tempo').value, TanggalPengingat: $('png-tempo').value, Estimasi: toNum($('png-est').value), Status: 'Aktif' };
    closeModal();
    await Store.enqueueOrSend('pengingat.simpan', row, (snap) => { snap.jadwalPengingat.push(row); });
    toast('Jadwal pengingat disimpan.', 'success');
    renderCurrentView();
  }

  async function selesaikanPengingat(id) {
    const nextDate = prompt('Tandai selesai! Masukkan tanggal jadwal berikutnya (YYYY-MM-DD) atau kosongkan jika tidak dijadwalkan ulang:', '');
    if (nextDate === null) return;
    await Store.enqueueOrSend('pengingat.selesai', { ID: id, BerikutJatuhTempo: nextDate.trim() }, (snap) => {
      const j = (snap.jadwalPengingat || []).find(x => x.ID === id);
      if (j) {
        j.Status = 'Selesai';
        if (nextDate.trim()) {
          snap.jadwalPengingat.push(Object.assign({}, j, { ID: 'PNG-' + Date.now(), JatuhTempo: nextDate.trim(), Status: 'Aktif' }));
        }
      }
    });
    toast('Jadwal pengingat ditandai selesai!', 'success');
    renderCurrentView();
  }

  // Absensi, Gaji, Persetujuan & Void
  async function catatAbsensi(tipe) {
    const res = await Store.enqueueOrSend('absensi.catat', { tipe }, (snap) => {
      const today = todayStr();
      const jam = new Date().toTimeString().slice(0, 5);
      const u = Store.session.user.Nama;
      const rec = (snap.absensi || []).find(a => String(a.Tanggal).slice(0, 10) === today && a.Karyawan === u);
      if (tipe === 'masuk' && !rec) {
        snap.absensi.push({ ID: 'ABS-' + Date.now(), Tanggal: today, Karyawan: u, JamMasuk: jam, JamPulang: '', Keterangan: 'Hadir' });
      } else if (tipe === 'pulang' && rec) {
        rec.JamPulang = jam;
      }
    });
    toast(res.pesan || ('Absen ' + tipe + ' berhasil dicatat!'), 'success');
    renderCurrentView();
  }

  function openGajiModal() {
    const kars = Store.data.karyawan || [];
    openModal('Atur Skema Gaji Karyawan (Khusus Admin)', `
      <div class="form-group"><label>Karyawan</label><select id="gji-kar" class="input">${kars.map(k => `<option value="${esc(k.Nama)}">${esc(k.Nama)}</option>`).join('')}</select></div>
      <div class="form-row">
        <div class="form-group"><label>Jenis</label><select id="gji-jenis" class="input"><option>Bulanan</option><option>Harian</option></select></div>
        <div class="form-group"><label>Nominal (Rp)</label><input id="gji-nom" type="number" class="input tnum" value="3500000"></div>
      </div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitGaji()">Simpan</button>
    `);
  }

  async function submitGaji() {
    const row = { ID: 'GJI-' + Date.now(), Karyawan: $('gji-kar').value, Jenis: $('gji-jenis').value, Nominal: toNum($('gji-nom').value), BerlakuMulai: todayStr(), DiubahOleh: Store.session.user.Nama };
    closeModal();
    await Store.enqueueOrSend('gaji.simpan', row, (snap) => { snap.gaji.push(row); });
    toast('Gaji karyawan disimpan.', 'success');
    renderCurrentView();
  }

  async function voidTransaksi(noTx) {
    const alasan = prompt((isAdmin() ? 'Batalkan (VOID) transaksi #' : 'Ajukan pembatalan transaksi #') + noTx + '.\nMasukkan alasan pembatalan:', 'Salah input item / permintaan pembeli');
    if (!alasan) return;
    await Store.enqueueOrSend('transaksi.batal', { No: noTx, Alasan: alasan }, (snap) => {
      const tx = (snap.transaksi || []).find(t => t.No === noTx);
      if (!tx) return;
      if (isAdmin()) {
        tx.Status = 'Batal';
      } else {
        tx.Status = 'Menunggu Persetujuan';
        snap.persetujuan.push({ ID: 'ACC-' + Date.now(), Jenis: 'BATAL_TRANSAKSI', Target: noTx, DataSesudah: alasan, Pengaju: Store.session.user.Nama, Tanggal: new Date().toISOString().slice(0, 19), Status: 'Menunggu', Alasan: alasan });
      }
    });
    toast(isAdmin() ? 'Transaksi dibatalkan & stok dikembalikan.' : 'Permintaan pembatalan dikirim ke Admin.', 'info');
    renderCurrentView();
  }

  async function prosesPersetujuan(id, setuju) {
    await Store.enqueueOrSend('persetujuan.proses', { ID: id, setuju }, (snap) => {
      const p = (snap.persetujuan || []).find(x => x.ID === id);
      if (p) {
        p.Status = setuju ? 'Disetujui' : 'Ditolak';
        if (p.Jenis === 'BATAL_TRANSAKSI') {
          const tx = (snap.transaksi || []).find(t => t.No === p.Target);
          if (tx) tx.Status = setuju ? 'Batal' : 'Selesai';
        }
      }
    });
    toast(setuju ? 'Pengajuan disetujui!' : 'Pengajuan ditolak.', setuju ? 'success' : 'warning');
    renderChrome();
    renderCurrentView();
  }

  // ========================================================================
  // AKSI PENGATURAN, PRINTER PREVIEW, TOKEN FONNTE, CRM & MIGRASI DATABASE
  // ========================================================================
  function setPrinterPref(key, val) {
    const next = Printer.saveDevicePrefs({ [key]: key === 'huruf' ? Number(val) : String(val) });
    if ($('lbl-huruf-pct')) $('lbl-huruf-pct').textContent = next.huruf + '%';
    if (key === 'kertas') renderCurrentView();
    else updateLiveStrukPreview();
  }

  function updateLiveStrukPreview() {
    const box = $('live-struk-preview');
    if (!box || !Store.data) return;
    const s = Object.assign({}, Store.data.pengaturan || {});
    if ($('inp-nota-kaki')) s.nota_kaki = $('inp-nota-kaki').value;
    const prefs = Printer.getDevicePrefs(s);
    const sampleTx = {
      No: 'INV/2026/12/0142', Tanggal: todayStr() + 'T10:24:00',
      Kasir: 'Admin Toko', Pelanggan: 'Umum',
      Subtotal: 4150000, Diskon: 50000, PPNPersen: 11, PPN: 451000, Ongkir: 100000,
      Total: 4651000, Bayar: 4651000, Kembalian: 0, Metode: 'TUNAI / QRIS', Status: 'Selesai',
      qrToken: 'INV-2026-0142.SAMPLEHMAC'
    };
    const sampleDetails = [
      { Nama: 'Semen Gresik PCC 50kg', Qty: 10, Satuan: 'Sak', HargaSatuan: 65000, Diskon: 0, Subtotal: 650000 },
      { Nama: 'Besi Beton 10mm SNI', Qty: 25, Satuan: 'Batang', HargaSatuan: 72000, Diskon: 0, Subtotal: 1800000 },
      { Nama: 'Cat Tembok Dulux 25kg', Qty: 2, Satuan: 'Pail', HargaSatuan: 850000, Diskon: 0, Subtotal: 1700000 }
    ];
    box.innerHTML = Printer.renderPreviewHtml(Printer.mapTransaksiToStruk(sampleTx, sampleDetails, s), prefs);
  }

  function cetakTesStruk() {
    const s = Store.data.pengaturan || {};
    const prefs = Printer.getDevicePrefs(s);
    const sampleTx = {
      No: 'TEST-PRINT-01', Tanggal: new Date().toISOString().slice(0, 19),
      Kasir: Store.session.user.Nama, Pelanggan: 'Uji Printer Thermal',
      Subtotal: 65000, Diskon: 0, PPNPersen: 0, PPN: 0, Ongkir: 0,
      Total: 65000, Bayar: 100000, Kembalian: 35000, Metode: 'Tunai', Status: 'Selesai',
      qrToken: 'TEST-PRINT-01.TESQR'
    };
    const sampleDetails = [{ Nama: 'Semen Gresik PCC 50kg (Tes Cetak)', Qty: 1, Satuan: 'Sak', HargaSatuan: 65000, Diskon: 0, Subtotal: 65000 }];
    Printer.printBrowser(Printer.mapTransaksiToStruk(sampleTx, sampleDetails, s), prefs);
  }

  async function saveSettingsForm(ev) {
    ev.preventDefault();
    const fd = new FormData(ev.target);
    const obj = {};
    fd.forEach((v, k) => { obj[k] = String(v); });
    await Store.enqueueOrSend('pengaturan.simpan', { settings: obj }, (snap) => {
      Object.assign(snap.pengaturan, obj);
    });
    toast('Pengaturan berhasil disimpan!', 'success');
    renderChrome();
    renderCurrentView();
  }

  async function saveAksesForm(ev) {
    ev.preventDefault();
    const form = ev.target;
    const obj = {
      perm_piutang_tambah: form.perm_piutang_tambah.checked ? '1' : '0',
      perm_titipan_tambah: form.perm_titipan_tambah.checked ? '1' : '0',
      perm_opname_input: form.perm_opname_input.checked ? '1' : '0',
      perm_riwayat_lihat: form.perm_riwayat_lihat.checked ? '1' : '0',
      perm_kendaraan_lihat: form.perm_kendaraan_lihat.checked ? '1' : '0',
      shift_pagi: form.shift_pagi.value,
      shift_sore: form.shift_sore.value,
      shift_selesai: form.shift_selesai.value
    };
    await Store.enqueueOrSend('pengaturan.simpan', { settings: obj }, (snap) => {
      Object.assign(snap.pengaturan, obj);
    });
    toast('Hak akses & jam shift diperbarui!', 'success');
    renderChrome();
  }

  async function kelolaOpsi(mode) {
    const val = $('inp-opsi-baru').value.trim();
    if (!val) return;
    $('inp-opsi-baru').value = '';
    await Store.enqueueOrSend('pengaturan.opsi', { jenis: UI.dropdownKey, mode: 'add', nilai: val }, (snap) => {
      const list = parseJsonList(snap.pengaturan[UI.dropdownKey], []);
      if (list.indexOf(val) === -1) list.push(val);
      snap.pengaturan[UI.dropdownKey] = JSON.stringify(list);
    });
    renderCurrentView();
  }

  async function renameOpsi(oldName) {
    const nilaiBaru = prompt('Ganti nama "' + oldName + '" menjadi (seluruh data terkait ikut diperbarui otomatis):', oldName);
    if (!nilaiBaru || nilaiBaru.trim() === oldName) return;
    const clean = nilaiBaru.trim();
    await Store.enqueueOrSend('pengaturan.opsi', { jenis: UI.dropdownKey, mode: 'rename', nilai: oldName, nilaiBaru: clean }, (snap) => {
      const list = parseJsonList(snap.pengaturan[UI.dropdownKey], []).map(x => x === oldName ? clean : x);
      snap.pengaturan[UI.dropdownKey] = JSON.stringify(list);
    });
    toast('Pilihan & data terkait berhasil diganti ke "' + clean + '".', 'success');
    renderCurrentView();
  }

  async function hapusOpsi(val) {
    if (!confirm('Hapus pilihan "' + val + '" dari dropdown?')) return;
    await Store.enqueueOrSend('pengaturan.opsi', { jenis: UI.dropdownKey, mode: 'delete', nilai: val }, (snap) => {
      const list = parseJsonList(snap.pengaturan[UI.dropdownKey], []).filter(x => x !== val);
      snap.pengaturan[UI.dropdownKey] = JSON.stringify(list);
    });
    renderCurrentView();
  }

  async function simpanTokenFonnte() {
    const t = $('inp-fonnte-token').value.trim();
    if (!t) { toast('Masukkan token Fonnte terlebih dahulu.', 'warning'); return; }
    const res = await Store.callServer('wa.token', { token: t });
    if (res && (res.ok || res.success)) {
      $('inp-fonnte-token').value = '';
      Store.data.pengaturan.fonnte_ada = '1';
      Store.data.pengaturan.fonnte_mask = (res.data && res.data.fonnte_mask) || (t.slice(0, 4) + '••••••');
      Store.saveSnapshot();
      toast('Token Fonnte diamankan di Script Properties!', 'success');
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Gagal menyimpan token.', 'danger');
    }
  }

  async function hapusTokenFonnte() {
    if (!confirm('Hapus token Fonnte dari Script Properties?')) return;
    await Store.callServer('wa.token', { hapus: true });
    Store.data.pengaturan.fonnte_ada = '0';
    Store.data.pengaturan.fonnte_mask = '';
    Store.saveSnapshot();
    toast('Token Fonnte dihapus.', 'info');
    renderCurrentView();
  }

  async function tesKirimFonnte() {
    const tujuan = prompt('Masukkan nomor WhatsApp tujuan tes:', Store.data.pengaturan.pengingat_wa || Store.data.pengaturan.toko_wa || '');
    if (!tujuan) return;
    const res = await Store.callServer('wa.tes', { tujuan });
    toast((res && res.pesan) || 'Selesai', res && (res.ok || res.success) ? 'success' : 'danger');
  }

  function openKaryawanModal(id) {
    const k = id ? (Store.data.karyawan || []).find(x => x.ID === id) : null;
    openModal(k ? 'Ubah Akun Karyawan' : 'Tambah Akun Karyawan', `
      <div class="form-group"><label>Nama Lengkap *</label><input id="kar-nama" class="input" value="${esc(k ? k.Nama : '')}"></div>
      <div class="form-group"><label>Email Login *</label><input id="kar-email" type="email" class="input" value="${esc(k ? k.Email : '')}"></div>
      <div class="form-row">
        <div class="form-group"><label>Peran</label><select id="kar-role" class="input"><option value="Kasir" ${k && k.Role === 'Kasir' ? 'selected' : ''}>Kasir</option><option value="Admin" ${k && k.Role === 'Admin' ? 'selected' : ''}>Admin</option></select></div>
        <div class="form-group"><label>Status</label><select id="kar-aktif" class="input"><option value="Ya" ${!k || k.Aktif !== 'Tidak' ? 'selected' : ''}>Aktif</option><option value="Tidak" ${k && k.Aktif === 'Tidak' ? 'selected' : ''}>Nonaktif</option></select></div>
      </div>
      <div class="form-group"><label>PIN 6-Digit ${k ? '(Kosongkan jika tidak diganti)' : '(Default 123456)'}</label><input id="kar-pin" type="password" maxlength="6" pattern="\\d{6}" class="input tnum" placeholder="123456"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitKaryawan('${k ? esc(k.ID) : ''}')">Simpan Akun</button>
    `);
  }

  async function submitKaryawan(existingId) {
    const Nama = $('kar-nama').value.trim();
    const Email = $('kar-email').value.trim().toLowerCase();
    const PIN = $('kar-pin').value.trim();
    if (!Nama || !Email) return;
    if (PIN && !/^\d{6}$/.test(PIN)) { toast('PIN harus 6 digit angka.', 'warning'); return; }
    const row = { ID: existingId || ('KRY-' + Date.now()), Nama, Email, Role: $('kar-role').value, Aktif: $('kar-aktif').value, PIN };
    closeModal();
    await Store.enqueueOrSend('karyawan.simpan', row, (snap) => {
      const safe = { ID: row.ID, Nama, Email, Role: row.Role, Aktif: row.Aktif, _demoPin: PIN || '123456' };
      const idx = (snap.karyawan || []).findIndex(x => x.ID === row.ID);
      if (idx > -1) snap.karyawan[idx] = safe; else snap.karyawan.push(safe);
    });
    toast('Akun karyawan disimpan.', 'success');
    renderCurrentView();
  }

  async function jalankanMigrasi(dryRun) {
    const url = $('inp-migrasi-url').value.trim();
    UI.migrasiSourceUrl = url;
    if (!url) { toast('Masukkan URL atau ID Google Spreadsheet aplikasi lama.', 'warning'); return; }
    if (!dryRun && !confirm('Jalankan eksekusi migrasi sekarang? Spreadsheet lama hanya dibaca dan data aplikasi baru tidak akan ditimpa.')) return;

    toast(dryRun ? 'Memindai spreadsheet lama (Dry-Run)...' : 'Mengeksekusi migrasi batch...', 'info');
    if (Store.isDemoMode) {
      UI.migrasiResult = {
        dryRun,
        sourceTitle: 'Simulasi Spreadsheet Lama (Mode Pratinjau)',
        ringkasan: { sumber: 142, baru: 38, dilengkapi: 4, dilewati: 100 },
        detail: [
          { sheet: 'Barang', adaDiSumber: true, sumber: 85, baru: 24, dilengkapi: 2, dilewati: 59 },
          { sheet: 'Pelanggan', adaDiSumber: true, sumber: 22, baru: 6, dilengkapi: 2, dilewati: 14 },
          { sheet: 'Transaksi', adaDiSumber: true, sumber: 35, baru: 8, dilengkapi: 0, dilewati: 27 }
        ]
      };
      renderCurrentView();
      return;
    }

    const res = await Store.callServer('migrasi.run', { sourceId: url, dryRun });
    if (res && (res.ok || res.success)) {
      UI.migrasiResult = res.data;
      toast(res.pesan, 'success');
      if (!dryRun) await Store.refreshBootstrap(true);
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Migrasi gagal.', 'danger');
    }
  }

  async function ubahModeBackup(mode) {
    await Store.enqueueOrSend('pengaturan.simpan', { settings: { backup_mode: mode } }, (snap) => {
      snap.pengaturan.backup_mode = mode;
    });
    toast('Mode pencadangan diubah ke "' + mode + '".', 'success');
  }

  async function cadangkanSekarang() {
    toast('Membuat cadangan database di Google Drive...', 'info');
    const res = await Store.callServer('backup.jalankan', {});
    toast((res && res.pesan) || 'Cadangan selesai.', res && (res.ok || res.success) ? 'success' : 'danger');
  }

  function openGantiPinModal() {
    openModal('Ganti PIN 6-Digit Saya', `
      <div class="form-group"><label>PIN Lama</label><input id="gp-lama" type="password" maxlength="6" class="input tnum"></div>
      <div class="form-group"><label>PIN Baru (6 Digit Angka)</label><input id="gp-baru" type="password" maxlength="6" class="input tnum"></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitGantiPin()">Simpan PIN Baru</button>
    `);
  }

  async function submitGantiPin() {
    const pinLama = $('gp-lama').value.trim();
    const pinBaru = $('gp-baru').value.trim();
    if (!/^\d{6}$/.test(pinBaru)) { toast('PIN baru wajib 6 digit angka.', 'warning'); return; }
    const res = await Store.callServer('auth.gantiPin', { pinLama, pinBaru });
    if (res && (res.ok || res.success)) {
      closeModal();
      toast('PIN berhasil diperbarui!', 'success');
    } else {
      toast((res && res.pesan) || 'Gagal mengganti PIN.', 'danger');
    }
  }

  async function syncCrm() {
    const res = await Store.callServer('crm.sync', {});
    if (res && (res.ok || res.success)) {
      if (!Store.isDemoMode) await Store.refreshBootstrap(true);
      toast(res.pesan || 'CRM berhasil disinkronkan!', 'success');
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Gagal sinkron CRM.', 'danger');
    }
  }

  async function toggleCrmOptOut(kontakId) {
    const c = (Store.data.crmKontak || []).find(x => x.KontakID === kontakId);
    if (!c) return;
    const next = c.OptOut === 'YA' ? 'TIDAK' : 'YA';
    await Store.enqueueOrSend('crm.simpan', Object.assign({}, c, { OptOut: next }), (snap) => {
      const t = (snap.crmKontak || []).find(x => x.KontakID === kontakId);
      if (t) t.OptOut = next;
    });
    renderCurrentView();
  }

  function openBlastWaModal() {
    openModal('Broadcast WhatsApp Terkendali (Anti-Banned)', `
      <div class="form-group"><label>Sasaran Segmen</label><select id="blw-seg" class="input"><option value="SEMUA">Semua Kontak Aktif (Non Opt-Out)</option><option value="Kontraktor">Kontraktor</option><option value="Proyek">Proyek</option><option value="Eceran">Eceran</option></select></div>
      <div class="form-group"><label>Isi Pesan (gunakan <code>{nama}</code> untuk menyapa otomatis)</label><textarea id="blw-pesan" class="input">Halo Bapak/Ibu *{nama}*,\nStok Semen Gresik & Besi Beton SNI minggu ini siap kirim dari *TB. Kian Jaya*. Hubungi kami untuk pemesanan proyek!</textarea></div>
    `, `
      <button type="button" class="btn" onclick="App.closeModal()">Batal</button>
      <button type="button" class="btn btn-primary" onclick="App.submitBlastWa()">Masukkan ke Antrean Kirim</button>
    `);
  }

  async function submitBlastWa() {
    const segmen = $('blw-seg').value;
    const pesan = $('blw-pesan').value.trim();
    if (!pesan) return;
    closeModal();
    const res = await Store.callServer('blast.kirim', { segmen, pesan });
    toast((res && res.pesan) || 'Broadcast dimasukkan ke antrean.', 'success');
  }

  // ========================================================================
  // FILTER, CSV EKSPOR, SINKRONISASI PAKSA & VERIFIKASI QR PUBLIK
  // ========================================================================
  function setFilter(key, val) {
    UI[key] = val;
    // Agar ketikan pencarian tidak kehilangan fokus, update tabel/grid secara cerdas
    const activeEl = document.activeElement;
    const activeId = activeEl && activeEl.id;
    const selStart = activeEl && activeEl.selectionStart;
    renderCurrentView();
    if (activeId && $(activeId)) {
      const el = $(activeId);
      el.focus();
      try { if (typeof selStart === 'number') el.setSelectionRange(selStart, selStart); } catch (e) {}
    }
  }

  function setSubTab(key, val) {
    UI[key] = val;
    renderCurrentView();
  }

  function setPosKat(kat) {
    UI.posKat = kat;
    renderCurrentView();
  }

  function onPosSearchInput(val) {
    UI.posQ = val;
    const grid = $('pos-product-grid');
    if (!grid) return;
    const q = val.toLowerCase().trim();
    const products = (Store.data.barang || []).filter(b => {
      if (UI.posKat !== 'SEMUA' && b.Kategori !== UI.posKat) return false;
      if (q && !(String(b.Nama).toLowerCase().includes(q) || String(b.Kode).toLowerCase().includes(q) || String(b.Barcode).includes(q))) return false;
      return true;
    });
    grid.innerHTML = products.length === 0 ? `<div class="card text-muted">Barang tidak ditemukan.</div>` : products.map(renderPosProductCard).join('');
  }

  function onPosSearchKey(ev) {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      const q = UI.posQ.trim();
      if (!q) return;
      const exact = (Store.data.barang || []).find(b =>
        String(b.Barcode) === q || String(b.Kode).toLowerCase() === q.toLowerCase()
      );
      if (exact) {
        addBarangToCart(exact.ID);
        UI.posQ = '';
        renderCurrentView();
        if ($('pos-search-input')) $('pos-search-input').focus();
        toast(exact.Nama + ' ditambahkan via Barcode!', 'success');
      }
    }
  }

  function toggleSelectBarang(id, checked) {
    UI.selectedBarangIds[id] = checked;
    renderCurrentView();
  }

  function toggleAllBarang(checked) {
    (Store.data.barang || []).forEach(b => { UI.selectedBarangIds[b.ID] = checked; });
    renderCurrentView();
  }

  function selectKendaraan(id) {
    UI.selectedKendaraanId = id;
    renderCurrentView();
  }

  function toggleMobileCart(open) {
    UI.mobileCartOpen = open;
    const dr = $('pos-cart-drawer');
    if (dr) dr.classList.toggle('mobile-open', open);
  }

  function exportBarangCsv() {
    const rows = (Store.data.barang || []).map(b => [b.Kode, b.Nama, b.Kategori, b.Satuan, b.HargaBeli, b.HargaJual, b.Stok, b.StokMin, b.Lokasi, b.Barcode]);
    exportCsv('Katalog-Barang-' + todayStr() + '.csv', ['Kode','Nama','Kategori','Satuan','HargaBeli','HargaJual','Stok','StokMin','Lokasi','Barcode'], rows);
  }

  function exportRiwayatCsv() {
    const rows = (Store.data.transaksi || []).map(t => [t.No, t.Tanggal, t.Pelanggan, t.Subtotal, t.Diskon, t.PPN, t.Ongkir, t.Total, t.Metode, t.Kasir, t.Status]);
    exportCsv('Riwayat-Transaksi-' + todayStr() + '.csv', ['No','Tanggal','Pelanggan','Subtotal','Diskon','PPN','Ongkir','Total','Metode','Kasir','Status'], rows);
  }

  async function forceSync() {
    toast('Menyinkronkan paksa langsung dari Google Sheets...', 'info');
    await Store.drainQueue();
    const res = await Store.refreshBootstrap(true);
    if (res && (res.ok || res.success)) {
      toast('Data berhasil diperbarui langsung dari Spreadsheet!', 'success');
      renderChrome();
      renderCurrentView();
    } else {
      toast((res && res.pesan) || 'Gagal menyinkronkan.', 'danger');
    }
  }

  async function loadAllHistory() {
    toast('Memuat seluruh arsip riwayat lama...', 'info');
    const res = await Store.callServer('sync.paksa', { allHistory: true });
    if (res && (res.ok || res.success) && res.data) {
      Store.data = res.data;
      Store.saveSnapshot();
      renderCurrentView();
      toast('Seluruh riwayat berhasil dimuat.', 'success');
    }
  }

  function logout() {
    Store.setSession(null);
    $('app-root').hidden = true;
    $('login-root').hidden = false;
  }

  // Halaman Verifikasi Publik QR HMAC (#verifikasi=KODE.SIG atau #kwitansi=...)
  async function checkPublicQrVerificationRoute() {
    const h = String(window.location.hash || '');
    const m = h.match(/^#(?:verifikasi|kwitansi)=(.+)$/i);
    if (!m) return false;

    const tokenQr = decodeURIComponent(m[1]);
    $('boot-overlay').hidden = true;
    $('login-root').hidden = true;
    $('app-root').hidden = true;
    const vRoot = $('verify-root');
    vRoot.hidden = false;
    vRoot.innerHTML = `<div class="login-shell"><div class="login-card text-center"><div class="spinner" style="margin:0 auto 12px;"></div><b>Memverifikasi Tanda Tangan Kriptografi QR (HMAC-SHA256)...</b></div></div>`;

    try {
      const res = await Store.callServer('doc.verify', { tokenQr });
      if (res && (res.ok || res.success) && res.data) {
        const d = res.data;
        vRoot.innerHTML = `
          <div class="login-shell">
            <div class="login-card">
              <div class="text-center" style="margin-bottom:18px;">
                <span class="badge ${d.verified ? 'badge-success' : 'badge-danger'}" style="font-size:14px;padding:6px 14px;">
                  ${d.verified ? '✓ DOKUMEN ASLI & TERVERIFIKASI HMAC' : '⚠ DOKUMEN DIBATALKAN (VOID)'}
                </span>
                <h2 style="margin-top:12px;">${esc(d.toko)}</h2>
                <p class="text-muted" style="margin:4px 0 0;">Sistem Verifikasi Bukti Keaslian QR</p>
              </div>
              <div style="display:grid;gap:10px;padding:14px;border-radius:var(--r-md);background:var(--bg-elevated);font-size:13.5px;">
                <div style="display:flex;justify-content:space-between;"><span>Nomor Dokumen</span><b style="font-family:var(--font-mono);">${esc(d.nomor)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Jenis</span><b>${esc(d.jenis)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Pelanggan (Disamarkan)</span><b>${esc(d.subjekTersamar)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Nominal Tercatat</span><b class="tnum text-primary-blue">${rp(d.total)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Tanggal Terbit</span><b>${fmtDateTime(d.tanggalTerbit)}</b></div>
                <div style="display:flex;justify-content:space-between;"><span>Petugas</span><b>${esc(d.diterbitkanOleh)}</b></div>
              </div>
              <div style="margin-top:18px;">
                <button type="button" class="btn btn-primary btn-block" onclick="window.location.hash='';window.location.reload();">Buka Aplikasi Kasir</button>
              </div>
            </div>
          </div>
        `;
      } else {
        vRoot.innerHTML = `
          <div class="login-shell">
            <div class="login-card text-center">
              <span class="badge badge-danger" style="font-size:14px;padding:6px 14px;">✕ VERIFIKASI GAGAL / QR TIDAK SAH</span>
              <p style="margin:14px 0;">${esc((res && res.pesan) || 'Tanda tangan QR tidak valid atau tidak terdaftar di server toko.')}</p>
              <button type="button" class="btn btn-block" onclick="window.location.hash='';window.location.reload();">Kembali ke Halaman Masuk</button>
            </div>
          </div>
        `;
      }
    } catch (e) {
      vRoot.innerHTML = `<div class="login-shell"><div class="login-card text-center"><p class="text-danger">Gagal menghubungi server verifikasi: ${esc(e.message)}</p></div></div>`;
    }
    return true;
  }

  // ========================================================================
  // INISIALISASI APLIKASI, BOOT WATCHDOG 20 DETIK, PWA & TEMA
  // ========================================================================
  async function boot() {
    // 1. Tema Terang / Gelap per perangkat
    const savedTheme = localStorage.getItem('tb_kasirku_theme_v2') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);

    // 2. Registrasi Service Worker PWA (gas-pwa-github)
    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      UI.deferredInstallPrompt = e;
      if ($('btn-pwa-install')) $('btn-pwa-install').hidden = false;
    });

    // 3. Boot Watchdog 20 detik (PRD 5.14)
    const watchdogTimer = setTimeout(() => {
      if ($('boot-watchdog')) $('boot-watchdog').hidden = false;
    }, 20000);

    Store.init();
    Store.subscribe(() => {
      if (Store.session && Store.data) renderChrome();
    });

    // 4. Cek rute publik verifikasi QR HMAC
    if (await checkPublicQrVerificationRoute()) {
      clearTimeout(watchdogTimer);
      return;
    }

    window.addEventListener('hashchange', () => {
      checkPublicQrVerificationRoute();
    });

    // 5. Wire Event Listener Chrome & Login
    wireGlobalListeners();

    if ($('demo-login-helper')) {
      $('demo-login-helper').hidden = !Store.isDemoMode;
    }

    // 6. Pulihkan Sesi & Muat Data Awal (Offline Snapshot Instant -> Background Refresh)
    if (Store.session && Store.session.token) {
      if (Store.data) {
        clearTimeout(watchdogTimer);
        $('boot-overlay').hidden = true;
        $('app-root').hidden = false;
        renderChrome();
        renderCurrentView();
        // Segarkan di latar belakang tanpa memblokir kasir (gas-instant-ux)
        if (Store.isOnline) {
          Store.drainQueue();
          Store.refreshBootstrap(false).then(() => {
            renderChrome();
            renderCurrentView();
          }).catch(() => {});
        }
        return;
      }

      try {
        const res = await Store.refreshBootstrap(false);
        clearTimeout(watchdogTimer);
        $('boot-overlay').hidden = true;
        if (res && (res.ok || res.success) && Store.data) {
          $('app-root').hidden = false;
          renderChrome();
          renderCurrentView();
          return;
        }
      } catch (e) {}
    }

    clearTimeout(watchdogTimer);
    $('boot-overlay').hidden = true;
    $('login-root').hidden = false;
  }

  function wireGlobalListeners() {
    // Ciutkan sidebar lewat klik logo (PRD 5.15: tanpa panah ciutkan terpisah)
    $('btn-brand-collapse').addEventListener('click', () => {
      $('app-root').classList.toggle('collapsed');
    });

    $('btn-logout-side').addEventListener('click', logout);
    $('btn-sync-paksa').addEventListener('click', forceSync);

    $('btn-theme-toggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', cur);
      localStorage.setItem('tb_kasirku_theme_v2', cur);
    });

    $('btn-notif-bell').addEventListener('click', () => {
      const pendingAcc = (Store.data.persetujuan || []).filter(x => x.Status === 'Menunggu').length;
      if (isAdmin() && pendingAcc > 0) navigateTo('persetujuan');
      else navigateTo('kendaraan');
    });

    $('btn-pwa-install').addEventListener('click', async () => {
      if (!UI.deferredInstallPrompt) return;
      UI.deferredInstallPrompt.prompt();
      const { outcome } = await UI.deferredInstallPrompt.userChoice;
      if (outcome === 'accepted') $('btn-pwa-install').hidden = true;
      UI.deferredInstallPrompt = null;
    });

    // Toggle PIN visibility
    $('btn-toggle-pin').addEventListener('click', () => {
      const inp = $('login-pin');
      inp.type = inp.type === 'password' ? 'text' : 'password';
    });

    // Quick Demo fill buttons
    document.querySelectorAll('[data-demo-login]').forEach(btn => {
      btn.addEventListener('click', () => {
        $('login-email').value = btn.getAttribute('data-demo-login');
        $('login-pin').value = '123456';
      });
    });

    // Login Submit
    $('login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = $('login-error');
      const btn = $('btn-login-submit');
      errBox.hidden = true;
      btn.disabled = true;
      btn.textContent = 'Memverifikasi...';

      try {
        const email = $('login-email').value.trim();
        const pin = $('login-pin').value.trim();
        const res = await Store.callServer('auth.login', { email, pin });
        if (!res || !(res.ok || res.success)) {
          errBox.textContent = (res && res.pesan) || 'Email atau PIN salah.';
          errBox.hidden = false;
          return;
        }
        Store.setSession(res.data);
        await Store.refreshBootstrap(false);
        $('login-root').hidden = true;
        $('app-root').hidden = false;
        $('login-pin').value = '';
        navigateTo('beranda');
        toast(res.pesan || 'Berhasil masuk!', 'success');
      } catch (err) {
        errBox.textContent = 'Gagal terhubung ke server: ' + (err.message || err);
        errBox.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = 'Masuk';
      }
    });

    // Pintasan Keyboard Kasir (F2 fokus cari barang, Esc tutup modal)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('modal-root').hidden) {
        closeModal();
      }
      if (e.key === 'F2') {
        e.preventDefault();
        const inp = $('pos-search-input') || $('search-barang-input');
        if (inp) { inp.focus(); inp.select(); }
        else if (Store.session) {
          navigateTo('kasir');
          setTimeout(() => { if ($('pos-search-input')) $('pos-search-input').focus(); }, 30);
        }
      }
    });
  }

  // Ekspor API Publik untuk Handler Inline
  global.App = {
    navigateTo, closeModal, setFilter, setSubTab, setPosKat,
    onPosSearchInput, onPosSearchKey,
    selectProdUnit, addBarangToCart, stepCartQty, setCartQty, setCartItemDiscount, removeCartItem,
    updateBillMeta, setBillCustomer, addParallelBill, switchBill, clearActiveBill, toggleMobileCart,
    openCheckoutModal, onCheckoutMetodeChange, setQuickCash, updateCheckoutKembalian, submitCheckout,
    openReceiptModal, doReceiptAction, openFonnteNotaModal, kirimNotaFonnte, cetakSuratJalan,
    openBarangModal, addKonversiRow, editKonv, removeKonv, hitungHargaDariMarkup, syncMarkupFromHarga,
    handleFotoBarangFile, submitBarangForm, hapusBarang, toggleSelectBarang, toggleAllBarang,
    openBulkBarangModal, submitBulkBarang, exportBarangCsv, exportRiwayatCsv,
    openPelangganModal, submitPelanggan,
    openStokMasukModal, submitStokMasuk, openStokKeluarModal, submitStokKeluar, openOpnameModal, submitOpname,
    openSupplierModal, submitSupplier, openBayarHutangModal, submitBayarHutang,
    openPengeluaranModal, submitPengeluaran,
    openPiutangManualModal, submitPiutangManual, openBayarPiutangModal, submitBayarPiutang, cetakKwitansiPiutang,
    openTitipanModal, submitTitipan, ambilTitipan,
    openTerbitTagihanModal, submitTerbitTagihan, openBayarMultiTagihanModal, submitMultiTagihan,
    verifikasiGrupTagihan, batalTagihan, cetakKwitansiTagihan,
    selectKendaraan, openKendaraanModal, submitKendaraan, openServisModal, submitServis,
    openPengingatModal, submitPengingat, selesaikanPengingat,
    catatAbsensi, openGajiModal, submitGaji,
    voidTransaksi, prosesPersetujuan,
    setPrinterPref, updateLiveStrukPreview, cetakTesStruk,
    saveSettingsForm, saveAksesForm, kelolaOpsi, renameOpsi, hapusOpsi,
    simpanTokenFonnte, hapusTokenFonnte, tesKirimFonnte,
    openKaryawanModal, submitKaryawan, jalankanMigrasi,
    ubahModeBackup, cadangkanSekarang, openGantiPinModal, submitGantiPin,
    syncCrm, toggleCrmOptOut, openBlastWaModal, submitBlastWa,
    forceSync, loadAllHistory, logout
  };

  document.addEventListener('DOMContentLoaded', boot);
})(window);
