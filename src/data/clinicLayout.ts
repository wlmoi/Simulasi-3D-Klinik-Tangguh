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
    name: { id: 'Pendaftaran dan Ruang Tunggu Udara Bersih', en: 'Reception and Clean Air Waiting Lounge' },
    shortName: { id: 'Ruang Tunggu HEPA', en: 'Clean Air Waiting' },
    functionSummary: {
      id: 'Registrasi pasien, manajemen keuangan, antrean terstruktur, dan ruang tunggu berfiltrasi HEPA terpadu',
      en: 'Patient registration, billing counter, structured queueing, and integrated HEPA filtered waiting lounge',
    },
    technicalDetails: {
      id: 'Luas kotor 34 m persegi menggabungkan area pendaftaran, kursi tunggu aksesibel, unit filtrasi HEPA, pemantau PM2.5 dalam ruang, dan papan antrean digital',
      en: 'Gross area 34 sq m combining reception desk, accessible seating, HEPA filtration unit, indoor PM2.5 monitor, and digital queue display',
    },
    zone: 'resilience',
    x: 0,
    z: 0,
    w: 8.5,
    d: 4,
    door: [4.25, 4.0],
    doorWidth: 1.4,
    doorOrientation: 'horizontal',
    floorColor: '#E5ECE9',
    accentColor: '#3d4ee8',
    staffCapacity: 1,
    patientCapacity: 18,
    isResilienceFeature: true,
    regulationNote: {
      id: 'Integrasi filtrasi HEPA di ruang tunggu melindungi seluruh pasien yang mengantre dan bersifat usulan ketangguhan konseptual',
      en: 'Integrating HEPA filtration inside the waiting lounge protects all queued patients as a proposed conceptual resilience feature',
    },
  },
  {
    id: 'wc',
    name: { id: 'Toilet Aksesibel', en: 'Accessible Toilet' },
    shortName: { id: 'Toilet', en: 'Restroom' },
    functionSummary: {
      id: 'Sanitasi pasien ramah kursi roda di sela koridor utama agar langsung mudah diakses dari ruang tunggu dan seluruh ruang klinis',
      en: 'Wheelchair accessible patient restroom positioned directly along the main corridor hall for effortless access',
    },
    technicalDetails: {
      id: 'Luas kotor 8 m persegi dengan pintu langsung ke koridor utama, kloset duduk, pegangan pengaman krom, wastafel, dan drainase terpisah',
      en: 'Gross area 8 sq m opening directly onto the main hall with accessible toilet, chrome grab bars, sink, and dedicated drainage',
    },
    zone: 'support',
    x: 8.5,
    z: 0,
    w: 2.0,
    d: 4,
    door: [9.5, 4.0],
    doorWidth: 0.95,
    doorOrientation: 'horizontal',
    floorColor: '#ECECE3',
    accentColor: '#64748B',
    staffCapacity: 0,
    patientCapacity: 1,
    regulationNote: {
      id: 'Akses langsung dari koridor tengah memudahkan pasien lanjut usia dan pengguna kursi roda tanpa melewati ruang lain',
      en: 'Direct corridor access allows elderly and wheelchair users to reach the restroom without passing through other rooms',
    },
  },
  {
    id: 'triage',
    name: { id: 'Ruang Triase', en: 'Triage Room' },
    shortName: { id: 'Triase', en: 'Triage' },
    functionSummary: {
      id: 'Pemeriksaan tanda vital awal, pengukuran antropometri, skrining gejala pernapasan, dan penentuan prioritas layanan',
      en: 'Initial vital signs screening, anthropometry, respiratory symptom check, and care prioritization',
    },
    technicalDetails: {
      id: 'Luas kotor 12 m persegi dilengkapi kursi asesmen, timbangan tinggi badan, tensimeter, oksimeter nadi, termometer, meja kerja perawat, dan lemari klinis',
      en: 'Gross area 12 sq m equipped with assessment chair, stadiometer scale, blood pressure monitor, pulse oximeter, thermometer, and nurse workstation',
    },
    zone: 'clinical',
    x: 10.5,
    z: 0,
    w: 3.0,
    d: 4,
    door: [12.0, 4.0],
    doorWidth: 1.0,
    doorOrientation: 'horizontal',
    floorColor: '#E2ECEB',
    accentColor: '#025aab',
    staffCapacity: 1,
    patientCapacity: 1,
    regulationNote: {
      id: 'Pemisahan skrining awal mendukung pengendalian infeksi dasar',
      en: 'Dedicated initial screening supports basic infection prevention workflows',
    },
  },
  {
    id: 'utility',
    name: { id: 'Gudang CE, Workshop dan Utilitas', en: 'CE Warehouse, Workshop and Utility' },
    shortName: { id: 'Workshop CE', en: 'CE Workshop' },
    functionSummary: {
      id: 'Gudang suku cadang alat medis, meja kerja perbaikan dan kalibrasi, penampungan scrap komponen bekas, serta panel listrik cadangan',
      en: 'Medical spare parts warehouse, repair and calibration workbench, decommissioned scrap parts bin, and backup electrical panel',
    },
    technicalDetails: {
      id: 'Luas kotor 10 m persegi berisi rak gudang spare parts filter HEPA dan regulator oksigen, meja kerja kalibrasi Teknisi CE, wadah scrap komponen bekas, serta panel distribusi utama',
      en: 'Gross area 10 sq m housing spare parts shelving for HEPA filters and oxygen regulators, CE calibration workbench, scrap components bin, and main distribution panel',
    },
    zone: 'utility',
    x: 13.5,
    z: 0,
    w: 2.5,
    d: 4,
    door: [14.75, 4.0],
    doorWidth: 0.9,
    doorOrientation: 'horizontal',
    floorColor: '#E3E6E8',
    accentColor: '#D97706',
    staffCapacity: 1,
    patientCapacity: 0,
    regulationNote: {
      id: 'Pemisahan suku cadang layak pakai, komponen scrap terkarantina, dan keselamatan panel listrik mendukung keandalan alat medis',
      en: 'Segregation of usable spare parts, quarantined scrap components, and electrical panel safety supports medical device reliability',
    },
  },
  {
    id: 'consult1',
    name: { id: 'Poli Umum', en: 'General Practice' },
    shortName: { id: 'Poli Umum', en: 'General' },
    functionSummary: {
      id: 'Pemeriksaan rawat jalan dan konsultasi non gigi oleh dokter umum',
      en: 'General practitioner consultations for non dental outpatient cases',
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
    name: { id: 'Poli Gigi', en: 'Dental Clinic' },
    shortName: { id: 'Poli Gigi', en: 'Dental' },
    functionSummary: {
      id: 'Pemeriksaan gigi oleh dokter gigi. Pasien poli umum tidak dialihkan ke ruangan ini.',
      en: 'Dental care by the dentist. General practice patients are not sent to this room.',
    },
    technicalDetails: {
      id: 'Luas kotor 14 m persegi dengan meja konsultasi, kursi gigi, lampu tindakan, dan baki instrumen',
      en: 'Gross area 14 sq m with a consultation desk, dental chair, task light and instrument tray',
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
      id: 'Penanganan awal, terapi oksigen dan nebulisasi kasus pernapasan, serta koordinasi rujukan dengan pintu luar langsung Akses Tindakan dan Rujukan',
      en: 'Initial medical care, oxygen and nebulization therapy, and referral coordination with direct exterior Treatment and Referral Access door',
    },
    technicalDetails: {
      id: 'Luas kotor 16 m persegi tanpa menggeser ruang eksisting, ditambah pintu luar langsung sisi selatan dari titik turun pasien bebas tangga, ranjang tindakan, tabung oksigen medis, troli tindakan, lampu, dan wastafel klinis',
      en: 'Gross area 16 sq m preserving existing room position with new direct south exterior door from step free drop off bay, treatment bed, medical oxygen, procedure cart, lamp, and clinical sink',
    },
    zone: 'clinical',
    x: 7,
    z: 6,
    w: 4,
    d: 4,
    door: [9.0, 6.0],
    doorWidth: 1.2,
    doorOrientation: 'horizontal',
    floorColor: '#FFF7ED',
    accentColor: '#EA580C',
    staffCapacity: 1,
    patientCapacity: 1,
    regulationNote: {
      id: 'Lebar pintu luar, ruang belok brankar, dan kemiringan ramp perlu diverifikasi pada gambar kerja. Pada mode siaga asap pintu luar ditutup dan dibuka saat diperlukan',
      en: 'Exterior door width, stretcher turning radius, and ramp slope require verification on working drawings. During smoke alert the exterior door stays closed and opens on demand',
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
    roomId: 'wait',
    name: { id: 'Unit Filtrasi Udara HEPA', en: 'HEPA Air Filtration Unit' },
    category: 'filtration',
    clinicalFunction: {
      id: 'Menurunkan konsentrasi partikulat PM2.5 langsung di Ruang Tunggu Udara Bersih saat kabut asap karhutla',
      en: 'Reduces indoor PM2.5 particulate concentration directly inside the Clean Air Waiting Lounge during wildfire haze',
    },
    position: [7.85, 0.7, 0.75],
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
    roomId: 'wait',
    name: { id: 'Pemantau PM2.5 Dalam dan Luar Ruang', en: 'Indoor and Outdoor PM2.5 Monitor' },
    category: 'filtration',
    clinicalFunction: {
      id: 'Memantau efektivitas filtrasi secara kontinu di ruang tunggu dan memberi peringatan penurunan kinerja filter',
      en: 'Monitors filtration performance continuously in the waiting lounge and alerts staff to filter degradation',
    },
    position: [5.4, 1.5, 0.25],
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
    position: [10.48, 0.85, 7.76],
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
    position: [12.75, 0.9, 2.35],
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
      id: 'Genset cadangan 20 kVA dengan panel transfer otomatis sebagai asumsi rancangan Canva. Verifikasi beban saat mulai dan kondisi siaga',
      en: 'Conceptual 20 kVA backup generator with automatic transfer switch under the Canva design assumptions. Verify start-up and alert loads',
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
      id: 'Ruang Triase, Poli Umum, dan Poli Gigi',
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
      id: 'Ruang Tunggu Udara Bersih, Pendaftaran dan Utilitas',
      en: 'Clean Air Waiting Lounge, Reception and Technical Utility',
    },
    roomId: 'wait',
    subgroups: [
      {
        title: { id: 'Ketangguhan karhutla dan utilitas', en: 'Wildfire resilience and utilities' },
        items: {
          id: 'Unit filtrasi udara HEPA, sensor PM2.5 dalam dan luar ruang, genset cadangan 20 kVA sebagai asumsi rancangan, serta tangki air bersih 3000 liter',
          en: 'HEPA air filtration unit, indoor and outdoor PM2.5 monitor, 20 kVA backup generator as a design assumption, and 3000 liter clean water tower',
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
