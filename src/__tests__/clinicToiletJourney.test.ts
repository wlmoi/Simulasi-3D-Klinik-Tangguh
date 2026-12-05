import { describe, expect, it } from 'vitest';
import { allowsPatientWalkSegment, nextClinicWaypoint, type WalkPoint } from '@/engines/clinicWalkRoutes';
import {
  DEFAULT_SIMULATION_PARAMS, SCENARIO_PRESETS, TOILET_JOURNEY_STOPS,
  getPatientPositionsAtTime, simulateClinic, type ToiletJourney,
} from '@/engines/simulationEngine';
import type { WaitSeat } from '@/data/waitingSeats';

describe('occasional patient toilet journeys', () => {
  it.each(['normal', 'karhutla'] as const)('asks, enters the toilet, and returns to the reserved seat during %s', scenario => {
    const result = simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS[scenario] });
    const ledgers = new Map<number, {
      seat: WaitSeat; helper: ToiletJourney['helper']; phases: Set<ToiletJourney['phase']>;
      position: WalkPoint; atHelper: boolean; atWC: boolean; crossedWCDoor: boolean; returned: boolean;
    }>();
    const dt = .1;
    let previousId: number | undefined;
    for (let t=0; t<result.horizonMin; t+=dt) {
      const visible = getPatientPositionsAtTime(result,t,scenario === 'karhutla');
      const journeys=visible.filter(p=>p.toiletJourney);
      expect(journeys.length).toBeLessThanOrEqual(1);
      const patient=journeys[0];
      if (!patient) {
        if (previousId !== undefined) {
          const led=ledgers.get(previousId)!;
          const after=visible.find(p=>p.patientId===previousId);
          expect(after?.waitingTarget?.seat).toBe(led.seat);
          led.returned = Math.hypot(led.position[0]-led.seat.x,led.position[1]-led.seat.z)<.12;
        }
        previousId=undefined;
        continue;
      }
      previousId=patient.patientId;
      const j=patient.toiletJourney!;
      const seat=patient.waitingTarget?.seat;
      expect(patient.isWaiting).toBe(true);
      expect(patient.encounter).toBeUndefined();
      expect(seat).toBeDefined();
      if (!ledgers.has(patient.patientId)) ledgers.set(patient.patientId,{
        seat:seat!, helper:j.helper,phases:new Set(),position:[seat!.x,seat!.z],
        atHelper:false,atWC:false,crossedWCDoor:false,returned:false,
      });
      const led=ledgers.get(patient.patientId)!;
      expect(led.seat).toBe(seat);
      led.phases.add(j.phase);
      const point: WalkPoint=[j.x,j.z];
      const from=led.position;
      const step=nextClinicWaypoint(from,point);
      const dist=Math.hypot(step[0]-from[0],step[1]-from[1]);
      const f=dist<.025 ? 0 : Math.min(1, Math.min(1.95,dist*5.6)*(dt/.84)/dist);
      const to: WalkPoint=[from[0]+(step[0]-from[0])*f,from[1]+(step[1]-from[1])*f];
      expect(allowsPatientWalkSegment(from,to)).toBe(true);
      if (j.phase==='ask') {
        const [x,z]=TOILET_JOURNEY_STOPS[j.helper].patient;
        if (Math.hypot(to[0]-x,to[1]-z)<.1) led.atHelper=true;
      }
      if (j.phase==='toilet' && Math.hypot(to[0]-9.5,to[1]-1.65)<.1) led.atWC=true;
      if (j.phase==='toilet' && from[1]>4 && to[1]<=4) {
        const x=from[0]+(to[0]-from[0])*((4-from[1])/(to[1]-from[1]));
        if (Math.abs(x-9.5)<.48) led.crossedWCDoor=true;
      }
      led.position=to;
    }
    expect(ledgers.size).toBeGreaterThan(0);
    if (scenario==='karhutla') expect(new Set([...ledgers.values()].map(led=>led.helper))).toEqual(new Set(['cleaner','security']));
    for (const led of ledgers.values()) {
      expect([...led.phases]).toEqual(['approach','ask','toilet','return']);
      expect(led.atHelper).toBe(true);
      expect(led.crossedWCDoor).toBe(true);
      expect(led.atWC).toBe(true);
      expect(led.returned).toBe(true);
    }
  });
});
