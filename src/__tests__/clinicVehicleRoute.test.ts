import { expect, it } from 'vitest';
import { CLINIC_VEHICLE_CYCLE_SECONDS, getClinicVehiclePose } from '@/engines/clinicVehicleRoute';

it('drives in off the public road, parks and reverses before leaving on the same road', () => {
  const initial = getClinicVehiclePose(0);
  const parked = getClinicVehiclePose(16);
  const leaving = getClinicVehiclePose(38);
  expect(initial.z).toBe(-9.25);
  expect(parked.x).toBeCloseTo(-.2);
  expect(parked.z).toBeCloseTo(-5.73);
  expect(getClinicVehiclePose(21)).toEqual(parked);
  expect(getClinicVehiclePose(23).z).toBeLessThan(parked.z);
  expect(leaving.z).toBe(initial.z);
  expect(leaving.x).toBeLessThan(-15);
  expect(getClinicVehiclePose(CLINIC_VEHICLE_CYCLE_SECONDS-.2).visible).toBe(false);
  for(let t=.025;t<CLINIC_VEHICLE_CYCLE_SECONDS;t+=.025) {
    const a = getClinicVehiclePose(t-.025), b = getClinicVehiclePose(t);
    expect(Math.hypot(a.x-b.x,a.z-b.z)).toBeLessThan(.21);
  }
});
