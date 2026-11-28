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
  fixedMonthlyCostIdr: 38000000,
  initialCapexIdr: 650000000,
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
  queueSlot?: number;
}

function interpolatePolyline(points: Array<[number, number]>, t: number): [number, number] {
  if (points.length === 0) return [3.0, 1.5];
  if (points.length === 1 || t <= 0) return points[0];
  if (t >= 1) return points[points.length - 1];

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
  isRespiratory: boolean,
  waitSlot: number
): [number, number] {
  if (roomId === 'entry') return [3.0, -3.4];
  if (roomId === 'exit') {
    return state === 'referral' ? [9.0, 10.9] : [3.0, -3.2];
  }
  if (state === 'registration') {
    // Stand neatly in front of the Reception & Finance Counter (counter at x=4.55, z=2.2 facing entrance door)
    return [4.45, 1.45];
  }
  if (state === 'waiting') {
    if (isRespiratory && waitSlot % 2 === 1) {
      // Clean Air Room cushioned seating area (x: 9..13, z: 0..4)
      const col = waitSlot % 2;
      const row = Math.floor(waitSlot / 2) % 2;
      return [10.0 + col * 1.15, 1.55 + row * 1.2];
    }
    // Waiting benches in Reception & Waiting (benches at x: 0.9..2.6, z=1.15 and z=2.4)
    const seatCol = waitSlot % 3;
    const seatRow = Math.floor(waitSlot / 3) % 2;
    return [0.95 + seatCol * 0.82, seatRow === 0 ? 1.52 : 2.78];
  }
  if (roomId === 'triage') return [6.95, 2.35];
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
    return [fromPt, [3.0, -0.8], [3.0, 0.55], toPt];
  }
  // Exiting cleanly back through the main corridor and front glass door (or ambulance rear exit for referrals)
  if (toRoomId === 'exit') {
    const fromRoom = getRoomById(fromRoomId);
    const fromDoor: [number, number] = fromRoom ? fromRoom.door : [3.0, 4.0];
    if (nextState === 'referral') {
      return [fromPt, fromDoor, [9.0, 5.0], [9.0, 6.0], [9.0, 9.6], toPt];
    }
    if (fromRoomId === 'wait') {
      return [fromPt, [3.0, 0.8], [3.0, -0.8], toPt];
    }
    return [fromPt, fromDoor, [fromDoor[0], 5.0], [3.0, 5.0], [3.0, 4.0], [3.0, 0.5], [3.0, -0.8], toPt];
  }
  // Moving within the same room (e.g., registration counter -> waiting bench)
  if (fromRoomId === toRoomId) {
    return [fromPt, [3.1, 1.75], toPt];
  }
  // Standard room-to-room movement strictly via doors and central corridor spine (z = 5.0)
  const fromRoom = getRoomById(fromRoomId);
  const toRoom = getRoomById(toRoomId);
  const fromDoor: [number, number] = fromRoom ? fromRoom.door : [3.0, 4.0];
  const toDoor: [number, number] = toRoom ? toRoom.door : [3.0, 4.0];
  return [
    fromPt,
    fromDoor,
    [fromDoor[0], 5.0],
    [toDoor[0], 5.0],
    toDoor,
    toPt,
  ];
}

/**
 * Returns deterministic walkable positions for all active patients at simulation time t (minutes).
 * Strictly follows door thresholds and central corridor spine (z = 5.0) so patients never walk through walls or furniture.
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
    if (p.finalOutcome !== 'unserved' && timeMin > p.endMin + 2.5) continue;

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

    if (prevStep && (prevStep.roomId !== step.roomId || prevStep.state !== step.state)) {
      const elapsed = timeMin - step.startMin;
      const stepDur = Math.max(0.5, step.endMin - step.startMin);
      const transitDuration = Math.min(2.2, Math.max(0.8, stepDur * 0.45));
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
      roomId: step.roomId,
      x,
      z,
      isRespiratory: p.isRespiratory,
      isWaiting: step.state === 'waiting',
      queueSlot: step.state === 'waiting' ? assignedWaitSlot : undefined,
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
