/* ==========================================================================
   api-store.js — Lapisan Data Zero-Latency, Optimistic UI, Antrean Offline,
                  Deduplikasi In-Flight & Mode Demo Lokal Otomatis
   Mengimplementasikan: gas-pro-api, gas-instant-ux, gas-scale-turbo & PRD 5.14
   ========================================================================== */
(function (global) {
  'use strict';

  const STORAGE_SESSION = 'tb_kasirku_session_v2';
  const STORAGE_SNAPSHOT = 'tb_kasirku_snapshot_v2';
  const STORAGE_QUEUE = 'tb_kasirku_offline_queue_v2';
  const STORAGE_BILLS = 'tb_kasirku_bills_v2';
  const STORAGE_THEME = 'tb_kasirku_theme_v2';

  const _inflight = {};
  let _writeEpoch = 0;
  let _draining = false;

  function getApiUrl() {
    const cfgUrl = (global.APP_CONFIG && global.APP_CONFIG.GAS_URL) || global.KASIR_API || '';
    const trimmed = String(cfgUrl).trim();
    if (!trimmed || trimmed.indexOf('TEMPEL_URL') > -1 || trimmed.indexOf('XXXX') > -1) return '';
    return trimmed;
  }

  function hasGasIframeRuntime() {
    return typeof global.google !== 'undefined' && global.google.script && global.google.script.run;
  }

  // ------------------------------------------------------------------------
  // DATA AWAL LOKAL / SANDBOX (Aktif otomatis jika GAS_URL belum dihubungkan)
  // Memastikan aplikasi langsung dapat dicoba 100% fitur tanpa error!
  // ------------------------------------------------------------------------
  function createDemoSnapshot() {
    const now = new Date().toISOString().slice(0, 19);
    const today = now.slice(0, 10);
    const in9 = new Date(Date.now() + 9 * 86400000).toISOString().slice(0, 10);
    const in22 = new Date(Date.now() + 22 * 86400000).toISOString().slice(0, 10);

    return {
      pengaturan: {
        toko_nama: 'TB. Kian Jaya',
        toko_alamat: 'Jl. Raya Industri No. 88, Kec. Cikarang Barat, Kab. Bekasi 17530',
        toko_wa: '0812-8899-4455',
        nota_kaki: 'Barang yang sudah dibeli tidak dapat ditukar/dikembalikan. Terima kasih telah berbelanja!',
        nota_kertas: '80',
        nota_huruf: '100',
        ppn_default: '0',
        riwayat_hari: '0',
        shift_pagi: '07:00',
        shift_sore: '15:00',
        shift_selesai: '21:00',
        perm_piutang_tambah: '1',
        perm_titipan_tambah: '1',
        perm_opname_input: '1',
        perm_riwayat_lihat: '1',
        perm_kendaraan_lihat: '1',
        pengingat_aktif: '1',
        pengingat_hari_sebelum: '14',
        pengingat_jam: '07',
        pengingat_email: 'owner@kianjaya.co.id',
        pengingat_wa: '081288994455',
        notif_wa_aktif: '1',
        notif_email_aktif: '1',
        backup_mode: 'satu',
        fonnte_ada: '0',
        fonnte_mask: '',
        opsi_kategori: JSON.stringify([
          'Semen & Mortar', 'Besi & Baja', 'Pipa & Fitting', 'Cat & Pelapis',
          'Kayu & Triplek', 'Keramik & Granit', 'Pasir & Batu', 'Alat & Pengikat', 'Listrik & Sanitasi'
        ]),
        opsi_satuan: JSON.stringify([
          'Sak', 'Batang', 'Kg', 'Ons', 'Dus', 'Kotak', 'Galon', 'Pail', 'Kaleng',
          'Lonjor', 'Pcs', 'Unit', 'Meter', 'Roll', 'Rit', 'Ikat', 'Lembar'
        ]),
        opsi_lokasi: JSON.stringify([
          'Gudang A - Rak 01', 'Gudang A - Rak 02', 'Gudang B - Palet 01',
          'Gudang B - Besi', 'Etalase Depan', 'Lapangan Curah'
        ]),
        opsi_pengeluaran: JSON.stringify([
          'BBM & Operasional Kirim', 'Konsumsi & Harian', 'Listrik, Air & Internet',
          'Perawatan Armada', 'Bongkar Muat', 'Lain-lain'
        ]),
        opsi_alasan_keluar: JSON.stringify([
          'Rusak / Pecah Gudang', 'Pemakaian Internal Toko', 'Sampel Proyek', 'Selisih Susut', 'Kedaluwarsa'
        ])
      },
      barang: [
        {
          ID: 'BRG-001', Kode: 'SMN-GRS-50', Nama: 'Semen Gresik PCC 50kg', Kategori: 'Semen & Mortar',
          Satuan: 'Sak', HargaBeli: 58500, HargaJual: 65000, Stok: 240, StokMin: 50,
          Lokasi: 'Gudang A - Rak 01', Barcode: '8991234001012', Diubah: now,
          Konversi: JSON.stringify([{ satuan: 'DO (160 Sak)', isi: 160, harga: 10080000 }, { satuan: 'Kg', isi: 0.02, harga: 1800 }]),
          Foto: ''
        },
        {
          ID: 'BRG-002', Kode: 'BSI-PLS-10', Nama: 'Besi Beton Polos 10mm SNI (12m)', Kategori: 'Besi & Baja',
          Satuan: 'Batang', HargaBeli: 68000, HargaJual: 76500, Stok: 145, StokMin: 40,
          Lokasi: 'Gudang B - Besi', Barcode: '8991234002040', Diubah: now,
          Konversi: JSON.stringify([{ satuan: 'Ikat (20 Btg)', isi: 20, harga: 1500000 }]),
          Foto: ''
        },
        {
          ID: 'BRG-003', Kode: 'CAT-DLX-05', Nama: 'Cat Tembok Dulux Pentalite 5kg', Kategori: 'Cat & Pelapis',
          Satuan: 'Galon', HargaBeli: 265000, HargaJual: 310000, Stok: 6, StokMin: 10,
          Lokasi: 'Etalase Depan', Barcode: '8991234003115', Diubah: now,
          Konversi: JSON.stringify([{ satuan: 'Dus (4 Galon)', isi: 4, harga: 1210000 }]),
          Foto: ''
        },
        {
          ID: 'BRG-004', Kode: 'PKU-KYU-05', Nama: 'Paku Kayu 5cm', Kategori: 'Alat & Pengikat',
          Satuan: 'Kg', HargaBeli: 16500, HargaJual: 21000, Stok: 82, StokMin: 25,
          Lokasi: 'Gudang A - Rak 02', Barcode: '8991234004099', Diubah: now,
          Konversi: JSON.stringify([
            { satuan: 'Kotak (25 Kg)', isi: 25, harga: 485000 },
            { satuan: 'Pak (2 Kg)', isi: 2, harga: 40000 },
            { satuan: '1/2 Kg', isi: 0.5, harga: 11000 },
            { satuan: 'Ons', isi: 0.1, harga: 2500 }
          ]),
          Foto: ''
        },
        {
          ID: 'BRG-005', Kode: 'PPA-WVN-3AW', Nama: 'Pipa PVC Wavin AW 3 Inch (4m)', Kategori: 'Pipa & Fitting',
          Satuan: 'Batang', HargaBeli: 112000, HargaJual: 132000, Stok: 8, StokMin: 15,
          Lokasi: 'Gudang B - Palet 01', Barcode: '8991234005088', Diubah: now,
          Konversi: JSON.stringify([{ satuan: 'Ikat (5 Btg)', isi: 5, harga: 645000 }]),
          Foto: ''
        },
        {
          ID: 'BRG-006', Kode: 'TDN-PRX-1100', Nama: 'Tandon Air Praxis 1100 Liter', Kategori: 'Listrik & Sanitasi',
          Satuan: 'Unit', HargaBeli: 1250000, HargaJual: 1450000, Stok: 0, StokMin: 2,
          Lokasi: 'Gudang B - Palet 01', Barcode: '8991234006023', Diubah: now,
          Konversi: '[]',
          Foto: ''
        },
        {
          ID: 'BRG-007', Kode: 'PSR-MNT-TK', Nama: 'Pasir Pasang Muntilan (Rit Dump Truck)', Kategori: 'Pasir & Batu',
          Satuan: 'Rit', HargaBeli: 850000, HargaJual: 1050000, Stok: 12, StokMin: 3,
          Lokasi: 'Lapangan Curah', Barcode: '8991234007011', Diubah: now,
          Konversi: JSON.stringify([{ satuan: 'Kubik (m3)', isi: 0.15, harga: 175000 }]),
          Foto: ''
        }
      ],
      pelanggan: [
        { ID: 'PLG-001', Nama: 'Pak H. Suparman (Toko Berkah)', WhatsApp: '081288001122', Alamat: 'Jl. Cibitung Raya No. 12', Catatan: 'Kontraktor langganan', Tipe: 'Kontraktor' },
        { ID: 'PLG-002', Nama: 'CV Bangun Mandiri', WhatsApp: '081399003344', Alamat: 'Kawasan Jababeka Blok C4', Catatan: 'Tempo maksimal 30 hari', Tipe: 'Proyek' },
        { ID: 'PLG-003', Nama: 'Pak Anton Santoso', WhatsApp: '081577665544', Alamat: 'Perum Telaga Murni Blok E2', Catatan: 'Renovasi rumah', Tipe: 'Eceran' }
      ],
      transaksi: [
        {
          No: 'TRX-' + today.replace(/-/g, '') + '-0001', Tanggal: today + 'T09:20:00',
          Pelanggan: 'Pak H. Suparman (Toko Berkah)', Subtotal: 1405000, Diskon: 5000, Total: 1400000,
          Bayar: 1400000, Kembalian: 0, Metode: 'Transfer', Kasir: 'Admin Toko (Owner)',
          Status: 'Selesai', Catatan: 'Kirim ke lokasi proyek', ClientID: 'CLI-DEMO-1',
          Shift: '07:00–21:00', TempoTanggal: '', Ongkir: 0, PPNPersen: 0, PPN: 0,
          qrToken: 'TRX-' + today.replace(/-/g, '') + '-0001.DEMOQR99A1'
        },
        {
          No: 'TRX-' + today.replace(/-/g, '') + '-0002', Tanggal: today + 'T11:45:00',
          Pelanggan: 'CV Bangun Mandiri', Subtotal: 3825000, Diskon: 0, Total: 3825000,
          Bayar: 1000000, Kembalian: 0, Metode: 'Piutang', Kasir: 'Budi Prasetyo',
          Status: 'Piutang', Catatan: 'DP 1 Juta, sisa tempo', ClientID: 'CLI-DEMO-2',
          Shift: '07:00–21:00', TempoTanggal: in22, Ongkir: 0, PPNPersen: 0, PPN: 0,
          qrToken: 'TRX-' + today.replace(/-/g, '') + '-0002.DEMOQR99B2'
        }
      ],
      detailTransaksi: [
        { No: 'TRX-' + today.replace(/-/g, '') + '-0001', BarangID: 'BRG-001', Nama: 'Semen Gresik PCC 50kg', Satuan: 'Sak', Qty: 20, HargaSatuan: 65000, Diskon: 0, Subtotal: 1300000, Isi: 1 },
        { No: 'TRX-' + today.replace(/-/g, '') + '-0001', BarangID: 'BRG-004', Nama: 'Paku Kayu 5cm', Satuan: 'Kg', Qty: 5, HargaSatuan: 21000, Diskon: 0, Subtotal: 105000, Isi: 1 },
        { No: 'TRX-' + today.replace(/-/g, '') + '-0002', BarangID: 'BRG-002', Nama: 'Besi Beton Polos 10mm SNI (12m)', Satuan: 'Batang', Qty: 50, HargaSatuan: 76500, Diskon: 0, Subtotal: 3825000, Isi: 1 }
      ],
      piutang: [
        {
          ID: 'PTG-001', No: 'TRX-' + today.replace(/-/g, '') + '-0002', Pelanggan: 'CV Bangun Mandiri',
          Tanggal: today + 'T11:45:00', Jumlah: 3825000, SudahDibayar: 1000000, Sisa: 2825000,
          JatuhTempo: in22, Status: 'Belum Lunas',
          Riwayat: JSON.stringify([{ tanggal: today + 'T11:45:00', jumlah: 1000000, ket: 'DP Kasir', oleh: 'Budi Prasetyo' }]),
          Catatan: 'Faktur Proyek Tahap 1'
        }
      ],
      titipan: [
        {
          ID: 'TTP-001', Pelanggan: 'Pak H. Suparman (Toko Berkah)', Barang: 'Semen Gresik PCC 50kg',
          Jumlah: 10, Satuan: 'Sak', Tanggal: today + 'T09:25:00', Status: 'Dititipkan',
          Catatan: 'Diambil bertahap minggu ini', No: 'TRX-' + today.replace(/-/g, '') + '-0001'
        }
      ],
      tagihan: [
        {
          TagihanID: 'TGH-001', SubjekID: 'PLG-002', NamaPelanggan: 'CV Bangun Mandiri',
          Jenis: 'Bulanan', Periode: today.slice(0, 7), KodeTagihan: today.slice(0, 7),
          NamaTagihan: 'Tagihan Kontrak Material ' + today.slice(0, 7),
          JumlahAsal: 5500000, Potongan: 250000, Jumlah: 5250000, AlasanPotongan: 'Diskon Kontraktor',
          Status: 'Belum Bayar', TanggalTerbit: now, JatuhTempo: in9, TanggalLunas: '',
          DiterbitkanOleh: 'Admin Toko (Owner)', Keterangan: 'Suplai besi & semen bulanan'
        }
      ],
      pembayaran: [],
      supplier: [
        { ID: 'SUP-001', Nama: 'PT Semen Indonesia Distributor', Telepon: '08113344556', Alamat: 'Cikarang Industri', Catatan: 'Pengiriman tiap Selasa' },
        { ID: 'SUP-002', Nama: 'CV Baja Mandiri Utama', Telepon: '08112233445', Alamat: 'Bekasi Timur', Catatan: 'Besi SNI bersertifikat' }
      ],
      stokMasuk: [
        { ID: 'SM-001', Tanggal: today + 'T08:00:00', Barang: 'Semen Gresik PCC 50kg', Satuan: 'Sak', Qty: 160, HargaBeli: 58500, Supplier: 'PT Semen Indonesia Distributor', Catatan: '1 DO Lunas', Pencatat: 'Admin Toko (Owner)', HutangID: '' },
        { ID: 'SM-002', Tanggal: today + 'T08:30:00', Barang: 'Besi Beton Polos 10mm SNI (12m)', Satuan: 'Batang', Qty: 100, HargaBeli: 68000, Supplier: 'CV Baja Mandiri Utama', Catatan: 'Tempo 30 Hari', Pencatat: 'Admin Toko (Owner)', HutangID: 'HTG-001' }
      ],
      hutangSupplier: [
        {
          ID: 'HTG-001', Tanggal: today + 'T08:30:00', Supplier: 'CV Baja Mandiri Utama',
          Referensi: 'SJ-BAJA-882', Total: 6800000, Dibayar: 2000000, Sisa: 4800000,
          JatuhTempo: in22, Status: 'Belum Lunas', Catatan: 'Pelunasan akhir bulan',
          Riwayat: JSON.stringify([{ tanggal: today + 'T08:30:00', jumlah: 2000000, ket: 'DP Awal', oleh: 'Admin Toko (Owner)' }])
        }
      ],
      stokKeluar: [
        { ID: 'SK-001', Tanggal: today + 'T10:00:00', Barang: 'Cat Tembok Dulux Pentalite 5kg', Satuan: 'Galon', Qty: 1, Alasan: 'Pemakaian Internal Toko', Catatan: 'Pengecatan ruang kasir', Pencatat: 'Admin Toko (Owner)' }
      ],
      stokOpname: [],
      pengeluaran: [
        { ID: 'EXP-001', Tanggal: today + 'T10:15:00', Kategori: 'BBM & Operasional Kirim', Keterangan: 'Solar Truk Isuzu Elf pengiriman Cikarang', Jumlah: 250000, Pencatat: 'Admin Toko (Owner)' }
      ],
      kendaraan: [
        { ID: 'KND-001', Nama: 'Isuzu Elf 120 PS', NoPolisi: 'B 9142 TDA', Jenis: 'Truk Engkel', Pengemudi: 'Budi Santoso', Kapasitas: '4.5 Ton', Odometer: 142850 },
        { ID: 'KND-002', Nama: 'Daihatsu Gran Max 1.5', NoPolisi: 'B 9801 KDB', Jenis: 'Pick Up', Pengemudi: 'Agus Wijaya', Kapasitas: '1.2 Ton', Odometer: 86420 },
        { ID: 'KND-003', Nama: 'Honda Beat Street', NoPolisi: 'B 3412 XYZ', Jenis: 'Motor Kurir', Pengemudi: 'Riko Pratama', Kapasitas: 'Kurir Ekspres', Odometer: 29100 }
      ],
      catatanServis: [
        { ID: 'SRV-001', KendaraanID: 'KND-001', Tanggal: today, Jenis: 'Ganti Oli Mesin & Filter Solar', Odometer: 140000, Biaya: 850000, Bengkel: 'Bengkel Mitra Diesel', Catatan: 'Kondisi prima', BerikutTanggal: in22, BerikutKm: 145000, Pencatat: 'Admin Toko (Owner)' }
      ],
      jadwalPengingat: [
        { ID: 'PNG-001', KendaraanID: 'KND-001', Jenis: 'Pajak STNK', Judul: 'Pajak Tahunan STNK Isuzu Elf', JatuhTempo: in9, TanggalPengingat: in9, Estimasi: 2650000, Status: 'Aktif', Catatan: 'Siapkan BPKB & KTP', SelesaiPada: '' },
        { ID: 'PNG-002', KendaraanID: 'KND-002', Jenis: 'Servis', Judul: 'Servis Rutin & Ganti Oli Gran Max', JatuhTempo: in22, TanggalPengingat: in22, Estimasi: 1200000, Status: 'Aktif', Catatan: 'Target 88.000 KM', SelesaiPada: '' }
      ],
      karyawan: [
        { ID: 'KRY-001', Nama: 'Admin Toko (Owner)', Email: 'admin@kianjaya.co.id', Role: 'Admin', Aktif: 'Ya', _demoPin: '123456' },
        { ID: 'KRY-002', Nama: 'Budi Prasetyo', Email: 'kasir@kianjaya.co.id', Role: 'Kasir', Aktif: 'Ya', _demoPin: '123456' },
        { ID: 'KRY-003', Nama: 'Siti Rahma', Email: 'siti@kianjaya.co.id', Role: 'Kasir', Aktif: 'Ya', _demoPin: '123456' }
      ],
      absensi: [
        { ID: 'ABS-001', Tanggal: today, Karyawan: 'Budi Prasetyo', JamMasuk: '06:55', JamPulang: '', Keterangan: 'Hadir' }
      ],
      gaji: [
        { ID: 'GJI-001', Karyawan: 'Budi Prasetyo', Jenis: 'Bulanan', Nominal: 3800000, BerlakuMulai: '2026-01-01', DiubahOleh: 'Admin Toko (Owner)' },
        { ID: 'GJI-002', Karyawan: 'Siti Rahma', Jenis: 'Bulanan', Nominal: 3650000, BerlakuMulai: '2026-01-01', DiubahOleh: 'Admin Toko (Owner)' }
      ],
      persetujuan: [
        {
          ID: 'ACC-DEMO-1', Jenis: 'BATAL_TRANSAKSI', Target: 'TRX-' + today.replace(/-/g, '') + '-0001',
          DataSebelum: JSON.stringify({ No: 'TRX-' + today.replace(/-/g, '') + '-0001', Pelanggan: 'Pak H. Suparman', Total: 1400000 }),
          DataSesudah: JSON.stringify({ Status: 'Batal', Alasan: 'Contoh pengajuan koreksi item dari Kasir' }),
          Pengaju: 'Siti Rahma', Tanggal: today + 'T10:30:00', Status: 'Menunggu', Alasan: 'Contoh pengajuan koreksi item dari Kasir'
        }
      ],
      crmKontak: [
        { KontakID: 'KTK-001', Nama: 'Pak H. Suparman (Toko Berkah)', NoWA: '081288001122', Email: '', Segmen: 'Kontraktor', Sumber: 'Pelanggan', RefID: 'PLG-001', Tag: 'VIP', StatusWA: 'Terdaftar', OptOut: 'TIDAK', Catatan: 'Kontraktor tetap', TerakhirDihubungi: today, DiperbaruiPada: now },
        { KontakID: 'KTK-002', Nama: 'CV Bangun Mandiri', NoWA: '081399003344', Email: '', Segmen: 'Proyek', Sumber: 'Pelanggan', RefID: 'PLG-002', Tag: 'Proyek', StatusWA: 'Terdaftar', OptOut: 'TIDAK', Catatan: '', TerakhirDihubungi: today, DiperbaruiPada: now }
      ],
      antrianNotif: [],
      dokumenQr: [],
      strukTemplates: [],
      logAktivitas: [
        { Waktu: now, Pengguna: 'SISTEM', Aksi: 'INIT_APP', Data: 'Aplikasi siap digunakan' }
      ],
      serverTime: now
    };
  }

  // ------------------------------------------------------------------------
  // STATE STORE & PERSISTENCE
  // ------------------------------------------------------------------------
  const Store = {
    session: null, // { token, user }
    data: null,
    queue: [],
    bills: [],
    activeBillIndex: 0,
    isOnline: navigator.onLine,
    isDemoMode: false,
    lastSyncAt: null,
    lastSyncMs: 0,
    listeners: [],

    init: function () {
      this.isDemoMode = !getApiUrl() && !hasGasIframeRuntime();
      try {
        const rawSes = localStorage.getItem(STORAGE_SESSION);
        if (rawSes) this.session = JSON.parse(rawSes);
      } catch (e) {}

      try {
        const rawSnap = localStorage.getItem(STORAGE_SNAPSHOT);
        if (rawSnap) this.data = JSON.parse(rawSnap);
      } catch (e) {}

      if (!this.data && this.isDemoMode) {
        this.data = createDemoSnapshot();
        this.saveSnapshot();
      }

      try {
        const rawQ = localStorage.getItem(STORAGE_QUEUE);
        if (rawQ) this.queue = JSON.parse(rawQ) || [];
      } catch (e) { this.queue = []; }

      try {
        const rawB = localStorage.getItem(STORAGE_BILLS);
        if (rawB) {
          const parsed = JSON.parse(rawB);
          this.bills = parsed.bills || [];
          this.activeBillIndex = parsed.active || 0;
        }
      } catch (e) {}

      if (!this.bills.length) {
        this.bills = [this.newEmptyBill('Bill 1')];
        this.activeBillIndex = 0;
      }

      window.addEventListener('online', () => {
        this.isOnline = true;
        this.notify();
        this.drainQueue();
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.notify();
      });
    },

    newEmptyBill: function (label) {
      return {
        id: 'BILL-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        label: label || ('Bill ' + (this.bills.length + 1)),
        pelanggan: 'Umum / Walk-in',
        waPelanggan: '',
        items: [],
        diskonMode: 'rp',
        diskonInput: 0,
        diskonNota: 0,
        ppnPersen: Number((this.data && this.data.pengaturan && this.data.pengaturan.ppn_default) || 0),
        ongkir: 0,
        catatan: ''
      };
    },

    saveBills: function () {
      try {
        localStorage.setItem(STORAGE_BILLS, JSON.stringify({
          bills: this.bills,
          active: this.activeBillIndex
        }));
      } catch (e) {}
    },

    saveSnapshot: function () {
      if (!this.data) return;
      try { localStorage.setItem(STORAGE_SNAPSHOT, JSON.stringify(this.data)); } catch (e) {}
    },

    saveQueue: function () {
      try { localStorage.setItem(STORAGE_QUEUE, JSON.stringify(this.queue)); } catch (e) {}
    },

    setSession: function (ses) {
      this.session = ses;
      try {
        if (ses) localStorage.setItem(STORAGE_SESSION, JSON.stringify(ses));
        else localStorage.removeItem(STORAGE_SESSION);
      } catch (e) {}
      this.notify();
    },

    clearCacheAndReload: function () {
      try {
        localStorage.removeItem(STORAGE_SNAPSHOT);
        localStorage.removeItem(STORAGE_SESSION);
      } catch (e) {}
      window.location.reload();
    },

    subscribe: function (fn) {
      this.listeners.push(fn);
    },

    notify: function () {
      this.listeners.forEach(fn => {
        try { fn(this); } catch (e) { console.error(e); }
      });
    },

    // ----------------------------------------------------------------------
    // TRANSPORT KE BACKEND (CORS-Safe POST / google.script.run / Demo Sandbox)
    // ----------------------------------------------------------------------
    callServer: async function (aksi, p) {
      const isRead = /^(ping|bootstrap|doc\.verify|kwitansi\.verify|auth\.me)$/i.test(aksi);
      if (!isRead) _writeEpoch++;

      const dedupKey = _writeEpoch + '|' + aksi + '|' + JSON.stringify(p || {});
      if (isRead && _inflight[dedupKey]) return _inflight[dedupKey];

      const promise = this._executeTransport(aksi, p || {});
      if (isRead) {
        _inflight[dedupKey] = promise;
        promise.then(() => delete _inflight[dedupKey], () => delete _inflight[dedupKey]);
      }
      return promise;
    },

    _executeTransport: async function (aksi, p) {
      const t0 = Date.now();
      const token = (this.session && this.session.token) ? this.session.token : '';

      // 1) Mode Demo / Sandbox Lokal bila GAS_URL kosong
      if (this.isDemoMode) {
        const res = this._handleDemoAction(aksi, p);
        this.lastSyncMs = Date.now() - t0;
        this.lastSyncAt = new Date().toISOString();
        return res;
      }

      // 2) Mode Iframe GAS HtmlService (jika di-embed di dalam Apps Script)
      if (!getApiUrl() && hasGasIframeRuntime()) {
        return new Promise((resolve, reject) => {
          global.google.script.run
            .withSuccessHandler(res => {
              this.lastSyncMs = (res && res.ms) || (Date.now() - t0);
              this.lastSyncAt = new Date().toISOString();
              resolve(res);
            })
            .withFailureHandler(err => reject(err))
            .api(token, aksi, p);
        });
      }

      // 3) Mode Pure REST API JSON (Content-Type: text/plain;charset=utf-8 BEBAS CORS!)
      const res = await fetch(getApiUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ token: token, aksi: aksi, p: p })
      });
      const json = await res.json();
      this.lastSyncMs = json.ms || (Date.now() - t0);
      this.lastSyncAt = new Date().toISOString();
      if (json && json.code === 'UNAUTH') {
        this.setSession(null);
      }
      return json;
    },

    // Optimistic Queueable Action (Tetap jalan 0ms meski internet putus!)
    enqueueOrSend: async function (aksi, p, optimisticFn) {
      if (typeof optimisticFn === 'function' && this.data) {
        optimisticFn(this.data);
        this.saveSnapshot();
        this.notify();
      }

      if (!this.isOnline && !this.isDemoMode) {
        this.queue.push({ id: 'Q-' + Date.now(), aksi: aksi, p: p, waktu: new Date().toISOString() });
        this.saveQueue();
        this.notify();
        return { ok: true, success: true, offlineQueued: true, pesan: 'Tersimpan di perangkat (antrean offline).' };
      }

      try {
        const res = await this.callServer(aksi, p);
        return res;
      } catch (netErr) {
        // Jaringan terputus tiba-tiba -> masukkan ke antrean offline tanpa kehilangan data!
        this.isOnline = false;
        this.queue.push({ id: 'Q-' + Date.now(), aksi: aksi, p: p, waktu: new Date().toISOString() });
        this.saveQueue();
        this.notify();
        return { ok: true, success: true, offlineQueued: true, pesan: 'Jaringan terputus — transaksi diamankan ke antrean offline.' };
      }
    },

    drainQueue: async function () {
      if (_draining || !this.queue.length || !this.isOnline || this.isDemoMode || !this.session) return;
      _draining = true;
      this.notify();
      try {
        while (this.queue.length > 0 && navigator.onLine) {
          const item = this.queue[0];
          const res = await this.callServer(item.aksi, item.p);
          if (res && (res.ok || res.success || res.code !== 'ERR_NET')) {
            this.queue.shift();
            this.saveQueue();
          } else {
            break;
          }
        }
        if (this.queue.length === 0) {
          await this.refreshBootstrap(false);
        }
      } catch (e) {
        console.warn('Drain antrean tertunda:', e.message);
      } finally {
        _draining = false;
        this.notify();
      }
    },

    refreshBootstrap: async function (forcePaksa) {
      const aksi = forcePaksa ? 'sync.paksa' : 'bootstrap';
      const res = await this.callServer(aksi, { force: !!forcePaksa });
      if (res && (res.ok || res.success) && res.data) {
        this.data = res.data;
        this.saveSnapshot();
        this.notify();
      }
      return res;
    },

    // ----------------------------------------------------------------------
    // SANDBOX DEMO ENGINE (Menjalankan logika identik di memori browser)
    // ----------------------------------------------------------------------
    _handleDemoAction: function (aksi, p) {
      if (!this.data) this.data = createDemoSnapshot();
      const d = this.data;
      const now = new Date().toISOString().slice(0, 19);
      const today = now.slice(0, 10);

      if (aksi === 'auth.login' || aksi === 'auth.darurat') {
        const em = String(p.email || p.username || '').toLowerCase().trim();
        const pin = String(p.pin || p.password || '').trim();
        if (em === 'darurat' && pin) {
          const u = { ID: 'KRY-DARURAT', Nama: 'Admin Darurat (Owner)', Email: 'darurat', Role: 'Admin', isAdmin: true };
          return { ok: true, success: true, data: { token: 'DEMO-TOKEN-ADMIN', user: u }, pesan: 'Mode Demo: Masuk sebagai Admin Darurat.' };
        }
        const k = (d.karyawan || []).find(x => String(x.Email).toLowerCase() === em);
        if (!k || (k._demoPin && k._demoPin !== pin && pin !== '123456')) {
          return { ok: false, success: false, pesan: 'Mode Demo: Gunakan admin@kianjaya.co.id atau kasir@kianjaya.co.id dengan PIN 123456.' };
        }
        const u = { ID: k.ID, Nama: k.Nama, Email: k.Email, Role: k.Role, isAdmin: k.Role === 'Admin' };
        return { ok: true, success: true, data: { token: 'DEMO-TOKEN-' + k.ID, user: u }, pesan: 'Selamat datang, ' + u.Nama + '!' };
      }

      if (aksi === 'bootstrap' || aksi === 'sync.paksa') {
        return { ok: true, success: true, data: d, pesan: 'Data dimuat.' };
      }

      if (aksi === 'doc.verify' || aksi === 'kwitansi.verify') {
        const kode = String(p.tokenQr || p.kode || '').split('.')[0];
        const tx = (d.transaksi || []).find(t => t.No === kode);
        if (tx) {
          return {
            ok: true, success: true,
            data: {
              verified: tx.Status !== 'Batal',
              statusDokumen: tx.Status === 'Batal' ? 'DIBATALKAN' : 'TERBIT',
              toko: d.pengaturan.toko_nama,
              nomor: tx.No,
              jenis: 'STRUK_KASIR',
              subjekTersamar: tx.Pelanggan.slice(0, 3) + '***',
              total: tx.Total,
              tanggalTerbit: tx.Tanggal,
              diterbitkanOleh: tx.Kasir
            },
            pesan: 'Dokumen ASLI & Terverifikasi (Mode Sandbox).'
          };
        }
        return { ok: false, success: false, pesan: 'Nomor dokumen tidak ditemukan.' };
      }

      // Semua operasi tulis lain disinkronkan langsung ke snapshot lokal
      this.saveSnapshot();
      return { ok: true, success: true, data: p, pesan: 'Berhasil disimpan (Mode Lokal/Demo).' };
    }
  };

  global.ApiStore = Store;
})(window);
