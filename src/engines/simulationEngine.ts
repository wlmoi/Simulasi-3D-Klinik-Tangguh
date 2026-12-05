import type {
  SimulationParams,
  SimulationResult,
  SimulatedPatient,
  SimulationEvent,
  PatientState,
} from '@/types/clinic';
import { CLINIC_ROOMS, getRoomById, getRoomCenter } from '@/data/clinicLayout';
import { allowsPatientWalkSegment, planClinicWalk, type WalkPoint } from './clinicWalkRoutes';
import { INDOOR_SEATS, INDOOR_STANDING, SHELTERED_COMPANIONS, seatForPatient, type WaitSeat } from '@/data/waitingSeats';

export const DEFAULT_SIMULATION_PARAMS: SimulationParams = {
  arrivals: 25,
  doctors: 2,
  nurses: 2,
  rooms: 2,
  consultMinutes: 15,
  triageMinutes: 5,
  operatingHours: 6,
  equipmentAvailable: true,
  respiratoryPercent: 20,
  outdoorPm25: 20,
  filtrationPerformance: 80,
  powerAvailable: true,
  roomVolumeM3: 48,
  airExchangeAch: 0.5,
  nominalCadrAch: 3.0,
  operatingDaysPerMonth: 20,
  revenuePerVisitIdr: 320000,
  variableCostPerVisitIdr: 110000,
  fixedNonPayrollCostIdr: 10000000,
  initialCapexIdr: 680000000,
};

export const SCENARIO_PRESETS = {
  normal: {
    arrivals: 25,
    respiratoryPercent: 20,
    outdoorPm25: 20,
    filtrationPerformance: 80,
    powerAvailable: true,
  },
  karhutla: {
    arrivals: 45,
    respiratoryPercent: 60,
    outdoorPm25: 180,
    filtrationPerformance: 80,
    powerAvailable: true,
  },
  filter_loss: {
    arrivals: 45,
    respiratoryPercent: 60,
    outdoorPm25: 180,
    filtrationPerformance: 25,
    powerAvailable: true,
  },
  power_outage: {
    arrivals: 45,
    respiratoryPercent: 60,
    outdoorPm25: 180,
    filtrationPerformance: 80,
    powerAvailable: false,
  },
} as const;

interface Job {
  patient: SimulatedPatient;
  readyMin: number;
  stage: 'registration' | 'triage' | 'consult' | 'treat';
}

/**
 * Deterministic discrete-event simulation engine independent of the 3D render loop.
 * - Registration: 1 desk (3 min)
 * - Triage and Treatment: shared nurse pool (config.nurses)
 * - Consultation: one general slot and one optional dedicated dental slot.
 * - One patient at a time in the modeled triage and treatment rooms.
 * - Consultation effective duration = consultMinutes / 0.8 (80% productive consultation time)
 * - Treatment duration = 12 min (planning assumption)
 * - Every patient is accounted for: completed + referrals + remaining === arrivals.
 */
export function simulateClinic(params: SimulationParams): SimulationResult {
  const horizonMin = Math.max(60, Math.round(params.operatingHours * 60));
  const arrivals = Math.max(0, Math.round(params.arrivals));
  const activeConsultRooms = Math.max(0, Math.min(params.doctors, params.rooms, 2));
  // Two staffed nurse stations are represented; additional roster members are off-station.
  const nurseCount = Math.max(0, Math.min(2,Math.round(params.nurses)));

  const registrationPool = [0];
  const nursePool = Array<number>(nurseCount).fill(0);
  const nurseLastRoom: Array<"triage" | "treat"> = ["triage","treat"];
  const consultPool = Array<number>(activeConsultRooms).fill(0);
  const roomFree = { triage: 0, treat: 0 };

  const patients: SimulatedPatient[] = [];
  const events: SimulationEvent[] = [];
  const jobs: Job[] = [];

  const recordStep = (
    p: SimulatedPatient,
    state: PatientState,
    startMin: number,
    endMin: number,
    roomId: string,
    resourceIndex?: number
  ) => {
    p.steps.push({ state, startMin, endMin, roomId, resourceIndex });
    events.push({ patientId: p.id, state, timeMin: startMin, roomId });
  };

  for (let i = 0; i < arrivals; i++) {
    const arrivalMin = Math.floor(
      ((i + 0.35 + ((i * 17) % 11) / 25) * horizonMin) / Math.max(1, arrivals)
    );
    const isRespiratory = (i * 37) % 100 < params.respiratoryPercent;
    const patient: SimulatedPatient = {
      id: i,
      arrivalMin,
      isRespiratory,
      isDental: !isRespiratory && i % 5 === 2, // Synthetic dental demand, not field prevalence.
      steps: [],
      totalWaitMin: 0,
      finalOutcome: 'unserved',
      endMin: horizonMin,
    };
    patients.push(patient);
    recordStep(patient, 'arrival', arrivalMin, arrivalMin + 0.5, 'entry');
    jobs.push({ patient, readyMin: arrivalMin + .5, stage: 'registration' });
  }

  while (jobs.length > 0) {
    jobs.sort((a, b) => a.readyMin - b.readyMin || a.patient.id - b.patient.id);
    const job = jobs.shift()!;
    const { patient, readyMin, stage } = job;

    let pool: number[];
    let durationMin: number;
    let roomId: string;

    if (stage === 'registration') {
      pool = registrationPool;
      durationMin = 3;
      roomId = 'wait';
    } else if (stage === 'triage') {
      pool = nursePool;
      durationMin = Math.max(1, params.triageMinutes);
      roomId = 'triage';
    } else if (stage === 'consult') {
      pool = consultPool;
      durationMin = Math.max(1, params.consultMinutes) / 0.8;
      roomId = patient.isDental ? 'consult2' : 'consult1';
    } else {
      pool = nursePool;
      durationMin = 12;
      roomId = 'treat';
    }

    if (stage === 'treat' && !params.equipmentAvailable) {
      recordStep(patient, 'waiting', readyMin, horizonMin, 'wait');
      patient.finalOutcome = 'unserved';
      patient.unservedReason = 'no_equipment';
      patient.endMin = horizonMin;
      continue;
    }

    const dentalUnavailable = stage === "consult" && Boolean(patient.isDental) && activeConsultRooms < 2;
    if (pool.length === 0 || dentalUnavailable) {
      recordStep(patient, 'waiting', readyMin, horizonMin, 'wait');
      patient.finalOutcome = 'unserved';
      patient.unservedReason =
        stage === 'consult' && (params.rooms === 0 || (dentalUnavailable && params.rooms < 2)) ? 'no_room' : 'no_staff';
      patient.endMin = horizonMin;
      continue;
    }

    let chosenIdx = 0;
    let earliest = pool[0];
    for (let idx = 1; idx < pool.length; idx++) {
      if (pool[idx] < earliest) {
        earliest = pool[idx];
        chosenIdx = idx;
      }
    }

    if (stage === 'consult') {
      chosenIdx = patient.isDental ? 1 : 0;
      earliest = consultPool[chosenIdx];
    }

    if (stage === "triage" || stage === "treat") {
      // Block a nurse who needs to change rooms for the time needed to walk the central hallway.
      const available = (idx: number) => pool[idx] + (nurseLastRoom[idx] === stage ? 0 : 4.5);
      chosenIdx = 0;
      earliest = available(0);
      for (let idx = 1; idx < pool.length; idx++) {
        if (available(idx) < earliest) { chosenIdx = idx; earliest = available(idx); }
      }
    }
    const roomAvailableAt = stage === "triage" || stage === "treat" ? roomFree[stage] : 0;
    const startMin = Math.max(readyMin, earliest, roomAvailableAt);
    if (startMin > readyMin) {
      recordStep(patient, 'waiting', readyMin, startMin, 'wait');
    }

    if (startMin + durationMin > horizonMin) {
      recordStep(patient, 'waiting', startMin, horizonMin, 'wait');
      patient.finalOutcome = 'unserved';
      patient.unservedReason = 'closing_time';
      patient.endMin = horizonMin;
      continue;
    }

    patient.totalWaitMin += startMin - readyMin;
    const endMin = startMin + durationMin;
    recordStep(patient, stage, startMin, endMin, roomId, chosenIdx);
    pool[chosenIdx] = endMin;
    if (stage === "triage" || stage === "treat") {
      roomFree[stage] = endMin;
      nurseLastRoom[chosenIdx] = stage;
    }

    if (stage === 'registration') {
      jobs.push({ patient, readyMin: endMin, stage: 'triage' });
    } else if (stage === 'triage') {
      jobs.push({ patient, readyMin: endMin, stage: 'consult' });
    } else if (stage === 'consult' && patient.isRespiratory && patient.id % 3 === 0) {
      jobs.push({ patient, readyMin: endMin, stage: 'treat' });
    } else {
      const outcome: 'completion' | 'referral' =
        stage === 'treat' && patient.id % 2 === 0 ? 'referral' : 'completion';
      recordStep(patient, outcome, endMin, endMin + 1, 'exit');
      patient.finalOutcome = outcome;
      patient.endMin = endMin;
    }
  }

  events.sort((a, b) => a.timeMin - b.timeMin || a.patientId - b.patientId);

  const completed = patients.filter((p) => p.finalOutcome === 'completion').length;
  const referrals = patients.filter((p) => p.finalOutcome === 'referral').length;
  const remaining = arrivals - completed - referrals;
  const resolved = patients.filter((p) => p.finalOutcome !== 'unserved');
  const meanWaitMin =
    resolved.length > 0
      ? resolved.reduce((acc, p) => acc + p.totalWaitMin, 0) / resolved.length
      : 0;

  // Compute maximum simultaneous waiting queue across 5-minute samples
  let maxQueueLength = 0;
  for (let t = 0; t <= horizonMin; t += 5) {
    let waitingNow = 0;
    for (const p of patients) {
      const active = p.steps.find((s) => t >= s.startMin && t < s.endMin);
      if (active && active.state === 'waiting') waitingNow++;
    }
    if (waitingNow > maxQueueLength) maxQueueLength = waitingNow;
  }

  const theoreticalCapacity =
    (activeConsultRooms * params.operatingHours * 60 * 0.8) /
    Math.max(1, params.consultMinutes);

  return {
    patients,
    events,
    completed,
    referrals,
    remaining,
    meanWaitMin,
    maxQueueLength,
    theoreticalCapacity,
    horizonMin,
    activeConsultRooms,
    bottlenecks: {
      roomConstrained: params.doctors > params.rooms || params.rooms === 0,
      doctorConstrained: params.doctors === 0 || (remaining > 0 && params.doctors <= params.rooms),
      nurseConstrained: params.nurses === 0 || (remaining > 0 && params.nurses < 2),
      equipmentConstrained: !params.equipmentAvailable,
      demandExceedsCapacity: arrivals > theoreticalCapacity || remaining > 0,
    },
  };
}

export type CareRoom = 'triage' | 'consult1' | 'consult2' | 'treat';
export type VisualEncounter = { room: CareRoom; resource: number; x: number; z: number };
export const CARE_PATIENT_STATIONS = {
  triage: [11.40,2.22],
  consult1: [1.45,7.97],
  consult2: [5.43,8.10],
  treat: [9.73,8.27],
} as const;

export function atEncounter(encounter: VisualEncounter | undefined, x: number, z: number, tolerance = .1): boolean {
  return Boolean(encounter && Math.hypot(encounter.x-x,encounter.z-z) <= tolerance);
}

export type ToiletHelper = 'cleaner' | 'security';
export interface ToiletJourney {
  helper: ToiletHelper;
  phase: 'approach' | 'ask' | 'toilet' | 'return';
  x: number;
  z: number;
  seat?: WaitSeat;
}

// Distinct staff and patient stops on the public side of the reception counter.
export const TOILET_JOURNEY_STOPS: Record<ToiletHelper, { staff: WalkPoint; patient: WalkPoint }> = {
  cleaner: { staff: [7.15, 5.42], patient: [7.15, 4.70] },
  security: { staff: [3.95, .74], patient: [4.52, .98] },
};
const TOILET_STOP: WalkPoint = [9.5, 1.65];

export interface PatientVisualSnapshot {
  patientId: number;
  state: PatientState;
  roomId: string;
  x: number;
  z: number;
  isRespiratory: boolean;
  isWaiting: boolean;
  usingToilet?: boolean;
  toiletJourney?: ToiletJourney;
  encounter?: VisualEncounter;
  queueSlot?: number;
  seat?: WaitSeat;
  waitingTarget?: { x: number; z: number; seat?: WaitSeat };
  waitingBeyondVisualCapacity?: boolean;
}

/**
 * Light corner-fillet smoothing (keeps exact start, end, and doorway clearance while rounding sharp 90-deg turns)
 */

function interpolatePolyline(rawPoints: Array<[number, number]>, rawT: number): [number, number] {
  const points = rawPoints; // Preserve exact doorway waypoints.
  if (points.length === 0) return [3.0, 1.5];
  if (points.length === 1 || rawT <= 0) return points[0];
  if (rawT >= 1) return points[points.length - 1];

  // Smoothstep ease-in-out for natural human acceleration & deceleration
  const t = rawT * rawT * (3 - 2 * rawT);

  const segLens: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const len = Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    segLens.push(len);
    totalLen += len;
  }
  if (totalLen < 0.001) return points[points.length - 1];

  let targetDist = t * totalLen;
  for (let i = 0; i < segLens.length; i++) {
    if (targetDist <= segLens[i] || i === segLens.length - 1) {
      const localT = segLens[i] > 0.0001 ? Math.min(1, targetDist / segLens[i]) : 1;
      return [
        points[i][0] + (points[i + 1][0] - points[i][0]) * localT,
        points[i][1] + (points[i + 1][1] - points[i][1]) * localT,
      ];
    }
    targetDist -= segLens[i];
  }
  return points[points.length - 1];
}

function getUnobstructedRoomSpot(
  roomId: string,
  state: PatientState,
  _isRespiratory: boolean,
  waitSlot: number
): [number, number] {
  if (roomId === 'entry') return [3.0, -3.4];
  if (roomId === 'exit') {
    return [3.0, -3.2]; // The model has no opening through the rear wall.
  }
  if (roomId === 'wc') return [9.5, 1.65];
  if (state === 'registration') {
    // Stand neatly in front of the Reception & Finance Counter (counter at x=6.65, z=2.25 facing entrance door)
    return [6.55, 1.45];
  }
  if (state === 'waiting') {
    const seat = seatForPatient(waitSlot);
    if (seat) return [seat.x,seat.z];
    // Overflow is counted, never wrapped onto occupied marks.
    return INDOOR_STANDING[waitSlot - INDOOR_SEATS.length] ?? [5.28, 3.22];
  }
  if (roomId in CARE_PATIENT_STATIONS) return [...CARE_PATIENT_STATIONS[roomId as CareRoom]];
  const room = getRoomById(roomId);
  return room ? getRoomCenter(room) : [3.0, 1.5];
}


/**
 * Returns deterministic, corner-smoothed walkable positions for all active patients at simulation time t (minutes).
 * Strictly follows door thresholds and central corridor spine (z = 5.0), including realistic visits to Accessible Toilet (wc).
 */
type QueueEvent = { time: number; id: number; entering: boolean };
const queueEventCache = new WeakMap<SimulationResult, QueueEvent[]>();
function getWaitingSlots(result: SimulationResult, timeMin: number, firstSeat: number) {
  let events = queueEventCache.get(result);
  if (!events) {
    events = result.patients.flatMap(p => {
      const intervals: { start: number; end: number }[] = [];
      for (const step of p.steps) {
        if (step.state !== 'waiting' || step.endMin <= step.startMin) continue;
        const previous = intervals.at(-1);
        if (previous && previous.end === step.startMin) previous.end = step.endMin;
        else intervals.push({ start: step.startMin, end: step.endMin });
      }
      return intervals.flatMap(({ start, end }) => [
        { time: start, id: p.id, entering: true },
        { time: end, id: p.id, entering: false },
      ]);
    }).sort((a, b) => a.time - b.time || Number(a.entering) - Number(b.entering) || a.id - b.id);
    queueEventCache.set(result, events);
  }
  // Set insertion order preserves FIFO. Keep existing seats and standing
  // marks until their owner leaves or moves from standing into a freed seat.
  const queue = new Set<number>();
  const slots = new Map<number, number>();
  const limit = INDOOR_SEATS.length + INDOOR_STANDING.length;
  for (let n = 0; n < events.length && events[n].time <= timeMin;) {
    const eventTime = events[n].time;
    while (n < events.length && events[n].time === eventTime) {
      const e = events[n++];
      if (e.entering) queue.add(e.id);
      else { queue.delete(e.id); slots.delete(e.id); }
    }
    const assigned = new Set(slots.values());
    for (const id of queue) {
      const old = slots.get(id);
      if (old !== undefined && old < INDOOR_SEATS.length) continue;
      for (let slot = firstSeat; slot < (old === undefined ? limit : INDOOR_SEATS.length); slot++) {
        if (assigned.has(slot)) continue;
        if (old !== undefined) assigned.delete(old);
        slots.set(id, slot);
        assigned.add(slot);
        break;
      }
    }
  }
  return slots;
}

interface ScheduledToiletJourney {
  patientId: number;
  helper: ToiletHelper;
  start: number;
  approachEnd: number;
  askEnd: number;
  toiletEnd: number;
  end: number;
  seat: WaitSeat;
  approach: WalkPoint[];
  toToilet: WalkPoint[];
  back: WalkPoint[];
  toiletWalkMinutes: number;
}
const toiletJourneyCache = new WeakMap<SimulationResult, Map<number, ScheduledToiletJourney[]>>();

function compactWalk(start: WalkPoint, end: WalkPoint) {
  const full = planClinicWalk(start,end);
  const compact = [full[0]];
  let current = 0;
  while (current < full.length - 1) {
    let next = full.length - 1;
    while (next > current + 1 && !allowsPatientWalkSegment(full[current], full[next])) next--;
    compact.push(full[next]);
    current = next;
  }
  return compact;
}

function walkMinutes(points: WalkPoint[]) {
  const length = points.reduce((travel, point, i) =>
    i === 0 ? 0 : travel + Math.hypot(point[0] - points[i - 1][0], point[1] - points[i - 1][1]), 0);
  // Reserve travel and settling time on the 0.84 simulated minute/second playback clock.
  return length / 1.95 + .58;
}

function getScheduledToiletJourneys(result: SimulationResult, firstSeat: number): ScheduledToiletJourney[] {
  let byMode = toiletJourneyCache.get(result);
  if (!byMode) {
    byMode = new Map();
    toiletJourneyCache.set(result, byMode);
  }
  const cached = byMode.get(firstSeat);
  if (cached) return cached;
  const journeys: ScheduledToiletJourney[] = [];
  const served = new Set<number>();
  const candidates = result.patients.flatMap(p => p.steps
    .filter(step => step.state === 'waiting' && step.endMin - step.startMin >= 10)
    .map(step => ({ patientId: p.id, start: step.startMin + 2.85, careTime: step.endMin })))
    .sort((a,b) => a.start - b.start || a.patientId - b.patientId);
  for (const candidate of candidates) {
    const previous = journeys.at(-1);
    if (served.has(candidate.patientId) || (previous && previous.end + 10 > candidate.start)) continue;
    const slot = getWaitingSlots(result, candidate.start, firstSeat).get(candidate.patientId);
    const seat = slot === undefined ? undefined : seatForPatient(slot);
    if (!seat) continue;
    const seatPoint: WalkPoint = [seat.x, seat.z];
    const helper: ToiletHelper = journeys.length % 2 === 0 ? 'cleaner' : 'security';
    const meeting = TOILET_JOURNEY_STOPS[helper].patient;
    const approach = compactWalk(seatPoint, meeting);
    const toToilet = compactWalk(meeting, TOILET_STOP);
    const back = compactWalk(TOILET_STOP, seatPoint);
    const approachEnd = candidate.start + Math.max(helper === 'cleaner' ? 3.85 : 4.4, walkMinutes(approach));
    const askEnd = approachEnd + 1.85;
    const toiletWalkMinutes = walkMinutes(toToilet);
    const toiletEnd = askEnd + toiletWalkMinutes + 1.2;
    const end = toiletEnd + walkMinutes(back);
    if (end + .9 >= candidate.careTime || end >= result.horizonMin) continue;
    served.add(candidate.patientId);
    journeys.push({
      patientId: candidate.patientId, helper, start: candidate.start, approachEnd, askEnd, toiletEnd,
      end, seat, approach, toToilet, back, toiletWalkMinutes,
    });
  }
  byMode.set(firstSeat, journeys);
  return journeys;
}

export function getPatientPositionsAtTime(
  result: SimulationResult,
  timeMin: number,
  shelterVisitors = false
): PatientVisualSnapshot[] {
  const snapshots: PatientVisualSnapshot[] = [];
  const firstSeat = shelterVisitors ? SHELTERED_COMPANIONS : 0;
  const waitSlots = getWaitingSlots(result, Math.min(timeMin, result.horizonMin - 1e-5), firstSeat);
  const activeToilet = getScheduledToiletJourneys(result, firstSeat).find(j => timeMin >= j.start && timeMin < j.end);

  for (const p of result.patients) {
    if (timeMin < p.arrivalMin) continue;
    const lastStep = p.steps[p.steps.length - 1];
    if (!lastStep) continue;
    if (p.finalOutcome !== 'unserved' && timeMin > p.endMin + 3.2) continue;

    const stepIdx = p.steps.findIndex((s) => timeMin >= s.startMin && timeMin < s.endMin);
    const step = stepIdx >= 0 ? p.steps[stepIdx] : lastStep;
    const prevStep = stepIdx > 0 ? p.steps[stepIdx - 1] : null;

    const waitingSlot = step.state === 'waiting' ? waitSlots.get(p.id) : undefined;
    const assignedWaitSlot = waitingSlot ?? INDOOR_SEATS.length + INDOOR_STANDING.length;
    const seat = waitingSlot !== undefined ? seatForPatient(waitingSlot) : undefined;
    const targetPt = getUnobstructedRoomSpot(
      step.roomId,
      step.state,
      p.isRespiratory,
      assignedWaitSlot
    );

    let x = targetPt[0];
    let z = targetPt[1];
    let effectiveRoomId = step.roomId;
    let usingToilet = false;

    let toiletJourney: ToiletJourney | undefined;
    const stepDur = Math.max(0.5, step.endMin - step.startMin);
    const elapsed = timeMin - step.startMin;

    if (activeToilet?.patientId === p.id && step.state === 'waiting' && seat === activeToilet.seat) {
      const j = activeToilet;
      const meeting = TOILET_JOURNEY_STOPS[j.helper].patient;
      const spot = (phase: ToiletJourney['phase'], target: WalkPoint, reservedSeat?: WaitSeat): ToiletJourney =>
        ({ helper: j.helper, phase, x: target[0], z: target[1], seat: reservedSeat });
      if (timeMin < j.approachEnd) {
        toiletJourney = spot('approach', meeting);
        [x,z] = interpolatePolyline(j.approach, (timeMin-j.start) / (j.approachEnd-j.start));
      } else if (timeMin < j.askEnd) {
        toiletJourney = spot('ask', meeting);
        [x,z] = meeting;
      } else if (timeMin < j.toiletEnd) {
        toiletJourney = spot('toilet', TOILET_STOP);
        [x,z] = interpolatePolyline(j.toToilet, (timeMin-j.askEnd) / j.toiletWalkMinutes);
      } else {
        toiletJourney = spot('return', [j.seat.x,j.seat.z], j.seat);
        [x,z] = interpolatePolyline(j.back, (timeMin-j.toiletEnd) / (j.end-j.toiletEnd));
      }
      usingToilet = toiletJourney.phase === 'toilet' || toiletJourney.phase === 'return';
      if (usingToilet && x > 8.5 && x < 10.5 && z < 4) effectiveRoomId = 'wc';
    }

    if (!toiletJourney && prevStep && (prevStep.roomId !== step.roomId || prevStep.state !== step.state)) {
      const transitDuration = Math.min(3.2, Math.max(1.25, stepDur * 0.52));
      if (elapsed < transitDuration) {
        const u = Math.max(0, Math.min(1, elapsed / transitDuration));
        const fromPt = getUnobstructedRoomSpot(
          prevStep.roomId,
          prevStep.state,
          p.isRespiratory,
          assignedWaitSlot
        );
        const waypoints = planClinicWalk(fromPt, targetPt);
        const pos = interpolatePolyline(waypoints, u);
        x = pos[0];
        z = pos[1];
      }
    }

    snapshots.push({
      patientId: p.id,
      state: step.state,
      roomId: effectiveRoomId,
      x,
      z,
      isRespiratory: p.isRespiratory,
      isWaiting: step.state === 'waiting',
      usingToilet,
      toiletJourney,
      encounter: stepIdx >= 0 && !usingToilet && step.resourceIndex !== undefined &&
        (step.state === 'triage' || step.state === 'consult' || step.state === 'treat') &&
        effectiveRoomId in CARE_PATIENT_STATIONS
        ? { room: effectiveRoomId as CareRoom, resource: step.resourceIndex, x: targetPt[0], z: targetPt[1] }
        : undefined,
      queueSlot: step.state === 'waiting' ? waitingSlot : undefined,
      waitingTarget: step.state === 'waiting' && waitingSlot !== undefined
        ? { x: targetPt[0], z: targetPt[1], seat } : undefined,
      waitingBeyondVisualCapacity: step.state === 'waiting' && waitingSlot === undefined,
      seat: seat && !toiletJourney && Math.hypot(x-seat.x,z-seat.z)<.04 ? seat : undefined,
    });
  }

  return snapshots;
}

export function checkRoomGeometryIntegrity() {
  const totalRoomArea = CLINIC_ROOMS.reduce((acc, r) => acc + r.w * r.d, 0);
  const overlaps: string[] = [];
  for (let i = 0; i < CLINIC_ROOMS.length; i++) {
    for (let j = i + 1; j < CLINIC_ROOMS.length; j++) {
      const a = CLINIC_ROOMS[i];
      const b = CLINIC_ROOMS[j];
      const overlapX = a.x < b.x + b.w && a.x + a.w > b.x;
      const overlapZ = a.z < b.z + b.d && a.z + a.d > b.z;
      if (overlapX && overlapZ) {
        overlaps.push(`${a.id}-${b.id}`);
      }
    }
  }
  return {
    totalRoomArea,
    corridorArea: 32,
    grossArea: totalRoomArea + 32,
    overlaps,
  };
}
