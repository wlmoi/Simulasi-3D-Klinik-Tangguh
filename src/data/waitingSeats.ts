export type WaitSeat = { x: number; z: number; topY: number; facing: number };
export const INDOOR_SEATS: WaitSeat[] = [
  ...[1.15,2.4].flatMap(z => [.9,1.75,2.6].map(x => ({x,z:z+.055,topY:.765,facing:0}))),
  ...[3.98,4.72].map(x=>({x,z:2.48,topY:.68,facing:0})),
];
export const VERANDA_SEATS: WaitSeat[] = [6.65,8.65].flatMap(x=>[-.33,.33].map(offset=>({x:x+offset,z:-1.61,topY:.60,facing:Math.PI})));
// Separate standing marks in the public front area, not behind the cashier.
export const INDOOR_STANDING: readonly [number, number][] =
  [4.58, 5.25, 5.92, 6.59, 7.26].map(x => [x, .38]);
export const SHELTERED_COMPANIONS = 4;
export function seatForPatient(slot:number): WaitSeat | undefined { return INDOOR_SEATS[slot]; }
