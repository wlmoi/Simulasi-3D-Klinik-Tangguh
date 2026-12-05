import { describe, expect, it } from 'vitest';
import { CLINIC_ROOMS } from '@/data/clinicLayout';
import { allowsWalkSegment, nextClinicWaypoint, planClinicWalk, type WalkPoint } from '@/engines/clinicWalkRoutes';

const rooms: WalkPoint[] = CLINIC_ROOMS.map(room => [room.x + room.w / 2, room.z + room.d / 2]);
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