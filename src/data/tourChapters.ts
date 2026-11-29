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
      id: 'Sekitar 3.400 jiwa penduduk desa (dari sekitar 26.000 jiwa di Kecamatan Kerumutan) membutuhkan layanan primer dekat rumah.',
      en: 'Roughly 3,400 village residents (within about 26,000 across Kerumutan Subdistrict) need reliable primary care close to home.',
    },
    narration: {
      id: 'Di tengah bentang gambut Provinsi Riau, tepatnya di Desa Pangkalan Panduk, Kabupaten Pelalawan, sekitar 3.400 jiwa penduduk desa dari total sekitar 26.000 jiwa di Kecamatan Kerumutan hidup berdampingan dengan risiko asap karhutla setiap musim kemarau. Kehadiran Klinik Pratama Tangguh di tengah permukiman Dusun I hingga IV menjadi langkah strategis agar warga segera mendapat layanan medis cepat, bersih, dan andal.',
      en: 'Deep within the peatland landscape of Riau Province, roughly 3,400 residents in Pangkalan Panduk Village out of about 26,000 across Kerumutan Subdistrict face seasonal wildfire haze every dry season. Placing a resilient primary clinic at the center of Dusun I to IV brings clean, fast, and reliable healthcare right beside local families.',
    },
    metricValue: '±3.400 jiwa',
    metricLabel: { id: 'Perkiraan penduduk desa (luas 75,72 km²)', en: 'Estimated village population (75.72 sq km)' },
    assumptionBadge: { id: 'Estimasi demografi BPS Kerumutan 2024', en: 'BPS Kerumutan 2024 demographic estimate' },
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
      id: 'Jarak 37 kilometer ke layanan kecamatan menuntut kehadiran fasilitas primer di tingkat desa.',
      en: 'A 37 kilometer distance to subdistrict care highlights the need for village level planning.',
    },
    narration: {
      id: 'Berdasarkan data BPS Kecamatan Kerumutan, jarak nominal Desa Pangkalan Panduk menuju Puskesmas Kerumutan mencapai sekitar 37 kilometer. Bagi balita, lansia, maupun pekerja yang mengalami sesak napas akibat kabut asap, jarak tempuh tersebut menjadi hambatan nyata. Karena itu, perencanaan fasilitas kesehatan harus berawal dari kebutuhan masyarakatnya.',
      en: 'According to BPS Kerumutan records, Pangkalan Panduk lies roughly 37 kilometers from Puskesmas Kerumutan. For children, older adults, and workers experiencing smoke induced respiratory distress, that distance creates a real barrier. Effective healthcare planning must therefore begin with verified community needs.',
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
      id: 'Bangunan satu lantai 160 m² yang realistis, teduh, dan siap melayani lingkungan pedesaan tropis.',
      en: 'A realistic 160 square meter single story clinic designed for a rural tropical environment.',
    },
    narration: {
      id: 'Dari peta wilayah, kita melangkah masuk ke tapak konseptual Klinik Pratama Tangguh Karhutla seluas 160 meter persegi. Atap pelana tropis dengan talang hujan melindungi bangunan, sementara teras depan yang lebar, kursi tunggu teduh, pos Satpam, parkir mobil dan motor yang tertata, ramp kursi roda, serta jalur ambulans memastikan setiap pengunjung disambut aman.',
      en: 'Moving from the regional map into the conceptual clinic site, we introduce a 160 square meter single story tropical primary clinic. Its pitched metal roof sheds heavy rain, while the wide shaded veranda, outdoor benches, security officer post, organized car and motorcycle parking, wheelchair ramp, and ambulance bay welcome every visitor safely.',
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
      id: 'Sembilan ruang fungsional dengan ruang tunggu berfiltrasi HEPA dan toilet aksesibel langsung di koridor utama.',
      en: 'Nine functional rooms featuring an integrated HEPA waiting lounge and a hall accessible restroom.',
    },
    narration: {
      id: 'Saat atap diangkat, terlihat bagaimana setiap meter persegi bekerja secara terpadu. Pendaftaran, keuangan, dan Ruang Tunggu Udara Bersih berfiltrasi HEPA menyatu di depan agar semua pasien yang menunggu terlindungi. Di sela koridor utama tersedia Toilet Aksesibel yang langsung mudah dijangkau, berdampingan dengan Ruang Triase, dua Ruang Konsultasi Dokter, Ruang Tindakan, Sterilisasi, dan Utilitas teknis.',
      en: 'Lifting the roof reveals how every square meter works together seamlessly. Reception, billing, and the HEPA filtered Clean Air Waiting Lounge unite up front to protect every waiting patient. Right along the main hall sits an Accessible Restroom for effortless access, alongside Triage, two Consultation Rooms, Treatment, Sterilization, and Technical Utilities.',
    },
    metricValue: '9',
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
      id: 'Pasien disambut, didampingi suster ke ruang dokter, hingga tindakan dan rujukan tanpa kebingungan.',
      en: 'Patients are welcomed, escorted by nurses to doctors, and guided smoothly through treatment.',
    },
    narration: {
      id: 'Mari ikuti perjalanan seorang warga yang datang berobat. Setelah disambut Satpam di teras depan dan mendaftar di loket Keuangan, Suster menjemput dan mengantar pasien melalui pintu ruang menuju Triase untuk pemeriksaan tanda vital, lalu mendampingi ke Ruang Konsultasi Dokter. Jika gejala pernapasan membutuhkan oksigen atau nebulisasi, pasien langsung ditangani di Ruang Tindakan dan disiapkan menuju ambulans bila perlu dirujuk.',
      en: 'Follow one resident arriving for care. After being greeted by the security officer and checking in at the finance counter, a nurse escorts the patient through opening doors into Triage for vital signs, then guides them to the Doctor. Whenever respiratory distress needs oxygen or nebulization, care continues seamlessly in the Treatment Room with direct ambulance transfer if referral is required.',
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
      id: 'Tim lengkap 7 personel melayani 25 kedatangan harian dengan kapasitas teoretis 38 konsultasi.',
      en: 'A 7 person clinic team serves 25 daily arrivals with 38 theoretical daily consultations.',
    },
    narration: {
      id: 'Klinik yang tangguh tidak hanya berdiri untuk musim asap, melainkan melayani masyarakat sepanjang tahun. Pada hari kerja normal dengan asumsi 25 kedatangan pasien, dua dokter, dua suster, satu Teknisi Clinical Engineer, satu staf keuangan, dan satu satpam menjaga layanan berjalan tenang dengan kapasitas teoretis sekitar 38 konsultasi per hari.',
      en: 'A resilient clinic serves its community every day of the year, not only during smoke emergencies. On a normal day with 25 assumed arrivals, two doctors, two nurses, one Clinical Engineer, one finance officer, and one security officer sustain smooth care with roughly 38 theoretical consultations per day.',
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
      id: 'Kabut asap menaikkan permintaan sintetis ke 45 pasien per hari dan menguji batas antrean klinik.',
      en: 'Wildfire haze raises synthetic demand to 45 patients per day, visibly testing clinic capacity.',
    },
    narration: {
      id: 'Kini kita menguji daya tahan rencana ini saat kabut asap karhutla datang menyelimuti desa. Dalam skenario stres sintetis, kedatangan pasien melonjak dari 25 menjadi 45 orang per hari dengan lonjakan kasus gangguan pernapasan. Antrean mulai terlihat di ruang tunggu, waktu tunggu meningkat, dan pasien yang belum tertangani tetap dicatat secara jujur agar kapasitas dapat dievaluasi.',
      en: 'Now we stress test the design as wildfire haze blankets the village. In this synthetic scenario, arrivals surge from 25 to 45 patients per day with sharply higher respiratory cases. Queues build visibly in the waiting lounge, waiting times rise, and every unserved patient remains transparently accounted for.',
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
      id: 'Filtrasi HEPA, oksigen medis, daya cadangan, dan inspeksi Teknisi CE menjaga sistem tetap siap.',
      en: 'HEPA filtration, medical oxygen, backup power, and Clinical Engineer checks keep care running.',
    },
    narration: {
      id: 'Di balik layanan medis yang aman, infrastruktur rekayasa bekerja tanpa henti. Unit filtrasi HEPA menekan PM2.5 di Ruang Udara Bersih, genset cadangan menopang beban esensial saat listrik padam, sementara Teknisi Clinical Engineer secara berkala memeriksa autoklaf, oksigen, serta sensor udara ketika ruang kosong agar setiap alat selalu layak pakai.',
      en: 'Behind safe clinical care, engineering infrastructure works continuously. HEPA filtration lowers indoor PM2.5 in the Clean Air Room, backup power protects essential loads during grid outages, and the Clinical Engineer periodically inspects the autoclave, oxygen supply, and air sensors whenever rooms are clear.',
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
      id: 'Memadukan keberlanjutan bisnis dengan validasi enam pilar kelayakan akademik.',
      en: 'Connecting realistic financial sustainability with six academic feasibility pillars.',
    },
    narration: {
      id: 'Pada akhirnya, klinik yang baik harus tangguh secara klinis sekaligus berkelanjutan secara finansial. Dengan 20 hari kerja per bulan dan titik impas 304 kunjungan, model ini menunjukkan potensi surplus operasional sekaligus menandai secara jujur aspek lahan dan regulasi yang masih perlu divalidasi di lapangan. Pahami klinik sebelum dibangun, lalu silakan jelajahi secara mandiri.',
      en: 'Ultimately, a strong clinic must be both clinically resilient and financially sustainable. Operating 20 days per month with a 304 visit break even point, this model illustrates positive operating potential while transparently flagging land and regulatory items requiring field validation. Understand the clinic before it is built, and continue exploring freely.',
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
