/**
 * Conceptual westbound arrival at the fourth patient bay, using the left-hand
 * lane nearest the clinic. Coordinates share the 3D scene's x/z metre grid.
 * This is illustrative vehicle motion, not a swept-path or road-safety study.
 */
export type ClinicVehiclePose = Readonly<{
  x: number;
  z: number;
  yaw: number;
  visible: boolean;
}>;

const ROAD_Z = -9.25;
const PARK_X = -0.2;
const PARK_Z = -5.73;
const TURN_RADIUS = 3.25;
const TURN_X = PARK_X + TURN_RADIUS;
const TURN_EXIT_Z = ROAD_Z + TURN_RADIUS;
const EAST_START_X = 44;
const WEST_END_X = -28;
const APPROACH_M = EAST_START_X - TURN_X;
const TURN_M = Math.PI * TURN_RADIUS / 2;
const INTO_BAY_M = PARK_Z - TURN_EXIT_Z;
const MANOEUVRE_M = TURN_M + INTO_BAY_M;
const INBOUND_M = APPROACH_M + MANOEUVRE_M;

const ENTER_S = 15;
const PARK_S = 7;
const REVERSE_S = 6;
const SHIFT_S = 0.9;
const DEPART_S = 12;
const OFFSCREEN_S = 3;
export const CLINIC_VEHICLE_CYCLE_SECONDS = ENTER_S + PARK_S + REVERSE_S + SHIFT_S + DEPART_S + OFFSCREEN_S;
export const CLINIC_VEHICLE_INITIAL_SECONDS = 7.5;

const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

// Integral of linear acceleration/deceleration with a constant-speed middle.
// This keeps the pose and speed continuous at each stop.
function travelFraction(seconds: number, duration: number, rampSeconds: number): number {
  const t = Math.max(0, Math.min(duration, seconds));
  const ramp = Math.min(rampSeconds, duration / 2);
  const area = duration - ramp;
  if (t < ramp) return t * t / (2 * ramp * area);
  if (t > duration - ramp) return 1 - (duration - t) ** 2 / (2 * ramp * area);
  return (t - ramp / 2) / area;
}

const road = (x: number, visible = true): ClinicVehiclePose => ({
  x, z: ROAD_Z, yaw: Math.PI / 2, visible,
});

function bayManoeuvre(distance: number): ClinicVehiclePose {
  if (distance >= TURN_M) {
    return { x: PARK_X, z: Math.min(PARK_Z, TURN_EXIT_Z + distance - TURN_M), yaw: Math.PI, visible: true };
  }
  const angle = clamp01(distance / TURN_M) * Math.PI / 2;
  return {
    x: TURN_X - TURN_RADIUS * Math.sin(angle),
    z: TURN_EXIT_Z - TURN_RADIUS * Math.cos(angle),
    yaw: Math.PI / 2 + angle,
    visible: true,
  };
}

export function getClinicVehiclePose(elapsedSec: number): ClinicVehiclePose {
  const clock = Number.isFinite(elapsedSec) ? Math.max(0, elapsedSec) : 0;
  let t = clock % CLINIC_VEHICLE_CYCLE_SECONDS;
  if (t < ENTER_S) {
    const distance = travelFraction(t, ENTER_S, 2.6) * INBOUND_M;
    return distance < APPROACH_M
      ? road(EAST_START_X - distance)
      : bayManoeuvre(distance - APPROACH_M);
  }
  t -= ENTER_S;
  if (t < PARK_S) return bayManoeuvre(MANOEUVRE_M);
  t -= PARK_S;
  if (t < REVERSE_S) {
    // Same steering path in reverse, so the car does not spin 180 degrees.
    return bayManoeuvre((1 - travelFraction(t, REVERSE_S, 1.1)) * MANOEUVRE_M);
  }
  t -= REVERSE_S;
  if (t < SHIFT_S) return road(TURN_X);
  t -= SHIFT_S;
  if (t < DEPART_S) return road(TURN_X + (WEST_END_X - TURN_X) * travelFraction(t, DEPART_S, 1.9));
  return road(WEST_END_X, false);
}
