import { CLINIC_ROOMS } from '@/data/clinicLayout';

export type WalkPoint = [number, number];
const FRONT = 3;
const HALL = 5;
export const TREATMENT_ACCESS_DOOR: WalkPoint = [10.1, 10.0];
export const TREATMENT_DROPOFF_POINT: WalkPoint = [10.1, 12.6];
const worldWalls = [
  { axis: 0, at: 0, min: 0, max: 10, doors: [] },
  { axis: 0, at: 16, min: 0, max: 10, doors: [] },
  { axis: 1, at: 0, min: 0, max: 16, doors: [[FRONT, .64]] },
  { axis: 1, at: 10, min: 0, max: 16, doors: [[TREATMENT_ACCESS_DOOR[0], .50]] },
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
  const bedAisle: WalkPoint[] = pointZone === 'treat' && point[0] >= 9.67 && point[1] > 7.10
    ? [[9.73,6.84]] : [];
  const westWaitAisle: WalkPoint[] = pointZone === 'wait' && point[0] >= 5.34 ? [[5.14, 1.50], [4.25, 3.25]] : [];
  const consultEastX = pointZone === 'consult1' ? 2.09 : pointZone === 'consult2' ? 5.59 : null;
  // Go around the desk, then cut left only on the patient side.
  const consultAisle: WalkPoint[] = consultEastX === null || point[1] <= 6.70 ? []
    : point[1] >= 7.84 ? [[consultEastX,7.91],[consultEastX,6.70]] : [[consultEastX,6.70]];
  return [point, ...bedAisle, ...westWaitAisle, ...consultAisle, [doorX, doorZ === 4 ? 3.64 : 6.36], [doorX, HALL]];
}

// The counter is approached from its north/front side. Keep public movement
// clear of both the counter and the staff-only strip behind it up to the wall.
export function allowsPublicCashierSegment(a: WalkPoint, b: WalkPoint) {
  return missesRectangle(a,b,5.34,8.5,1.67,4);
}

const PUBLIC_WAIT_NODES: WalkPoint[] = [
  [3.15,1.35], [3.35,1.54], [3.35,3.12], [4.25,3.64], [4.25,HALL], [5.14,1.50],
  [TREATMENT_ACCESS_DOOR[0], 10.48], [TREATMENT_ACCESS_DOOR[0], 9.48], [9.95, 8.85],
];

export function allowsPatientWalkSegment(a: WalkPoint,b: WalkPoint) {
  if (!allowsWalkSegment(a,b) || !allowsPublicCashierSegment(a,b)) return false;
  // Keep the navigation root outside the bed and rails; the treatment pose is a separate rig.
  return missesRectangle(a,b,8.52,9.68,7.12,9.38)
    // Furniture bounds with .14 m clearance for the moving patient root.
    && missesRectangle(a,b,.33,1.97,6.86,7.84)
    && missesRectangle(a,b,3.83,5.47,6.86,7.84);
}

function missesRectangle(a: WalkPoint,b: WalkPoint,x0:number,x1:number,z0:number,z1:number) {
  const lo = [x0,z0], hi = [x1,z1];
  let enter = 0, leave = 1;
  for(let axis=0;axis<2;axis++) {
    const d=b[axis]-a[axis];
    if (Math.abs(d)<1e-8) {
      if (a[axis]<lo[axis] || a[axis]>hi[axis]) return true;
      continue;
    }
    const f=(lo[axis]-a[axis])/d, g=(hi[axis]-a[axis])/d;
    enter=Math.max(enter,Math.min(f,g));
    leave=Math.min(leave,Math.max(f,g));
    if (enter>leave) return true;
  }
  return false;
}

function candidateClinicWalk(a: WalkPoint, b: WalkPoint): WalkPoint[] {
  const za = zone(a);
  const zb = zone(b);
  if (za === zb && allowsPatientWalkSegment(a,b)) return [a,b];
  // Direct Treatment & Referral Access (Jalur Tindakan): South drop-off <-> Ruang Tindakan via [10.1, 10.0] without touching Waiting Room!
  if (za === 'outside' && a[1] > 10 && zb === 'treat') {
    return [a, [TREATMENT_ACCESS_DOOR[0], 10.48], [TREATMENT_ACCESS_DOOR[0], 9.48], [9.85, 8.85], b];
  }
  if (za === 'treat' && zb === 'outside' && b[1] > 10) {
    return [a, [9.85, 8.85], [TREATMENT_ACCESS_DOOR[0], 9.48], [TREATMENT_ACCESS_DOOR[0], 10.48], b];
  }
  if (za === 'outside' && zb === 'wait') return [...perimeter(a), [FRONT,.52], [3.15,1.35], b];
  if (za === 'wait' && zb === 'outside') return candidateClinicWalk(b,a).reverse();
  return [...toHall(a,za), ...toHall(b,zb).reverse()];
}

export function planDirectTreatmentWalk(start: WalkPoint, end: WalkPoint): WalkPoint[] {
  return planClinicWalk(start, end);
}

export function planClinicWalk(a: WalkPoint, b: WalkPoint): WalkPoint[] {
  const candidate = candidateClinicWalk(a,b);
  if (candidate.slice(1).every((point,i) => allowsPatientWalkSegment(candidate[i],point))) return candidate;
  return shortestVisibleRoute(a,b,[...candidate.slice(1,-1),...PUBLIC_WAIT_NODES],allowsPatientWalkSegment);
}

export function nextClinicWaypoint(start: WalkPoint, target: WalkPoint): WalkPoint {
  const route = planClinicWalk(start,target);
  for (let i=route.length-1; i>0; i--) {
    const p = route[i];
    if (Math.hypot(p[0]-start[0],p[1]-start[1]) < .02) continue;
    if (allowsPatientWalkSegment(start,p)) return p;
  }
  return start;
}

export const CLINICAL_ENGINEER_STOPS: readonly WalkPoint[] = [
  [14.77, 1.71], // Workshop aisle beside the workbench pickup.
  [9, 7.0],      // Treatment: stand short of the bed, not on its footprint.
  [7.25, 1.45],  // Waiting: clear of purifier and reception counter.
];

const CE_CLEARANCE = .18;
// Ground-plane footprints, in the same [x,z] coordinates as ClinicViewport3D.
const ceFurniture = [
  [5.52, 7.78, 1.85, 2.65], // Reception counter, widest upper edge.
  [3.575, 5.125, 2.05, 2.74], // Waiting sofa and backrest.
  [.375, 3.125, .89, 1.40], [.375, 3.125, 2.14, 2.65], // Waiting benches.
  [7.51, 8.19, .52, 1.09], // HEPA cabinet and grille.
  [13.64, 14.32, .79, 2.51], // Workshop bench.
  [15.29, 15.79, 1.57, 3.33], // Spare parts rack.
  [15.12, 15.72, .52, 1.12], // Scrap bin.
  [8.70, 9.50, 7.30, 9.20], // Treatment bed.
  [7.96, 8.62, 7.41, 7.89], // Exam lamp incl. projecting arm.
  [7.36, 8.08, 8.20, 8.76], // Crash cart.
] as const;

export function allowsClinicalEngineerSegment(a: WalkPoint, b: WalkPoint): boolean {
  if (!allowsWalkSegment(a,b) || !allowsPublicCashierSegment(a,b)) return false;
  return ceFurniture.every(([x0,x1,z0,z1]) =>
    missesRectangle(a,b,x0-CE_CLEARANCE,x1+CE_CLEARANCE,z0-CE_CLEARANCE,z1+CE_CLEARANCE));
}

const CE_ROUTE_NODES: WalkPoint[] = [
  [14.75, 3.60], [14.75, HALL],
  [9, 6.4], [9, HALL],
  ...PUBLIC_WAIT_NODES,
];

// Shortest visible-step route. Re-evaluate from interpolated position each frame;
// never use a shortcut that the engineer's footprint cannot pass.
function shortestVisibleRoute(start: WalkPoint, target: WalkPoint, anchors: readonly WalkPoint[],
  allowsSegment: (a: WalkPoint, b: WalkPoint) => boolean): WalkPoint[] {
  if (allowsSegment(start,target)) return [start,target];
  const nodes = [start, target, ...anchors.filter(p => Math.hypot(p[0]-start[0], p[1]-start[1]) > .018)];
  const distances = nodes.map((_,i) => i === 0 ? 0 : Infinity);
  const visited = nodes.map(() => false);
  const previous = nodes.map(() => -1);
  for (let i = 0; i < nodes.length; i++) {
    const here = distances.reduce((best,d,j) => !visited[j] && d < (best < 0 ? Infinity : distances[best]) ? j : best, -1);
    if (here < 0) break;
    if (here === 1) {
      const route: WalkPoint[] = [];
      for (let j=here; j>=0; j=previous[j]) route.push(nodes[j]);
      return route.reverse();
    }
    visited[here] = true;
    for (let j = 1; j < nodes.length; j++) {
      if (visited[j] || !allowsSegment(nodes[here],nodes[j])) continue;
      const d = distances[here] + Math.hypot(nodes[here][0]-nodes[j][0],nodes[here][1]-nodes[j][1]);
      if (d >= distances[j]) continue;
      distances[j] = d;
      previous[j] = here;
    }
  }
  return [start];
}

function nextVisibleWaypoint(start: WalkPoint, target: WalkPoint, anchors: readonly WalkPoint[],
  allowsSegment: (a: WalkPoint, b: WalkPoint) => boolean): WalkPoint {
  return shortestVisibleRoute(start,target,anchors,allowsSegment)[1] ?? start;
}

export function nextClinicalEngineerWaypoint(start: WalkPoint, target: WalkPoint): WalkPoint {
  return nextVisibleWaypoint(start,target,CE_ROUTE_NODES,allowsClinicalEngineerSegment);
}

export const STAFF_CARE_STOPS: Record<'triage' | 'treatment' | 'general' | 'dental', {
  rest: WalkPoint; care: WalkPoint;
}> = {
  triage: { rest: [11.98, 2.98], care: [11.98, 2.50] },
  treatment: { rest: [9.02, 6.85], care: [9.78, 8.81] },
  general: { rest: [2.26, 6.72], care: [2.04, 8.08] },
  dental: { rest: [5.64, 6.72], care: [6.05, 7.69] },
};

const STAFF_CLEARANCE = .18;
// [minX,maxX,minZ,maxZ] in clinic world metres, independent of actor pose.
const staffFurniture = [
  [11.79,12.91,.85,1.45], // Triage desk.
  [12.05,12.45,.45,.86], // Triage desk chair.
  [11.17,11.73,2.02,2.59], // Triage patient chair.
  [12.49,13.01,2.09,2.61], // Triage vital signs stand.
  [.47,1.83,7.00,7.70], [3.97,5.33,7.00,7.70], // Consultation desks.
  [.79,1.27,6.53,7.01], [4.29,4.77,6.53,7.01], // Doctor chairs.
  [.64,1.66,7.76,8.20], [4.14,5.16,7.76,8.20], // Patient chairs.
  [2.24,3.06,7.71,9.59], [1.82,2.24,8.87,9.13], // General bed and footstool.
  [1.81,2.47,8.71,9.19], // General exam lamp, including projecting arm.
  [5.48,6.44,7.90,9.58], [6.44,6.76,7.98,8.86], // Dental bay, tray, and stand.
  [8.65,9.55,7.30,9.20], [8.27,8.69,8.47,8.73], // Treatment bed, rails and footstool.
  [7.96,8.62,7.41,7.89], [7.36,8.08,8.20,8.76], // Treatment lamp and cart.
  [10.26,10.79,7.35,8.44], // Treatment oxygen and IV system.
] as const;

export function allowsClinicStaffSegment(a: WalkPoint, b: WalkPoint): boolean {
  return allowsWalkSegment(a,b) && allowsPublicCashierSegment(a,b) && staffFurniture.every(([x0,x1,z0,z1]) =>
    missesRectangle(a,b,x0-STAFF_CLEARANCE,x1+STAFF_CLEARANCE,z0-STAFF_CLEARANCE,z1+STAFF_CLEARANCE));
}

const STAFF_ROUTE_NODES: WalkPoint[] = [
  ...PUBLIC_WAIT_NODES,
  [12,3.64], [12,HALL], // Triage doorway.
  [9,HALL], [9,6.36], [9.78,6.85], // Treatment doorway and east bedside aisle.
  [1.75,HALL], [1.75,6.34], [2.04,6.75], [2.04,7.42], // General consultation.
  [5.25,HALL], [5.25,6.34], [5.64,6.72], // Dental consultation.
];

export function nextClinicStaffWaypoint(start: WalkPoint, target: WalkPoint): WalkPoint {
  return nextVisibleWaypoint(start,target,STAFF_ROUTE_NODES,allowsClinicStaffSegment);
}
