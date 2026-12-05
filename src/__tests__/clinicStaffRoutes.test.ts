import { describe, expect, it } from 'vitest';
import {
  allowsClinicStaffSegment, allowsWalkSegment, nextClinicStaffWaypoint, STAFF_CARE_STOPS, type WalkPoint,
} from '@/engines/clinicWalkRoutes';

function auditPath(a: WalkPoint, b: WalkPoint): WalkPoint[] {
  let p = a;
  const visited = [p];
  for (let frame = 0; frame < 1500 && Math.hypot(b[0]-p[0],b[1]-p[1]) > .024; frame++) {
    const step = nextClinicStaffWaypoint(p,b);
    const x = step[0]-p[0], z = step[1]-p[1];
    const d = Math.hypot(x,z);
    if (d <= .018) break;
    const f = Math.min(1, Math.min(1.02,d*4) / 60 / d);
    const q: WalkPoint = [p[0]+f*x,p[1]+f*z];
    expect(allowsClinicStaffSegment(p,q),JSON.stringify([a,b,p,q])).toBe(true);
    visited.push(q);
    p = q;
  }
  expect(Math.hypot(b[0]-p[0],b[1]-p[1]),JSON.stringify([a,b,p])).toBeLessThan(.025);
  return visited;
}

describe('furniture-safe clinic staff motion', () => {
  it('blocks the old lamp shortcut and a cross-bed route that wall checks accept', () => {
    for (const [a,b] of [
      [[8.5,7.23],[8.5,8.34]], [[9.02,6.85],[9.78,8.81]],
    ] as [WalkPoint,WalkPoint][]) {
      expect(allowsWalkSegment(a,b)).toBe(true);
      expect(allowsClinicStaffSegment(a,b)).toBe(false);
    }
  });

  it('connects all nurse roles in both directions through the real doors', () => {
    const {triage, treatment} = STAFF_CARE_STOPS;
    const points = [triage.rest,triage.care,treatment.rest,treatment.care];
    for (const a of points) for (const b of points) {
      const visited = auditPath(a,b);
      if ((a[1]<4 && b[1]>6) || (b[1]<4 && a[1]>6)) {
        expect(visited.some(p=>p[1]>4.1 && p[1]<5.9)).toBe(true);
        for (const [z,x,w] of [[4,12,.34],[6,9,.365]]) {
          const i = visited.findIndex((p,j)=>j>0 && (p[1]-z)*(visited[j-1][1]-z)<=0);
          expect(i).toBeGreaterThan(0);
          const p = visited[i-1], q = visited[i];
          const xAtDoor = p[0] + (q[0]-p[0])*((z-p[1])/(q[1]-p[1]));
          expect(Math.abs(xAtDoor-x)).toBeLessThanOrEqual(w+1e-8);
        }
      }
    }
  });

  it('keeps doctor paths clear of furniture and care points separate from patients', () => {
    for (const [data, patient] of [
      [STAFF_CARE_STOPS.general,[1.45,7.99]],
      [STAFF_CARE_STOPS.dental,[5.43,8.10]],
      [STAFF_CARE_STOPS.treatment,[9.73,8.27]],
    ] as const) {
      auditPath(data.rest,data.care);
      auditPath(data.care,data.rest);
      expect(Math.hypot(data.care[0]-patient[0],data.care[1]-patient[1])).toBeGreaterThan(.50);
    }
  });
});

it('connects both escort rendezvous points to their stations without entering the cashier area', () => {
  for (const [duty, meet] of [
    ['triage', [4.25,5.55]],
    ['treatment', [8.48,5.13]],
  ] as const) {
    const rendezvous: WalkPoint = [meet[0],meet[1]];
    const {rest,care}=STAFF_CARE_STOPS[duty];
    auditPath(rest,rendezvous);
    auditPath(rendezvous,care);
  }
});
