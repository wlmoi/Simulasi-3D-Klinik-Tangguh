import { describe, expect, it } from 'vitest';
import { CLINIC_ROOMS } from '@/data/clinicLayout';
import { INDOOR_STANDING } from '@/data/waitingSeats';
import { DEFAULT_SIMULATION_PARAMS, SCENARIO_PRESETS, getPatientPositionsAtTime, simulateClinic } from '@/engines/simulationEngine';
import { CLINICAL_ENGINEER_STOPS, TREATMENT_ACCESS_DOOR, TREATMENT_DROPOFF_POINT, allowsClinicalEngineerSegment, allowsPatientWalkSegment, allowsPublicCashierSegment, nextClinicalEngineerWaypoint, allowsWalkSegment, nextClinicWaypoint, planClinicWalk, planDirectTreatmentWalk, type WalkPoint } from '@/engines/clinicWalkRoutes';

const rooms: WalkPoint[] = CLINIC_ROOMS.map(room => room.id === 'treat' ? [9.73,8.27]
  : room.id === 'consult1' ? [1.45,7.97] : room.id === 'consult2' ? [5.43,8.10]
  : [room.x + room.w / 2, room.z + room.d / 2]);
const points: WalkPoint[] = [...rooms, [3,-3.4],[.65,-1.75],[16.95,5.85],[9,10.9],[5,5],[3.95,.74]];
describe('NPC door routing', () => {
  it('rejects wall shortcuts, while accepting actual entry and room thresholds', () => {
    expect(allowsWalkSegment([9,8],[9,12])).toBe(false);
    expect(allowsWalkSegment([14,2],[17,2])).toBe(false);
    expect(allowsWalkSegment([2,3],[2,5])).toBe(false);
    expect(allowsWalkSegment([4.25,3.64],[4.25,5])).toBe(true);
    expect(allowsWalkSegment([3,-.48],[3,.52])).toBe(true);
    expect(allowsWalkSegment([TREATMENT_ACCESS_DOOR[0], 9.48], [TREATMENT_ACCESS_DOOR[0], 10.48])).toBe(true);
  });
  it('routes direct treatment patients from drop-off to Ruang Tindakan without touching the general waiting room', () => {
    const bedside: WalkPoint = [9.73, 8.27];
    for (const [start, end] of [[TREATMENT_DROPOFF_POINT, bedside], [bedside, TREATMENT_DROPOFF_POINT]] as [WalkPoint, WalkPoint][]) {
      const route = planDirectTreatmentWalk(start, end);
      expect(route.at(-1)).toEqual(end);
      route.slice(1).forEach((step, i) => {
        expect(allowsPatientWalkSegment(route[i], step)).toBe(true);
        // Must never enter the general reception/waiting room (x: 0..8.5, z: 0..4)
        expect(step[0] < 8.5 && step[1] < 4.0).toBe(false);
      });
    }
  });
  it('checks every segment between representative room and exterior stops in both directions', () => {
    for (const a of points) for (const b of points) {
      const route = planClinicWalk(a,b);
      expect(route.at(-1)).toEqual(b);
      route.slice(1).forEach((step,i)=>expect(allowsPatientWalkSegment(route[i],step),JSON.stringify([a,b,route[i],step])).toBe(true));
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
        expect(allowsPatientWalkSegment(pos,next),JSON.stringify([a,b,pos,next])).toBe(true);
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
        if (p.waitingBeyondVisualCapacity) { positions.delete(p.patientId); continue; }
        const goal: WalkPoint = p.waitingTarget ? [p.waitingTarget.x,p.waitingTarget.z] : [p.x,p.z];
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
  it('rejects both the sofa shortcut and the cashier staff-side shortcut', () => {
    expect(allowsWalkSegment([4.25,3.55], CLINICAL_ENGINEER_STOPS[2])).toBe(true);
    expect(allowsClinicalEngineerSegment([4.25,3.55], CLINICAL_ENGINEER_STOPS[2])).toBe(false);
    expect(allowsClinicalEngineerSegment([8.1,3.02], [8.1,1.45])).toBe(false);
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

it.each([
  [[1.75,5], [1.45,7.97], 1.97],
  [[5.25,5], [5.43,8.10], 5.47],
] as [WalkPoint,WalkPoint,number][])('takes the east aisle around consultation furniture from %j to %j', (hall, seat, eastEdge) => {
  expect(allowsWalkSegment(hall,seat)).toBe(true);
  expect(allowsPatientWalkSegment(hall,seat)).toBe(false);
  for (const [start,goal] of [[hall,seat],[seat,hall]]) {
    const route = planClinicWalk(start,goal);
    expect(route.some(([x,z])=>x>eastEdge && z>7 && z<8)).toBe(true);
    route.slice(1).forEach((next,i)=>expect(allowsPatientWalkSegment(route[i],next)).toBe(true));
    let p = start;
    for (let frame = 0; frame < 300 && Math.hypot(goal[0]-p[0],goal[1]-p[1])>.04; frame++) {
      const step = nextClinicWaypoint(p,goal);
      const d = Math.hypot(step[0]-p[0],step[1]-p[1]);
      if (d <= .018) break;
      const v = Math.min(1, .055 / d);
      const q: WalkPoint = [p[0]+v*(step[0]-p[0]),p[1]+v*(step[1]-p[1])];
      expect(allowsPatientWalkSegment(p,q)).toBe(true);
      p=q;
    }
    expect(Math.hypot(goal[0]-p[0],goal[1]-p[1])).toBeLessThan(.05);
  }
});

describe('staff-only cashier lane', () => {
  it('blocks both desk crossings and shortcuts behind the cashier', () => {
    expect(allowsPatientWalkSegment([6.55,1.45],[6.55,3.22])).toBe(false);
    expect(allowsPatientWalkSegment([4.25,3.28],[7.9,3.28])).toBe(false);
    expect(allowsPatientWalkSegment([3.15,.7],[6.55,1.45])).toBe(true);
  });

  it('connects cash desk, all standing marks and direction stops to the hallway without entering the cashier lane', () => {
    const destinations: WalkPoint[] = [[6.55,1.45], [4.52,.98], [7.15,4.70], [9.5,1.65], ...INDOOR_STANDING];
    for (const a of destinations) for (const b of destinations) {
      const route = planClinicWalk(a,b);
      expect(route.at(-1),JSON.stringify([a,b,route])).toEqual(b);
      for (let i=1; i<route.length; i++) {
        expect(allowsPublicCashierSegment(route[i-1],route[i]),JSON.stringify([a,b,route])).toBe(true);
        expect(allowsPatientWalkSegment(route[i-1],route[i])).toBe(true);
      }
    }
  });
});
