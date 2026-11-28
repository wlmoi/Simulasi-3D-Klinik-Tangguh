import type { Language, AppModule, ViewingMode, EngineeringLayer, EvidenceCategory, FeasibilityStatus } from '@/types/clinic';

export const OFFICIAL_PROJECT_TITLE =
  'Studi Kelayakan dan Perencanaan Klinik Pratama Tangguh Karhutla di Desa Pangkalan Panduk, Kabupaten Pelalawan, Riau';

export const GROUP_LABEL: Record<Language, string> = {
  id: 'Kelompok 5 EB4013 Asesmen dan Manajemen Teknologi Kesehatan',
  en: 'Group 5 EB4013 Health Technology Assessment and Management',
};
export const AUTHOR_CREDIT = 'Made by William Anthony';
export const PORTFOLIO_DISPLAY = 'wlmoi.vercel.app';
export const PORTFOLIO_URL = 'https://wlmoi.vercel.app';
export const ANTIGRAVITY_URL = 'https://antigravity.google';

export const UI_TEXT: Record<Language, {
  heroTitle: string;
  heroSubtitle: string;
  heroTagline: string;
  playGuidedTour: string;
  exploreFreely: string;
  conceptualNotice: string;
  nav: Record<AppModule, string>;
  viewModes: Record<ViewingMode, string>;
  engLayers: Record<EngineeringLayer, string>;
  evidence: Record<EvidenceCategory, string>;
  feasibilityStates: Record<FeasibilityStatus, string>;
  tour: {
    chapterPrefix: string;
    play: string;
    pause: string;
    resume: string;
    restart: string;
    prev: string;
    next: string;
    speed: string;
    narrationOn: string;
    narrationOff: string;
    subtitlesOn: string;
    subtitlesOff: string;
    fullscreen: string;
    exitTour: string;
    pausedHint: string;
  };
  sim: {
    title: string;
    presets: {
      normal: string;
      karhutla: string;
      filter_loss: string;
      power_outage: string;
    };
    arrivals: string;
    doctors: string;
    nurses: string;
    rooms: string;
    consultDuration: string;
    triageDuration: string;
    operatingHours: string;
    equipmentAvailable: string;
    respPercent: string;
    outdoorPm25: string;
    filtrationPerf: string;
    powerAvailable: string;
    completedLabel: string;
    referralsLabel: string;
    remainingLabel: string;
    meanWaitLabel: string;
    theoreticalLabel: string;
    indoorPm25Label: string;
    dayTimeLabel: string;
    bottleneckAlert: string;
    roomConstraintMsg: string;
    equipConstraintMsg: string;
    powerOutageMsg: string;
    resetDefaults: string;
    available: string;
    unavailable: string;
    online: string;
    outage: string;
    patientsPerDay: string;
    minutesUnit: string;
    hoursUnit: string;
    ugPerM3: string;
  };
  geo: {
    layersTitle: string;
    facilitiesTitle: string;
    enterClinicBtn: string;
    verificationRequired: string;
    candidateNotice: string;
    attributionLabel: string;
  };
  inspect: {
    close: string;
    technicalDetails: string;
    expandDetails: string;
    collapseDetails: string;
    evidenceClass: string;
    clickHint: string;
  };
  feasibility: {
    title: string;
    subtitle: string;
    financialInputs: string;
    revenuePerVisit: string;
    variableCost: string;
    fixedMonthly: string;
    operatingDays: string;
    monthlyVisits: string;
    monthlyBalance: string;
    breakEven: string;
    fiveYearTitle: string;
    supportedLabel: string;
    unresolvedLabel: string;
    disclaimer: string;
  };
  quality: {
    label: string;
    standard: string;
    high: string;
  };
}> = {
  id: {
    heroTitle: 'Klinik Tangguh Karhutla',
    heroSubtitle: 'Pelayanan kesehatan sepanjang tahun.',
    heroTagline: 'Pahami klinik sebelum dibangun.',
    playGuidedTour: 'Mulai Tur 3D',
    exploreFreely: 'Jelajahi Mandiri',
    conceptualNotice: 'Model perencanaan konseptual akademik bukan fasilitas eksisting atau persetujuan lahan',
    nav: {
      lokasi: 'Lokasi',
      model3d: 'Model 3D',
      alur: 'Alur Pasien',
      teknologi: 'Teknologi',
      simulasi: 'Simulasi',
      kelayakan: 'Kelayakan',
    },
    viewModes: {
      exterior: 'Eksterior',
      cutaway: 'Potongan Interior',
      floorplan: 'Denah Ortografis',
      walkthrough: 'Jelajah Mata Manusia',
      exploded: 'Tampilan Terurai',
      engineering: 'Tampilan Rekayasa',
    },
    engLayers: {
      equipment: 'Peralatan Medis',
      filtration: 'Filtrasi Udara',
      electrical: 'Distribusi Listrik',
      backup: 'Daya Cadangan',
      water: 'Pasokan Air Bersih',
      sanitation: 'Sanitasi',
      waste: 'Limbah Medis B3',
      zoning: 'Zonasi Fungsional',
    },
    evidence: {
      verified_public: 'Data publik terverifikasi',
      literature: 'Referensi literatur',
      planning_assumption: 'Asumsi perencanaan',
      analytical: 'Perhitungan analitis',
      simulation_result: 'Hasil simulasi',
      requires_verification: 'Memerlukan verifikasi',
    },
    feasibilityStates: {
      meets_simulation: 'Memenuhi kriteria simulasi',
      requires_validation: 'Memerlukan validasi',
      requires_revision: 'Memerlukan revisi',
      not_met: 'Belum memenuhi kriteria',
    },
    tour: {
      chapterPrefix: 'Bab',
      play: 'Putar',
      pause: 'Jeda',
      resume: 'Lanjutkan',
      restart: 'Ulangi',
      prev: 'Bab Sebelumnya',
      next: 'Bab Berikutnya',
      speed: 'Kecepatan',
      narrationOn: 'Narasi Aktif',
      narrationOff: 'Narasi Mati',
      subtitlesOn: 'Teks Aktif',
      subtitlesOff: 'Teks Mati',
      fullscreen: 'Layar Penuh',
      exitTour: 'Keluar Tur',
      pausedHint: 'Tur dijeda. Anda dapat memutar kamera dan memeriksa model 3D secara bebas.',
    },
    sim: {
      title: 'Laboratorium Skenario',
      presets: {
        normal: 'Normal',
        karhutla: 'Karhutla',
        filter_loss: 'Filter Menurun',
        power_outage: 'Listrik Padam',
      },
      arrivals: 'Kedatangan pasien per hari',
      doctors: 'Dokter aktif',
      nurses: 'Perawat tersedia',
      rooms: 'Ruang konsultasi',
      consultDuration: 'Durasi konsultasi',
      triageDuration: 'Durasi triase',
      operatingHours: 'Jam operasional per hari',
      equipmentAvailable: 'Ketersediaan peralatan tindakan',
      respPercent: 'Proporsi pasien pernapasan',
      outdoorPm25: 'PM2.5 luar ruang',
      filtrationPerf: 'Kinerja filtrasi udara',
      powerAvailable: 'Ketersediaan listrik',
      completedLabel: 'Selesai',
      referralsLabel: 'Rujukan',
      remainingLabel: 'Belum terlayani',
      meanWaitLabel: 'Rerata tunggu',
      theoreticalLabel: 'Kapasitas teoretis',
      indoorPm25Label: 'PM2.5 dalam ruang 6 jam',
      dayTimeLabel: 'Waktu simulasi',
      bottleneckAlert: 'Hambatan operasional terdeteksi',
      roomConstraintMsg: 'Jumlah dokter melebihi ruang konsultasi yang tersedia',
      equipConstraintMsg: 'Peralatan tindakan tidak tersedia sehingga pasien tindakan tertahan',
      powerOutageMsg: 'Listrik padam menghentikan filtrasi udara ruang udara bersih',
      resetDefaults: 'Atur Ulang Asumsi Awal',
      available: 'Tersedia',
      unavailable: 'Tidak Tersedia',
      online: 'Menyala',
      outage: 'Padam',
      patientsPerDay: 'pasien per hari',
      minutesUnit: 'menit',
      hoursUnit: 'jam',
      ugPerM3: 'mikrogram per m kubik',
    },
    geo: {
      layersTitle: 'Lapisan Geografis',
      facilitiesTitle: 'Fasilitas Kesehatan Sekitar',
      enterClinicBtn: 'Masuk ke Tapak Klinik 3D',
      verificationRequired: 'Memerlukan verifikasi lapangan',
      candidateNotice: 'Area kandidat perencanaan bukan persil tanah yang telah disetujui',
      attributionLabel: 'Sumber Geografis',
    },
    inspect: {
      close: 'Tutup',
      technicalDetails: 'Rincian Teknis dan Catatan',
      expandDetails: 'Lihat Rincian Teknis',
      collapseDetails: 'Sembunyikan Rincian',
      evidenceClass: 'Klasifikasi Bukti',
      clickHint: 'Klik ruang, peralatan, atau fasilitas untuk melihat rincian.',
    },
    feasibility: {
      title: 'Evaluasi Kelayakan Akademik',
      subtitle: 'Memisahkan hasil simulasi dari persyaratan yang masih memerlukan validasi lapangan.',
      financialInputs: 'Asumsi Finansial Ilustratif',
      revenuePerVisit: 'Pendapatan per kunjungan selesai',
      variableCost: 'Biaya variabel per kunjungan',
      fixedMonthly: 'Biaya tetap bulanan',
      operatingDays: 'Hari operasional per bulan',
      monthlyVisits: 'Kunjungan selesai per bulan',
      monthlyBalance: 'Saldo operasional bulanan',
      breakEven: 'Titik impas bulanan',
      fiveYearTitle: 'Proyeksi Kas Kumulatif 5 Tahun',
      supportedLabel: 'Temuan didukung simulasi atau data',
      unresolvedLabel: 'Persyaratan belum terselesaikan',
      disclaimer: 'Perhitungan finansial bersifat ilustratif, tidak mengasumsikan kepesertaan BPJS atau pendanaan eksternal, dan bukan studi kelayakan investasi final.',
    },
    quality: {
      label: 'Kualitas Grafis',
      standard: 'Standar',
      high: 'Tinggi',
    },
  },
  en: {
    heroTitle: 'Wildfire Resilient Clinic',
    heroSubtitle: 'Year round healthcare service.',
    heroTagline: 'Understand the clinic before it is built.',
    playGuidedTour: 'Play Guided Tour',
    exploreFreely: 'Explore Freely',
    conceptualNotice: 'Academic conceptual planning model not an existing facility or approved land parcel',
    nav: {
      lokasi: 'Location',
      model3d: '3D Model',
      alur: 'Patient Flow',
      teknologi: 'Technology',
      simulasi: 'Simulation',
      kelayakan: 'Feasibility',
    },
    viewModes: {
      exterior: 'Exterior',
      cutaway: 'Interior Cutaway',
      floorplan: 'Orthographic Plan',
      walkthrough: 'Eye Level Walkthrough',
      exploded: 'Exploded View',
      engineering: 'Engineering View',
    },
    engLayers: {
      equipment: 'Medical Equipment',
      filtration: 'Air Filtration',
      electrical: 'Electrical Distribution',
      backup: 'Backup Power',
      water: 'Clean Water Supply',
      sanitation: 'Sanitation',
      waste: 'Medical Waste B3',
      zoning: 'Functional Zoning',
    },
    evidence: {
      verified_public: 'Verified public data',
      literature: 'Literature reference',
      planning_assumption: 'Planning assumption',
      analytical: 'Analytical calculation',
      simulation_result: 'Simulation result',
      requires_verification: 'Requires verification',
    },
    feasibilityStates: {
      meets_simulation: 'Meets simulation criteria',
      requires_validation: 'Requires validation',
      requires_revision: 'Requires revision',
      not_met: 'Does not yet meet criteria',
    },
    tour: {
      chapterPrefix: 'Chapter',
      play: 'Play',
      pause: 'Pause',
      resume: 'Resume',
      restart: 'Restart',
      prev: 'Previous Chapter',
      next: 'Next Chapter',
      speed: 'Speed',
      narrationOn: 'Narration On',
      narrationOff: 'Narration Off',
      subtitlesOn: 'Subtitles On',
      subtitlesOff: 'Subtitles Off',
      fullscreen: 'Fullscreen',
      exitTour: 'Exit Tour',
      pausedHint: 'Tour paused. You may freely orbit and inspect the 3D model.',
    },
    sim: {
      title: 'Scenario Laboratory',
      presets: {
        normal: 'Normal',
        karhutla: 'Karhutla',
        filter_loss: 'Filter Degraded',
        power_outage: 'Power Outage',
      },
      arrivals: 'Patient arrivals per day',
      doctors: 'Active doctors',
      nurses: 'Available nurses',
      rooms: 'Consultation rooms',
      consultDuration: 'Consultation duration',
      triageDuration: 'Triage duration',
      operatingHours: 'Operating hours per day',
      equipmentAvailable: 'Treatment equipment availability',
      respPercent: 'Respiratory patient share',
      outdoorPm25: 'Outdoor PM2.5',
      filtrationPerf: 'Air filtration performance',
      powerAvailable: 'Electrical availability',
      completedLabel: 'Completed',
      referralsLabel: 'Referrals',
      remainingLabel: 'Unserved',
      meanWaitLabel: 'Mean wait',
      theoreticalLabel: 'Theoretical capacity',
      indoorPm25Label: '6 hour indoor PM2.5',
      dayTimeLabel: 'Simulation time',
      bottleneckAlert: 'Operational bottleneck detected',
      roomConstraintMsg: 'Active doctors exceed available consultation rooms',
      equipConstraintMsg: 'Treatment equipment unavailable leaving treatment patients waiting',
      powerOutageMsg: 'Electrical outage halts clean air room filtration',
      resetDefaults: 'Reset Initial Assumptions',
      available: 'Available',
      unavailable: 'Unavailable',
      online: 'Online',
      outage: 'Outage',
      patientsPerDay: 'patients per day',
      minutesUnit: 'minutes',
      hoursUnit: 'hours',
      ugPerM3: 'micrograms per cubic meter',
    },
    geo: {
      layersTitle: 'Geographic Layers',
      facilitiesTitle: 'Surrounding Healthcare Facilities',
      enterClinicBtn: 'Enter 3D Clinic Site',
      verificationRequired: 'Field verification required',
      candidateNotice: 'Conceptual planning area not an approved or acquired land parcel',
      attributionLabel: 'Geographic Sources',
    },
    inspect: {
      close: 'Close',
      technicalDetails: 'Technical Details and Notes',
      expandDetails: 'Show Technical Details',
      collapseDetails: 'Hide Details',
      evidenceClass: 'Evidence Category',
      clickHint: 'Click any room, equipment unit, or facility to inspect details.',
    },
    feasibility: {
      title: 'Academic Feasibility Assessment',
      subtitle: 'Distinguishing simulated outcomes from unresolved field validation requirements.',
      financialInputs: 'Illustrative Financial Assumptions',
      revenuePerVisit: 'Revenue per completed visit',
      variableCost: 'Variable cost per visit',
      fixedMonthly: 'Monthly fixed expenditure',
      operatingDays: 'Operating days per month',
      monthlyVisits: 'Completed visits per month',
      monthlyBalance: 'Monthly operating balance',
      breakEven: 'Monthly break even',
      fiveYearTitle: 'Five Year Cumulative Cash Projection',
      supportedLabel: 'Supported finding',
      unresolvedLabel: 'Unresolved requirement',
      disclaimer: 'Financial calculations are illustrative only, do not assume confirmed BPJS participation or external funding, and do not constitute a complete investment feasibility study.',
    },
    quality: {
      label: 'Graphics Quality',
      standard: 'Standard',
      high: 'High',
    },
  },
};
