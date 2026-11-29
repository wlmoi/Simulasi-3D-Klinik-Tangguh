import type { TourChapter } from '@/types/clinic';

export const TOTAL_TOUR_DURATION_SEC = 276;

export const TOUR_CHAPTERS: TourChapter[] = [
  {
    index: 0,
    id: 'ch1-location',
    startSec: 0,
    durationSec: 30,
    module: 'lokasi',
    geoStopId: 'pangkalan-panduk',
    title: { id: 'Di Mana Klinik Dibutuhkan', en: 'Where the Clinic Is Needed' },
    headline: { id: 'Pangkalan Panduk, Riau', en: 'Pangkalan Panduk, Riau' },
    subtitle: {
      id: 'Sekitar 3.400 jiwa penduduk desa (dari sekitar 26.000 jiwa di Kecamatan Kerumutan) membutuhkan layanan primer dekat rumah.',
      en: 'Roughly 3,400 village residents (within about 26,000 across Kerumutan Subdistrict) need reliable primary care close to home.',
    },
    narration: {
      id: 'Di tengah bentang gambut Provinsi Riau, tepatnya di Desa Pangkalan Panduk, tinggal sekitar 3.400 jiwa penduduk desa. Dari total sekitar 26.000 jiwa di Kecamatan Kerumutan, warga di sini hidup berdampingan dengan risiko asap karhutla setiap musim kemarau. Kehadiran Klinik Pratama Tangguh di tengah permukiman Dusun I hingga IV, menjadi langkah strategis agar warga segera mendapat layanan medis yang cepat, bersih, dan andal.',
      en: 'Deep within the peatland landscape of Riau Province, roughly 3,400 residents live in Pangkalan Panduk Village. Out of about 26,000 people across Kerumutan Subdistrict, local families face seasonal wildfire haze every dry season. Placing a resilient primary clinic at the center of Dusun I to IV brings clean, fast, and reliable healthcare right beside their homes.',
    },
    metricValue: '±3.400 jiwa',
    metricLabel: { id: 'Perkiraan penduduk desa (luas 75,72 km²)', en: 'Estimated village population (75.72 sq km)' },
    assumptionBadge: { id: 'Estimasi demografi BPS Kerumutan 2024', en: 'BPS Kerumutan 2024 demographic estimate' },
  },
  {
    index: 1,
    id: 'ch2-needs',
    startSec: 30,
    durationSec: 30,
    module: 'lokasi',
    geoStopId: 'kerumutan',
    title: { id: 'Memahami Kebutuhan Masyarakat', en: 'Understanding Community Needs' },
    headline: { id: 'Berawal dari kebutuhan masyarakat.', en: 'Starting from community needs.' },
    subtitle: {
      id: 'Jarak 37 kilometer menuju Puskesmas Kerumutan menuntut kehadiran fasilitas primer langsung di tingkat desa.',
      en: 'A 37 kilometer gap to Puskesmas Kerumutan highlights the urgency of village level primary care.',
    },
    narration: {
      id: 'Perhatikan garis jarak pada peta ini. Berdasarkan data BPS Kecamatan Kerumutan, jarak dari Desa Pangkalan Panduk menuju Puskesmas Kerumutan mencapai 37 kilometer. Bagi balita, lansia, maupun warga yang mengalami sesak napas akibat kabut asap, jarak 37 kilometer adalah hambatan yang sangat nyata. Karena itu, perencanaan klinik ini hadir tepat di tengah warga.',
      en: 'Look at the distance corridor on this map. According to BPS Kerumutan records, Pangkalan Panduk lies 37 kilometers from Puskesmas Kerumutan. For children, older adults, and workers experiencing smoke induced breathing distress, 37 kilometers is a critical barrier. That is why this clinic is planned right at the heart of the village.',
    },
    metricValue: '37 km',
    metricLabel: { id: 'Jarak nominal ke Puskesmas Kerumutan', en: 'Nominal distance to Puskesmas Kerumutan' },
    assumptionBadge: { id: 'BPS Kerumutan 2024', en: 'BPS Kerumutan 2024' },
  },
  {
    index: 2,
    id: 'ch3-clinic-intro',
    startSec: 60,
    durationSec: 32,
    module: 'model3d',
    viewingMode: 'exterior',
    title: { id: 'Memperkenalkan Klinik Usulan', en: 'Introducing the Proposed Clinic' },
    headline: { id: 'Dari kebutuhan menuju perencanaan.', en: 'From community needs to facility planning.' },
    subtitle: {
      id: 'Bangunan satu lantai 160 m² yang teduh, dengan parkir luas di depan dan parkir staf terpisah di belakang.',
      en: 'A 160 square meter tropical clinic featuring expanded front patient parking and rear staff parking.',
    },
    narration: {
      id: 'Dari peta wilayah, kita melangkah masuk ke tapak Klinik Pratama Tangguh seluas 160 meter persegi. Di bagian depan tersedia teras teduh, kursi tunggu keluarga, pos Satpam, ramp kursi roda, serta parkir mobil dan motor pasien yang luas. Sementara itu, kendaraan staf diparkir rapi di area belakang, berdampingan dengan jalur khusus ambulans.',
      en: 'From the regional map, we step onto the 160 square meter site of Klinik Pratama Tangguh. Up front sit the shaded veranda, outdoor family benches, security post, wheelchair ramp, and generous patient parking. Meanwhile, staff vehicles park neatly in the dedicated rear lot right beside the emergency ambulance bay.',
    },
    metricValue: '160 m²',
    metricLabel: { id: 'Luas bangunan konseptual', en: 'Conceptual building area' },
    assumptionBadge: { id: 'Asumsi perencanaan awal', en: 'Initial planning assumption' },
  },
  {
    index: 3,
    id: 'ch4-layout',
    startSec: 92,
    durationSec: 32,
    module: 'model3d',
    viewingMode: 'cutaway',
    title: { id: 'Layanan Klinis dan Tata Ruang', en: 'Clinical Services and Facility Layout' },
    headline: { id: 'Setiap ruang memiliki fungsi klinis.', en: 'Every room serves a clinical function.' },
    subtitle: {
      id: 'Sembilan ruang fungsional dengan Ruang Tunggu HEPA terpadu, Toilet Aksesibel di koridor, dan Workshop CE.',
      en: 'Nine functional rooms featuring an integrated HEPA waiting lounge, hall toilet, and CE workshop.',
    },
    narration: {
      id: 'Saat atap diangkat, terlihat bagaimana sembilan ruang fungsional bekerja secara terpadu. Pendaftaran, keuangan, dan Ruang Tunggu Udara Bersih berfiltrasi HEPA menyatu di depan agar setiap pasien yang menunggu terlindungi. Di sela koridor utama tersedia Toilet Aksesibel yang mudah dijangkau, berdampingan dengan Triase, Workshop CE, dua Ruang Konsultasi Dokter, Ruang Tindakan, dan Sterilisasi.',
      en: 'Lifting the roof reveals nine integrated functional rooms working in harmony. Reception, billing, and the HEPA filtered waiting lounge unite up front to protect every waiting patient. Right off the main corridor sits the Accessible Toilet, alongside Triage, the CE Workshop, two Doctor Consultation Rooms, Treatment, and Sterilization.',
    },
    metricValue: '9',
    metricLabel: { id: 'Ruang fungsional terintegrasi', en: 'Integrated functional rooms' },
    assumptionBadge: { id: 'Model spasial terpadu', en: 'Shared spatial data model' },
  },
  {
    index: 4,
    id: 'ch5-journey',
    startSec: 124,
    durationSec: 32,
    module: 'alur',
    viewingMode: 'cutaway',
    scenarioPreset: 'normal',
    title: { id: 'Perjalanan Pasien', en: 'The Patient Journey' },
    headline: { id: 'Pelayanan yang terstruktur.', en: 'Structured clinical care.' },
    subtitle: {
      id: 'Pasien disambut, didampingi suster ke ruang dokter, hingga tindakan dan akses toilet yang nyaman.',
      en: 'Patients are welcomed, escorted by nurses to doctors, with seamless access to treatment and restroom.',
    },
    narration: {
      id: 'Mari ikuti perjalanan warga yang datang berobat. Setelah disambut Satpam dan mendaftar di loket Keuangan, Suster mengantar pasien ke Ruang Triase, lalu mendampingi masuk ke Ruang Konsultasi Dokter. Selama pemeriksaan, dokter bergerak aktif antara meja dan tempat tidur periksa. Pasien pun dapat mengakses Toilet Aksesibel di koridor maupun Ruang Tindakan dengan mudah.',
      en: 'Follow a resident arriving for care. After greeting the security officer and checking in at Finance, a nurse escorts the patient into Triage and then to the Doctor. During consultation, doctors actively move between desk and exam bed. Patients also reach the corridor restroom or Treatment Room effortlessly.',
    },
    metricValue: '5',
    metricLabel: { id: 'Tahap alur layanan klinis', en: 'Clinical pathway stages' },
    assumptionBadge: { id: 'Ilustrasi perencanaan alur', en: 'Planning pathway illustration' },
  },
  {
    index: 5,
    id: 'ch6-normal',
    startSec: 156,
    durationSec: 28,
    module: 'simulasi',
    viewingMode: 'cutaway',
    scenarioPreset: 'normal',
    title: { id: 'Operasi Klinis Normal', en: 'Normal Clinical Operation' },
    headline: { id: 'Pelayanan sepanjang tahun.', en: 'Year round healthcare service.' },
    subtitle: {
      id: 'Tim lengkap 7 personel melayani 25 kedatangan harian dengan kapasitas teoretis 38 konsultasi.',
      en: 'A 7 person clinic team serves 25 daily arrivals with 38 theoretical daily consultations.',
    },
    narration: {
      id: 'Klinik yang tangguh melayani masyarakat setiap hari sepanjang tahun, bukan hanya saat musim asap. Pada hari normal dengan 25 kedatangan pasien, tim yang terdiri dari dua dokter, dua suster, satu Teknisi Clinical Engineer, satu staf keuangan, dan satu satpam menjaga layanan tetap tenang. Kapasitas teoretisnya mencapai 38 konsultasi per hari.',
      en: 'A resilient clinic serves its community every day of the year, not only during smoke emergencies. On a normal day with 25 arrivals, two doctors, two nurses, one Clinical Engineer, one finance officer, and one security officer sustain smooth care. Theoretical capacity reaches 38 consultations per day.',
    },
    metricValue: '38',
    metricLabel: { id: 'Kapasitas konsultasi harian teoretis', en: 'Theoretical daily consultation capacity' },
    assumptionBadge: { id: 'Perhitungan analitis asumsi awal', en: 'Analytical estimate from initial assumptions' },
  },
  {
    index: 6,
    id: 'ch7-karhutla',
    startSec: 184,
    durationSec: 30,
    module: 'simulasi',
    viewingMode: 'cutaway',
    scenarioPreset: 'karhutla',
    title: { id: 'Skenario Tekanan Karhutla', en: 'Karhutla Stress Scenario' },
    headline: { id: 'Kebutuhan meningkat. Kapasitas diuji.', en: 'Demand rises. Capacity is tested.' },
    subtitle: {
      id: 'Saat kabut asap menyelimuti luar klinik, ruang dalam tetap terproteksi aman sambil menguji kapasitas antrean.',
      en: 'As wildfire haze blankets the exterior, indoor rooms stay safely protected while testing queue capacity.',
    },
    narration: {
      id: 'Kini kita menguji ketangguhan klinik saat kabut asap karhutla datang menyelimuti bagian luar bangunan. Perhatikan perbandingannya: di luar klinik asap menebal hingga 180 mikrogram, namun di dalam ruang tunggu HEPA udara tetap aman. Dalam skenario stres ini, kedatangan melonjak ke 45 pasien per hari untuk menguji ketahanan alur layanan.',
      en: 'Now we test clinic resilience as wildfire haze blankets the exterior. Notice the contrast: outside smoke climbs to 180 micrograms, while inside the HEPA lounge the air stays safe. Under this stress test, arrivals surge to 45 patients per day to evaluate service capacity.',
    },
    metricValue: '45',
    metricLabel: { id: 'Kedatangan sintetis per hari', en: 'Synthetic daily arrivals' },
    assumptionBadge: { id: 'Skenario stres sintetis bukan pengukuran lokal', en: 'Synthetic stress scenario not measured demand' },
  },
  {
    index: 7,
    id: 'ch8-resilience',
    startSec: 214,
    durationSec: 32,
    module: 'teknologi',
    viewingMode: 'engineering',
    scenarioPreset: 'karhutla',
    engineeringLayer: 'filtration',
    title: { id: 'Ketangguhan Rekayasa', en: 'Engineering Resilience' },
    headline: { id: 'Menjaga kontinuitas pelayanan.', en: 'Sustaining service continuity.' },
    subtitle: {
      id: 'Filtrasi HEPA, oksigen medis, daya cadangan, dan patroli Teknisi CE menjaga seluruh fasilitas tetap siap.',
      en: 'HEPA filtration, medical oxygen, backup power, and Clinical Engineer rounds keep every system ready.',
    },
    narration: {
      id: 'Di balik layanan medis yang aman, infrastruktur rekayasa bekerja tanpa henti. Unit filtrasi HEPA menekan PM2.5 hingga 31 mikrogram, sementara genset cadangan menopang beban penting saat listrik padam. Dari Workshop dan Gudang CE, Teknisi Clinical Engineer rutin memeriksa Ruang Tindakan, genset, tangki air, hingga kesiapan mobil ambulans.',
      en: 'Behind safe clinical care, engineering infrastructure works continuously. HEPA filtration cuts indoor PM2.5 down to 31 micrograms while the backup generator protects vital loads during outages. From the CE Workshop and Warehouse, the Clinical Engineer routinely inspects the Treatment Room, generator, water tank, and ambulance readiness.',
    },
    metricValue: '31 µg',
    metricLabel: { id: 'Estimasi PM2.5 dalam ruang 6 jam', en: 'Estimated 6 hour indoor PM2.5' },
    assumptionBadge: { id: 'Model kesetimbangan massa konseptual', en: 'Conceptual mass balance model' },
  },
  {
    index: 8,
    id: 'ch9-feasibility',
    startSec: 246,
    durationSec: 30,
    module: 'kelayakan',
    viewingMode: 'exterior',
    scenarioPreset: 'normal',
    title: { id: 'Kelayakan dan Keputusan Rekayasa', en: 'Feasibility and Engineering Decisions' },
    headline: { id: 'Direncanakan sebelum dibangun.', en: 'Planned before construction.' },
    subtitle: {
      id: 'Memadukan ketangguhan klinis dengan model bisnis realistis dan berkelanjutan.',
      en: 'Combining clinical resilience with a realistic, sustainable business model.',
    },
    narration: {
      id: 'Pada akhirnya, klinik yang baik harus tangguh secara klinis sekaligus berkelanjutan secara finansial. Dengan 20 hari kerja per bulan dan titik impas 304 kunjungan, model ini menunjukkan potensi surplus operasional yang sehat serta proyeksi arus kas lima tahun yang positif. Pahami klinik sebelum dibangun, lalu silakan jelajahi secara mandiri.',
      en: 'Ultimately, a strong clinic must be both clinically resilient and financially sustainable. Operating 20 days per month with a 304 visit break even point, this model demonstrates healthy operating surplus and a positive five year cash projection. Understand the clinic before it is built, and continue exploring freely.',
    },
    metricValue: '304',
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
