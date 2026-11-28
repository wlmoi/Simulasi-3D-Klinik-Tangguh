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
  operatingDaysPerMonth: 26,
  revenuePerVisitIdr: 120000,
  variableCostPerVisitIdr: 25000,
  fixedMonthlyCostIdr: 55000000,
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

/**
 * Returns deterministic walkable positions for all active patients at simulation time t (minutes).
 * Uses room doors and the central corridor spine (z = 5.0) so patients never walk through walls.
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
    if (p.finalOutcome !== 'unserved' && timeMin > p.endMin + 2) continue;

    // Find current active step
    const stepIdx = p.steps.findIndex((s) => timeMin >= s.startMin && timeMin < s.endMin);
    const step = stepIdx >= 0 ? p.steps[stepIdx] : lastStep;
    const prevStep = stepIdx > 0 ? p.steps[stepIdx - 1] : null;

    let targetX = 3.0;
    let targetZ = 2.0;

    if (step.roomId === 'entry') {
      targetX = 3.0;
      targetZ = -1.2;
    } else if (step.roomId === 'exit') {
      targetX = step.state === 'referral' ? 9.0 : 3.0;
      targetZ = step.state === 'referral' ? 11.2 : -1.4;
    } else if (step.state === 'waiting') {
      // Waiting seats in Reception & Waiting (or Clean Air Room for respiratory cases when waiting)
      const col = waitSlot % 4;
      const row = Math.floor(waitSlot / 4) % 3;
      if (p.isRespiratory && waitSlot % 2 === 1) {
        targetX = 9.7 + (col % 3) * 0.9;
        targetZ = 1.2 + row * 0.9;
      } else {
        targetX = 0.8 + col * 1.1;
        targetZ = 1.1 + row * 0.9;
      }
      waitSlot++;
    } else {
      const room = getRoomById(step.roomId);
      if (room) {
        const [cx, cz] = getRoomCenter(room);
        targetX = cx;
        targetZ = cz;
      }
    }

    // Smooth corridor transition during first 1.2 minutes of entering a new room
    let x = targetX;
    let z = targetZ;
    if (prevStep && prevStep.roomId !== step.roomId) {
      const elapsed = timeMin - step.startMin;
      const transitDuration = Math.min(1.2, (step.endMin - step.startMin) * 0.45);
      if (transitDuration > 0.05 && elapsed < transitDuration) {
        const u = Math.max(0, Math.min(1, elapsed / transitDuration));
        const fromRoom = getRoomById(prevStep.roomId);
        const toRoom = getRoomById(step.roomId);
        const fromDoor = fromRoom ? fromRoom.door : [3.0, 0.0];
        const toDoor = toRoom ? toRoom.door : [3.0, 0.0];

        if (u < 0.35) {
          const k = u / 0.35;
          const [fx, fz] = fromRoom ? getRoomCenter(fromRoom) : [3.0, -1.0];
          x = fx + (fromDoor[0] - fx) * k;
          z = fz + (fromDoor[1] - fz) * k;
        } else if (u < 0.7) {
          const k = (u - 0.35) / 0.35;
          x = fromDoor[0] + (toDoor[0] - fromDoor[0]) * k;
          z = 5.0; // Walk strictly along central corridor spine
        } else {
          const k = (u - 0.7) / 0.3;
          x = toDoor[0] + (targetX - toDoor[0]) * k;
          z = toDoor[1] + (targetZ - toDoor[1]) * k;
        }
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
      queueSlot: step.state === 'waiting' ? waitSlot : undefined,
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
