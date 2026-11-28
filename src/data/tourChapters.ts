import type { TourChapter } from '@/types/clinic';

export const TOTAL_TOUR_DURATION_SEC = 255;

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    index: 0,
    id: 'ch1-location',
    startSec: 0,
    durationSec: 25,
    module: 'lokasi',
    geoStopId: 'pangkalan-panduk',
    title: { id: 'Di Mana Klinik Dibutuhkan', en: 'Where the Clinic Is Needed' },
    headline: { id: 'Pangkalan Panduk, Riau', en: 'Pangkalan Panduk, Riau' },
    subtitle: {
      id: 'Perencanaan fasilitas kesehatan di wilayah rawan karhutla.',
      en: 'Healthcare facility planning in a wildfire prone region.',
    },
    narration: {
      id: 'Perjalanan dimulai dari Indonesia menuju Pulau Sumatra, Provinsi Riau, Kabupaten Pelalawan, Kecamatan Kerumutan, hingga Desa Pangkalan Panduk sebagai area kandidat perencanaan klinik pratama tangguh karhutla.',
      en: 'Our journey moves from Indonesia across Sumatra, Riau Province, Pelalawan Regency, and Kerumutan Subdistrict into Pangkalan Panduk Village, a candidate planning area for a wildfire resilient primary clinic.',
    },
    metricValue: '75,72 km²',
    metricLabel: { id: 'Luas wilayah desa terdata', en: 'Recorded village area' },
    assumptionBadge: { id: 'Data publik Dinkes Pelalawan', en: 'Pelalawan Health Office public data' },
  },
  {
    index: 1,
    id: 'ch2-needs',
    startSec: 25,
    durationSec: 25,
    module: 'lokasi',
    geoStopId: 'kerumutan',
    title: { id: 'Memahami Kebutuhan Masyarakat', en: 'Understanding Community Needs' },
    headline: { id: 'Berawal dari kebutuhan masyarakat.', en: 'Starting from community needs.' },
    subtitle: {
      id: 'Jarak layanan primer dan risiko asap musiman menuntut perencanaan yang terukur.',
      en: 'Primary care distance and seasonal smoke risks require measured facility planning.',
    },
    narration: {
      id: 'Puskesmas Kerumutan berjarak sekitar 37 kilometer dari Desa Pangkalan Panduk menurut publikasi BPS. Kesenjangan akses dan risiko paparan asap musiman menjadi dasar perencanaan fasilitas primer yang tangguh.',
      en: 'Puskesmas Kerumutan lies roughly 37 kilometers from Pangkalan Panduk according to BPS records. Access distance and seasonal smoke exposure frame the need for resilient primary care planning.',
    },
    metricValue: '37 km',
    metricLabel: { id: 'Jarak nominal ke ibu kota kecamatan', en: 'Nominal distance to subdistrict center' },
    assumptionBadge: { id: 'BPS Kerumutan 2024', en: 'BPS Kerumutan 2024' },
  },
  {
    index: 2,
    id: 'ch3-clinic-intro',
    startSec: 50,
    durationSec: 30,
    module: 'model3d',
    viewingMode: 'exterior',
    title: { id: 'Memperkenalkan Klinik Usulan', en: 'Introducing the Proposed Clinic' },
    headline: { id: 'Dari kebutuhan menuju perencanaan.', en: 'From community needs to facility planning.' },
    subtitle: {
      id: 'Model arsitektur konseptual satu lantai yang adaptif bagi lingkungan pedesaan tropis.',
      en: 'Conceptual single story architectural model tailored for a rural tropical environment.',
    },
    narration: {
      id: 'Dari konteks wilayah, kita beralih ke tapak konseptual klinik satu lantai seluas 160 meter persegi. Atap pelana tropis, jalur landai aksesibel, area ambulans, dan utilitas pendukung dirancang secara realistis.',
      en: 'Transitioning from the regional map into a conceptual site model, we present a 160 square meter single story clinic with tropical pitched roofing, accessible ramp, ambulance drop off, and supporting utilities.',
    },
    metricValue: '160 m²',
    metricLabel: { id: 'Luas bangunan konseptual.', en: 'Conceptual building area.' },
    assumptionBadge: { id: 'Asumsi perencanaan awal', en: 'Initial planning assumption' },
  },
  {
    index: 3,
    id: 'ch4-layout',
    startSec: 80,
    durationSec: 30,
    module: 'model3d',
    viewingMode: 'cutaway',
    title: { id: 'Layanan Klinis dan Tata Ruang', en: 'Clinical Services and Facility Layout' },
    headline: { id: 'Setiap ruang memiliki fungsi klinis.', en: 'Every room serves a clinical function.' },
    subtitle: {
      id: 'Kebutuhan masyarakat menentukan layanan, dan layanan menentukan konfigurasi ruang.',
      en: 'Community needs define clinical services, and services define room requirements.',
    },
    narration: {
      id: 'Dengan membuka atap bangunan, seluruh sepuluh ruang klinis dan pendukung terlihat jelas. Koridor tengah menghubungkan pendaftaran, triase, ruang udara bersih usulan, dua ruang konsultasi, tindakan, sterilisasi, dan utilitas.',
      en: 'Lifting the roof reveals all ten clinical and support rooms connected by a central corridor: reception, triage, proposed clean air room, two consultation rooms, treatment, sterilization, staff area, and utilities.',
    },
    metricValue: '10',
    metricLabel: { id: 'Ruang fungsional terintegrasi', en: 'Integrated functional rooms' },
    assumptionBadge: { id: 'Model spasial terpadu', en: 'Shared spatial data model' },
  },
  {
    index: 4,
    id: 'ch5-journey',
    startSec: 110,
    durationSec: 35,
    module: 'alur',
    viewingMode: 'cutaway',
    scenarioPreset: 'normal',
    title: { id: 'Perjalanan Pasien', en: 'The Patient Journey' },
    headline: { id: 'Pelayanan yang terstruktur.', en: 'Structured clinical care.' },
    subtitle: {
      id: 'Dari kedatangan menuju pendaftaran, triase, konsultasi, hingga tindakan dan rujukan.',
      en: 'From arrival through registration, triage, consultation, treatment, and referral.',
    },
    narration: {
      id: 'Pasien masuk melalui serambi depan menuju pendaftaran, dilanjutkan skrining tanda vital di ruang triase, lalu pemeriksaan dokter di ruang konsultasi. Kasus pernapasan tertentu berlanjut ke ruang tindakan oksigenasi dan rujukan bila diperlukan.',
      en: 'Patients enter through the covered porch to registration, proceed to vital signs screening in triage, and enter consultation. Selected respiratory cases continue to the treatment room for oxygenation and referral when required.',
    },
    metricValue: '5',
    metricLabel: { id: 'Tahap alur layanan klinis', en: 'Clinical pathway stages' },
    assumptionBadge: { id: 'Ilustrasi perencanaan alur', en: 'Planning pathway illustration' },
  },
  {
    index: 5,
    id: 'ch6-normal',
    startSec: 145,
    durationSec: 25,
    module: 'simulasi',
    viewingMode: 'cutaway',
    scenarioPreset: 'normal',
    title: { id: 'Operasi Klinis Normal', en: 'Normal Clinical Operation' },
    headline: { id: 'Pelayanan sepanjang tahun.', en: 'Year round healthcare service.' },
    subtitle: {
      id: 'Asumsi awal 25 kedatangan harian dengan 2 dokter aktif pada 2 ruang konsultasi.',
      en: 'Initial planning assumption of 25 daily arrivals with 2 active doctors in 2 consultation rooms.',
    },
    narration: {
      id: 'Pada hari operasional normal dengan asumsi 25 kedatangan pasien, dua dokter aktif pada dua ruang konsultasi menghasilkan kapasitas teoretis sekitar 38 konsultasi per hari dengan antrean yang terkendali.',
      en: 'During a normal operating day with 25 assumed patient arrivals, two active doctors across two consultation rooms provide an analytical theoretical capacity of roughly 38 consultations per day.',
    },
    metricValue: '38',
    metricLabel: { id: 'Kapasitas konsultasi harian teoretis', en: 'Theoretical daily consultation capacity' },
    assumptionBadge: { id: 'Perhitungan analitis asumsi awal', en: 'Analytical estimate from initial assumptions' },
  },
  {
    index: 6,
    id: 'ch7-karhutla',
    startSec: 170,
    durationSec: 30,
    module: 'simulasi',
    viewingMode: 'cutaway',
    scenarioPreset: 'karhutla',
    title: { id: 'Skenario Tekanan Karhutla', en: 'Karhutla Stress Scenario' },
    headline: { id: 'Kebutuhan meningkat. Kapasitas diuji.', en: 'Demand rises. Capacity is tested.' },
    subtitle: {
      id: 'Skenario stres sintetis 45 pasien per hari dengan kabut asap PM2.5 luar ruang tinggi.',
      en: 'Synthetic stress scenario of 45 patients per day under elevated outdoor PM2.5 haze.',
    },
    narration: {
      id: 'Ketika kabut asap karhutla menyelimuti wilayah dan permintaan sintetis meningkat dari 25 menjadi 45 pasien per hari, proporsi kasus pernapasan melonjak. Antrean mulai terbentuk dan pasien belum terlayani tetap tercatat secara transparan.',
      en: 'As atmospheric wildfire haze develops and synthetic demand climbs from 25 to 45 patients per day, respiratory assessments surge. Queues accumulate visibly and unserved demand remains transparently accounted for.',
    },
    metricValue: '45',
    metricLabel: { id: 'Kedatangan sintetis per hari', en: 'Synthetic daily arrivals' },
    assumptionBadge: { id: 'Skenario stres sintetis bukan pengukuran lokal', en: 'Synthetic stress scenario not measured demand' },
  },
  {
    index: 7,
    id: 'ch8-resilience',
    startSec: 200,
    durationSec: 30,
    module: 'teknologi',
    viewingMode: 'engineering',
    scenarioPreset: 'karhutla',
    engineeringLayer: 'filtration',
    title: { id: 'Ketangguhan Rekayasa', en: 'Engineering Resilience' },
    headline: { id: 'Menjaga kontinuitas pelayanan.', en: 'Sustaining service continuity.' },
    subtitle: {
      id: 'Filtrasi HEPA, pemantauan partikulat, oksigen medis, dan daya cadangan bekerja terpadu.',
      en: 'HEPA filtration, particulate monitoring, medical oxygen, and backup power work together.',
    },
    narration: {
      id: 'Lapisan rekayasa menampilkan sistem filtrasi udara ruang udara bersih, pemantau PM2.5, oksigen medis, dan daya cadangan. Penurunan kinerja filter atau gangguan listrik segera menaikkan konsentrasi partikulat dalam ruang.',
      en: 'Engineering layers highlight clean air room filtration, particulate monitors, medical oxygen, and backup power. Degraded filters or power outages immediately elevate modeled indoor particulate levels.',
    },
    metricValue: '31 µg',
    metricLabel: { id: 'Estimasi PM2.5 dalam ruang 6 jam', en: 'Estimated 6 hour indoor PM2.5' },
    assumptionBadge: { id: 'Model kesetimbangan massa konseptual', en: 'Conceptual mass balance model' },
  },
  {
    index: 8,
    id: 'ch9-feasibility',
    startSec: 230,
    durationSec: 25,
    module: 'kelayakan',
    viewingMode: 'exterior',
    scenarioPreset: 'normal',
    title: { id: 'Kelayakan dan Keputusan Rekayasa', en: 'Feasibility and Engineering Decisions' },
    headline: { id: 'Direncanakan sebelum dibangun.', en: 'Planned before construction.' },
    subtitle: {
      id: 'Enam kategori kelayakan memisahkan temuan simulasi dari kebutuhan validasi lapangan.',
      en: 'Six academic feasibility categories separate simulated findings from unresolved field validation.',
    },
    narration: {
      id: 'Enam kategori kelayakan akademik merangkum lokasi, layanan, teknologi, sumber daya manusia, regulasi, dan ekonomi. Pahami klinik sebelum dibangun, lalu lanjutkan eksplorasi mandiri untuk menguji berbagai skenario.',
      en: 'Six academic feasibility categories summarize location, services, technology, staffing, regulations, and economics. Understand the clinic before it is built, then explore freely to test any operating condition.',
    },
    metricValue: '579',
    metricLabel: { id: 'Titik impas kunjungan per bulan', en: 'Break even visits per month' },
    assumptionBadge: { id: 'Asumsi finansial ilustratif', en: 'Illustrative financial assumptions' },
  },
];

export function getChapterAtTime(elapsedSec: number): TourChapter {
  const clamped = Math.max(0, Math.min(TOTAL_TOUR_DURATION_SEC - 0.01, elapsedSec));
  for (const ch of TOUR_CHAPTERS) {
    if (clamped >= ch.startSec && clamped < ch.startSec + ch.durationSec) {
      return ch;
    }
  }
  return TOUR_CHAPTERS[TOUR_CHAPTERS.length - 1];
}
