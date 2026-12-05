import { CLINIC_ROOMS } from '@/data/clinicLayout';

export type WalkPoint = [number, number];
const FRONT = 3;
const HALL = 5;
const worldWalls = [
  { axis: 0, at: 0, min: 0, max: 10, doors: [] },
  { axis: 0, at: 16, min: 0, max: 10, doors: [] },
  { axis: 1, at: 0, min: 0, max: 16, doors: [[FRONT, .64]] },
  { axis: 1, at: 10, min: 0, max: 16, doors: [] },
  ...[4, 6].map(z => ({ axis: 1, at: z, min: 0, max: 16,
    doors: CLINIC_ROOMS.filter(room => room.door[1] === z).map(room => [room.door[0], Math.min(1.05, room.doorWidth) / 2 - .16]) })),
  ...[8.5, 10.5, 13.5].map(x => ({ axis: 0, at: x, min: 0, max: 4, doors: [] })),
  ...[3.5, 7, 11, 13.5].map(x => ({ axis: 0, at: x, min: 6, max: 10, doors: [] })),
];

export function allowsWalkSegment(a: WalkPoint, b: WalkPoint) {
  return worldWalls.every(wall => {
    const d = b[wall.axis] - a[wall.axis];
    if (Math.abs(d) < 1e-8) return true;
    const t = (wall.at - a[wall.axis]) / d;
    if (t < 0 || t > 1) return true;
    const cross = a[1 - wall.axis] + t * (b[1 - wall.axis] - a[1 - wall.axis]);
    if (cross < wall.min || cross > wall.max) return true;
    return wall.doors.some(([centre, halfWidth]) => Math.abs(cross - centre) <= halfWidth);
  });
}

function zone([x,z]: WalkPoint) {
  if (x < 0 || x > 16 || z < 0 || z > 10) return 'outside';
  if (z >= 4 && z <= 6) return 'hall';
  return CLINIC_ROOMS.find(room => x >= room.x && x <= room.x + room.w &&
    z >= room.z && z <= room.z + room.d)?.id ?? 'hall';
}

function perimeter(point: WalkPoint): WalkPoint[] {
  const [x,z] = point;
  if (z < 0) return [point, [x, -.48], [FRONT, -.48]];
  if (z > 10) return [point, [16.75, z], [16.75, -.48], [FRONT, -.48]];
  return [point, [x < 0 ? -.65 : 16.75, z], [x < 0 ? -.65 : 16.75, -.48], [FRONT, -.48]];
}

function toHall(point: WalkPoint, pointZone: string): WalkPoint[] {
  if (pointZone === 'hall') return [point, [point[0], HALL]];
  if (pointZone === 'outside') {
    return [...perimeter(point), [FRONT, .52], [3.35, 2.95], [4.25, 3.64], [4.25, HALL]];
  }
  const room = CLINIC_ROOMS.find(room => room.id === pointZone);
  if (!room) return [point];
  const [doorX, doorZ] = room.door;
  const westWaitAisle: WalkPoint[] = pointZone === 'wait' && point[0] > 5.4 ? [[5.15, 1.35], [4.25, 3.25]] : [];
  return [point, ...westWaitAisle, [doorX, doorZ === 4 ? 3.64 : 6.36], [doorX, HALL]];
}

export function planClinicWalk(a: WalkPoint, b: WalkPoint): WalkPoint[] {
  const za = zone(a);
  const zb = zone(b);
  if (za === zb && allowsWalkSegment(a,b)) return [a,b];
  if (za === 'outside' && zb === 'wait') return [...perimeter(a), [FRONT,.52], [3.15,1.35], b];
  if (za === 'wait' && zb === 'outside') return planClinicWalk(b,a).reverse();
  return [...toHall(a,za), ...toHall(b,zb).reverse()];
}

export function nextClinicWaypoint(start: WalkPoint, target: WalkPoint): WalkPoint {
  const route = planClinicWalk(start,target);
  for (let i=route.length-1; i>0; i--) {
    const p = route[i];
    if (Math.hypot(p[0]-start[0],p[1]-start[1]) < .02) continue;
    if (allowsWalkSegment(start,p)) return p;
  }
  return start;
}
