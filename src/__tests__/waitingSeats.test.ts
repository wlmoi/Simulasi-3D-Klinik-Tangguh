import { expect,it } from 'vitest';
import { INDOOR_SEATS, INDOOR_STANDING, SHELTERED_COMPANIONS, VERANDA_SEATS } from '@/data/waitingSeats';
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
it('fills each usable chair before sending patients to distinct indoor overflow points during haze', () => {
  const sim = simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS.karhutla });
  const chairCapacity = INDOOR_SEATS.length - SHELTERED_COMPANIONS;
  let sawStanding = false;
  let sawOverflow = false;
  for (let t = 0; t < sim.horizonMin; t += 0.5) {
    const waiting = getPatientPositionsAtTime(sim, t, true).filter(p => p.isWaiting);
    const targets = waiting.flatMap(p => p.waitingTarget ? [p.waitingTarget] : []);
    const seated = targets.filter(target => target.seat);
    const standing = targets.filter(target => !target.seat);
    const overflow = waiting.filter(p => p.waitingBeyondVisualCapacity);
    expect(seated).toHaveLength(Math.min(chairCapacity, waiting.length));
    expect(standing).toHaveLength(Math.min(INDOOR_STANDING.length, Math.max(0, waiting.length - chairCapacity)));
    expect(overflow).toHaveLength(waiting.length - targets.length);
    expect(new Set(targets.map(({ x, z }) => x + ',' + z)).size).toBe(targets.length);
    expect(targets.every(({ x, z }) => x > 0 && x < 8.5 && z > 0 && z < 4)).toBe(true);
    if (standing.length) sawStanding = true;
    if (overflow.length) sawOverflow = true;
  }
  expect(sawStanding).toBe(true);
  expect(sawOverflow).toBe(true);
});
