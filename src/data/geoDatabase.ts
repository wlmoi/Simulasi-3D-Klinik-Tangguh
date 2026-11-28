import type { GeoStop, HealthcareFacility, GeoLayerMeta } from '@/types/clinic';

export const PANGKALAN_PANDUK_ANCHOR: [number, number] = [102.29366, 0.17218];
export const PUSKESMAS_KERUMUTAN_COORDS: [number, number] = [102.3721, -0.0236];
export const RSUD_SELASIH_APPROX_COORDS: [number, number] = [101.855, 0.405];

export const GEO_STOPS: GeoStop[] = [
  {
    id: 'indonesia',
    level: { id: 'Tingkat Nasional', en: 'National Overview' },
    name: { id: 'Indonesia', en: 'Indonesia' },
    subtitle: {
      id: 'Konteks geografis nusantara dan koridor Pulau Sumatra',
      en: 'National geographic context and Sumatra corridor',
    },
    center: [113.5, -1.8],
    zoom: 4.1,
    pitch: 24,
    bearing: 0,
    evidence: 'verified_public',
    sourceNote: {
      id: 'Batas negara Natural Earth domain publik dan tampilan peta dasar OSM',
      en: 'Public domain Natural Earth country boundaries and OSM basemap view',
    },
  },
  {
    id: 'sumatra',
    level: { id: 'Pulau', en: 'Island' },
    name: { id: 'Sumatra', en: 'Sumatra' },
    subtitle: {
      id: 'Wilayah rawan kebakaran hutan dan lahan gambut di bagian tengah',
      en: 'Peatland and wildfire prone central corridor',
    },
    center: [101.8, 0.2],
    zoom: 5.8,
    pitch: 32,
    bearing: -6,
    evidence: 'verified_public',
    sourceNote: {
      id: 'Tampilan kamera wilayah Sumatra sebagai konteks regional',
      en: 'Regional Sumatra camera framing for spatial orientation',
    },
  },
  {
    id: 'riau',
    level: { id: 'Provinsi', en: 'Province' },
    name: { id: 'Provinsi Riau', en: 'Riau Province' },
    subtitle: {
      id: 'Provinsi dengan ekosistem gambut luas dan paparan asap musiman',
      en: 'Province with extensive peatlands and seasonal smoke exposure',
    },
    center: [101.85, 0.45],
    zoom: 7.4,
    pitch: 38,
    bearing: -10,
    evidence: 'verified_public',
    sourceNote: {
      id: 'Tampilan wilayah Provinsi Riau dengan batas subnasional BIG memerlukan verifikasi resmi',
      en: 'Riau Province framing while official BIG subnational polygons require verification',
    },
  },
  {
    id: 'pelalawan',
    level: { id: 'Kabupaten', en: 'Regency' },
    name: { id: 'Kabupaten Pelalawan', en: 'Pelalawan Regency' },
    subtitle: {
      id: 'Wilayah administrasi Kabupaten Pelalawan di bagian timur Provinsi Riau',
      en: 'Pelalawan Regency administrative area in eastern Riau Province',
    },
    center: [102.25, 0.2],
    zoom: 8.8,
    pitch: 42,
    bearing: -12,
    evidence: 'verified_public',
    sourceNote: {
      id: 'Referensi BPS Kabupaten Pelalawan 2024',
      en: 'BPS Pelalawan Regency 2024 reference',
    },
  },
  {
    id: 'kerumutan',
    level: { id: 'Kecamatan', en: 'Subdistrict' },
    name: { id: 'Kecamatan Kerumutan', en: 'Kerumutan Subdistrict' },
    subtitle: {
      id: 'Mencakup 9 desa definitif termasuk Desa Pangkalan Panduk',
      en: 'Comprising 9 definitive villages including Pangkalan Panduk Village',
    },
    center: [102.33, 0.08],
    zoom: 10.2,
    pitch: 46,
    bearing: -15,
    evidence: 'verified_public',
    sourceNote: {
      id: 'BPS Kecamatan Kerumutan Dalam Angka 2024 dan profil Puskesmas Kerumutan',
      en: 'BPS Kerumutan Subdistrict in Figures 2024 and Puskesmas Kerumutan profile',
    },
  },
  {
    id: 'pangkalan-panduk',
    level: { id: 'Desa Kandidat Perencanaan', en: 'Candidate Planning Village' },
    name: { id: 'Desa Pangkalan Panduk', en: 'Pangkalan Panduk Village' },
    subtitle: {
      id: 'Area kandidat perencanaan fasilitas kesehatan primer tangguh karhutla',
      en: 'Candidate planning area for a wildfire resilient primary healthcare clinic',
    },
    center: PANGKALAN_PANDUK_ANCHOR,
    zoom: 13.0,
    pitch: 52,
    bearing: -18,
    evidence: 'verified_public',
    sourceNote: {
      id: 'Titik acuan menara Kominfo Pelalawan 2025 di Dusun III Jl. Lintas Bono 0,17218 LU 102,29366 BT bukan persil tanah terpilih',
      en: 'Pelalawan Kominfo 2025 tower anchor at Dusun III Jl. Lintas Bono 0.17218 N 102.29366 E not an approved land parcel',
    },
  },
];

export const HEALTHCARE_FACILITIES: HealthcareFacility[] = [
  {
    id: 'puskesmas-kerumutan',
    name: 'Puskesmas Kerumutan',
    type: { id: 'Puskesmas Kecamatan', en: 'Subdistrict Health Center' },
    coordinates: PUSKESMAS_KERUMUTAN_COORDS,
    coordinateVerified: true,
    address: 'Jl. Expan, Dusun Bukit Garam, Kelurahan Kerumutan, Kecamatan Kerumutan, Pelalawan',
    distanceNote: {
      id: 'Sekitar 37 km dari Desa Pangkalan Panduk menurut publikasi BPS Kecamatan Kerumutan',
      en: 'Approximately 37 km from Pangkalan Panduk Village per BPS Kerumutan publication',
    },
    serviceGapNote: {
      id: 'Mengonfirmasi keberadaan layanan primer kecamatan namun waktu tempuh aktual dan kapasitas layanan harian memerlukan survei lapangan',
      en: 'Confirms subdistrict primary care presence while actual travel time and daily capacity require field survey',
    },
    source: 'Dinas Kesehatan Kabupaten Pelalawan, profil Puskesmas Kerumutan (0.0236 S, 102.3721 E)',
    evidence: 'verified_public',
  },
  {
    id: 'rsud-selasih',
    name: 'RSUD Selasih Pelalawan',
    type: { id: 'Rumah Sakit Rujukan Daerah', en: 'Regional Referral Hospital' },
    coordinates: RSUD_SELASIH_APPROX_COORDS,
    coordinateVerified: false,
    address: 'Jl. Rumah Sakit No. 01, Pangkalan Kerinci Barat, Kecamatan Pangkalan Kerinci, Pelalawan',
    distanceNote: {
      id: 'Berada di ibu kota kabupaten Pangkalan Kerinci sebagai tujuan rujukan lanjutan',
      en: 'Located in regency capital Pangkalan Kerinci as secondary referral destination',
    },
    serviceGapNote: {
      id: 'Koordinat titik bersifat perkiraan wilayah kota Pangkalan Kerinci dan waktu tempuh ambulans memerlukan verifikasi rute aktual',
      en: 'Point coordinates are approximate town reference and ambulance travel time requires actual route verification',
    },
    source: 'Profil fasilitas kesehatan Kabupaten Pelalawan (koordinat bangunan memerlukan verifikasi)',
    evidence: 'requires_verification',
  },
];

export const GEO_LAYERS: GeoLayerMeta[] = [
  {
    id: 'boundaries',
    name: { id: 'Batas Administrasi', en: 'Administrative Boundaries' },
    description: {
      id: 'Batas negara Natural Earth tersedia, sedangkan poligon resmi BIG tingkat desa memerlukan integrasi dataset resmi',
      en: 'Natural Earth country outline is included while official BIG village polygons require authoritative dataset integration',
    },
    evidence: 'requires_verification',
    source: 'Natural Earth (public domain) dan BIG (memerlukan verifikasi)',
    hasVerifiedGeometry: true,
    verificationNotice: {
      id: 'Batas subnasional ditampilkan sebagai kerangka orientasi, bukan batas hukum persil BIG',
      en: 'Subnational framing is for orientation only and does not represent certified BIG legal boundaries',
    },
  },
  {
    id: 'facilities',
    name: { id: 'Fasilitas Kesehatan Eksisting', en: 'Existing Healthcare Facilities' },
    description: {
      id: 'Menampilkan Puskesmas Kerumutan terverifikasi dan referensi RSUD Selasih',
      en: 'Displays verified Puskesmas Kerumutan anchor and RSUD Selasih referral reference',
    },
    evidence: 'verified_public',
    source: 'Dinas Kesehatan Kabupaten Pelalawan',
    hasVerifiedGeometry: true,
    verificationNotice: {
      id: 'Ketiadaan titik lain dalam dataset tidak membuktikan tidak adanya Pustu atau praktik mandiri di lapangan',
      en: 'Absence of additional points in this dataset does not prove no Pustu or private clinic exists locally',
    },
  },
  {
    id: 'candidate',
    name: { id: 'Area Kandidat Klinik', en: 'Candidate Clinic Area' },
    description: {
      id: 'Radius perencanaan konseptual di sekitar titik acuan Desa Pangkalan Panduk',
      en: 'Conceptual planning radius around the Pangkalan Panduk Village reference anchor',
    },
    evidence: 'planning_assumption',
    source: 'Titik acuan menara Kominfo Pelalawan 2025 (bukan persil terpilih)',
    hasVerifiedGeometry: true,
    verificationNotice: {
      id: 'Area kandidat bersifat konseptual dan belum melalui survei lahan, legalitas, atau pembebasan persil',
      en: 'Candidate area is conceptual and has not undergone site survey, land legality check, or parcel acquisition',
    },
  },
  {
    id: 'population',
    name: { id: 'Distribusi Penduduk', en: 'Population Distribution' },
    description: {
      id: 'Luas Desa Pangkalan Panduk tercatat 75,72 km persegi pada profil Puskesmas Kerumutan, namun grid kepadatan penduduk per dusun memerlukan data BPS terverifikasi',
      en: 'Pangkalan Panduk area is listed as 75.72 sq km in Puskesmas Kerumutan profile while hamlet population grids require verified BPS tables',
    },
    evidence: 'requires_verification',
    source: 'BPS Kabupaten Pelalawan 2024 (tabel rinci memerlukan verifikasi)',
    hasVerifiedGeometry: false,
    verificationNotice: {
      id: 'Memerlukan verifikasi data kependudukan per dusun dari BPS dan pemerintah desa',
      en: 'Requires verification of hamlet level demographic tables from BPS and village administration',
    },
  },
  {
    id: 'transport',
    name: { id: 'Jaringan Transportasi', en: 'Transportation Network' },
    description: {
      id: 'Koridor Jl. Lintas Bono tersedia pada peta dasar OSM namun kondisi perkerasan dan akses ambulans musim hujan memerlukan survei lapangan',
      en: 'Jl. Lintas Bono corridor appears on OSM basemap while pavement condition and wet season ambulance access require field survey',
    },
    evidence: 'requires_verification',
    source: 'OpenStreetMap dan survei lapangan belum dilakukan',
    hasVerifiedGeometry: false,
    verificationNotice: {
      id: 'Memerlukan verifikasi kondisi jalan eksisting dan lebar akses kendaraan darurat',
      en: 'Requires field verification of road surface condition and emergency vehicle clearance',
    },
  },
  {
    id: 'accessibility',
    name: { id: 'Aksesibilitas Layanan', en: 'Service Accessibility' },
    description: {
      id: 'Jarak administrasi sekitar 37 km ke ibu kota kecamatan mengindikasikan potensi kesenjangan akses, tetapi isokron waktu tempuh belum diukur',
      en: 'Roughly 37 km distance to subdistrict capital suggests an access gap while travel time isochrones are unmeasured',
    },
    evidence: 'requires_verification',
    source: 'BPS Kecamatan Kerumutan (jarak nominal) dan survei waktu tempuh belum tersedia',
    hasVerifiedGeometry: false,
    verificationNotice: {
      id: 'Memerlukan pengukuran waktu tempuh aktual dan peta jangkauan layanan',
      en: 'Requires actual travel time measurement and service catchment mapping',
    },
  },
  {
    id: 'karhutla',
    name: { id: 'Lokasi Historis Karhutla', en: 'Historical Wildfire Locations' },
    description: {
      id: 'Titik panas historis Sipongi KLHK dan BRGM memerlukan unduhan dataset resmi terverifikasi sebelum ditampilkan sebagai lapisan spasial',
      en: 'Historical KLHK Sipongi and BRGM hotspot records require verified official dataset ingestion before spatial plotting',
    },
    evidence: 'requires_verification',
    source: 'KLHK Sipongi dan BMKG (dataset spasial lokal belum diintegrasikan)',
    hasVerifiedGeometry: false,
    verificationNotice: {
      id: 'Tidak menampilkan titik panas fiktif karena data historis resmi belum diverifikasi di tingkat desa',
      en: 'No fictional hotspot points are generated because village level historical records are not yet verified',
    },
  },
  {
    id: 'monitoring',
    name: { id: 'Stasiun Pemantauan Lingkungan', en: 'Environmental Monitoring Stations' },
    description: {
      id: 'Lokasi stasiun ISPU KLHK atau pemantau kualitas udara BMKG terdekat memerlukan verifikasi koordinat aktif',
      en: 'Nearest active KLHK ISPU or BMKG air quality monitoring station coordinates require verification',
    },
    evidence: 'requires_verification',
    source: 'BMKG dan KLHK (verifikasi stasiun aktif diperlukan)',
    hasVerifiedGeometry: false,
    verificationNotice: {
      id: 'Memerlukan verifikasi keberadaan dan jarak stasiun pemantau PM2.5 terdekat',
      en: 'Requires verification of active PM2.5 monitoring stations and their distance from the village',
    },
  },
];
