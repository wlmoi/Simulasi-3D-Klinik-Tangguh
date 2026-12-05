export type Language = 'id' | 'en';

export type AppModule =
  | 'lokasi'
  | 'model3d'
  | 'alur'
  | 'teknologi'
  | 'simulasi'
  | 'kelayakan';

export type ViewingMode =
  | 'exterior'
  | 'cutaway'
  | 'floorplan'
  | 'walkthrough'
  | 'exploded'
  | 'engineering';

export type EngineeringLayer =
  | 'equipment'
  | 'filtration'
  | 'electrical'
  | 'backup'
  | 'water'
  | 'sanitation'
  | 'waste'
  | 'zoning';

export type GeoLayerId =
  | 'boundaries'
  | 'population'
  | 'facilities'
  | 'transport'
  | 'accessibility'
  | 'karhutla'
  | 'monitoring'
  | 'candidate';

export type EvidenceCategory =
  | 'verified_public'
  | 'literature'
  | 'planning_assumption'
  | 'analytical'
  | 'simulation_result'
  | 'requires_verification';

export type FeasibilityStatus =
  | 'meets_simulation'
  | 'requires_validation'
  | 'requires_revision'
  | 'not_met';

export type RoomZone = 'public' | 'clinical' | 'resilience' | 'support' | 'utility';

export interface BilingualText {
  id: string;
  en: string;
}

export interface RoomSpec {
  id: string;
  name: BilingualText;
  shortName: BilingualText;
  functionSummary: BilingualText;
  technicalDetails: BilingualText;
  zone: RoomZone;
  x: number;
  z: number;
  w: number;
  d: number;
  door: [number, number];
  doorWidth: number;
  doorOrientation: 'horizontal' | 'vertical';
  floorColor: string;
  accentColor: string;
  staffCapacity: number;
  patientCapacity: number;
  isResilienceFeature?: boolean;
  regulationNote: BilingualText;
}

export interface EquipmentSpec {
  id: string;
  roomId: string;
  name: BilingualText;
  category: EngineeringLayer;
  clinicalFunction: BilingualText;
  position: [number, number, number];
  backupSupported: boolean;
  procurementNote: BilingualText;
  maintenanceNote: BilingualText;
  calibrationNote: BilingualText;
  replacementYears: number;
  estimatedCostIdr: number;
  evidence: EvidenceCategory;
}

export interface GeoStop {
  id: string;
  level: BilingualText;
  name: BilingualText;
  subtitle: BilingualText;
  center: [number, number]; // [lng, lat]
  zoom: number;
  pitch: number;
  bearing: number;
  evidence: EvidenceCategory;
  sourceNote: BilingualText;
}

export interface HealthcareFacility {
  id: string;
  name: string;
  type: BilingualText;
  coordinates: [number, number]; // [lng, lat]
  coordinateVerified: boolean;
  address: string;
  distanceNote: BilingualText;
  serviceGapNote: BilingualText;
  source: string;
  evidence: EvidenceCategory;
}

export interface GeoLayerMeta {
  id: GeoLayerId;
  name: BilingualText;
  description: BilingualText;
  evidence: EvidenceCategory;
  source: string;
  hasVerifiedGeometry: boolean;
  verificationNotice: BilingualText;
}

export interface SimulationParams {
  arrivals: number;
  doctors: number;
  nurses: number;
  rooms: number;
  consultMinutes: number;
  triageMinutes: number;
  operatingHours: number;
  equipmentAvailable: boolean;
  respiratoryPercent: number;
  outdoorPm25: number;
  filtrationPerformance: number;
  powerAvailable: boolean;
  roomVolumeM3: number;
  airExchangeAch: number;
  nominalCadrAch: number;
  operatingDaysPerMonth: number;
  revenuePerVisitIdr: number;
  variableCostPerVisitIdr: number;
  fixedNonPayrollCostIdr: number;
  initialCapexIdr: number;
}

export type PatientState =
  | 'arrival'
  | 'registration'
  | 'waiting'
  | 'triage'
  | 'consult'
  | 'treat'
  | 'completion'
  | 'referral';

export interface PatientStep {
  state: PatientState;
  startMin: number;
  endMin: number;
  roomId: string;
  resourceIndex?: number;
}

export interface SimulatedPatient {
  id: number;
  arrivalMin: number;
  isRespiratory: boolean;
  isDental?: boolean;
  steps: PatientStep[];
  totalWaitMin: number;
  finalOutcome: 'completion' | 'referral' | 'unserved';
  unservedReason?: 'no_staff' | 'no_room' | 'no_equipment' | 'closing_time';
  endMin: number;
}

export interface SimulationEvent {
  patientId: number;
  state: PatientState;
  timeMin: number;
  roomId: string;
}

export interface SimulationResult {
  patients: SimulatedPatient[];
  events: SimulationEvent[];
  completed: number;
  referrals: number;
  remaining: number;
  meanWaitMin: number;
  maxQueueLength: number;
  theoreticalCapacity: number;
  horizonMin: number;
  activeConsultRooms: number;
  bottlenecks: {
    roomConstrained: boolean;
    doctorConstrained: boolean;
    nurseConstrained: boolean;
    equipmentConstrained: boolean;
    demandExceedsCapacity: boolean;
  };
}

export interface AirQualityPoint {
  hour: number;
  outdoorPm25: number;
  indoorPm25: number;
}

export interface AirQualityResult {
  series: AirQualityPoint[];
  sixHourIndoorPm25: number;
  equilibriumPm25: number;
  effectiveRemovalAch: number;
  reductionPercent: number;
}

export interface FinanceYearProjection {
  year: number;
  annualRevenueIdr: number;
  annualCostIdr: number;
  cumulativeCashIdr: number;
}

export interface FinanceResult {
  monthlyVisits: number;
  monthlyRevenueIdr: number;
  monthlyVariableCostIdr: number;
  monthlyFixedCostIdr: number;
  monthlyOperatingBalanceIdr: number;
  breakEvenVisitsPerMonth: number;
  projections: FinanceYearProjection[];
}

export interface FeasibilityCategoryAssessment {
  id: 'land' | 'services' | 'technology' | 'hr' | 'regulations' | 'economics';
  title: BilingualText;
  status: FeasibilityStatus;
  summary: BilingualText;
  supportedFinding: BilingualText;
  unresolvedRequirement: BilingualText;
  evidence: EvidenceCategory;
}

export interface InspectableObject {
  kind: 'room' | 'equipment' | 'staff' | 'patient' | 'facility';
  id: string;
  title: BilingualText;
  metricValue: string;
  metricLabel: BilingualText;
  summary: BilingualText;
  details: BilingualText[];
  evidence?: EvidenceCategory;
  focusPosition?: [number, number, number];
}

export interface TourChapter {
  index: number;
  id: string;
  startSec: number;
  durationSec: number;
  module: AppModule;
  viewingMode?: ViewingMode;
  geoStopId?: string;
  scenarioPreset?: 'normal' | 'karhutla' | 'filter_loss' | 'power_outage';
  engineeringLayer?: EngineeringLayer | null;
  title: BilingualText;
  headline: BilingualText;
  subtitle: BilingualText;
  narration: BilingualText;
  metricValue?: string;
  metricLabel?: BilingualText;
  assumptionBadge?: BilingualText;
}
