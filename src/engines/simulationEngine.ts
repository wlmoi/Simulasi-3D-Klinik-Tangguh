import type {
  SimulationParams,
  SimulationResult,
  SimulatedPatient,
  SimulationEvent,
  PatientState,
} from '@/types/clinic';
import { CLINIC_ROOMS, getRoomById, getRoomCenter } from '@/data/clinicLayout';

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
  revenuePerVisitIdr: 225000,
  variableCostPerVisitIdr: 100000,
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
 * - Consultation: parallel doctors constrained by min(doctors, rooms, 2 modeled rooms)
 * - Consultation effective duration = consultMinutes / 0.8 (80% productive consultation time)
 * - Treatment duration = 12 min (planning assumption)
 * - Every patient is accounted for: completed + referrals + remaining === arrivals.
 */
export function simulateClinic(params: SimulationParams): SimulationResult {
  const horizonMin = Math.max(60, Math.round(params.operatingHours * 60));
  const arrivals = Math.max(0, Math.round(params.arrivals));
  const activeConsultRooms = Math.max(0, Math.min(params.doctors, params.rooms, 2));
  const nurseCount = Math.max(0, Math.round(params.nurses));

  const registrationPool = [0];
  const nursePool = Array<number>(nurseCount).fill(0);
  const consultPool = Array<number>(activeConsultRooms).fill(0);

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
      steps: [],
      totalWaitMin: 0,
      finalOutcome: 'unserved',
      endMin: horizonMin,
    };
    patients.push(patient);
    recordStep(patient, 'arrival', arrivalMin, arrivalMin + 0.5, 'entry');
    jobs.push({ patient, readyMin: arrivalMin, stage: 'registration' });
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
      roomId = 'consult1';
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

    if (pool.length === 0) {
      recordStep(patient, 'waiting', readyMin, horizonMin, 'wait');
      patient.finalOutcome = 'unserved';
      patient.unservedReason =
        stage === 'consult' && params.rooms === 0 ? 'no_room' : 'no_staff';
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
      roomId = chosenIdx === 0 ? 'consult1' : 'consult2';
    }

    const startMin = Math.max(readyMin, earliest);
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

export interface PatientVisualSnapshot {
  patientId: number;
  state: PatientState;
  roomId: string;
  x: number;
  z: number;
  isRespiratory: boolean;
  isWaiting: boolean;
  usingToilet?: boolean;
  queueSlot?: number;
}

/**
 * Light corner-fillet smoothing (keeps exact start, end, and doorway clearance while rounding sharp 90-deg turns)
 */
function smoothCorners(points: Array<[number, number]>): Array<[number, number]> {
  if (points.length <= 2) return points;
  const out: Array<[number, number]> = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];
    const d1 = Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    const d2 = Math.hypot(next[0] - curr[0], next[1] - curr[1]);
    const r = Math.min(0.32, d1 * 0.25, d2 * 0.25);
    if (r > 0.04) {
      out.push([
        curr[0] - ((curr[0] - prev[0]) / d1) * r,
        curr[1] - ((curr[1] - prev[1]) / d1) * r,
      ]);
      out.push([
        curr[0] + ((next[0] - curr[0]) / d2) * r,
        curr[1] + ((next[1] - curr[1]) / d2) * r,
      ]);
    } else {
      out.push(curr);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

function interpolatePolyline(rawPoints: Array<[number, number]>, rawT: number): [number, number] {
  const points = smoothCorners(rawPoints);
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
    return state === 'referral' ? [9.0, 10.9] : [3.0, -3.2];
  }
  if (roomId === 'wc') return [9.5, 1.65];
  if (state === 'registration') {
    // Stand neatly in front of the Reception & Finance Counter (counter at x=6.65, z=2.25 facing entrance door)
    return [6.55, 1.45];
  }
  if (state === 'waiting') {
    // Expanded integrated HEPA Clean Air Waiting Lounge (x: 0..8.5, z: 0..4) — neat seating positions
    const spots: Array<[number, number]> = [
      [1.05, 1.55],
      [1.85, 1.55],
      [2.65, 1.55],
      [4.25, 1.85],
      [1.05, 2.82],
      [1.85, 2.82],
      [2.65, 2.82],
      [4.45, 2.82],
    ];
    return spots[waitSlot % spots.length];
  }
  if (roomId === 'triage') return [11.45, 2.35];
  if (roomId === 'consult1') return [1.15, 8.05];
  if (roomId === 'consult2') return [4.65, 8.05];
  if (roomId === 'treat') return [8.85, 8.25];
  const room = getRoomById(roomId);
  return room ? getRoomCenter(room) : [3.0, 1.5];
}

function buildWalkablePath(
  fromRoomId: string,
  toRoomId: string,
  fromPt: [number, number],
  toPt: [number, number],
  nextState: PatientState
): Array<[number, number]> {
  // Entering from outside through the front glass door (3.0, 0.0) into Reception
  if (fromRoomId === 'entry' && toRoomId === 'wait') {
    return [fromPt, [3.0, -0.8], [3.0, 0.65], [4.95, 1.15], toPt];
  }
  // Exiting cleanly back through the main corridor and real wait corridor door (4.25, 4.0) -> front glass door (3.0, 0.0)
  if (toRoomId === 'exit') {
    const fromRoom = getRoomById(fromRoomId);
    const fromDoor: [number, number] = fromRoom ? fromRoom.door : [4.25, 4.0];
    if (nextState === 'referral') {
      return [fromPt, fromDoor, [fromDoor[0], 5.0], [9.0, 5.0], [9.0, 6.0], [9.0, 9.6], toPt];
    }
    if (fromRoomId === 'wait') {
      return [fromPt, [3.15, 1.35], [3.0, 0.55], [3.0, -0.8], toPt];
    }
    return [
      fromPt,
      fromDoor,
      [fromDoor[0], 5.0],
      [4.25, 5.0],
      [4.25, 4.0],
      [3.35, 3.1],
      [3.05, 1.2],
      [3.0, -0.8],
      toPt,
    ];
  }
  // Moving within the same room (e.g., registration counter -> waiting bench) cleanly around furniture
  if (fromRoomId === toRoomId) {
    return [fromPt, [4.85, 1.35], [3.35, 1.65], toPt];
  }
  // Standard room-to-room movement strictly via doors and central corridor spine (z = 5.0)
  const fromRoom = getRoomById(fromRoomId);
  const toRoom = getRoomById(toRoomId);
  const fromDoor: [number, number] = fromRoom ? fromRoom.door : [4.25, 4.0];
  const toDoor: [number, number] = toRoom ? toRoom.door : [4.25, 4.0];
  const pts: Array<[number, number]> = [fromPt];
  // Avoid clipping the waiting lounge sofa when heading to the wait corridor door (4.25, 4.0)
  if (fromRoomId === 'wait' && fromPt[0] > 5.4) {
    pts.push([5.15, 1.35], [4.25, 3.25]);
  }
  pts.push(fromDoor, [fromDoor[0], 5.0], [toDoor[0], 5.0], toDoor);
  if (toRoomId === 'wait' && toPt[0] > 5.4) {
    pts.push([4.25, 3.25], [5.15, 1.35]);
  }
  pts.push(toPt);
  return pts;
}

/**
 * Returns deterministic, corner-smoothed walkable positions for all active patients at simulation time t (minutes).
 * Strictly follows door thresholds and central corridor spine (z = 5.0), including realistic visits to Accessible Toilet (wc).
 */
export function getPatientPositionsAtTime(
  result: SimulationResult,
  timeMin: number
): PatientVisualSnapshot[] {
  const snapshots: PatientVisualSnapshot[] = [];
  let waitSlot = 0;

  for (const p of result.patients) {
    if (timeMin < p.arrivalMin) continue;
    const lastStep = p.steps[p.steps.length - 1];
    if (!lastStep) continue;
    if (p.finalOutcome !== 'unserved' && timeMin > p.endMin + 3.2) continue;

    const stepIdx = p.steps.findIndex((s) => timeMin >= s.startMin && timeMin < s.endMin);
    const step = stepIdx >= 0 ? p.steps[stepIdx] : lastStep;
    const prevStep = stepIdx > 0 ? p.steps[stepIdx - 1] : null;

    const assignedWaitSlot = step.state === 'waiting' ? waitSlot++ : 0;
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

    // Realistic Accessible Toilet (wc) visit for ~1 in 3 patients (p.id % 3 === 0) during waiting or right before exiting!
    const wantsToiletVisit = p.id % 3 === 0;
    const stepDur = Math.max(0.5, step.endMin - step.startMin);
    const elapsed = timeMin - step.startMin;

    if (wantsToiletVisit && step.state === 'waiting' && stepDur >= 3.2) {
      // Detour during the middle of waiting: leave wait -> corridor -> wc [9.5, 4.0] -> toilet -> wash hands -> return to wait
      const wcStart = 1.0;
      const wcEnd = Math.min(stepDur - 0.6, wcStart + 4.4);
      if (elapsed >= wcStart && elapsed <= wcEnd) {
        usingToilet = true;
        effectiveRoomId = 'wc';
        const wcProg = (elapsed - wcStart) / Math.max(0.5, wcEnd - wcStart);
        if (wcProg < 0.34) {
          const pos = interpolatePolyline(
            [targetPt, [4.25, 3.25], [4.25, 4.0], [4.25, 5.0], [9.5, 5.0], [9.5, 4.0], [9.5, 1.65]],
            wcProg / 0.34
          );
          x = pos[0];
          z = pos[1];
        } else if (wcProg < 0.56) {
          x = 9.5;
          z = 1.65;
        } else if (wcProg < 0.68) {
          // Wash hands at accessible sink (x=9.15, z=2.2)
          const pos = interpolatePolyline([[9.5, 1.65], [9.2, 2.2]], (wcProg - 0.56) / 0.12);
          x = pos[0];
          z = pos[1];
        } else {
          const pos = interpolatePolyline(
            [[9.2, 2.2], [9.5, 4.0], [9.5, 5.0], [4.25, 5.0], [4.25, 4.0], [4.25, 3.25], targetPt],
            (wcProg - 0.68) / 0.32
          );
          x = pos[0];
          z = pos[1];
        }
      }
    } else if (wantsToiletVisit && step.state === 'completion' && p.finalOutcome === 'completion') {
      // Quick toilet stop right after consultation/treatment before walking out the front door
      const exitElapsed = timeMin - step.startMin;
      if (exitElapsed >= 0 && exitElapsed <= 3.0) {
        usingToilet = true;
        effectiveRoomId = 'wc';
        const fromRoom = prevStep ? getRoomById(prevStep.roomId) : null;
        const fromDoor: [number, number] = fromRoom ? fromRoom.door : [4.25, 4.0];
        const fromPt: [number, number] = prevStep
          ? getUnobstructedRoomSpot(prevStep.roomId, prevStep.state, p.isRespiratory, 0)
          : [4.25, 5.0];
        const wcProg = exitElapsed / 3.0;
        if (wcProg < 0.36) {
          const pos = interpolatePolyline(
            [fromPt, fromDoor, [fromDoor[0], 5.0], [9.5, 5.0], [9.5, 4.0], [9.5, 1.65]],
            wcProg / 0.36
          );
          x = pos[0];
          z = pos[1];
        } else if (wcProg < 0.58) {
          x = 9.5;
          z = 1.65;
        } else {
          const pos = interpolatePolyline(
            [[9.5, 1.65], [9.2, 2.2], [9.5, 4.0], [9.5, 5.0], [4.25, 5.0], [4.25, 4.0], [3.2, 2.8], [3.0, 0.4], [3.0, -3.2]],
            (wcProg - 0.58) / 0.42
          );
          x = pos[0];
          z = pos[1];
        }
      }
    }

    if (!usingToilet && prevStep && (prevStep.roomId !== step.roomId || prevStep.state !== step.state)) {
      const transitDuration = Math.min(3.2, Math.max(1.25, stepDur * 0.52));
      if (elapsed < transitDuration) {
        const u = Math.max(0, Math.min(1, elapsed / transitDuration));
        const fromPt = getUnobstructedRoomSpot(
          prevStep.roomId,
          prevStep.state,
          p.isRespiratory,
          assignedWaitSlot
        );
        const waypoints = buildWalkablePath(
          prevStep.roomId,
          step.roomId,
          fromPt,
          targetPt,
          step.state
        );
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
      isWaiting: step.state === 'waiting' && !usingToilet,
      usingToilet,
      queueSlot: step.state === 'waiting' && !usingToilet ? assignedWaitSlot : undefined,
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
