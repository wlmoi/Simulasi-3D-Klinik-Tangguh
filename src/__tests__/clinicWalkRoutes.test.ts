import { describe, expect, it } from 'vitest';
import { CLINIC_ROOMS } from '@/data/clinicLayout';
import { DEFAULT_SIMULATION_PARAMS, SCENARIO_PRESETS, getPatientPositionsAtTime, simulateClinic } from '@/engines/simulationEngine';
import { CLINICAL_ENGINEER_STOPS, allowsClinicalEngineerSegment, allowsPatientWalkSegment, nextClinicalEngineerWaypoint, allowsWalkSegment, nextClinicWaypoint, planClinicWalk, type WalkPoint } from '@/engines/clinicWalkRoutes';

const rooms: WalkPoint[] = CLINIC_ROOMS.map(room => room.id === "treat" ? [9.73,8.27] : [room.x + room.w / 2, room.z + room.d / 2]);
const points: WalkPoint[] = [...rooms, [3,-3.4],[.65,-1.75],[16.95,5.85],[9,10.9],[5,5],[3.95,.74]];
describe('NPC door routing', () => {
  it('rejects wall shortcuts, while accepting actual entry and room thresholds', () => {
    expect(allowsWalkSegment([9,8],[9,12])).toBe(false);
    expect(allowsWalkSegment([14,2],[17,2])).toBe(false);
    expect(allowsWalkSegment([2,3],[2,5])).toBe(false);
    expect(allowsWalkSegment([4.25,3.64],[4.25,5])).toBe(true);
    expect(allowsWalkSegment([3,-.48],[3,.52])).toBe(true);
  });
  it('checks every segment between all room centers and exterior stops in both directions', () => {
    for (const a of points) for (const b of points) {
      const route = planClinicWalk(a,b);
      expect(route.at(-1)).toEqual(b);
      route.slice(1).forEach((step,i)=>expect(allowsWalkSegment(route[i],step),JSON.stringify([a,b,route[i],step])).toBe(true));
    }
  });
  it('reaches all route targets without taking a blocked step even when only moving a short distance each frame', () => {
    for (const a of points) for (const b of points) {
      let pos = a;
      for (let frame=0;frame<490 && Math.hypot(b[0]-pos[0],b[1]-pos[1])>.04;frame++) {
        const step = nextClinicWaypoint(pos,b);
        const d = Math.hypot(step[0]-pos[0],step[1]-pos[1]);
        if (d<1e-8) break;
        const f = Math.min(1,.16/d);
        const next: WalkPoint = [pos[0]+(step[0]-pos[0])*f,pos[1]+(step[1]-pos[1])*f];
        expect(allowsWalkSegment(pos,next),JSON.stringify([a,b,pos,next])).toBe(true);
        pos=next;
      }
      expect(Math.hypot(b[0]-pos[0],b[1]-pos[1]),JSON.stringify([a,b,pos])).toBeLessThan(.05);
    }
  });
});
describe('rendered patient journeys by scenario', () => {
  it.each(['normal', 'karhutla', 'power_outage'] as const)('audits active patient movement in %s', scenario => {
    const sim = simulateClinic({ ...DEFAULT_SIMULATION_PARAMS, ...SCENARIO_PRESETS[scenario] });
    const positions = new Map<number,WalkPoint>();
    const states = new Set<string>();
    let traversals = 0;
    let blocked = 0;
    for(let t=0; t<=sim.horizonMin+3.2; t+=.14) {
      for(const p of getPatientPositionsAtTime(sim,t,scenario !== 'normal')) {
        states.add(p.usingToilet ? 'toilet' : p.state);
        const sheltered = scenario !== 'normal' && p.isWaiting && (p.x<.15 || p.x>15.85 || p.z<.15 || p.z>9.85);
        const slot = p.queueSlot ?? 0;
        const goal: WalkPoint = sheltered ? [.78+(slot%3)*.73,1.58+(Math.floor(slot/3)%2)*1.22] : [p.x,p.z];
        const start = positions.get(p.patientId) ?? goal;
        const step = nextClinicWaypoint(start,goal);
        const dx=step[0]-start[0], dz=step[1]-start[1], dist=Math.hypot(dx,dz);
        const fraction = dist > .025 ? Math.min(1, Math.min(1.95,dist*5.6)*(.14/1.35)/dist) : 0;
        const next: WalkPoint = [start[0]+dx*fraction,start[1]+dz*fraction];
        if (fraction) {
          traversals++;
          if(!allowsPatientWalkSegment(start,next)) blocked++;
        }
        positions.set(p.patientId,next);
      }
    }
    expect(blocked).toBe(0);
    expect(traversals).toBeGreaterThan(500);
    expect(states).toContain('consult');
    expect(states).toContain('toilet');
    if (scenario === 'karhutla') expect(states).toContain('referral');
    if (sim.referrals > 0) expect(states).toContain('referral');
  });
});
describe('Clinical Engineer furniture-aware route', () => {
  it('rejects the sofa shortcut and clears the reception counter via the east aisle', () => {
    expect(allowsWalkSegment([4.25,3.55], CLINICAL_ENGINEER_STOPS[2])).toBe(true);
    expect(allowsClinicalEngineerSegment([4.25,3.55], CLINICAL_ENGINEER_STOPS[2])).toBe(false);
    expect(allowsClinicalEngineerSegment([8.1,3.02], [8.1,1.45])).toBe(true);
  });

  it('reaches every equipment stop in both directions with renderer-sized motion', () => {
    for (const a of CLINICAL_ENGINEER_STOPS) for (const b of CLINICAL_ENGINEER_STOPS) {
      let p = a;
      for (let frame = 0; frame < 1200 && Math.hypot(b[0]-p[0], b[1]-p[1]) > .025; frame++) {
        const step = nextClinicalEngineerWaypoint(p,b);
        const dx = step[0]-p[0], dz = step[1]-p[1], dist = Math.hypot(dx,dz);
        if (dist <= .018) break;
        const f = Math.min(1, Math.min(1.02, dist * 4) / 60 / dist);
        const q: WalkPoint = [p[0] + f*dx, p[1] + f*dz];
        expect(allowsClinicalEngineerSegment(p,q), JSON.stringify([a,b,p,q])).toBe(true);
        p = q;
      }
      expect(Math.hypot(b[0]-p[0], b[1]-p[1]),JSON.stringify([a,b,p])).toBeLessThan(.026);
    }
  });
});

it('walks up the east side of the treatment bed instead of through it', () => {
  const bedside: WalkPoint = [9.73,8.27];
  const hall: WalkPoint = [9,6.2];
  expect(allowsPatientWalkSegment(hall,bedside)).toBe(false);
  for (const pair of [[hall,bedside],[bedside,hall]]) {
    const route = planClinicWalk(pair[0],pair[1]);
    route.slice(1).forEach((next,i) => expect(allowsPatientWalkSegment(route[i],next)).toBe(true));
  }
});
