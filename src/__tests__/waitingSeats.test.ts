import { expect,it } from 'vitest';
import { INDOOR_SEATS, VERANDA_SEATS } from '@/data/waitingSeats';
import { DEFAULT_SIMULATION_PARAMS, SCENARIO_PRESETS, getPatientPositionsAtTime, simulateClinic } from '@/engines/simulationEngine';
it('never assigns two patients to one cushion and reserves four inside seats in haze', () => {
  expect(VERANDA_SEATS).toHaveLength(4);
  for (const haze of [false,true]) {
    const sim=simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS[haze ? 'karhutla' : 'normal'] });
    let sawSeated=false;
    for(let t=0;t<sim.horizonMin;t+=.35) {
      const seats=getPatientPositionsAtTime(sim,t,haze).flatMap(p=>p.seat?[p.seat]:[]);
      if(seats.length) sawSeated=true;
      expect(new Set(seats).size).toBe(seats.length);
      expect(seats.every(seat=>INDOOR_SEATS.indexOf(seat)>=(haze?4:0))).toBe(true);
    }
    expect(sawSeated).toBe(true);
  }
});