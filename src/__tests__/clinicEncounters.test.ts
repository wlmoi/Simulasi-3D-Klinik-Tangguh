import { describe, expect, it } from 'vitest';
import { DEFAULT_SIMULATION_PARAMS, SCENARIO_PRESETS, simulateClinic, getPatientPositionsAtTime, atEncounter } from '@/engines/simulationEngine';

describe('dedicated clinics and active care timing', () => {
  it.each(Object.keys(SCENARIO_PRESETS) as Array<keyof typeof SCENARIO_PRESETS>)('matches active, unique staff and patient assignments in %s', preset => {
    const sim = simulateClinic({...DEFAULT_SIMULATION_PARAMS,...SCENARIO_PRESETS[preset]});
    const specialties = new Set<string>();
    for (let t=0;t<=sim.horizonMin;t+=.25) {
      const occupied = new Set<string>();
      const seeing = new Set<string>();
      for (const snapshot of getPatientPositionsAtTime(sim,t)) {
        const patient = sim.patients[snapshot.patientId];
        const encounter = snapshot.encounter;
        if (!encounter) continue;
        const step = patient.steps.find(s=>s.startMin<=t && t<s.endMin);
        expect(step?.roomId).toBe(encounter.room);
        expect(step?.resourceIndex).toBe(encounter.resource);
        expect(occupied.has(encounter.room)).toBe(false);
        occupied.add(encounter.room);
        const nurseOrRoom = ['triage','treat'].includes(encounter.room) ? 'nurse:'+encounter.resource : 'doctor:'+encounter.resource;
        expect(seeing.has(nurseOrRoom)).toBe(false);
        seeing.add(nurseOrRoom);
        expect(snapshot.usingToilet).toBe(false);
        if (encounter.room==='consult1' || encounter.room==='consult2') {
          specialties.add(encounter.room);
          expect(encounter.room==='consult2').toBe(Boolean(patient.isDental));
          if (encounter.room==='consult2') expect(patient.isRespiratory).toBe(false);
        }
        expect(atEncounter(encounter,encounter.x,encounter.z,.048)).toBe(true);
        expect(atEncounter(encounter,encounter.x+.15,encounter.z,.048)).toBe(false);
      }
    }
    expect(specialties).toEqual(new Set(['consult1','consult2']));
  });
  it('does not assign dental patients to general practice when the dentist is unavailable', () => {
    const sim=simulateClinic({...DEFAULT_SIMULATION_PARAMS,doctors:1});
    expect(sim.patients.filter(p=>p.isDental).length).toBeGreaterThan(0);
    expect(sim.patients.filter(p=>p.isDental).flatMap(p=>p.steps).some(s=>s.state==='consult')).toBe(false);
  });
  it('does not show a staff encounter without an actual clinician or a treatment station without equipment', () => {
    const noNurse=simulateClinic({...DEFAULT_SIMULATION_PARAMS,nurses:0});
    const noEquipment=simulateClinic({...DEFAULT_SIMULATION_PARAMS,...SCENARIO_PRESETS.karhutla,equipmentAvailable:false});
    for (let t=0;t<noNurse.horizonMin;t+=.5) {
      expect(getPatientPositionsAtTime(noNurse,t).some(p=>p.encounter)).toBe(false);
      expect(getPatientPositionsAtTime(noEquipment,t).some(p=>p.encounter?.room==='treat')).toBe(false);
    }
    expect(atEncounter(undefined,0,0)).toBe(false);
  });
});
