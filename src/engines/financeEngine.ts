import type {
  SimulationParams,
  SimulationResult,
  AirQualityResult,
  FinanceResult,
  FeasibilityCategoryAssessment,
  FeasibilityStatus,
} from '@/types/clinic';

import { buildClinicPayroll } from '@/data/clinicPayroll';

export function calculateFinance(
  params: SimulationParams,
  sim: SimulationResult
): FinanceResult {
  const monthlyVisits = sim.completed * params.operatingDaysPerMonth;
  const monthlyRevenueIdr = monthlyVisits * params.revenuePerVisitIdr;
  const monthlyVariableCostIdr = monthlyVisits * params.variableCostPerVisitIdr;
  const monthlyFixedCostIdr = Math.max(0, params.fixedNonPayrollCostIdr) + buildClinicPayroll(params).payrollIdr;
  const monthlyOperatingBalanceIdr =
    monthlyRevenueIdr - monthlyVariableCostIdr - monthlyFixedCostIdr;

  const contributionMargin = params.revenuePerVisitIdr - params.variableCostPerVisitIdr;
  const breakEvenVisitsPerMonth =
    contributionMargin > 0
      ? Math.ceil(monthlyFixedCostIdr / contributionMargin)
      : Number.POSITIVE_INFINITY;

  const projections = Array.from({ length: 5 }, (_, idx) => {
    const year = idx + 1;
    const annualRevenueIdr = monthlyRevenueIdr * 12;
    const annualCostIdr = (monthlyVariableCostIdr + monthlyFixedCostIdr) * 12;
    const cumulativeCashIdr =
      year * 12 * monthlyOperatingBalanceIdr - params.initialCapexIdr;
    return {
      year,
      annualRevenueIdr,
      annualCostIdr,
      cumulativeCashIdr,
    };
  });

  return {
    monthlyVisits,
    monthlyRevenueIdr,
    monthlyVariableCostIdr,
    monthlyFixedCostIdr,
    monthlyOperatingBalanceIdr,
    breakEvenVisitsPerMonth,
    projections,
  };
}

/**
 * Evaluates all 6 required academic feasibility categories honestly without forcing a favorable conclusion.
 */
export function evaluateFeasibility(
  params: SimulationParams,
  sim: SimulationResult,
  air: AirQualityResult,
  finance: FinanceResult
): FeasibilityCategoryAssessment[] {
  const serviceRatio =
    params.arrivals > 0 ? (sim.completed + sim.referrals) / params.arrivals : 1;

  const servicesStatus: FeasibilityStatus =
    serviceRatio >= 0.9 && !sim.bottlenecks.equipmentConstrained
      ? 'meets_simulation'
      : serviceRatio >= 0.7
      ? 'requires_revision'
      : 'not_met';

  const techStatus: FeasibilityStatus =
    !params.equipmentAvailable || !params.powerAvailable
      ? 'not_met'
      : air.sixHourIndoorPm25 <= 35 && params.filtrationPerformance >= 60
      ? 'requires_validation'
      : 'requires_revision';

  const hrStatus: FeasibilityStatus =
    params.doctors === 0 || params.nurses === 0
      ? 'not_met'
      : sim.bottlenecks.roomConstrained || sim.bottlenecks.doctorConstrained || sim.bottlenecks.nurseConstrained
      ? 'requires_revision'
      : 'meets_simulation';

  const econStatus: FeasibilityStatus =
    finance.monthlyOperatingBalanceIdr >= 0
      ? 'requires_validation'
      : finance.monthlyOperatingBalanceIdr > -15000000
      ? 'requires_revision'
      : 'not_met';

  return [
    {
      id: 'land',
      title: { id: 'Lahan dan Lokasi', en: 'Land and Location' },
      status: 'requires_validation',
      summary: {
        id: 'Titik acuan Desa Pangkalan Panduk terverifikasi, namun persil lahan dan survei akses belum tersedia',
        en: 'Pangkalan Panduk Village reference anchor is verified, while land parcel and access survey remain pending',
      },
      supportedFinding: {
        id: 'Jarak nominal sekitar 37 km ke Puskesmas Kerumutan dan luas desa 75,72 km persegi mendukung urgensi kajian aksesibilitas',
        en: 'Roughly 37 km distance to Puskesmas Kerumutan and 75.72 sq km village area support studying access gaps',
      },
      unresolvedRequirement: {
        id: 'Verifikasi legalitas persil, survei topografi gambut, batas resmi BIG, dan waktu tempuh ambulans aktual',
        en: 'Land title verification, peatland geotechnical survey, official BIG boundaries, and actual ambulance travel time',
      },
      evidence: 'requires_verification',
    },
    {
      id: 'services',
      title: { id: 'Layanan Klinis', en: 'Clinical Services' },
      status: servicesStatus,
      summary: {
        id:
          servicesStatus === 'meets_simulation'
            ? 'Skenario simulasi melayani mayoritas permintaan harian dengan antrean terkendali'
            : 'Kapasitas layanan atau ketersediaan peralatan belum mencukupi permintaan pada skenario ini',
        en:
          servicesStatus === 'meets_simulation'
            ? 'Simulation scenario serves most daily demand with manageable queues'
            : 'Service capacity or equipment availability is insufficient for demand under this scenario',
      },
      supportedFinding: {
        id: `Tercatat ${sim.completed} kunjungan selesai dan ${sim.referrals} rujukan dari ${params.arrivals} kedatangan simulasi`,
        en: `Recorded ${sim.completed} completed visits and ${sim.referrals} referrals out of ${params.arrivals} simulated arrivals`,
      },
      unresolvedRequirement: {
        id: 'Validasi epidemiologi lokal ISPA saat karhutla dan verifikasi protokol rujukan ke RSUD Selasih',
        en: 'Local respiratory morbidity validation during wildfire seasons and verified referral protocol to RSUD Selasih',
      },
      evidence: 'simulation_result',
    },
    {
      id: 'technology',
      title: { id: 'Teknologi dan Infrastruktur', en: 'Technology and Infrastructure' },
      status: techStatus,
      summary: {
        id:
          !params.powerAvailable
            ? 'Gangguan listrik menghentikan filtrasi udara dan menurunkan kontinuitas layanan'
            : `Estimasi PM2.5 dalam ruang 6 jam sebesar ${air.sixHourIndoorPm25} mikrogram per m kubik`,
        en:
          !params.powerAvailable
            ? 'Electrical outage halts air filtration and degrades service continuity'
            : `Estimated 6 hour indoor PM2.5 is ${air.sixHourIndoorPm25} micrograms per cubic meter`,
      },
      supportedFinding: {
        id: 'Model kesetimbangan massa menunjukkan filtrasi aktif dan daya cadangan secara konsisten menekan paparan partikulat dalam ruang',
        en: 'Mass balance modeling shows active filtration and backup power consistently reduce indoor particulate exposure',
      },
      unresolvedRequirement: {
        id: 'Kajian HVAC rinci, uji kebocoran selubung bangunan, penawaran alat medis, dan kontrak limbah B3 berizin',
        en: 'Detailed HVAC engineering, building envelope leakage test, medical equipment quotations, and licensed medical waste contract',
      },
      evidence: 'analytical',
    },
    {
      id: 'hr',
      title: { id: 'Sumber Daya Manusia', en: 'Human Resources' },
      status: hrStatus,
      summary: {
        id:
          hrStatus === 'meets_simulation'
            ? 'Komposisi dokter dan perawat seimbang dengan ruang konsultasi yang tersedia'
            : 'Terdapat kendala rasio dokter, perawat, atau kecocokan terhadap ruang konsultasi',
        en:
          hrStatus === 'meets_simulation'
            ? 'Doctor and nurse staffing aligns with available consultation rooms'
            : 'Staffing ratio or consultation room alignment constraint detected',
      },
      supportedFinding: {
        id: `${params.doctors} dokter aktif dan ${params.nurses} perawat pada ${sim.activeConsultRooms} ruang konsultasi aktif`,
        en: `${params.doctors} active doctors and ${params.nurses} nurses across ${sim.activeConsultRooms} active consultation rooms`,
      },
      unresolvedRequirement: {
        id: 'Kajian retensi tenaga kesehatan di wilayah pedesaan, jadwal shift, serta peran farmasi dan analis laboratorium',
        en: 'Rural healthcare staff retention plan, shift scheduling, and pharmacy or laboratory personnel requirements',
      },
      evidence: 'planning_assumption',
    },
    {
      id: 'regulations',
      title: { id: 'Regulasi dan Perizinan', en: 'Regulations and Licensing' },
      status: 'requires_validation',
      summary: {
        id: 'Mengacu Permenkes 11 Tahun 2025 secara konseptual dan belum melalui audit kepatuhan pasal per pasal',
        en: 'Conceptually references Permenkes 11 of 2025 without clause by clause compliance audit',
      },
      supportedFinding: {
        id: 'Zonasi ruang pendaftaran, triase, konsultasi, tindakan, sterilisasi, dan limbah medis telah dipetakan sejak tahap awal',
        en: 'Zoning for reception, triage, consultation, treatment, sterilization, and medical waste is mapped early',
      },
      unresolvedRequirement: {
        id: 'Persetujuan bangunan gedung, izin operasional klinik pratama, pemisahan ruang laktasi serta farmasi, dan akreditasi',
        en: 'Building permit, primary clinic operating license, dedicated lactation and pharmacy rooms, and accreditation review',
      },
      evidence: 'requires_verification',
    },
    {
      id: 'economics',
      title: { id: 'Perhitungan Ekonomi', en: 'Economic Calculation' },
      status: econStatus,
      summary: {
        id:
          finance.monthlyOperatingBalanceIdr >= 0
            ? 'Saldo operasional bulanan positif pada asumsi ilustratif namun memerlukan validasi tarif dan pasar'
            : 'Saldo operasional bulanan defisit pada skenario ini sehingga memerlukan revisi struktur biaya atau volume layanan',
        en:
          finance.monthlyOperatingBalanceIdr >= 0
            ? 'Monthly operating balance is positive under illustrative assumptions but requires tariff and demand validation'
            : 'Monthly operating balance is in deficit under this scenario requiring cost or volume revision',
      },
      supportedFinding: {
        id: `Titik impas operasional sebesar ${finance.breakEvenVisitsPerMonth} kunjungan selesai per bulan dibanding capaian ${finance.monthlyVisits} kunjungan per bulan`,
        en: `Operating break even is ${finance.breakEvenVisitsPerMonth} completed visits per month versus ${finance.monthlyVisits} visits per month`,
      },
      unresolvedRequirement: {
        id: 'RAB konstruksi terverifikasi, kepastian kepesertaan BPJS, skema subsidi atau CSR, serta analisis arus kas terdiskonto',
        en: 'Verified construction cost bill, confirmed BPJS participation, subsidy or CSR structure, and discounted investment analysis',
      },
      evidence: 'analytical',
    },
  ];
}
