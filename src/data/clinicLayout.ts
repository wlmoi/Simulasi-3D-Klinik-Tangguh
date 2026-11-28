import type { RoomSpec, EquipmentSpec } from '@/types/clinic';

export const BUILDING_DIMENSIONS = {
  width: 16,
  depth: 10,
  wallHeight: 3.1,
  wallThickness: 0.15,
  roofPeakHeight: 4.95,
  corridorZStart: 4.0,
  corridorZEnd: 6.0,
  grossAreaM2: 160,
  corridorAreaM2: 32,
};

/**
 * Shared authoritative spatial data model for the 160 m2 conceptual clinic.
 * Coordinate system:
 * X: 0 to 16 m (West to East)
 * Z: 0 to 10 m (North Front Entrance at Z = 0, South Clinical Wing at Z = 10)
 * Central corridor: X = 0..16, Z = 4..6 (2.0 m clear circulation spine)
 */
export const CLINIC_ROOMS: RoomSpec[] = [
  {
    id: 'wait',
    name: { id: 'Pendaftaran dan Ruang Tunggu', en: 'Reception and Waiting Area' },
    shortName: { id: 'Ruang Tunggu', en: 'Waiting' },
    functionSummary: {
      id: 'Registrasi pasien, antrean terstruktur, edukasi kesehatan, dan ruang tunggu aksesibel',
      en: 'Patient registration, structured queueing, health information, and accessible waiting',
    },
    technicalDetails: {
      id: 'Luas kotor 24 m persegi dengan meja registrasi, komputer antrean, tempat duduk pasien, papan informasi, dan fasilitas kebersihan tangan',
      en: 'Gross area 24 sq m with registration desk, queue display, patient seating, signage, and hand hygiene station',
    },
    zone: 'public',
    x: 0,
    z: 0,
    w: 6,
    d: 4,
    door: [3.0, 4.0],
    doorWidth: 1.4,
    doorOrientation: 'horizontal',
    floorColor: '#E5ECE9',
    accentColor: '#0F766E',
    staffCapacity: 1,
    patientCapacity: 14,
    regulationNote: {
      id: 'Mengacu kebutuhan ruang pendaftaran dan tunggu rawat jalan Permenkes 11 Tahun 2025 dengan verifikasi luas bersih diperlukan',
      en: 'References outpatient registration and waiting requirements in Permenkes 11 of 2025 with net area verification required',
    },
  },
  {
    id: 'triage',
    name: { id: 'Ruang Triase', en: 'Triage Room' },
    shortName: { id: 'Triase', en: 'Triage' },
    functionSummary: {
      id: 'Pemeriksaan tanda vital awal, skrining gejala pernapasan, dan penentuan prioritas layanan',
      en: 'Initial vital signs screening, respiratory symptom check, and care prioritization',
    },
    technicalDetails: {
      id: 'Luas kotor 12 m persegi dilengkapi kursi asesmen, tensimeter, oksimeter nadi, termometer, meja kerja perawat, dan lemari klinis',
      en: 'Gross area 12 sq m equipped with assessment chair, blood pressure monitor, pulse oximeter, thermometer, nurse workstation, and clinical cabinet',
    },
    zone: 'clinical',
    x: 6,
    z: 0,
    w: 3,
    d: 4,
    door: [7.5, 4.0],
    doorWidth: 1.0,
    doorOrientation: 'horizontal',
    floorColor: '#E2ECEB',
    accentColor: '#0D9488',
    staffCapacity: 1,
    patientCapacity: 1,
    regulationNote: {
      id: 'Pemisahan skrining awal mendukung pengendalian infeksi dasar',
      en: 'Dedicated initial screening supports basic infection prevention workflows',
    },
  },
  {
    id: 'clean',
    name: { id: 'Ruang Udara Bersih', en: 'Clean Air Room' },
    shortName: { id: 'Udara Bersih', en: 'Clean Air' },
    functionSummary: {
      id: 'Ruang tunggu dan pemulihan berfiltrasi udara untuk kelompok rentan saat kejadian asap karhutla',
      en: 'Filtered air shelter and recovery lounge for vulnerable patients during wildfire haze events',
    },
    technicalDetails: {
      id: 'Luas kotor 16 m persegi dan volume konseptual 48 m kubik dengan unit filtrasi HEPA, pemantau PM2.5 dalam ruang, titik suplai dan balik udara, serta tempat duduk nyaman',
      en: 'Gross area 16 sq m and conceptual volume 48 cubic m with HEPA filtration unit, indoor PM2.5 monitor, supply and return points, and comfortable seating',
    },
    zone: 'resilience',
    x: 9,
    z: 0,
    w: 4,
    d: 4,
    door: [11.0, 4.0],
    doorWidth: 1.1,
    doorOrientation: 'horizontal',
    floorColor: '#D6EEE9',
    accentColor: '#0F766E',
    staffCapacity: 0,
    patientCapacity: 8,
    isResilienceFeature: true,
    regulationNote: {
      id: 'Fitur ketangguhan usulan konseptual bukan persyaratan regulasi wajib dan tidak mengklaim kepatuhan ventilasi klinis resmi',
      en: 'Proposed conceptual resilience feature rather than an established regulatory requirement and does not claim certified clinical ventilation compliance',
    },
  },
  {
    id: 'wc',
    name: { id: 'Toilet Aksesibel', en: 'Accessible Toilet' },
    shortName: { id: 'Toilet', en: 'Restroom' },
    functionSummary: {
      id: 'Sanitasi pasien ramah kursi roda dengan pegangan pengaman dan akses koridor utama',
      en: 'Wheelchair accessible patient sanitation with grab bars and main corridor access',
    },
    technicalDetails: {
      id: 'Luas kotor 6 m persegi dengan kloset duduk, pegangan pengaman, wastafel, dan drainase terpisah',
      en: 'Gross area 6 sq m with accessible toilet, safety grab bars, sink, and dedicated drainage',
    },
    zone: 'support',
    x: 13,
    z: 0,
    w: 3,
    d: 2,
    door: [13.0, 1.0],
    doorWidth: 0.95,
    doorOrientation: 'vertical',
    floorColor: '#ECECE3',
    accentColor: '#64748B',
    staffCapacity: 0,
    patientCapacity: 1,
    regulationNote: {
      id: 'Radius putar kursi roda dan detail aksesibilitas memerlukan verifikasi gambar kerja arsitektur',
      en: 'Wheelchair turning radius and accessibility details require detailed architectural design verification',
    },
  },
  {
    id: 'utility',
    name: { id: 'Ruang Utilitas Teknis', en: 'Technical Utility Room' },
    shortName: { id: 'Utilitas', en: 'Utility' },
    functionSummary: {
      id: 'Panel distribusi listrik, sistem daya cadangan, pompa air bersih, dan kendali utilitas gedung',
      en: 'Electrical distribution panel, backup power transfer, clean water booster, and facility controls',
    },
    technicalDetails: {
      id: 'Luas kotor 6 m persegi menghubungkan panel distribusi utama, baterai cadangan atau transfer genset, dan pemantauan utilitas',
      en: 'Gross area 6 sq m housing main distribution panel, backup transfer switch, and utility monitoring',
    },
    zone: 'utility',
    x: 13,
    z: 2,
    w: 3,
    d: 2,
    door: [14.5, 4.0],
    doorWidth: 0.9,
    doorOrientation: 'horizontal',
    floorColor: '#E3E6E8',
    accentColor: '#D97706',
    staffCapacity: 1,
    patientCapacity: 0,
    regulationNote: {
      id: 'Proteksi kebakaran, ventilasi ruang panel, dan keselamatan listrik memerlukan kajian teknik profesional',
      en: 'Fire protection, panel ventilation, and electrical safety require professional engineering review',
    },
  },
  {
    id: 'consult1',
    name: { id: 'Ruang Konsultasi 1', en: 'Consultation Room 1' },
    shortName: { id: 'Konsultasi 1', en: 'Consult 1' },
    functionSummary: {
      id: 'Pemeriksaan rawat jalan oleh dokter umum untuk konsultasi klinis paralel pertama',
      en: 'Outpatient consultation by general practitioner for first parallel clinical service',
    },
    technicalDetails: {
      id: 'Luas kotor 14 m persegi dilengkapi meja dokter, tempat tidur periksa, kursi pasien, lampu pemeriksaan, stetoskop, lemari obat, dan wastafel klinis',
      en: 'Gross area 14 sq m with doctor desk, examination bed, patient chairs, exam lamp, stethoscope, medical cabinet, and clinical sink',
    },
    zone: 'clinical',
    x: 0,
    z: 6,
    w: 3.5,
    d: 4,
    door: [1.75, 6.0],
    doorWidth: 1.0,
    doorOrientation: 'horizontal',
    floorColor: '#E1ECEB',
    accentColor: '#0F766E',
    staffCapacity: 1,
    patientCapacity: 1,
    regulationNote: {
      id: 'Dimensi kotor mencakup ketebalan dinding asumsi 15 cm dan luas bersih perlu diverifikasi sesuai regulasi',
      en: 'Gross dimensions include assumed 15 cm wall thickness and net clinical area requires regulatory verification',
    },
  },
  {
    id: 'consult2',
    name: { id: 'Ruang Konsultasi 2', en: 'Consultation Room 2' },
    shortName: { id: 'Konsultasi 2', en: 'Consult 2' },
    functionSummary: {
      id: 'Pemeriksaan rawat jalan paralel kedua guna menjaga kapasitas konsultasi harian',
      en: 'Second parallel outpatient consultation room to sustain daily consultation capacity',
    },
    technicalDetails: {
      id: 'Luas kotor 14 m persegi dengan konfigurasi fungsional setara Ruang Konsultasi 1 untuk 1 dokter dan 1 pasien per sesi',
      en: 'Gross area 14 sq m with equivalent functional layout to Consultation Room 1 for 1 doctor and 1 patient per session',
    },
    zone: 'clinical',
    x: 3.5,
    z: 6,
    w: 3.5,
    d: 4,
    door: [5.25, 6.0],
    doorWidth: 1.0,
    doorOrientation: 'horizontal',
    floorColor: '#E1ECEB',
    accentColor: '#0F766E',
    staffCapacity: 1,
    patientCapacity: 1,
    regulationNote: {
      id: 'Menambah dokter melebihi jumlah ruang konsultasi tetap dibatasi ketersediaan ruang',
      en: 'Adding doctors beyond available consultation rooms remains constrained by physical room count',
    },
  },
  {
    id: 'treat',
    name: { id: 'Ruang Tindakan', en: 'Treatment Room' },
    shortName: { id: 'Tindakan', en: 'Treatment' },
    functionSummary: {
      id: 'Tindakan medis dasar, terapi oksigen dan nebulisasi kasus pernapasan, serta stabilisasi sebelum rujukan',
      en: 'Basic medical procedures, oxygen and nebulization therapy for respiratory cases, and pre-referral stabilization',
    },
    technicalDetails: {
      id: 'Luas kotor 16 m persegi dilengkapi ranjang tindakan, tabung oksigen medis, troli gawat darurat, lampu tindakan, wastafel klinis, dan lemari alat',
      en: 'Gross area 16 sq m equipped with treatment bed, medical oxygen equipment, emergency trolley, procedure lamp, clinical sink, and storage',
    },
    zone: 'clinical',
    x: 7,
    z: 6,
    w: 4,
    d: 4,
    door: [9.0, 6.0],
    doorWidth: 1.2,
    doorOrientation: 'horizontal',
    floorColor: '#E4EDE4',
    accentColor: '#059669',
    staffCapacity: 1,
    patientCapacity: 1,
    regulationNote: {
      id: 'Standar gas medis dan peralatan kegawatdaruratan primer memerlukan verifikasi klinis resmi',
      en: 'Medical gas safety and primary emergency equipment lists require formal clinical verification',
    },
  },
  {
    id: 'store',
    name: { id: 'Sterilisasi dan Penyimpanan', en: 'Sterilization and Supplies Storage' },
    shortName: { id: 'Sterilisasi', en: 'Sterilization' },
    functionSummary: {
      id: 'Dekontaminasi instrumen dasar, penyimpanan perbekalan medis, filter cadangan, dan logistik klinis',
      en: 'Basic instrument decontamination, medical supplies storage, spare filters, and clinical logistics',
    },
    technicalDetails: {
      id: 'Luas kotor 10 m persegi dengan autoklaf meja, rak perbekalan medis, meja kerja bersih, dan pemantauan suhu simpan',
      en: 'Gross area 10 sq m with tabletop autoclave, medical supply shelving, clean work counter, and storage temperature check',
    },
    zone: 'support',
    x: 11,
    z: 6,
    w: 2.5,
    d: 4,
    door: [12.25, 6.0],
    doorWidth: 0.9,
    doorOrientation: 'horizontal',
    floorColor: '#EAEAE0',
    accentColor: '#475569',
    staffCapacity: 1,
    patientCapacity: 0,
    regulationNote: {
      id: 'Pemisahan zona kotor dan bersih sterilisasi serta ruang farmasi terpisah dapat dipersyaratkan sesuai lingkup izin',
      en: 'Separate dirty and clean sterilization zones and dedicated pharmacy storage may be required depending on licensing scope',
    },
  },
  {
    id: 'staff',
    name: { id: 'Ruang Staf dan Laktasi', en: 'Staff and Lactation Room' },
    shortName: { id: 'Staf Laktasi', en: 'Staff Area' },
    functionSummary: {
      id: 'Ruang istirahat tenaga kesehatan, loker, administrasi internal, dan sudut laktasi',
      en: 'Healthcare staff rest area, lockers, internal administration, and dedicated lactation space',
    },
    technicalDetails: {
      id: 'Luas kotor 10 m persegi dengan loker staf, meja kerja, kursi laktasi privat, dan akses koridor',
      en: 'Gross area 10 sq m with staff lockers, workstation, private lactation chair, and corridor access',
    },
    zone: 'support',
    x: 13.5,
    z: 6,
    w: 2.5,
    d: 4,
    door: [14.75, 6.0],
    doorWidth: 0.9,
    doorOrientation: 'horizontal',
    floorColor: '#E8E7E2',
    accentColor: '#475569',
    staffCapacity: 3,
    patientCapacity: 1,
    regulationNote: {
      id: 'Penggabungan ruang staf dan ruang laktasi bersifat konseptual dan mungkin perlu dipisahkan pada tahap desain rinci',
      en: 'Combined staff and lactation room is conceptual and may require physical separation during detailed design',
    },
  },
];

export const CLINIC_EQUIPMENT: EquipmentSpec[] = [
  {
    id: 'eq-hepa',
    roomId: 'clean',
    name: { id: 'Unit Filtrasi Udara HEPA', en: 'HEPA Air Filtration Unit' },
    category: 'filtration',
    clinicalFunction: {
      id: 'Menurunkan konsentrasi partikulat PM2.5 dalam ruang udara bersih saat kabut asap karhutla',
      en: 'Reduces indoor PM2.5 particulate concentration inside the clean air room during wildfire haze',
    },
    position: [12.3, 0.7, 0.7],
    backupSupported: true,
    procurementNote: {
      id: 'Asumsi pengadaan unit filtrasi portabel atau terintegrasi berkapasitas tinggi dengan pre-filter karbon aktif',
      en: 'Assumed procurement of high capacity filtration unit with activated carbon pre-filter',
    },
    maintenanceNote: {
      id: 'Penggantian pre-filter dan filter HEPA berkala meningkat frekuensinya selama musim asap',
      en: 'Periodic pre-filter and HEPA media replacement increases in frequency during smoke episodes',
    },
    calibrationNote: {
      id: 'Verifikasi laju aliran udara dan penurunan tekanan filter setiap 6 bulan',
      en: 'Verify airflow rate and filter pressure drop every 6 months',
    },
    replacementYears: 5,
    estimatedCostIdr: 18500000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-pm-sensor',
    roomId: 'clean',
    name: { id: 'Pemantau PM2.5 Dalam dan Luar Ruang', en: 'Indoor and Outdoor PM2.5 Monitor' },
    category: 'filtration',
    clinicalFunction: {
      id: 'Memantau efektivitas filtrasi secara kontinu dan memberi peringatan penurunan kinerja filter',
      en: 'Monitors filtration performance continuously and alerts staff to filter degradation',
    },
    position: [9.35, 1.5, 0.25],
    backupSupported: true,
    procurementNote: {
      id: 'Sensor partikulat laser terkalibrasi pabrik dengan layar tampilan lokal',
      en: 'Factory calibrated optical particulate sensor with local wall display',
    },
    maintenanceNote: {
      id: 'Pembersihan saluran optik berkala dan pemeriksaan pembacaan pembanding',
      en: 'Routine optical inlet cleaning and comparative reading check',
    },
    calibrationNote: {
      id: 'Kalibrasi pembanding tahunan terhadap instrumen rujukan',
      en: 'Annual comparative calibration against reference instrument',
    },
    replacementYears: 4,
    estimatedCostIdr: 6500000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-oxygen',
    roomId: 'treat',
    name: { id: 'Sistem Oksigen Medis dan Nebulizer', en: 'Medical Oxygen and Nebulizer Set' },
    category: 'equipment',
    clinicalFunction: {
      id: 'Terapi oksigen dan inhalasi untuk pasien sesak napas akibat paparan asap atau asma akut',
      en: 'Oxygen therapy and nebulization for patients with acute dyspnea from smoke exposure or asthma',
    },
    position: [10.35, 0.85, 9.2],
    backupSupported: true,
    procurementNote: {
      id: 'Konsentrator oksigen medis dengan tabung cadangan terikat aman dan regulator',
      en: 'Medical oxygen concentrator paired with secured backup cylinder and regulator',
    },
    maintenanceNote: {
      id: 'Pemeriksaan kebocoran, penggantian filter saringan udara, dan stok masker inhalasi',
      en: 'Leak inspection, intake filter replacement, and nebulizer mask inventory control',
    },
    calibrationNote: {
      id: 'Uji kemurnian oksigen dan kalibrasi flowmeter tahunan',
      en: 'Annual oxygen purity test and flowmeter calibration',
    },
    replacementYears: 7,
    estimatedCostIdr: 24000000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-triage-kit',
    roomId: 'triage',
    name: { id: 'Perangkat Asesmen Tanda Vital', en: 'Vital Signs Assessment Suite' },
    category: 'equipment',
    clinicalFunction: {
      id: 'Pengukuran tekanan darah, saturasi oksigen SpO2, nadi, dan suhu tubuh saat triase',
      en: 'Measures blood pressure, SpO2 oxygen saturation, pulse rate, and body temperature during triage',
    },
    position: [8.2, 0.9, 1.2],
    backupSupported: true,
    procurementNote: {
      id: 'Tensimeter digital klinis, oksimeter nadi, dan termometer inframerah terverifikasi',
      en: 'Clinical digital sphygmomanometer, pulse oximeter, and verified thermometer',
    },
    maintenanceNote: {
      id: 'Penggantian manset, baterai, dan disinfeksi permukaan pasca pasien',
      en: 'Cuff replacement, battery check, and post-patient surface disinfection',
    },
    calibrationNote: {
      id: 'Kalibrasi berkala sesuai ketentuan pengujian alat kesehatan',
      en: 'Periodic calibration per national medical device testing requirements',
    },
    replacementYears: 5,
    estimatedCostIdr: 9500000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-autoclave',
    roomId: 'store',
    name: { id: 'Autoklaf Sterilisasi Instrumen', en: 'Instrument Sterilization Autoclave' },
    category: 'equipment',
    clinicalFunction: {
      id: 'Sterilisasi instrumen tindakan dasar guna mendukung pencegahan infeksi klinik',
      en: 'Sterilizes reusable basic procedure instruments to support clinical infection control',
    },
    position: [12.7, 0.95, 8.8],
    backupSupported: false,
    procurementNote: {
      id: 'Autoklaf uap meja kapasitas 18 hingga 24 liter',
      en: 'Tabletop steam autoclave with 18 to 24 liter chamber capacity',
    },
    maintenanceNote: {
      id: 'Pembersihan ruang uap, pemeriksaan gasket pintu, dan penggunaan air destilasi',
      en: 'Chamber descaling, door gasket check, and distilled water usage',
    },
    calibrationNote: {
      id: 'Validasi indikator biologis dan kalibrasi sensor suhu tekanan tahunan',
      en: 'Biological indicator validation and annual temperature pressure sensor calibration',
    },
    replacementYears: 8,
    estimatedCostIdr: 28000000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-backup-gen',
    roomId: 'utility',
    name: { id: 'Daya Cadangan dan Panel Transfer', en: 'Backup Power and Transfer Panel' },
    category: 'backup',
    clinicalFunction: {
      id: 'Menjaga kontinuitas daya bagi filtrasi udara, konsentrator oksigen, pencahayaan klinis, dan komputer registrasi saat listrik padam',
      en: 'Maintains electrical continuity for air filtration, oxygen concentrator, clinical lighting, and registration computer during grid outages',
    },
    position: [17.4, 0.7, 3.0],
    backupSupported: true,
    procurementNote: {
      id: 'Generator kedap suara atau sistem baterai inverter kapasitas 10 kVA konseptual dengan panel transfer otomatis',
      en: 'Conceptual 10 kVA acoustic generator or battery inverter system with automatic transfer switch',
    },
    maintenanceNote: {
      id: 'Uji nyala mingguan, servis berkala 250 jam operasi, dan manajemen bahan bakar aman',
      en: 'Weekly test run, 250 hour preventive servicing, and safe fuel management',
    },
    calibrationNote: {
      id: 'Pemeriksaan tegangan, frekuensi, dan pembumian tahunan',
      en: 'Annual voltage, frequency, and earthing inspection',
    },
    replacementYears: 10,
    estimatedCostIdr: 68000000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-electrical',
    roomId: 'utility',
    name: { id: 'Panel Distribusi Listrik Utama', en: 'Main Electrical Distribution Panel' },
    category: 'electrical',
    clinicalFunction: {
      id: 'Memisahkan sirkuit beban esensial klinis dari beban umum untuk ketangguhan operasional',
      en: 'Separates essential clinical circuits from general building loads for operational resilience',
    },
    position: [15.5, 1.4, 2.3],
    backupSupported: true,
    procurementNote: {
      id: 'Panel distribusi dengan proteksi arus sisa dan penandaan sirkuit esensial',
      en: 'Distribution panel with residual current protection and labeled essential circuits',
    },
    maintenanceNote: {
      id: 'Pemeriksaan kekencangan terminal dan termografi berkala',
      en: 'Periodic terminal tightening and thermal inspection',
    },
    calibrationNote: {
      id: 'Uji proteksi pemutus arus sisa tahunan',
      en: 'Annual residual current circuit breaker trip testing',
    },
    replacementYears: 15,
    estimatedCostIdr: 22000000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-water',
    roomId: 'utility',
    name: { id: 'Tangki Air Bersih dan Filtrasi Air', en: 'Clean Water Storage and Filtration' },
    category: 'water',
    clinicalFunction: {
      id: 'Menjamin pasokan air bersih higienis untuk wastafel klinis, sanitasi, dan operasional harian',
      en: 'Ensures hygienic clean water supply for clinical sinks, sanitation, and daily operations',
    },
    position: [17.4, 1.1, 6.2],
    backupSupported: true,
    procurementNote: {
      id: 'Tangki kapasitas 3000 liter dengan pompa dorong dan filtrasi sedimen karbon',
      en: '3000 liter storage tank with booster pump and sediment carbon filtration',
    },
    maintenanceNote: {
      id: 'Pengurasan tangki dan penggantian media filter setiap 6 bulan',
      en: 'Tank cleaning and filter media replacement every 6 months',
    },
    calibrationNote: {
      id: 'Uji kualitas air bersih laboratorium berkala',
      en: 'Periodic laboratory water quality testing',
    },
    replacementYears: 10,
    estimatedCostIdr: 16000000,
    evidence: 'planning_assumption',
  },
  {
    id: 'eq-waste',
    roomId: 'store',
    name: { id: 'TPS Limbah Medis B3 Sementara', en: 'Medical Hazardous Waste Storage' },
    category: 'waste',
    clinicalFunction: {
      id: 'Penyimpanan sementara limbah medis infeksius dan benda tajam secara tertutup sebelum diangkut pengolah berizin',
      en: 'Enclosed temporary storage for infectious medical waste and sharps prior to licensed transporter pickup',
    },
    position: [17.3, 0.7, 8.8],
    backupSupported: false,
    procurementNote: {
      id: 'Ruang penyimpanan limbah B3 terkunci, berventilasi, dan berpendingin sesuai kebutuhan masa simpan',
      en: 'Locked, ventilated hazardous waste shelter with cooling if required by holding duration',
    },
    maintenanceNote: {
      id: 'Pencatatan manifest limbah B3 dan kerja sama pengangkut berizin',
      en: 'Hazardous waste manifest logging and licensed transporter agreement',
    },
    calibrationNote: {
      id: 'Audit kepatuhan pengelolaan limbah medis berkala',
      en: 'Periodic medical waste compliance audit',
    },
    replacementYears: 12,
    estimatedCostIdr: 19000000,
    evidence: 'planning_assumption',
  },
];

export interface ClinicEquipmentInventoryGroup {
  id: string;
  categoryTitle: { id: string; en: string };
  roomLabel: { id: string; en: string };
  roomId: string;
  subgroups: Array<{
    title: { id: string; en: string };
    items: { id: string; en: string };
  }>;
}

/**
 * Complete Indonesian Primary Healthcare Clinic Equipment Inventory
 * Aligned with Permenkes 17 Tahun 2024 and Permenkes 11 Tahun 2025 references.
 */
export const CLINIC_EQUIPMENT_INVENTORY: ClinicEquipmentInventoryGroup[] = [
  {
    id: 'inv-diagnostic',
    categoryTitle: {
      id: 'Alat Pemeriksaan dan Diagnostik Dasar',
      en: 'Basic Examination and Diagnostic Equipment',
    },
    roomLabel: {
      id: 'Ruang Triase dan Ruang Konsultasi 1 serta 2',
      en: 'Triage Room and Consultation Rooms 1 and 2',
    },
    roomId: 'consult1',
    subgroups: [
      {
        title: { id: 'Tanda vital dan fisik', en: 'Vital signs and physical exam' },
        items: {
          id: 'Stetoskop, tensimeter dewasa dan anak, termometer, penlight senter medis, dan palu refleks',
          en: 'Stethoscope, adult and pediatric sphygmomanometer, thermometer, medical penlight, and reflex hammer',
        },
      },
      {
        title: { id: 'Antropometri', en: 'Anthropometry' },
        items: {
          id: 'Timbangan badan dewasa dan bayi, pengukur tinggi badan, serta pita ukur meteran',
          en: 'Adult and infant weighing scales, stadiometer height rod, and measuring tape',
        },
      },
      {
        title: { id: 'Pemeriksaan khusus dasar', en: 'Basic special diagnostics' },
        items: {
          id: 'Otoskop, oftalmoskop, Snellen chart, tes buta warna, garputala, sudip lidah tongue spatel, dan pulse oximeter',
          en: 'Otoscope, ophthalmoscope, Snellen eye chart, color blindness test, tuning fork, tongue depressor, and pulse oximeter',
        },
      },
      {
        title: { id: 'Meja dan lampu periksa', en: 'Examination bed and lamp' },
        items: {
          id: 'Tempat tidur periksa berbingkai baja dengan sandaran miring dan lampu periksa gooseneck',
          en: 'Steel frame examination bed with angled backrest and gooseneck examination lamp',
        },
      },
    ],
  },
  {
    id: 'inv-treatment',
    categoryTitle: {
      id: 'Alat Tindakan, Terapi dan Kedaruratan',
      en: 'Treatment, Therapy and Emergency Equipment',
    },
    roomLabel: {
      id: 'Ruang Tindakan dan Area Transfer Ambulans',
      en: 'Treatment Room and Ambulance Transfer Bay',
    },
    roomId: 'treat',
    subgroups: [
      {
        title: { id: 'Tindakan dan bedah minor', en: 'Minor procedure set' },
        items: {
          id: 'Set bedah minor berisi gunting, pinset, needle holder, dan scalpel, ditambah nierbeken bengkok dan bak instrumen tertutup',
          en: 'Minor surgery kit with scissors, forceps, needle holder, and scalpel, plus kidney dish and covered instrument tray',
        },
      },
      {
        title: { id: 'Terapi pernapasan dan infus', en: 'Respiratory therapy and infusion' },
        items: {
          id: 'Nebulizer inhalasi, tiang infus berdiri, dan suction pump medis',
          en: 'Inhalation nebulizer, standing IV drip pole, and medical suction pump',
        },
      },
      {
        title: { id: 'Kedaruratan', en: 'Emergency resuscitation' },
        items: {
          id: 'Tabung oksigen medis lengkap regulator dan kanula, konsentrator oksigen, ambubag resusitator, serta emergency kit',
          en: 'Medical oxygen cylinder with regulator and cannula, oxygen concentrator, bag valve mask resuscitator, and emergency kit',
        },
      },
      {
        title: { id: 'Mobilitas pasien', en: 'Patient mobility' },
        items: {
          id: 'Kursi roda lipat aksesibel dan brankar transfer ambulans untuk rujukan lanjutan',
          en: 'Accessible folding wheelchair and ambulance transfer stretcher for referral',
        },
      },
    ],
  },
  {
    id: 'inv-sterilization',
    categoryTitle: {
      id: 'Alat Sterilisasi, Kebersihan dan Bahan Habis Pakai',
      en: 'Sterilization, Hygiene and Consumables',
    },
    roomLabel: {
      id: 'Ruang Sterilisasi dan TPS Limbah Medis B3',
      en: 'Sterilization Room and B3 Medical Waste Shelter',
    },
    roomId: 'store',
    subgroups: [
      {
        title: { id: 'Sterilisasi', en: 'Sterilization' },
        items: {
          id: 'Autoklaf uap meja atau sterilisator kering untuk dekontaminasi instrumen tindakan',
          en: 'Tabletop steam autoclave or dry heat sterilizer for instrument decontamination',
        },
      },
      {
        title: { id: 'Bahan habis pakai (BHP)', en: 'Clinical consumables' },
        items: {
          id: 'Sarung tangan steril dan nonsteril, masker medis, kasa steril, kapas, alkohol, povidone-iodine, spuit sekali pakai, dan infus set',
          en: 'Sterile and non sterile gloves, medical masks, sterile gauze, cotton, alcohol, povidone iodine, single use syringes, and IV infusion sets',
        },
      },
      {
        title: { id: 'Pengelolaan limbah', en: 'Waste management' },
        items: {
          id: 'Tempat sampah medis kuning tertutup, tempat sampah nonmedis, serta safety box khusus limbah benda tajam dan jarum bekas',
          en: 'Covered yellow medical waste bins, general waste bins, and dedicated puncture proof sharps safety boxes',
        },
      },
    ],
  },
  {
    id: 'inv-support',
    categoryTitle: {
      id: 'Peralatan Penunjang, Ketangguhan Karhutla dan Sistem',
      en: 'Support Equipment, Wildfire Resilience and Systems',
    },
    roomLabel: {
      id: 'Ruang Udara Bersih, Pendaftaran dan Utilitas',
      en: 'Clean Air Room, Reception and Technical Utility',
    },
    roomId: 'clean',
    subgroups: [
      {
        title: { id: 'Ketangguhan karhutla dan utilitas', en: 'Wildfire resilience and utilities' },
        items: {
          id: 'Unit filtrasi udara HEPA, sensor PM2.5 dalam dan luar ruang, genset cadangan 10 kVA, serta tangki air bersih 3000 liter',
          en: 'HEPA air filtration unit, indoor and outdoor PM2.5 monitor, 10 kVA backup generator, and 3000 liter clean water tower',
        },
      },
      {
        title: { id: 'Layanan tambahan sesuai izin', en: 'Optional scope dependent equipment' },
        items: {
          id: 'Peralatan laboratorium dasar seperti glukometer, centrifuge, mikroskop, EKG, USG, atau dental unit menyesuaikan lingkup izin Permenkes 17 Tahun 2024',
          en: 'Basic lab items such as glucometer, centrifuge, microscope, ECG, ultrasound, or dental unit subject to Permenkes 17 of 2024 licensing scope',
        },
      },
      {
        title: { id: 'Administrasi dan sistem', en: 'Administration and digital systems' },
        items: {
          id: 'Perangkat komputer pendaftaran, pencatatan Rekam Medis Elektronik (RME), serta SIM Klinik untuk manajemen pelayanan dan pelaporan keuangan',
          en: 'Reception computers, Electronic Medical Records (EMR), and Clinic Management Information System for care and financial reporting',
        },
      },
    ],
  },
];

export function getRoomById(id: string): RoomSpec | undefined {
  return CLINIC_ROOMS.find((r) => r.id === id);
}

export function getRoomCenter(room: RoomSpec): [number, number] {
  return [room.x + room.w / 2, room.z + room.d / 2];
}
