'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic, getPatientPositionsAtTime, atEncounter, TOILET_JOURNEY_STOPS, type PatientVisualSnapshot, type VisualEncounter } from '@/engines/simulationEngine';
import { simulateAirQuality } from '@/engines/airQualityEngine';
import { BUILDING_DIMENSIONS, CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { FIRE_EXTINGUISHERS, inspectExtinguisher } from '@/data/fireSafety';
import { CLINICAL_ENGINEER_STOPS, STAFF_CARE_STOPS, nextClinicStaffWaypoint, nextClinicalEngineerWaypoint, nextClinicWaypoint } from '@/engines/clinicWalkRoutes';
import { CLINIC_VEHICLE_INITIAL_SECONDS, getClinicVehiclePose } from '@/engines/clinicVehicleRoute';
import { INDOOR_SEATS, VERANDA_SEATS, type WaitSeat } from '@/data/waitingSeats';
import { createClinicTextures, createCalloutSprite } from './proceduralTextures';
import {
  buildExaminationBed,
  buildExamLamp,
  buildDoctorWorkstation,
  buildClinicalSink,
  buildHepaPurifierUnit,
  buildOxygenAndIVSystem,
  buildVitalSignsStand,
  buildAutoclaveUnit,
  buildBackupGenerator,
  buildWaterTower,
  buildWasteShelter,
  buildFireExtinguisher,
  buildTropicalRoof,
  buildTropicalTree,
  buildParkedCar,
  buildParkedMotorcycle,
  buildParkingSignPole,
  buildWheelchair,
  buildAnthropometricScale,
} from './clinicGeometryBuilder';
import { FloorPlanView } from './FloorPlanView';
import { UI_TEXT } from '@/data/translations';
import type { ViewingMode, InspectableObject, RoomSpec } from '@/types/clinic';
import { RotateCcw, Tag, Flame, ShieldCheck, Box, DoorOpen, Map as MapIcon, Footprints, Layers, Settings } from 'lucide-react';

const CAMERA_PRESETS: Record<
  ViewingMode,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  // Elevated South-East 3/4 exterior view framing BOTH North Main Entrance AND South Akses Tindakan dan Rujukan cleanly clear of left HUD
  exterior: { pos: [25.5, 14.5, 10.5], target: [6.5, 1.2, 4.4] },
  // Steep overhead cutaway framing full building + both Blue & Orange 3D path arrows cleanly to the right of left HUD
  cutaway: { pos: [6.5, 22.8, -1.6], target: [6.5, 0.5, 5.2] },
  floorplan: { pos: [8.0, 24.0, 5.01], target: [8.0, 0.0, 5.0] },
  walkthrough: { pos: [2.8, 1.65, 5.0], target: [9.5, 1.55, 5.0] },
  exploded: { pos: [-6.2, 12.8, -9.5], target: [8.0, 2.3, 5.0] },
  engineering: { pos: [21.5, 12.2, -6.0], target: [9.5, 1.3, 5.0] },
};

const SUBTLE_ROOM_TINTS: Record<RoomSpec['zone'], string> = {
  public: '#F8FAFC',
  clinical: '#EFF6FF',
  resilience: '#E0E7FF',
  support: '#F1F5F9',
  utility: '#FEF9C3',
};

const ZONE_COLORS: Record<RoomSpec['zone'], string> = {
  public: '#DBEAFE',
  clinical: '#E0E7FF',
  resilience: '#C7D2FE',
  support: '#E2E8F0',
  utility: '#FEF3C7',
};

function addStyledBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  opts?: {
    roughness?: number;
    metalness?: number;
    opacity?: number;
    transparent?: boolean;
    emissive?: string;
    emissiveIntensity?: number;
    castShadow?: boolean;
    receiveShadow?: boolean;
    map?: THREE.Texture;
    rotX?: number;
    rotZ?: number;
    inspectData?: InspectableObject;
  }
) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts?.roughness ?? 0.65,
    metalness: opts?.metalness ?? 0.08,
    opacity: opts?.opacity ?? 1,
    transparent: opts?.transparent ?? false,
    map: opts?.map ?? null,
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color('#000000'),
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  if (opts?.rotX) mesh.rotation.x = opts.rotX;
  if (opts?.rotZ) mesh.rotation.z = opts.rotZ;
  mesh.castShadow = opts?.castShadow ?? true;
  mesh.receiveShadow = opts?.receiveShadow ?? true;
  if (opts?.inspectData) {
    mesh.userData.inspect = opts.inspectData;
  }
  parent.add(mesh);
  return mesh;
}

function createMiniRoleTag(label: string, bgColor: string, textColor = '#FFFFFF'): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 48, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = 'bold 26px Tahoma, Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 33);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: tex, transparent: true, depthTest: true, depthWrite: false, alphaTest: 0.08,
  }));
  sp.scale.set(0.94, 0.235, 1);
  sp.position.y = 1.76;
  sp.visible = false;
  sp.userData.labelWidth = Math.min(108, Math.max(50, ctx.measureText(label).width * 0.46 + 18));
  sp.renderOrder = 2;
  return sp;
}

function createArticulatedHuman(
  coatColor: string,
  pantsColor: string,
  accentColor: string,
  options?: {
    hasMask?: boolean;
    hasHelmet?: boolean;
    roleTag?: { label: string; bg: string; text?: string };
    inspectData?: InspectableObject;
  }
) {
  const group = new THREE.Group();
  const rig = new THREE.Group();
  rig.name = "body-rig";
  group.add(rig);
  [-0.08, 0.08].forEach((lx) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.055, 0.32, 10),
      new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.75 })
    );
    const hip = new THREE.Group();
    hip.position.set(lx, 0.62, 0);
    hip.userData.gait = lx < 0 ? 1 : -1;
    leg.position.y = -.15;
    leg.castShadow = true;
    hip.userData.seatHip = true;
    const knee = new THREE.Group();
    knee.name = 'knee';
    knee.position.y = -.30;
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(.055,.05,.32,10),leg.material);
    shin.position.y = -.155;
    shin.castShadow = true;
    knee.add(shin);
    hip.add(leg,knee);
    rig.add(hip);
  });
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.16, 0.44, 6, 12),
    new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.55 })
  );
  torso.position.y = 0.86;
  torso.castShadow = true;
  rig.add(torso);

  [-0.21, 0.21].forEach((ax) => {
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.04, 0.46, 8),
      new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.6 })
    );
    const shoulder = new THREE.Group();
    shoulder.position.set(ax, 1.07, 0);
    shoulder.rotation.z = ax < 0 ? 0.14 : -0.14;
    shoulder.userData.gait = ax < 0 ? -0.65 : 0.65;
    shoulder.name = ax > 0 ? "right-shoulder" : "left-shoulder";
    arm.position.y = -0.23;
    arm.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.047,8,8), new THREE.MeshStandardMaterial({color:'#E5C2A3'}));
    hand.name = ax > 0 ? 'right-hand' : 'left-hand';
    hand.position.y = -.46;
    shoulder.add(arm,hand);
    rig.add(shoulder);
  });

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#E5C2A3', roughness: 0.68 })
  );
  head.position.y = 1.34;
  head.castShadow = true;
  rig.add(head);

  if (options?.hasHelmet) {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.165, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.3, metalness: 0.15 })
    );
    helmet.position.y = 1.38;
    rig.add(helmet);
  } else {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.85 })
    );
    hair.position.y = 1.36;
    rig.add(hair);
  }

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.12, 0.03),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.4 })
  );
  badge.position.set(0.07, 1.0, 0.15);
  rig.add(badge);

  if (options?.hasMask) {
    const mask = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.07, 0.05),
      new THREE.MeshStandardMaterial({ color: '#E0F2FE', roughness: 0.5 })
    );
    mask.position.set(0, 1.3, 0.12);
    rig.add(mask);
  }

  if (options?.roleTag) {
    const tagSprite = createMiniRoleTag(options.roleTag.label, options.roleTag.bg, options.roleTag.text);
    tagSprite.userData.isRoleTag = true;
    group.add(tagSprite);
  }

  if (options?.inspectData) {
    group.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) c.userData.inspect = options.inspectData;
    });
  }
  return group;
}

function updateGait(actor: THREE.Group, dt: number, metresPerSecond: number) {
  const amplitude = THREE.MathUtils.clamp(metresPerSecond * 0.3, 0, 0.46);
  const phase = (Number(actor.userData.stepPhase) || 0) + dt * metresPerSecond * 8.2;
  const idleTime = (Number(actor.userData.idleTime) || 0) + dt;
  actor.userData.stepPhase = phase;
  actor.userData.idleTime = idleTime;
  const seat = actor.userData.seat as WaitSeat | undefined;
  const parked = Boolean(seat && Math.hypot(actor.position.x-seat.x,actor.position.z-seat.z)<.07 && metresPerSecond<.12);
  const seated = THREE.MathUtils.lerp(Number(actor.userData.seatedAmount)||0,parked?1:0,1-Math.exp(-dt*9));
  actor.userData.seatedAmount = seated;
  if (seat && parked) {
    const delta = Math.atan2(Math.sin(seat.facing-actor.rotation.y),Math.cos(seat.facing-actor.rotation.y));
    actor.rotation.y += delta * (1 - Math.exp(-dt * 9));
  }
  const rig = actor.getObjectByName("body-rig") ?? actor;
  // Natural subtle forward walk lean + gentle idle breathing motion
  const targetLean = (1 - seated) * amplitude * 0.14;
  rig.rotation.x = THREE.MathUtils.lerp(rig.rotation.x, targetLean, 1 - Math.exp(-dt * 10));
  const breathe = (1 - Math.min(1, amplitude * 2.5)) * Math.sin(idleTime * 2.1 + (actor.id % 7)) * 0.012;
  rig.scale.y = 1 + breathe;
  rig.children.forEach((limb) => {
    if (typeof limb.userData.gait !== 'number') return;
    const reach = limb.name === 'right-shoulder' ? Number(actor.userData.reach) || 0 : 0;
    const swing = (1-seated)*(1-reach)*Math.sin(phase)*amplitude*limb.userData.gait
      - (limb.userData.seatHip ? seated*Math.PI/2 : 0) - 1.33 * reach;
    const knee = limb.getObjectByName('knee');
    if (knee) {
      // Natural knee flexion during walking stride blended smoothly with seated bend
      const strideBend = (1 - seated) * Math.max(0, -Math.sin(phase) * limb.userData.gait) * amplitude * 1.25;
      knee.rotation.x = THREE.MathUtils.lerp(knee.rotation.x, seated * Math.PI / 2 + strideBend, 1 - Math.exp(-dt * 14));
    }
    limb.rotation.x = THREE.MathUtils.lerp(limb.rotation.x, swing, 1 - Math.exp(-dt * 14));
  });
}

// Keep the navigation root beside the bed. Only the visual rig moves onto the mattress.
const ENCOUNTER_SEATS = {
  triage: {x: 11.4,z: 2.22,facing: Math.PI},
  consult1: {x: 1.45,z: 7.97,facing: Math.PI},
};
const RECLINE_ANCHORS = {
  treat: {x:9.10,y:.81,z:8.88,pitch:-Math.PI/2},
  consult2: {x:6.06,y:.66,z:9.19,pitch:-1.30},
};
const reclineRotation = new THREE.Quaternion();
const X_AXIS = new THREE.Vector3(1,0,0);
const Y_AXIS = new THREE.Vector3(0,1,0);
const blendStand = new THREE.Quaternion();
const blendBed = new THREE.Quaternion();
const bedOffset = new THREE.Vector3();

function poseOnBed(actor: THREE.Group, dt: number, kind?: keyof typeof RECLINE_ANCHORS) {
  const rig = actor.getObjectByName('body-rig');
  if (!rig) return 0;
  const old = Number(actor.userData.recline) || 0;
  if (kind) actor.userData.reclineKind = kind;
  const previousKind = actor.userData.reclineKind as keyof typeof RECLINE_ANCHORS | undefined;
  const anchor = RECLINE_ANCHORS[previousKind ?? 'treat'];
  const progress = THREE.MathUtils.clamp(old + (kind ? 1 : -1) * dt / 1.02, 0, 1);
  actor.userData.recline = progress;
  const t = THREE.MathUtils.smoothstep(progress,0,1);
  blendBed.setFromAxisAngle(Y_AXIS,-actor.rotation.y).multiply(reclineRotation.setFromAxisAngle(X_AXIS,anchor.pitch));
  rig.quaternion.slerpQuaternions(blendStand,blendBed,t);
  bedOffset.set(anchor.x-actor.position.x,anchor.y,anchor.z-actor.position.z).applyAxisAngle(Y_AXIS,-actor.rotation.y);
  rig.position.copy(bedOffset.multiplyScalar(t));
  const tag = actor.children.find(obj => obj.userData.isRoleTag);
  if (tag) tag.position.y = THREE.MathUtils.lerp(1.85,1.44,t);
  return progress;
}

export function ClinicViewport3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [showLabels, setShowLabels] = useState(false);
  const npcLabelsEnabled = useRef(false);

  const language = useSimulatorStore((s) => s.language);
  const viewingMode = useSimulatorStore((s) => s.viewingMode);
  const setViewingMode = useSimulatorStore((s) => s.setViewingMode);
  const graphicsQuality = useSimulatorStore((s) => s.graphicsQuality);
  const simParams = useSimulatorStore((s) => s.simParams);
  const applyScenarioPreset = useSimulatorStore((s) => s.applyScenarioPreset);
  const wildfireVisible = useSimulatorStore((s) => s.simParams.outdoorPm25 > 60);
  const triggerCameraReset = useSimulatorStore((s) => s.triggerCameraReset);
  const cameraResetNonce = useSimulatorStore((s) => s.cameraResetNonce);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const t = UI_TEXT[language];
  const simResult = useMemo(() => simulateClinic(simParams), [simParams]);
  const airResult = useMemo(() => simulateAirQuality(simParams), [simParams]);

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    sunLight: THREE.DirectionalLight;
    roofGroup: THREE.Group;
    wallsGroup: THREE.Group;
    furnGroup: THREE.Group;
    cleanerMesh: THREE.Group | null;
    treesGroup: THREE.Group;
    labelsGroup: THREE.Group;
    conduitGroup: THREE.Group;
    patientsGroup: THREE.Group;
    patientMeshMap: Map<number, { mesh: THREE.Group; targetX: number; targetZ: number; isWaiting: boolean; usingToilet: boolean; encounter?: VisualEncounter; exiting?: boolean; toiletJourney?: PatientVisualSnapshot["toiletJourney"] }>;
    staffGroup: THREE.Group;
    escortNurseMesh: THREE.Group | null;
    clinicalEngMesh: THREE.Group | null;
    pharmacistMesh: THREE.Group | null;
    doctor1Mesh: THREE.Group | null;
    doctor2Mesh: THREE.Group | null;
    doors: Array<{ id: string; pivot: THREE.Group; x: number; z: number; openDir: number; manualOpen: boolean; held: number }>;
    acLedMaterials: THREE.MeshStandardMaterial[];
    wallMaterials: THREE.MeshStandardMaterial[];
    roomFloorMap: Map<string, THREE.MeshStandardMaterial>;
    equipMaterialMap: Map<string, THREE.MeshStandardMaterial>;
    pmScreenMat: THREE.MeshStandardMaterial;
    pmNormalTex: THREE.CanvasTexture;
    pmHazeTex: THREE.CanvasTexture;
    outdoorSmokeMesh: THREE.InstancedMesh;
    outdoorSmokeMat: THREE.MeshStandardMaterial;
    smokeSeeds: Array<{ x: number; y: number; z: number; radius: number; phase: number }>;
    desiredCamPos: THREE.Vector3;
    desiredCamTarget: THREE.Vector3;
    animatingCam: boolean;
  } | null>(null);

  useEffect(() => {
    if (viewingMode === 'floorplan') return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch (err) {
      setWebglError(err instanceof Error ? err.message : 'WebGL unavailable');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, graphicsQuality === 'high' ? 2 : 1.25));
    renderer.setSize(Math.max(1,container.clientWidth), Math.max(1,container.clientHeight));
    renderer.shadowMap.enabled = graphicsQuality === 'high';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#D5E6F5');
    scene.fog = new THREE.Fog('#D5E6F5', 44, 115);

    // Studio Architectural PBR Environment Map (realistic chrome, glass & porcelain reflections)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const textures = createClinicTextures();

    const camera = new THREE.PerspectiveCamera(
      38,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.2,
      180
    );
    const initialPreset = CAMERA_PRESETS[useSimulatorStore.getState().viewingMode] || CAMERA_PRESETS.cutaway;
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.target.set(...initialPreset.target);
    controls.minDistance = 4;
    controls.maxDistance = 46;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.update();

    // Multi-layered Architectural Lighting
    scene.add(new THREE.HemisphereLight('#F0F9FF', '#475569', 0.72));
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.22));

    const sunLight = new THREE.DirectionalLight('#FFFDF5', 1.72);
    sunLight.position.set(20, 29, -15);
    sunLight.castShadow = graphicsQuality === 'high';
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.left = -24;
    sunLight.shadow.camera.right = 24;
    sunLight.shadow.camera.top = 24;
    sunLight.shadow.camera.bottom = -24;
    sunLight.shadow.bias = -0.0004;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight('#BFDBFE', 0.45);
    rimLight.position.set(-18, 14, 18);
    scene.add(rimLight);

    // Subtle interior ceiling fill lights so medical equipment shines clearly in cutaway
    [
      [4.5, 2.7, 2.5],
      [11.0, 2.7, 2.5],
      [4.5, 2.7, 8.0],
      [10.0, 2.7, 8.0],
    ].forEach(([lx, ly, lz]) => {
      const pt = new THREE.PointLight('#F8FAFC', 0.55, 9, 1.5);
      pt.position.set(lx, ly, lz);
      scene.add(pt);
    });

    // === TEXTURED TROPICAL SITE, CLEAR CAR & MOTO PARKING LOT, ROAD & LANDSCAPING ===
    addStyledBox(scene, 92, 0.14, 82, 8, -0.07, 5, '#FFFFFF', {
      map: textures.lawnGrass,
      roughness: 0.95,
      castShadow: false,
    });
    // Main Entrance Paving Apron + Expanded Asphalt Patient Car & Motorcycle Parking Zones
    addStyledBox(scene, 32, 0.06, 8.4, 7.2, 0.01, -4.0, '#FFFFFF', {
      map: textures.pavingConcrete,
      roughness: 0.85,
      castShadow: false,
    });
    // Dedicated Dark Asphalt Patient Car Parking Pad (Front-West: 4 wide car bays x: -8.6..1.0)
    addStyledBox(scene, 10.0, 0.065, 4.6, -3.8, 0.015, -5.6, '#334155', { roughness: 0.9, castShadow: false });
    // Dedicated Dark Asphalt Patient Motorcycle Parking Pad (Front-East: 6 motorcycle bays x: 9.8..18.6)
    addStyledBox(scene, 9.0, 0.065, 4.6, 14.2, 0.015, -5.6, '#334155', { roughness: 0.9, castShadow: false });

    // Bright White Car Parking Bay Stripes & Concrete Wheel Stoppers (Front-West: 4 Patient Car Bays)
    [-8.6, -6.2, -3.8, -1.4, 1.0].forEach((px) =>
      addStyledBox(scene, 0.12, 0.012, 4.3, px, 0.052, -5.6, '#F8FAFC', { castShadow: false })
    );
    [-7.4, -5.0, -2.6, -0.2].forEach((cx) =>
      addStyledBox(scene, 1.65, 0.12, 0.16, cx, 0.09, -3.75, '#F59E0B', { roughness: 0.8 })
    );
    // Patient Motorcycle Parking Bay Stripes (Front-East: 6 Bays)
    [10.0, 11.4, 12.8, 14.2, 15.6, 17.0, 18.4].forEach((px) =>
      addStyledBox(scene, 0.1, 0.012, 3.8, px, 0.052, -5.6, '#F8FAFC', { castShadow: false })
    );
    addStyledBox(scene, 8.4, 0.12, 0.16, 14.2, 0.09, -3.75, '#F59E0B', { roughness: 0.8 });

    // Standing Blue "P PARKIR KLINIK" Signboard Poles & Parked Patient Vehicles
    const signWest = buildParkingSignPole(textures);
    signWest.position.set(-8.8, 0.04, -3.4);
    scene.add(signWest);
    const signEast = buildParkingSignPole(textures);
    signEast.position.set(18.7, 0.04, -3.4);
    scene.add(signEast);

    const car1 = buildParkedCar('#E2E8F0');
    car1.position.set(-7.4, 0.05, -5.65);
    scene.add(car1);
    const car2 = buildParkedCar('#475569');
    car2.position.set(-5.0, 0.05, -5.65);
    scene.add(car2);
    const car3 = buildParkedCar('#025aab');
    car3.position.set(-2.6, 0.05, -5.65);
    scene.add(car3);

    [10.7, 12.1, 13.5, 14.9, 16.3].forEach((mx, idx) => {
      const moto = buildParkedMotorcycle(
        idx === 0 ? '#025aab' : idx === 1 ? '#DC2626' : idx === 2 ? '#334155' : idx === 3 ? '#1E3A5F' : '#475569'
      );
      moto.position.set(mx, 0.05, -5.25);
      scene.add(moto);
    });

    // Asphalt Village Access Road in front of parking
    addStyledBox(scene, 78, 0.05, 4.4, 8, 0.005, -10.4, '#2D3748', { roughness: 0.92, castShadow: false });
    // Continuous asphalt connection from public road to the west visitor bays.
    addStyledBox(scene,6.6,.052,2.70,2.0,.019,-8.65,'#334155',{roughness:.92,castShadow:false});
    const arrivalCar = buildParkedCar('#0D9488');
    scene.add(arrivalCar);
    for (let rx = -24; rx <= 40; rx += 3.6) {
      addStyledBox(scene, 1.8, 0.01, 0.14, rx, 0.036, -10.4, '#F8FAFC', { castShadow: false });
    }

    // Rear Paving Apron: Dedicated STAFF PARKING (South-West, behind clinic) + AMBULANCE BAY (South-East)
    addStyledBox(scene, 21.5, 0.06, 5.8, 5.2, 0.01, 13.1, '#FFFFFF', {
      map: textures.pavingConcrete,
      roughness: 0.85,
      castShadow: false,
    });
    // Dedicated Rear Staff Parking Asphalt Pad (x: -4.2..5.4, z: 11.2..15.2)
    addStyledBox(scene, 9.6, 0.065, 4.2, 0.6, 0.016, 13.2, '#334155', { roughness: 0.9, castShadow: false });
    [-4.0, -1.6, 0.8, 3.2].forEach((px) =>
      addStyledBox(scene, 0.11, 0.012, 3.9, px, 0.052, 13.2, '#F8FAFC', { castShadow: false })
    );
    [-2.8, -0.4, 2.0].forEach((cx) =>
      addStyledBox(scene, 1.6, 0.11, 0.15, cx, 0.085, 11.45, '#025aab', { roughness: 0.8 })
    );
    // Staff Parked Cars (behind clinic!)
    const staffCar1 = buildParkedCar('#334155');
    staffCar1.position.set(-2.8, 0.05, 13.3);
    staffCar1.rotation.y = Math.PI;
    scene.add(staffCar1);
    const staffCar2 = buildParkedCar('#CBD5E1');
    staffCar2.position.set(-0.4, 0.05, 13.3);
    staffCar2.rotation.y = Math.PI;
    scene.add(staffCar2);
    // Staff Parked Motorcycles (behind clinic!)
    [3.7, 4.45, 5.15].forEach((mx, idx) => {
      const sMoto = buildParkedMotorcycle(idx === 0 ? '#0F172A' : idx === 1 ? '#025aab' : '#64748B');
      sMoto.position.set(mx, 0.05, 13.0);
      sMoto.rotation.y = Math.PI;
      scene.add(sMoto);
    });
    const signStaff = buildParkingSignPole(textures);
    signStaff.position.set(-4.35, 0.04, 11.4);
    signStaff.rotation.y = Math.PI;
    scene.add(signStaff);

    // Drop-Off Bay for Accompanying & Partner Referral Vehicles (Titik Turun Pasien - South-East) + Clean Non-Overlapping East Perimeter Access Drive
    addStyledBox(scene, 7.2, 0.036, 3.8, 10.1, 0.032, 13.1, '#334155', { roughness: 0.9, castShadow: false });
    addStyledBox(scene, 7.3, 0.01, 0.16, 10.1, 0.056, 11.2, '#F97316', { castShadow: false });
    addStyledBox(scene, 7.3, 0.01, 0.16, 10.1, 0.056, 15.0, '#F97316', { castShadow: false });
    // Non-overlapping East one-way vehicle access lane (x: 19.2..22.2) + South-East connector (x: 13.7..19.2) cleanly above concrete apron (top y=0.050, ZERO z-fighting!)
    addStyledBox(scene, 3.0, 0.036, 23.2, 20.7, 0.032, 3.3, '#334155', { roughness: 0.92, castShadow: false });
    addStyledBox(scene, 5.5, 0.036, 3.4, 16.45, 0.032, 13.1, '#334155', { roughness: 0.92, castShadow: false });
    // Crisp architectural concrete curb edgings along East lane & South drop-off perimeter
    addStyledBox(scene, 0.14, 0.09, 23.2, 22.25, 0.045, 3.3, '#CBD5E1', { roughness: 0.8 });
    addStyledBox(scene, 0.14, 0.09, 19.6, 19.14, 0.045, 1.5, '#CBD5E1', { roughness: 0.8 });
    addStyledBox(scene, 15.8, 0.09, 0.14, 14.35, 0.045, 14.95, '#CBD5E1', { roughness: 0.8 });
    // Crisp Zebra Cross at the East vehicle-pedestrian crossing (y = 0.056, cleanly above 0.050 asphalt — ZERO z-fighting!)
    [-5.0, -4.5, -4.0, -3.5].forEach((zz) =>
      addStyledBox(scene, 2.6, 0.008, 0.22, 20.7, 0.056, zz, '#F8FAFC', { castShadow: false })
    );
    // Step-Free Wheelchair & Stretcher Ramp connecting Drop-Off Bay (z = 12.2) -> Akses Tindakan dan Rujukan (10.1, 10.0)
    addStyledBox(scene, 2.1, 0.14, 2.25, 10.1, 0.13, 11.08, '#E2E8F0', { rotX: -0.075, roughness: 0.72 });
    addStyledBox(scene, 2.1, 0.02, 0.24, 10.1, 0.058, 12.18, '#F97316', { castShadow: false });
    // Orange-accented side curbs & stainless handrails along the step-free treatment ramp
    [9.12, 11.08].forEach((rx) => {
      addStyledBox(scene, 0.05, 0.05, 2.1, rx, 0.82, 11.05, '#EA580C', { metalness: 0.55, roughness: 0.3 });
      [10.2, 11.1, 11.95].forEach((rz) =>
        addStyledBox(scene, 0.05, 0.78, 0.05, rx, 0.42, rz, '#475569', { metalness: 0.7 })
      );
    });
    // Protective Drop-Off Canopy & Signboard ("AKSES TINDAKAN DAN RUJUKAN") on South Facade with warm recessed soffit light
    [8.75, 11.45].forEach((cx) => {
      addStyledBox(scene, 0.22, 2.85, 0.22, cx, 1.55, 12.05, '#F8FAFC', { roughness: 0.5 });
      addStyledBox(scene, 0.32, 0.5, 0.32, cx, 0.3, 12.05, '#EA580C', { roughness: 0.7 });
    });
    addStyledBox(scene, 3.2, 0.22, 2.35, 10.1, 3.06, 11.12, '#EA580C', { roughness: 0.4 });
    addStyledBox(scene, 2.2, 0.04, 0.22, 10.1, 2.94, 11.12, '#FEF3C7', { emissive: '#FEF3C7', emissiveIntensity: 0.6, castShadow: false });
    addStyledBox(scene, 3.05, 0.68, 0.1, 10.1, 3.46, 12.28, '#FFFFFF', {
      map: textures.treatmentAccessSign,
      roughness: 0.3,
      metalness: 0.1,
    });

    addStyledBox(scene, 3.8, 0.06, 11.2, 17.8, 0.01, 5.2, '#94A3B8', { roughness: 0.88, castShadow: false });
    // Perimeter Stormwater Drainage Grate Channels
    addStyledBox(scene, 17.4, 0.04, 0.34, 8, 0.025, -0.45, '#334155', { castShadow: false });
    addStyledBox(scene, 17.4, 0.04, 0.34, 8, 0.025, 10.45, '#334155', { castShadow: false });
    // Low Manicured Garden Hedge cleanly outside the front veranda (x: 10.2..15.6, zero veranda overlap)
    addStyledBox(scene, 5.4, 0.55, 0.65, 12.9, 0.28, -0.65, '#2E6142', { roughness: 0.9 });

    // === MAIN CONCRETE PLINTH, WIDENED COVERED VERANDA, OUTDOOR WAITING BENCHES & ACCESSIBLE RAMP ===
    addStyledBox(scene, 16.4, 0.26, 10.4, 8, 0.13, 5, '#CBD5E1', { roughness: 0.78 });
    // Widened shaded front veranda (x: -0.2..9.8, z: -3.15..-0.20) cleanly abutting main plinth with zero z-fighting
    addStyledBox(scene, 10.0, 0.26, 2.95, 4.8, 0.13, -1.675, '#E2E8F0', { roughness: 0.72 });

    // Outdoor Shaded Waiting Benches on Widened Veranda (for accompanying family & overflow waiting)
    [6.65, 8.65].forEach((bx) => {
      addStyledBox(scene, 1.55, 0.08, 0.52, bx, 0.56, -1.55, '#025aab', { roughness: 0.6 });
      addStyledBox(scene, 1.55, 0.42, 0.07, bx, 0.8, -1.3, '#3d4ee8', { roughness: 0.6 });
      [-0.62, 0.62].forEach((lx) =>
        addStyledBox(scene, 0.07, 0.44, 0.48, bx + lx, 0.36, -1.55, '#334155', { metalness: 0.65 })
      );
    });
    // Compact Security Check-in Podium on West Veranda beside ramp
    addStyledBox(scene, 0.72, 1.05, 0.52, 0.65, 0.78, -2.35, '#1E3A5F', { roughness: 0.5 });
    addStyledBox(scene, 0.78, 0.06, 0.58, 0.65, 1.32, -2.35, '#025aab', { roughness: 0.4 });

    // Accessible Pedestrian Ramp with Yellow Tactile Warning Strip & Double Handrails
    addStyledBox(scene, 3.2, 0.14, 1.6, -1.75, 0.07, -1.55, '#CBD5E1', { rotZ: 0.06 });
    addStyledBox(scene, 0.35, 0.02, 1.55, -3.15, 0.05, -1.55, '#F59E0B', { castShadow: false });
    [-2.25, -0.85].forEach((rz) => {
      addStyledBox(scene, 3.1, 0.045, 0.045, -1.75, 0.76, rz, '#025aab', { metalness: 0.65, roughness: 0.25 });
      addStyledBox(scene, 3.1, 0.035, 0.035, -1.75, 0.48, rz, '#3d4ee8', { metalness: 0.65, roughness: 0.25 });
      [-3.1, -1.75, -0.35].forEach((px) => {
        addStyledBox(scene, 0.045, 0.76, 0.045, px, 0.38, rz, '#475569', { metalness: 0.7 });
      });
    });

    // Widened Porch Architectural Columns with Stone Plinth Bases
    [0.15, 4.95, 9.55].forEach((cx) => {
      addStyledBox(scene, 0.38, 0.65, 0.38, cx, 0.45, -2.85, '#64748B', { roughness: 0.8 });
      addStyledBox(scene, 0.26, 2.6, 0.26, cx, 2.0, -2.85, '#F8FAFC', { roughness: 0.5 });
    });
    // Widened Entrance Canopy Fascia, Recessed Soffit Lights & Crisp Clinic Signboard ("KLINIK PRATAMA TANGGUH KARHUTLA")
    addStyledBox(scene, 10.2, 0.24, 3.4, 4.8, 3.22, -1.6, '#025aab', { roughness: 0.4 });
    [2.5, 7.1].forEach((lx) =>
      addStyledBox(scene, 2.2, 0.04, 0.22, lx, 3.08, -1.6, '#F8FAFC', { emissive: '#E0F2FE', emissiveIntensity: 0.65, castShadow: false })
    );
    addStyledBox(scene, 6.4, 0.96, 0.12, 4.8, 3.74, -3.22, '#FFFFFF', {
      map: textures.facadeSign,
      roughness: 0.3,
      metalness: 0.1,
    });
    // Architectural Outdoor Planter Boxes & Glowing Bollard Lights cleanly clear of parking stoppers & canopy columns
    [
      [1.55, -3.55],
      [8.25, -3.55],
      [8.05, 12.05],
      [12.15, 12.05],
    ].forEach(([px, pz]) => {
      addStyledBox(scene, 0.64, 0.44, 0.64, px, 0.24, pz, '#475569', { roughness: 0.7 });
      const shrub = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.34, 1),
        new THREE.MeshStandardMaterial({ color: '#2F6F4E', roughness: 0.85 })
      );
      shrub.position.set(px, 0.65, pz);
      shrub.castShadow = true;
      scene.add(shrub);
    });
    [
      [2.15, -3.55],
      [7.65, -3.55],
      [7.35, 12.05],
      [12.85, 12.05],
    ].forEach(([bx, bz]) => {
      addStyledBox(scene, 0.14, 0.78, 0.14, bx, 0.41, bz, '#1E293B', { metalness: 0.6, roughness: 0.35 });
      addStyledBox(scene, 0.15, 0.14, 0.15, bx, 0.78, bz, '#FEF3C7', { emissive: '#FDE68A', emissiveIntensity: 0.85, castShadow: false });
    });

    // Central Circulation Corridor Floor (Textured Porcelain with Guide Strip)
    addStyledBox(scene, 15.9, 0.02, 2.0, 8, 0.265, 5.0, '#FFFFFF', {
      map: textures.corridorFloor,
      roughness: 0.35,
      metalness: 0.08,
      castShadow: false,
    });

    // === INTERACTIVE ROOM FLOOR SLABS (Porcelain Tile Texture) ===
    const roomFloorMap = new Map<string, THREE.MeshStandardMaterial>();
    CLINIC_ROOMS.forEach((room) => {
      const inspectData: InspectableObject = {
        kind: 'room',
        id: room.id,
        title: room.name,
        metricValue: `${room.w * room.d} m²`,
        metricLabel: {
          id: `${room.w} m x ${room.d} m (${room.patientCapacity} pasien)`,
          en: `${room.w} m x ${room.d} m (${room.patientCapacity} patients)`,
        },
        summary: room.functionSummary,
        details: [room.technicalDetails, room.regulationNote],
        evidence: 'planning_assumption',
        focusPosition: [room.x + room.w / 2, 1.0, room.z + room.d / 2],
      };
      const mesh = addStyledBox(
        scene,
        room.w - 0.16,
        0.03,
        room.d - 0.16,
        room.x + room.w / 2,
        0.265,
        room.z + room.d / 2,
        '#FFFFFF',
        { map: textures.ceramicFloor, roughness: 0.32, metalness: 0.08, castShadow: false, inspectData }
      );
      roomFloorMap.set(room.id, mesh.material as THREE.MeshStandardMaterial);
    });

    // === DETAILED EXTERIOR & INTERIOR WALLS ===
    const wallsGroup = new THREE.Group();
    const wallMaterials: THREE.MeshStandardMaterial[] = [];
    const wh = BUILDING_DIMENSIONS.wallHeight;
    const addWall = (w: number, d: number, x: number, z: number, color = '#F8FAFC', useStucco = true) => {
      const m = addStyledBox(wallsGroup, w, wh, d, x, wh / 2 + 0.26, z, color, {
        map: useStucco ? textures.stuccoWall : undefined,
        roughness: 0.78,
      });
      wallMaterials.push(m.material as THREE.MeshStandardMaterial);
      // Crisp dark-slate architectural section-cut top coping strip so every room boundary is razor-clear!
      const cap = addStyledBox(wallsGroup, w + 0.01, 0.05, d + 0.01, x, wh + 0.285, z, '#1E293B', {
        roughness: 0.5,
        castShadow: false,
      });
      wallMaterials.push(cap.material as THREE.MeshStandardMaterial);
    };
    // Exterior Perimeter Walls (South Wall splits cleanly at x = 9.50..10.70 for "Akses Tindakan dan Rujukan"!)
    addWall(2.1, 0.16, 1.05, 0.08);
    addWall(2.1, 0.16, 4.95, 0.08);
    addWall(10.0, 0.16, 11.0, 0.08);
    addWall(9.5, 0.16, 4.75, 9.92);
    addWall(5.3, 0.16, 13.35, 9.92);
    addWall(0.16, 10.0, 0.08, 5.0);
    addWall(0.16, 10.0, 15.92, 5.0);
    // Double Glass Sliding Entrance Door Frame (Main General Entrance - Blue Jalur Umum)
    const frontDoorPanel = addStyledBox(wallsGroup, 1.8, 2.35, 0.08, 3.0, 1.44, 0.08, '#93C5FD', {
      roughness: 0.1,
      metalness: 0.6,
      opacity: 0.52,
      transparent: true,
      castShadow: false,
    });
    addStyledBox(wallsGroup, 1.9, 0.1, 0.18, 3.0, 2.62, 0.08, '#334155');
    // Exterior Frame Header for "Akses Tindakan dan Rujukan" (x = 10.1, z = 9.92 — Orange Jalur Tindakan)
    addStyledBox(wallsGroup, 1.32, 0.12, 0.2, 10.1, 2.52, 9.92, '#EA580C', { roughness: 0.4 });
    // Architectural #025aab & #3d4ee8 Exterior Accent Bands + Crisp Corner Pilasters
    addStyledBox(wallsGroup, 16.16, 0.28, 0.04, 8, 0.52, -0.02, '#025aab', { castShadow: false });
    addStyledBox(wallsGroup, 9.48, 0.28, 0.04, 4.74, 0.52, 10.02, '#025aab', { castShadow: false });
    addStyledBox(wallsGroup, 5.3, 0.28, 0.04, 13.35, 0.52, 10.02, '#025aab', { castShadow: false });
    addStyledBox(wallsGroup, 0.04, 0.28, 10.16, -0.02, 0.52, 5.0, '#025aab', { castShadow: false });
    addStyledBox(wallsGroup, 0.04, 0.28, 10.16, 16.02, 0.52, 5.0, '#025aab', { castShadow: false });
    [
      [0.06, 0.06],
      [15.94, 0.06],
      [0.06, 9.94],
      [15.94, 9.94],
    ].forEach(([cx, cz]) => {
      addStyledBox(wallsGroup, 0.24, wh + 0.06, 0.24, cx, wh / 2 + 0.26, cz, '#E2E8F0', { roughness: 0.55 });
    });

    // Detailed Aluminum-Framed Windows with Sunshade Hoods
    const addWindow = (wx: number, wz: number, dirZ: number) => {
      addStyledBox(wallsGroup, 1.65, 1.25, 0.2, wx, 1.62, wz, '#1E293B', { metalness: 0.5, roughness: 0.35 });
      addStyledBox(wallsGroup, 1.5, 1.1, 0.22, wx, 1.62, wz, '#93C5FD', {
        roughness: 0.08,
        metalness: 0.75,
        opacity: 0.62,
        transparent: true,
        castShadow: false,
      });
      // Center vertical mullion & sunshade canopy hood
      addStyledBox(wallsGroup, 0.06, 1.15, 0.24, wx, 1.62, wz, '#1E293B');
      addStyledBox(wallsGroup, 1.85, 0.08, 0.45, wx, 2.32, wz + dirZ * 0.22, '#025aab');
    };
    [1.1, 6.2, 12.0].forEach((wx) => addWindow(wx, 0.08, -1));
    [1.75, 5.25, 8.15, 12.25, 14.75].forEach((wx) => addWindow(wx, 9.92, 1));

    // External Split AC Condenser / Exhaust Fan Units mounted strictly on solid window-free wall piers (ZERO window overlap!)
    const addOutdoorAcUnit = (x: number, y: number, z: number, rotY: number) => {
      const unit = new THREE.Group();
      unit.position.set(x, y, z);
      unit.rotation.y = rotY;
      addStyledBox(unit, 0.78, 0.54, 0.3, 0, 0, 0, '#E2E8F0', { roughness: 0.45 });
      addStyledBox(unit, 0.36, 0.36, 0.03, -0.14, 0, 0.165, '#1E293B', { roughness: 0.5 });
      // Mounting wall brackets cleanly tucked under condenser
      [-0.28, 0.28].forEach((bx) => {
        addStyledBox(unit, 0.05, 0.05, 0.32, bx, -0.29, -0.01, '#475569', { metalness: 0.65 });
      });
      wallsGroup.add(unit);
    };
    // 1 unit on solid South pier between Poli Umum (1.75) & Poli Gigi (5.25) windows (>0.53 m clear on both sides)
    addOutdoorAcUnit(3.5, 0.92, 10.17, 0);
    // 2 units on solid window-free East utility wall facing generator & water pad
    addOutdoorAcUnit(16.17, 0.92, 3.45, Math.PI / 2);
    addOutdoorAcUnit(16.17, 0.92, 7.45, Math.PI / 2);

    // Interior Partition Walls with Timber Door Frames
    const addPartition = (w: number, d: number, x: number, z: number) =>
      addWall(w, d, x, z, '#EEF2F7', false);
    // North Wing Partitions: Waiting+HEPA (0..8.5) | Accessible Toilet (8.5..10.5) | Triage (10.5..13.5) | Utility (13.5..16.0)
    addPartition(0.14, 4.0, 8.5, 2.0);
    addPartition(0.14, 4.0, 10.5, 2.0);
    addPartition(0.14, 4.0, 13.5, 2.0);
    // North Corridor Wall (z = 4.0) with exact door openings at x = 4.25, 9.5, 12.0, 14.75
    addPartition(3.7, 0.14, 1.85, 4.0);
    addPartition(4.22, 0.14, 6.91, 4.0);
    addPartition(1.52, 0.14, 10.74, 4.0);
    addPartition(1.8, 0.14, 13.4, 4.0);
    addPartition(0.8, 0.14, 15.6, 4.0);
    addPartition(0.14, 4.0, 3.5, 8.0);
    addPartition(0.14, 4.0, 7.0, 8.0);
    addPartition(0.14, 4.0, 11.0, 8.0);
    addPartition(0.14, 4.0, 13.5, 8.0);
    addPartition(1.25, 0.14, 0.62, 6.0);
    addPartition(2.5, 0.14, 3.5, 6.0);
    addPartition(2.6, 0.14, 7.1, 6.0);
    addPartition(2.2, 0.14, 10.7, 6.0);
    addPartition(1.6, 0.14, 13.5, 6.0);

    // === INTERACTIVE HINGED ROOM DOORS (Auto-Open for Patients/Nurses + Click to Open/Close!) ===
    const doors: Array<{ id: string; pivot: THREE.Group; x: number; z: number; openDir: number; manualOpen: boolean; held: number }> = [];
    CLINIC_ROOMS.forEach((room) => {
      if (room.doorOrientation !== 'horizontal') return;
      const dx = room.door[0];
      const dz = room.door[1];
      const dw = Math.min(1.05, room.doorWidth);
      const hingeX = dx - dw / 2;
      const openDir = dz <= 4.1 ? 1 : -1; // Swing inward into each room

      const pivot = new THREE.Group();
      pivot.position.set(hingeX, 0.28, dz);

      const doorInspect: InspectableObject = {
        kind: 'equipment',
        id: `door-${room.id}`,
        title: { id: `Pintu ${room.name.id}`, en: `${room.name.en} Door` },
        metricValue: `${Math.round(dw * 100)} cm`,
        metricLabel: { id: 'Klik pintu untuk buka atau tutup manual', en: 'Click door to toggle open or closed' },
        summary: {
          id: 'Pintu klinis berengsel dengan kaca intip yang terbuka otomatis saat pasien atau suster melintas dan dapat dibuka tutup manual',
          en: 'Hinged clinical vision panel door opening automatically for patients or nurses and clickable to toggle manually',
        },
        details: [
          {
            id: 'Lebar bukaan ramah aksesibilitas pasien serta kursi roda',
            en: 'Clear opening width sized for patient and wheelchair accessibility',
          },
        ],
        evidence: 'planning_assumption',
      };

      // Door leaf (wood-slate architectural finish) + vision glass + chrome handle
      const leaf = addStyledBox(pivot, dw - 0.04, 2.15, 0.06, dw / 2, 1.075, 0, '#CBD5E1', {
        roughness: 0.45,
        metalness: 0.15,
        inspectData: doorInspect,
      });
      leaf.userData.doorId = room.id;
      const glassPanel = addStyledBox(pivot, 0.24, 0.72, 0.075, dw * 0.65, 1.48, 0, '#93C5FD', {
        roughness: 0.1,
        metalness: 0.6,
        opacity: 0.65,
        transparent: true,
        castShadow: false,
        inspectData: doorInspect,
      });
      glassPanel.userData.doorId = room.id;
      const handle = addStyledBox(pivot, 0.14, 0.04, 0.14, dw - 0.14, 1.02, 0, '#334155', {
        metalness: 0.85,
        roughness: 0.2,
        inspectData: doorInspect,
      });
      handle.userData.doorId = room.id;

      wallsGroup.add(pivot);
      doors.push({ id: room.id, pivot, x: dx, z: dz, openDir, manualOpen: false, held: 0 });
    });

    // Dedicated Exterior Hinged Door: "Akses Tindakan dan Rujukan" (x = 10.10, z = 9.92, opens on demand; closed in smoke-alert mode!)
    {
      const dw = 1.18;
      const pivot = new THREE.Group();
      pivot.position.set(10.1 - dw / 2, 0.28, 9.92);
      const extDoorInspect: InspectableObject = {
        kind: 'equipment',
        id: 'door-treat-ext',
        title: { id: 'Pintu Akses Tindakan dan Rujukan', en: 'Treatment and Referral Access Door' },
        metricValue: '120 cm (verifikasi)',
        metricLabel: { id: 'Pintu luar khusus jalur tindakan, dibuka saat diperlukan', en: 'Dedicated exterior treatment door, opened on demand' },
        summary: {
          id: 'Akses langsung dari titik turun pasien kendaraan pengantar dan rujukan mitra ke Ruang Tindakan tanpa melewati antrean umum. Pada mode siaga asap pintu tetap tertutup dan hanya dibuka saat pasien melintas',
          en: 'Direct step free access from partner vehicle drop off to Treatment Room bypassing general queue. Stays closed during smoke alert and opens only on demand',
        },
        details: [
          {
            id: 'Lebar bukaan pintu, ruang belok brankar, dan kemiringan jalur perlu diverifikasi pada gambar kerja',
            en: 'Door clear width, stretcher turning space, and ramp slope require verification on working drawings',
          },
        ],
        evidence: 'planning_assumption',
        focusPosition: [10.1, 1.2, 10.0],
      };
      const extLeaf = addStyledBox(pivot, dw - 0.04, 2.2, 0.07, dw / 2, 1.1, 0, '#EA580C', {
        roughness: 0.4,
        metalness: 0.2,
        inspectData: extDoorInspect,
      });
      extLeaf.userData.doorId = 'treat-ext';
      const extGlass = addStyledBox(pivot, 0.3, 0.8, 0.085, dw * 0.62, 1.48, 0, '#FED7AA', {
        roughness: 0.1,
        metalness: 0.5,
        opacity: 0.7,
        transparent: true,
        castShadow: false,
        inspectData: extDoorInspect,
      });
      extGlass.userData.doorId = 'treat-ext';
      wallsGroup.add(pivot);
      doors.push({ id: 'treat-ext', pivot, x: 10.1, z: 9.92, openDir: 1, manualOpen: false, held: 0 });
    }

    // === INDOOR SPLIT AIR CONDITIONING (AC) UNITS ON SOLID WINDOW-FREE WALLS ===
    const acLedMaterials: THREE.MeshStandardMaterial[] = [];
    const acPlacements: Array<{ id: string; roomName: string; x: number; z: number; rotY: number }> = [
      { id: 'ac-wait', roomName: 'Pendaftaran dan Ruang Tunggu Udara Bersih', x: 4.5, z: 0.28, rotY: 0 },
      { id: 'ac-triage', roomName: 'Ruang Triase', x: 13.31, z: 2.0, rotY: -Math.PI / 2 },
      { id: 'ac-c1', roomName: 'Poli Umum', x: 0.28, z: 8.0, rotY: Math.PI / 2 },
      { id: 'ac-c2', roomName: 'Poli Gigi', x: 3.69, z: 8.0, rotY: Math.PI / 2 },
      { id: 'ac-treat', roomName: 'Ruang Tindakan', x: 7.19, z: 7.15, rotY: Math.PI / 2 },
    ];
    acPlacements.forEach((ac) => {
      const acGroup = new THREE.Group();
      acGroup.position.set(ac.x, 2.58, ac.z);
      acGroup.rotation.y = ac.rotY;

      const acInspect: InspectableObject = {
        kind: 'equipment',
        id: ac.id,
        title: { id: `Air Conditioning Split (${ac.roomName})`, en: `Split Air Conditioning (${ac.roomName})` },
        metricValue: '1 PK Inverter',
        metricLabel: { id: 'Pendingin udara ruang klinis tropis', en: 'Tropical clinical room cooling unit' },
        summary: {
          id: 'Menjaga kenyamanan termal dan kelembapan ruang layanan medis di iklim tropis Riau serta terhubung ke unit kondensor luar ruang',
          en: 'Maintains thermal comfort and humidity in tropical Riau climate linked to exterior condenser units',
        },
        details: [
          {
            id: 'Saat listrik padam, AC dimatikan agar daya cadangan diprioritaskan untuk filtrasi HEPA dan oksigen medis',
            en: 'During power outage, AC sheds load so backup power prioritizes HEPA filtration and medical oxygen',
          },
        ],
        evidence: 'planning_assumption',
      };

      addStyledBox(acGroup, 0.92, 0.28, 0.22, 0, 0, 0, '#F8FAFC', { roughness: 0.3, metalness: 0.1, inspectData: acInspect });
      addStyledBox(acGroup, 0.84, 0.05, 0.04, 0, -0.1, 0.11, '#334155', { inspectData: acInspect });
      const ledMesh = addStyledBox(acGroup, 0.16, 0.03, 0.02, 0.3, 0.04, 0.115, '#38BDF8', {
        emissive: '#38BDF8',
        emissiveIntensity: 0.85,
        inspectData: acInspect,
      });
      acLedMaterials.push(ledMesh.material as THREE.MeshStandardMaterial);
      wallsGroup.add(acGroup);
    });

    scene.add(wallsGroup);

    // === DETAILED TROPICAL PITCHED ROOF WITH CLOSED GABLES & DOWNSPOUTS ===
    const roofGroup = buildTropicalRoof(textures);
    scene.add(roofGroup);

    // === HIGH-DETAIL INTERIOR FURNISHINGS & MEDICAL EQUIPMENT ===
    const furnGroup = new THREE.Group();
    const yFloor = 0.28;

    // 1. RECEPTION, FINANCE COUNTER (Facing Entrance Door North!) & INTEGRATED HEPA WAITING LOUNGE (x: 0..8.5, z: 0..4)
    addStyledBox(furnGroup, 2.2, 1.02, 0.72, 6.65, yFloor + 0.51, 2.25, '#F8FAFC', { roughness: 0.4 });
    addStyledBox(furnGroup, 2.26, 0.08, 0.8, 6.65, yFloor + 1.04, 2.25, '#025aab', { roughness: 0.35 });
    // Glass reception hygiene screen on North front edge facing entering patients
    addStyledBox(furnGroup, 2.08, 0.55, 0.04, 6.65, yFloor + 1.35, 1.92, '#E0F2FE', {
      opacity: 0.45,
      transparent: true,
      castShadow: false,
    });
    // Dual Registration & RME / SIM Klinik PC Monitors facing Keuangan staff
    [6.08, 6.82].forEach((mx) => {
      addStyledBox(furnGroup, 0.44, 0.3, 0.04, mx, yFloor + 1.23, 2.32, '#0F172A');
      addStyledBox(furnGroup, 0.4, 0.26, 0.01, mx, yFloor + 1.23, 2.35, '#3d4ee8', {
        emissive: '#3d4ee8',
        emissiveIntensity: 0.5,
      });
    });
    // Pharmacy Dispensing Tray & Medicine Bottles right on East side of Reception Counter (beside Administrasi)
    const pharmacyInspect: InspectableObject = {
      kind: 'equipment',
      id: 'eq-pharmacy-shelf',
      title: { id: 'Rak Obat dan Area Farmasi Klinik', en: 'Medicine Shelf and Clinic Pharmacy Counter' },
      metricValue: 'Obat Esensial',
      metricLabel: { id: 'Penyerahan obat rawat jalan terintegrasi', en: 'Integrated outpatient medicine dispensing' },
      summary: {
        id: 'Menyimpan obat esensial rawat jalan, obat inhalasi dan bronkodilator karhutla, serta stok harian tepat di belakang meja Administrasi agar penyerahan obat cepat dan terawasi Apoteker',
        en: 'Stores essential outpatient medicines, respiratory inhalers for haze response, and daily dispensing stock right behind Administration under Pharmacist supervision',
      },
      details: [
        {
          id: 'Apoteker secara berkala mengambil penambahan stok obat dari Ruang Sterilisasi dan Penyimpanan melalui koridor utama',
          en: 'The Pharmacist periodically restocks medicine from the Sterilization and Storage Room via the main corridor',
        },
      ],
      evidence: 'planning_assumption',
    };
    // Countertop dispensing tray with colorful medicine boxes & syrup bottles
    addStyledBox(furnGroup, 0.48, 0.03, 0.34, 7.42, yFloor + 1.095, 2.24, '#E2E8F0', { roughness: 0.35, inspectData: pharmacyInspect });
    addStyledBox(furnGroup, 0.12, 0.07, 0.08, 7.3, yFloor + 1.145, 2.22, '#10B981', { roughness: 0.45, inspectData: pharmacyInspect });
    addStyledBox(furnGroup, 0.11, 0.06, 0.07, 7.46, yFloor + 1.14, 2.26, '#38BDF8', { roughness: 0.45, inspectData: pharmacyInspect });
    addStyledBox(furnGroup, 0.08, 0.09, 0.08, 7.58, yFloor + 1.155, 2.18, '#F59E0B', { roughness: 0.4, inspectData: pharmacyInspect });
    // Wall-mounted / Back-counter Pharmacy Medicine Cabinet (z = 3.68, x = 6.2..7.85, strictly inside staff zone)
    addStyledBox(furnGroup, 1.62, 1.82, 0.34, 7.05, yFloor + 0.91, 3.7, '#F8FAFC', { roughness: 0.35, inspectData: pharmacyInspect });
    addStyledBox(furnGroup, 1.66, 0.06, 0.38, 7.05, yFloor + 1.84, 3.7, '#059669', { roughness: 0.35, inspectData: pharmacyInspect });
    // Green pharmacy cross header sign on cabinet top (cleanly above glass panel)
    addStyledBox(furnGroup, 0.18, 0.05, 0.02, 7.05, yFloor + 1.7, 3.515, '#10B981', { emissive: '#10B981', emissiveIntensity: 0.35, inspectData: pharmacyInspect });
    addStyledBox(furnGroup, 0.05, 0.18, 0.02, 7.05, yFloor + 1.7, 3.515, '#10B981', { emissive: '#10B981', emissiveIntensity: 0.35, inspectData: pharmacyInspect });
    // Three stocked medicine shelves visible from cutaway camera
    [0.65, 1.05, 1.42].forEach((sy, rowIdx) => {
      addStyledBox(furnGroup, 1.5, 0.03, 0.28, 7.05, yFloor + sy, 3.66, '#CBD5E1', { roughness: 0.4, inspectData: pharmacyInspect });
      const medColors = ['#10B981', '#0EA5E9', '#F59E0B', '#EF4444', '#6366F1', '#14B8A6'];
      for (let i = 0; i < 6; i++) {
        const bx = 6.42 + i * 0.25;
        const bh = 0.14 + ((i + rowIdx) % 3) * 0.04;
        addStyledBox(furnGroup, 0.14, bh, 0.16, bx, yFloor + sy + bh / 2 + 0.015, 3.63, medColors[(i + rowIdx) % medColors.length], {
          roughness: 0.45,
          inspectData: pharmacyInspect,
        });
      }
    });
    // Translucent glass front panel on upper pharmacy cabinet (below cross sign, zero z-fighting)
    addStyledBox(furnGroup, 1.52, 0.94, 0.018, 7.05, yFloor + 1.09, 3.525, '#ECFEFF', {
      opacity: 0.28,
      transparent: true,
      castShadow: false,
      inspectData: pharmacyInspect,
    });
    // Wall-mounted Queue Display Screen ("ANTRIAN A 04")
    addStyledBox(furnGroup, 0.95, 0.48, 0.06, 8.38, yFloor + 1.85, 1.25, '#FFFFFF', {
      map: textures.queueScreen,
      emissive: '#1E40AF',
      emissiveIntensity: 0.25,
    });
    // Wall-mounted Live PM2.5 Digital Display Screen integrated inside Waiting Lounge
    const pmScreenMat = new THREE.MeshStandardMaterial({
      map: textures.pmScreenNormal,
      emissive: new THREE.Color('#1E3A8A'),
      emissiveIntensity: 0.3,
      roughness: 0.25,
    });
    const pmDisplay = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.52, 0.06), pmScreenMat);
    pmDisplay.position.set(4.72, yFloor + 1.65, 0.22);
    furnGroup.add(pmDisplay);
    // Accessible Wheelchair parked cleanly beside entrance lobby
    const wheelchair = buildWheelchair();
    wheelchair.position.set(0.65, yFloor, 3.35);
    wheelchair.rotation.y = Math.PI / 2;
    furnGroup.add(wheelchair);
    // Modular 3-Seater Chrome & Blue Waiting Benches + HEPA Clean-Air Lounge Bench
    [1.15, 2.4].forEach((bz) => {
      addStyledBox(furnGroup, 2.75, 0.06, 0.12, 1.75, yFloor + 0.32, bz, '#94A3B8', { metalness: 0.75 });
      [-0.85, 0, 0.85].forEach((sx) => {
        addStyledBox(furnGroup, 0.68, 0.09, 0.5, 1.75 + sx, yFloor + 0.44, bz, '#025aab', { roughness: 0.6 });
        addStyledBox(furnGroup, 0.68, 0.46, 0.08, 1.75 + sx, yFloor + 0.7, bz - 0.22, '#3d4ee8', { roughness: 0.6 });
      });
    });
    // Second HEPA Lounge Cushioned Sofa facing North-West near clean-air zone
    addStyledBox(furnGroup, 1.55, 0.36, 0.68, 4.35, yFloor + 0.22, 2.4, '#025aab', { roughness: 0.7 });
    addStyledBox(furnGroup, 1.55, 0.5, 0.14, 4.35, yFloor + 0.54, 2.12, '#3d4ee8', { roughness: 0.7 });

    // 2. ACCESSIBLE TOILET DIRECTLY OFF MAIN CORRIDOR (x: 8.5..10.5, z: 0..4)
    // A flush tile finish and wall-mounted fittings keep the original clear floor and door sweep.
    const wcFloor = new THREE.Group();
    furnGroup.add(wcFloor);
    addStyledBox(wcFloor, 1.84, 0.004, 3.72, 9.5, yFloor + 0.004, 1.94, '#CBD5DB', { castShadow: false });
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 8; row++) {
        addStyledBox(wcFloor, 0.448, 0.004, 0.454, 8.81 + col * 0.46, yFloor + 0.006, 0.314 + row * 0.464,
          (col + row) % 2 === 0 ? '#DBEEED' : '#F1F6F5', { roughness: 0.83, castShadow: false });
      }
    }
    addStyledBox(wcFloor, 0.13, 0.004, 0.13, 10.25, yFloor + 0.01, 1.76, '#94A3B8', { metalness: 0.75, castShadow: false });
    [-0.036, 0, 0.036].forEach((dx) =>
      addStyledBox(wcFloor, 0.009, 0.003, 0.085, 10.25 + dx, yFloor + 0.013, 1.76, '#475569', { castShadow: false }));

    // Rounded ceramic bowl and visible seat are recognizable even from the cutaway camera.
    const wcCeramic = new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.25 });
    const wcBowl = (geometry: THREE.BufferGeometry, material: THREE.Material, y: number, z: number) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(9.5, yFloor + y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      furnGroup.add(mesh);
      return mesh;
    };
    wcBowl(new THREE.CylinderGeometry(0.13, 0.17, 0.23, 18), wcCeramic, 0.115, 0.82).scale.z = 1.22;
    wcBowl(new THREE.CylinderGeometry(0.218, 0.147, 0.19, 22), wcCeramic, 0.318, 0.86).scale.z = 1.27;
    const wcSeat = wcBowl(new THREE.TorusGeometry(0.181, 0.029, 8, 28), wcCeramic, 0.423, 0.86);
    wcSeat.rotation.x = -Math.PI / 2;
    wcSeat.scale.y = 1.26;
    const wcWater = new THREE.MeshStandardMaterial({ color: '#5A9FA9', roughness: 0.28 });
    wcBowl(new THREE.CylinderGeometry(0.148, 0.148, 0.012, 22), wcWater, 0.418, 0.86).scale.z = 1.23;
    addStyledBox(furnGroup, 0.43, 0.41, 0.19, 9.5, yFloor + 0.642, 0.63, '#F8FAFC', { roughness: 0.24 });
    addStyledBox(furnGroup, 0.45, 0.036, 0.21, 9.5, yFloor + 0.853, 0.63, '#F8FAFC', { roughness: 0.26 });
    addStyledBox(furnGroup, 0.09, 0.012, 0.051, 9.5, yFloor + 0.876, 0.63, '#9DB3BF', { roughness: 0.27, metalness: 0.68 });

    // Stainless handrail with wall returns, mirror and soap dispenser stay at the perimeter.
    addStyledBox(furnGroup, 0.045, 0.045, 0.78, 10.33, yFloor + 0.78, 0.96, '#CBD5E1', { metalness: 0.72 });
    [0.59, 1.33].forEach((z) => {
      addStyledBox(furnGroup, 0.104, 0.042, 0.044, 10.376, yFloor + 0.78, z, '#CBD5E1', { metalness: 0.72 });
      addStyledBox(furnGroup, 0.02, 0.09, 0.085, 10.423, yFloor + 0.78, z, '#94A3B8', { metalness: 0.68 });
    });
    addStyledBox(furnGroup, 0.022, 0.96, 1.17, 8.588, yFloor + 1.24, 2.15, '#2A777B', { roughness: 0.48 });
    addStyledBox(furnGroup, 0.034, 0.59, 0.55, 8.61, yFloor + 1.46, 2.15, '#244A59', { roughness: 0.43 });
    addStyledBox(furnGroup, 0.012, 0.536, 0.50, 8.631, yFloor + 1.46, 2.15, '#D1E8F3', { roughness: 0.19, metalness: 0.24 });
    addStyledBox(furnGroup, 0.085, 0.22, 0.13, 8.635, yFloor + 1.25, 2.55, '#F1F5F9', { roughness: 0.4 });
    addStyledBox(furnGroup, 0.015, 0.065, 0.041, 8.682, yFloor + 1.222, 2.55, '#156D72');
    const wcSink = buildClinicalSink();
    wcSink.position.set(8.98, yFloor, 2.15);
    wcSink.rotation.y = Math.PI / 2;
    wcSink.scale.set(0.72, 0.92, 0.72);
    furnGroup.add(wcSink);

    // 3. TRIAGE ROOM (x: 10.5..13.5, z: 0..4) + Anthropometric Weighing & Height Scale
    const triageDesk = buildDoctorWorkstation(false);
    triageDesk.position.set(12.35, yFloor, 1.15);
    triageDesk.scale.set(0.82, 1, 0.85);
    furnGroup.add(triageDesk);
    const scale = buildAnthropometricScale();
    scale.position.set(11.05, yFloor, 0.75);
    furnGroup.add(scale);
    addStyledBox(furnGroup, 0.56, 0.08, 0.56, 11.45, yFloor + 0.46, 2.3, '#025aab');
    addStyledBox(furnGroup, 0.56, 0.52, 0.08, 11.45, yFloor + 0.74, 2.55, '#025aab');

    // 4. CONSULTATION ROOMS 1 & 2 (x: 0..3.5 and x: 3.5..7, z: 6..10)
    [0, 3.5].forEach((ox) => {
      const ws = buildDoctorWorkstation(true);
      ws.position.set(ox + 1.15, yFloor, 7.35);
      furnGroup.add(ws);

      if (ox === 0) {
        const bed = buildExaminationBed('#025aab', false);
        bed.position.set(ox + 2.65, yFloor, 8.65);
        furnGroup.add(bed);
        const lamp = buildExamLamp();
        lamp.position.set(ox + 2.05, yFloor, 8.95);
        furnGroup.add(lamp);
      }

      const sink = buildClinicalSink();
      sink.position.set(ox + 0.6, yFloor, 9.45);
      furnGroup.add(sink);

      // Wall-mounted Snellen Eye Chart on solid East partition wall (zero window overlap!)
      addStyledBox(furnGroup, 0.03, 0.66, 0.42, ox + 3.41, yFloor + 1.55, 7.25, '#FFFFFF', {
        map: textures.snellenChart,
        roughness: 0.4,
      });
    });

    // Dedicated dental chair, lamp and instrument tray in the Dental Clinic.
    const dentalBay = new THREE.Group();
    dentalBay.position.set(6.06,yFloor,8.67);
    addStyledBox(dentalBay,.74,.16,1.51,0,.16,0,'#DCE7ED');
    addStyledBox(dentalBay,.42,.37,.53,0,.35,.05,'#AABFCB');
    addStyledBox(dentalBay,.62,.15,.57,0,.59,.12,'#0F9F99');
    addStyledBox(dentalBay,.60,.12,.60,0,.51,.56,'#0F9F99').rotation.x = -.16;
    addStyledBox(dentalBay,.61,.14,.62,0,.78,-.34,'#0F9F99').rotation.x = .59;
    addStyledBox(dentalBay,.32,.12,.23,0,.97,-.65,'#0B716E');
    addStyledBox(dentalBay,.28,.15,.28,.55,.83,.01,'#F1F5F9');
    addStyledBox(dentalBay,.08,1.57,.08,.53,.8,-.62,'#C5D5DE');
    addStyledBox(dentalBay,.63,.06,.065,.35,1.57,-.62,'#C5D5DE');
    addStyledBox(dentalBay,.09,.21,.07,.04,1.47,-.62,'#C5D5DE');
    addStyledBox(dentalBay,.37,.105,.23,.04,1.34,-.62,'#F1F5F9');
    addStyledBox(dentalBay,.24,.035,.16,.04,1.28,-.62,'#DDF7FF',{emissive:'#A5E7FF',emissiveIntensity:.55});
    addStyledBox(dentalBay,.32,.04,.38,-.42,.89,.1,'#CBD5E1');
    [-.52,-.44,-.36].forEach(x => {
      addStyledBox(dentalBay,.032,.04,.19,x,.925,.09,'#475569');
    });
    furnGroup.add(dentalBay);

    // 5. TREATMENT ROOM (x: 7..11, z: 6..10)
    const treatBed = buildExaminationBed('#025aab', true);
    treatBed.position.set(9.1, yFloor, 8.25);
    furnGroup.add(treatBed);

    const treatLamp = buildExamLamp();
    treatLamp.position.set(8.2, yFloor, 7.65);
    furnGroup.add(treatLamp);

    // Multi-Drawer Red Emergency Crash Cart with Top Defibrillator Monitor
    addStyledBox(furnGroup, 0.72, 0.88, 0.52, 7.72, yFloor + 0.46, 8.5, '#DC2626', { roughness: 0.35, metalness: 0.25 });
    [0.24, 0.46, 0.68].forEach((dy) =>
      addStyledBox(furnGroup, 0.64, 0.03, 0.04, 7.72, yFloor + dy, 8.22, '#F8FAFC', { metalness: 0.8 })
    );
    addStyledBox(furnGroup, 0.36, 0.26, 0.26, 7.72, yFloor + 1.03, 8.5, '#0F172A');
    addStyledBox(furnGroup, 0.3, 0.18, 0.02, 7.72, yFloor + 1.04, 8.36, '#FFFFFF', { map: textures.ecgScreen });

    const treatSink = buildClinicalSink();
    treatSink.position.set(7.65, yFloor, 9.45);
    furnGroup.add(treatSink);

    // 6. STERILIZATION & SUPPLIES (x: 11..13.5, z: 6..10)
    addStyledBox(furnGroup, 2.05, 0.86, 0.66, 12.25, yFloor + 0.43, 9.35, '#CBD5E1', { metalness: 0.55, roughness: 0.3 });
    // Multi-tier supply shelves with medical cartons
    [0.45, 0.95, 1.45].forEach((sy) => {
      addStyledBox(furnGroup, 0.44, 0.04, 1.65, 11.35, yFloor + sy, 7.95, '#94A3B8', { metalness: 0.7 });
      addStyledBox(furnGroup, 0.34, 0.28, 0.42, 11.35, yFloor + sy + 0.16, 7.5, '#DBEAFE');
      addStyledBox(furnGroup, 0.34, 0.24, 0.46, 11.35, yFloor + sy + 0.14, 8.35, '#F8FAFC');
    });

    // 7. STAFF & LACTATION (x: 13.5..16, z: 6..10)
    addStyledBox(furnGroup, 0.52, 1.82, 1.75, 15.5, yFloor + 0.91, 8.15, '#475569', { metalness: 0.35, roughness: 0.45 });
    // Private Lactation Armchair + Partition Screen
    addStyledBox(furnGroup, 0.82, 0.68, 0.82, 14.3, yFloor + 0.34, 9.1, '#3d4ee8', { roughness: 0.7 });
    addStyledBox(furnGroup, 1.15, 1.65, 0.06, 14.3, yFloor + 0.82, 8.25, '#CBD5E1');

    // 8. CLINICAL ENGINEERING (CE) WAREHOUSE, CALIBRATION WORKBENCH & SCRAP STATION (x: 13.5..16.0, z: 0..4)
    const ceWorkshopInspect: InspectableObject = {
      kind: 'equipment',
      id: 'ce-workshop-bench',
      title: { id: 'Meja Kerja, Kalibrasi dan Gudang Suku Cadang CE', en: 'CE Calibration Workbench and Spare Parts Warehouse' },
      metricValue: '10 m² CE',
      metricLabel: { id: 'Perbaikan, kalibrasi, suku cadang, dan scrap', en: 'Repair, calibration, spare parts, and scrap' },
      summary: {
        id: 'Pusat kerja Teknisi Clinical Engineer berisi meja kalibrasi analyzer listrik medis, rak gudang suku cadang filter HEPA serta regulator oksigen, dan wadah terpisah untuk scrap komponen bekas',
        en: 'Clinical Engineer hub featuring medical electrical safety calibration bench, spare parts warehouse rack for HEPA filters and oxygen regulators, and dedicated scrap parts bin',
      },
      details: [
        {
          id: 'Teknisi CE melakukan inspeksi berkala ke Ruang Tindakan, HEPA Ruang Tunggu, dan Autoklaf Sterilisasi',
          en: 'Clinical Engineer performs scheduled rounds to Treatment Room, Waiting HEPA, and Sterilization Autoclave',
        },
        {
          id: 'Komponen rusak dan filter bekas dipisahkan ke wadah scrap agar tidak tercampur dengan suku cadang baru',
          en: 'Retired parts and spent filters are segregated into the scrap bin away from usable spare stock',
        },
      ],
      evidence: 'planning_assumption',
      focusPosition: [14.75, 1.0, 2.0],
    };

    // 8a. Industrial CE Calibration & Fabrication Workbench along West Partition (x = 13.98, z = 1.65)
    addStyledBox(furnGroup, 0.68, 0.07, 1.72, 13.98, yFloor + 0.84, 1.65, '#B45309', { roughness: 0.55, inspectData: ceWorkshopInspect });
    addStyledBox(furnGroup, 0.62, 0.04, 1.62, 13.98, yFloor + 0.24, 1.65, '#334155', { metalness: 0.6, inspectData: ceWorkshopInspect });
    [0.88, 2.42].forEach((lz) => {
      [13.68, 14.28].forEach((lx) => {
        addStyledBox(furnGroup, 0.06, 0.84, 0.06, lx, yFloor + 0.42, lz, '#1E293B', { metalness: 0.7, inspectData: ceWorkshopInspect });
      });
    });
    // ESD Blue Repair Mat + Oscilloscope / Electrical Safety Analyzer + Red Steel Toolbox on Workbench
    addStyledBox(furnGroup, 0.48, 0.015, 0.72, 14.0, yFloor + 0.885, 1.45, '#1D4ED8', { roughness: 0.7, inspectData: ceWorkshopInspect });
    addStyledBox(furnGroup, 0.26, 0.24, 0.34, 13.84, yFloor + 0.99, 1.15, '#0F172A', { roughness: 0.35, inspectData: ceWorkshopInspect });
    addStyledBox(furnGroup, 0.02, 0.16, 0.22, 13.98, yFloor + 1.0, 1.15, '#22C55E', {
      emissive: '#22C55E',
      emissiveIntensity: 0.65,
      inspectData: ceWorkshopInspect,
    });
    // Red CE Mechanics Toolbox with chrome handle
    addStyledBox(furnGroup, 0.34, 0.24, 0.46, 13.98, yFloor + 0.99, 2.15, '#DC2626', { roughness: 0.35, metalness: 0.3, inspectData: ceWorkshopInspect });
    addStyledBox(furnGroup, 0.05, 0.05, 0.24, 13.98, yFloor + 1.13, 2.15, '#CBD5E1', { metalness: 0.85, inspectData: ceWorkshopInspect });
    // Wall-mounted Tool Pegboard on West Partition (x = 13.6)
    addStyledBox(furnGroup, 0.04, 0.65, 1.35, 13.6, yFloor + 1.45, 1.65, '#334155', { roughness: 0.6, inspectData: ceWorkshopInspect });
    [1.2, 1.45, 1.75, 2.05].forEach((tz, idx) => {
      addStyledBox(furnGroup, 0.03, 0.26 + (idx % 2) * 0.08, 0.06, 13.63, yFloor + 1.45, tz, idx === 1 ? '#F59E0B' : '#CBD5E1', {
        metalness: 0.75,
        inspectData: ceWorkshopInspect,
      });
    });

    // 8b. Multi-Tier CE Spare Parts Warehouse Rack along East Wall (x = 15.54, z = 2.45)
    [1.58, 3.32].forEach((rz) => {
      [15.3, 15.78].forEach((rx) => {
        addStyledBox(furnGroup, 0.055, 2.05, 0.055, rx, yFloor + 1.025, rz, '#F59E0B', { metalness: 0.55, roughness: 0.4, inspectData: ceWorkshopInspect });
      });
    });
    [0.35, 0.9, 1.45, 1.98].forEach((sy, tier) => {
      addStyledBox(furnGroup, 0.5, 0.04, 1.76, 15.54, yFloor + sy, 2.45, '#475569', { metalness: 0.65, inspectData: ceWorkshopInspect });
      if (tier === 0) {
        // Heavy Spare HEPA Filter Cartons & Tool Crates on bottom shelf
        addStyledBox(furnGroup, 0.38, 0.36, 0.48, 15.54, yFloor + sy + 0.2, 1.92, '#F8FAFC', { roughness: 0.6, inspectData: ceWorkshopInspect });
        addStyledBox(furnGroup, 0.39, 0.08, 0.48, 15.54, yFloor + sy + 0.28, 1.92, '#3d4ee8', { inspectData: ceWorkshopInspect });
        addStyledBox(furnGroup, 0.38, 0.34, 0.52, 15.54, yFloor + sy + 0.19, 2.52, '#D97706', { roughness: 0.55, inspectData: ceWorkshopInspect });
        addStyledBox(furnGroup, 0.36, 0.32, 0.44, 15.54, yFloor + sy + 0.18, 3.06, '#025aab', { roughness: 0.5, inspectData: ceWorkshopInspect });
      } else if (tier === 1) {
        // Color-coded Spare Parts Organizer Bins (fuses, valves, O2 fittings, sensors)
        [1.82, 2.24, 2.66, 3.08].forEach((bz, bIdx) => {
          addStyledBox(furnGroup, 0.36, 0.24, 0.34, 15.54, yFloor + sy + 0.14, bz, bIdx % 2 === 0 ? '#025aab' : '#3d4ee8', {
            roughness: 0.45,
            inspectData: ceWorkshopInspect,
          });
        });
      } else if (tier === 2) {
        // Replacement HEPA Boxes & Calibration Weight Case
        addStyledBox(furnGroup, 0.36, 0.3, 0.52, 15.54, yFloor + sy + 0.17, 1.98, '#E2E8F0', { roughness: 0.5, inspectData: ceWorkshopInspect });
        addStyledBox(furnGroup, 0.36, 0.26, 0.44, 15.54, yFloor + sy + 0.15, 2.58, '#1E293B', { metalness: 0.4, inspectData: ceWorkshopInspect });
        addStyledBox(furnGroup, 0.36, 0.3, 0.42, 15.54, yFloor + sy + 0.17, 3.08, '#F8FAFC', { roughness: 0.5, inspectData: ceWorkshopInspect });
      }
    });

    // 8c. Dedicated Scrap & Decommissioned Components Quarantine Bin (North-East Corner x = 15.42, z = 0.82)
    addStyledBox(furnGroup, 0.58, 0.68, 0.58, 15.42, yFloor + 0.34, 0.82, '#1E293B', { metalness: 0.5, roughness: 0.5, inspectData: ceWorkshopInspect });
    addStyledBox(furnGroup, 0.6, 0.1, 0.6, 15.42, yFloor + 0.64, 0.82, '#F59E0B', { roughness: 0.4, inspectData: ceWorkshopInspect });
    // Visible retired scrap parts inside bin (spent gray filter + metal pipe + coiled scrap cable)
    addStyledBox(furnGroup, 0.26, 0.22, 0.28, 15.36, yFloor + 0.72, 0.78, '#64748B', { rotZ: 0.22, roughness: 0.85, inspectData: ceWorkshopInspect });
    addStyledBox(furnGroup, 0.08, 0.34, 0.08, 15.52, yFloor + 0.78, 0.9, '#94A3B8', { rotZ: -0.32, metalness: 0.8, inspectData: ceWorkshopInspect });
    addStyledBox(furnGroup, 0.22, 0.14, 0.2, 15.48, yFloor + 0.71, 0.72, '#0F172A', { rotX: 0.25, roughness: 0.7, inspectData: ceWorkshopInspect });

    // === SELECTABLE HIGH-DETAIL MEDICAL & ENGINEERING INFRASTRUCTURE ===
    const equipMaterialMap = new Map<string, THREE.MeshStandardMaterial>();
    CLINIC_EQUIPMENT.forEach((eq) => {
      const inspectData: InspectableObject = {
        kind: 'equipment',
        id: eq.id,
        title: eq.name,
        metricValue: `Rp ${(eq.estimatedCostIdr / 1_000_000).toFixed(1)} jt`,
        metricLabel: {
          id: eq.backupSupported ? 'Didukung daya cadangan' : 'Beban non cadangan',
          en: eq.backupSupported ? 'Backup power supported' : 'Non backup load',
        },
        summary: eq.clinicalFunction,
        details: [eq.procurementNote, eq.maintenanceNote, eq.calibrationNote],
        evidence: eq.evidence,
        focusPosition: eq.position,
      };

      if (eq.id === 'eq-hepa') {
        const { group, highlightMat } = buildHepaPurifierUnit(inspectData);
        group.position.set(7.85, yFloor, 0.8);
        furnGroup.add(group);
        equipMaterialMap.set(eq.id, highlightMat);
      } else if (eq.id === 'eq-oxygen') {
        const { group, highlightMat } = buildOxygenAndIVSystem(inspectData);
        group.position.set(eq.position[0], yFloor, eq.position[2]);
        group.rotation.y = Math.PI / 2;
        furnGroup.add(group);
        equipMaterialMap.set(eq.id, highlightMat);
      } else if (eq.id === 'eq-triage-kit') {
        const { group, highlightMat } = buildVitalSignsStand(textures, inspectData);
        group.position.set(12.75, yFloor, 2.35);
        furnGroup.add(group);
        equipMaterialMap.set(eq.id, highlightMat);
      } else if (eq.id === 'eq-autoclave') {
        const { group, highlightMat } = buildAutoclaveUnit(inspectData);
        group.position.set(12.45, yFloor + 0.86, 9.3);
        furnGroup.add(group);
        equipMaterialMap.set(eq.id, highlightMat);
      } else if (eq.id === 'eq-backup-gen') {
        const { group, highlightMat } = buildBackupGenerator(inspectData);
        group.position.set(17.75, 0.04, 2.4);
        furnGroup.add(group);
        equipMaterialMap.set(eq.id, highlightMat);
      } else if (eq.id === 'eq-water') {
        const { group, highlightMat } = buildWaterTower(inspectData);
        group.position.set(17.75, 0.04, 5.8);
        furnGroup.add(group);
        equipMaterialMap.set(eq.id, highlightMat);
      } else if (eq.id === 'eq-waste') {
        const { group, highlightMat } = buildWasteShelter(inspectData);
        group.position.set(17.75, 0.04, 9.1);
        furnGroup.add(group);
        equipMaterialMap.set(eq.id, highlightMat);
      } else if (eq.id === 'eq-electrical') {
        const panel = addStyledBox(furnGroup, 0.72, 1.05, 0.24, 14.42, yFloor + 1.35, 0.3, '#334155', {
          metalness: 0.45,
          roughness: 0.35,
          inspectData,
        });
        addStyledBox(furnGroup, 0.56, 0.14, 0.02, 14.42, yFloor + 1.65, 0.43, '#F59E0B');
        equipMaterialMap.set(eq.id, panel.material as THREE.MeshStandardMaterial);
      } else if (eq.id === 'eq-pm-sensor') {
        pmDisplay.userData.inspect = inspectData;
        equipMaterialMap.set(eq.id, pmScreenMat);
      }
    });
    scene.add(furnGroup);

    const hallSafetyGroup = new THREE.Group();
    FIRE_EXTINGUISHERS.forEach((unit) => {
      const apparatus = buildFireExtinguisher(inspectExtinguisher(unit));
      apparatus.position.set(unit.x, yFloor, unit.z);
      apparatus.rotation.y = unit.yaw;
      hallSafetyGroup.add(apparatus);
    });
    const hallSafetyMarkers = new THREE.Group();
    FIRE_EXTINGUISHERS.forEach((unit, index) => {
      const marker = createCalloutSprite('APAR ' + (index + 1), language === 'id' ? unit.area.id : unit.area.en, '#B91C1C');
      const isWest = unit.x < BUILDING_DIMENSIONS.width / 2;
      // Pull the label slightly into the aisle; the extinguisher stays at the actual wall location.
      marker.position.set(unit.x + (isWest ? 0.5 : -0.5), yFloor + 2.2, unit.z);
      marker.scale.set(1.85, 0.84, 1);
      marker.material.depthTest = false;
      marker.material.depthWrite = false;
      marker.renderOrder = 120;
      marker.userData.inspect = inspectExtinguisher(unit);
      hallSafetyMarkers.add(marker);
    });
    const initialSafetyView = useSimulatorStore.getState().viewingMode;
    hallSafetyGroup.visible = initialSafetyView !== 'exterior';
    hallSafetyMarkers.visible =
      npcLabelsEnabled.current &&
      (initialSafetyView === 'cutaway' || initialSafetyView === 'exploded' || initialSafetyView === 'engineering');
    scene.add(hallSafetyGroup, hallSafetyMarkers);

    // === DENSE PERIMETER TROPICAL FOREST TREELINE ===

    const treesGroup = new THREE.Group();
    // Dense multi-ring tropical Riau treeline enclosing all 4 out-of-bounds sides
    const treePositions: Array<[number, number, number, boolean]> = [
      // West forest edge
      [-9.5, -6.5, 1.2, false], [-11.8, -1.5, 1.35, true], [-10.2, 3.8, 1.25, false],
      [-13.5, 8.2, 1.4, false], [-9.8, 13.5, 1.2, true], [-16.2, -4.2, 1.45, false],
      [-16.8, 4.5, 1.35, false], [-17.4, 12.2, 1.5, true], [-14.2, 17.8, 1.3, false],
      // East forest edge (cleanly outside the East vehicle access lane x = 19.2..22.2)
      [25.2, -6.2, 1.15, true], [25.6, -0.5, 1.3, false], [25.4, 5.2, 1.2, true],
      [25.8, 10.6, 1.35, false], [25.2, 16.2, 1.25, true], [28.5, -3.2, 1.45, false],
      [29.0, 3.5, 1.5, false], [28.6, 11.8, 1.4, true], [27.8, 18.5, 1.35, false],
      // South rear treeline (behind ambulance apron)
      [-6.5, 18.2, 1.3, false], [-1.2, 18.8, 1.15, true], [4.2, 19.5, 1.35, false],
      [10.5, 20.2, 1.4, false], [16.2, 19.0, 1.2, true], [20.5, 19.8, 1.3, false],
      [-3.5, 23.5, 1.5, false], [3.5, 24.5, 1.45, true], [12.8, 24.2, 1.5, false],
      [19.2, 23.8, 1.4, false],
      // North roadside tropical canopy (across village access road)
      [-12.5, -14.8, 1.3, true], [-6.8, -15.2, 1.4, false], [-0.5, -15.5, 1.2, true],
      [5.8, -15.8, 1.35, false], [12.4, -15.2, 1.25, true], [18.5, -15.6, 1.4, false],
      [24.8, -14.8, 1.3, true], [-9.2, -19.5, 1.5, false], [2.5, -20.2, 1.45, false],
      [15.5, -19.8, 1.5, false], [26.2, -19.2, 1.4, false],
    ];
    treePositions.forEach(([tx, tz, sc, isPalm]) => {
      treesGroup.add(buildTropicalTree(tx, tz, sc, isPalm));
    });
    scene.add(treesGroup);

    // === 3D FLOATING ROOM & PARKING CALLOUT LABELS ===
    const labelsGroup = new THREE.Group();
    const roomLabelSpecs: Array<[string, string, string, string, number, number, number, string]> = [
      ['Parkir Mobil Pasien', '4 Petak Depan', 'Patient car parking', '4 bays at the front', -3.8, 2.2, -5.6, '#025aab'],
      ['Parkir Motor Pasien', 'Parkir Depan', 'Patient motorcycle parking', 'Front parking', 14.2, 2.2, -5.6, '#025aab'],
      ['Parkir Staf', 'Area Belakang', 'Staff parking', 'Rear parking', 0.6, 2.2, 13.2, '#1E293B'],
      ['Akses Tindakan dan Rujukan', 'Titik Turun Pasien (Jingga)', 'Treatment and Referral Access', 'Direct Drop Off Bay (Orange)', 10.1, 2.45, 13.0, '#EA580C'],
      ['Pintu Masuk Utama', 'Jalur Umum (Biru)', 'Main Entrance', 'General Pathway (Blue)', 3.0, 2.6, -2.5, '#025aab'],
      ['Ruang Tunggu', 'Filtrasi HEPA', 'Waiting room', 'HEPA filtration', 4.25, 2.95, 2.0, '#3d4ee8'],
      ['Toilet Aksesibel', 'Akses Koridor', 'Accessible toilet', 'Corridor access', 9.5, 2.95, 2.0, '#475569'],
      ['Ruang Triase', 'Tanda Vital', 'Triage room', 'Vital signs', 12.0, 2.95, 2.0, '#025aab'],
      ['Bengkel Teknisi CE', 'Suku Cadang', 'Clinical engineering workshop', 'Spare parts', 14.75, 2.95, 2.0, '#D97706'],
      ['Poli Umum', 'Pemeriksaan Umum', 'General practice', 'General consultation', 1.75, 2.95, 8.0, '#025aab'],
      ['Poli Gigi', 'Pemeriksaan Gigi', 'Dental clinic', 'Dental consultation', 5.25, 2.95, 8.0, '#0F766E'],
      ['Ruang Tindakan', 'Penanganan Awal dan Rujukan', 'Treatment room', 'Initial care and referral', 9.0, 2.95, 8.0, '#EA580C'],
      ['Sterilisasi', 'Autoklaf dan Bahan Medis', 'Sterilization', 'Autoclave and supplies', 12.25, 2.95, 8.0, '#475569'],
      ['Genset dan Tangki Air', 'Daya Cadangan', 'Generator and water tank', 'Backup power', 17.8, 3.65, 4.1, '#D97706'],
    ];
    for (const [id,subId,en,subEn,x,y,z,accent] of roomLabelSpecs) {
      for (const [lang,title,sub] of [['id',id,subId],['en',en,subEn]]) {
        const sprite = createCalloutSprite(title,sub,accent);
        sprite.position.set(x,y,z);
        sprite.userData.labelLanguage = lang;
        labelsGroup.add(sprite);
      }
    }
    scene.add(labelsGroup);

    // === ENGINEERING CONDUIT LINES ===
    const conduitGroup = new THREE.Group();
    addStyledBox(conduitGroup, 3.0, 0.08, 0.08, 16.25, 2.35, 1.2, '#F59E0B', {
      emissive: '#F59E0B',
      emissiveIntensity: 0.7,
      castShadow: false,
    });
    addStyledBox(conduitGroup, 7.2, 0.08, 0.08, 11.4, 2.35, 0.85, '#F59E0B', {
      emissive: '#F59E0B',
      emissiveIntensity: 0.7,
      castShadow: false,
    });
    addStyledBox(conduitGroup, 0.08, 0.08, 8.2, 10.35, 2.35, 4.95, '#F59E0B', {
      emissive: '#F59E0B',
      emissiveIntensity: 0.7,
      castShadow: false,
    });
    conduitGroup.visible = false;
    scene.add(conduitGroup);

    // === EXTERIOR KARHUTLA SMOKE BUBBLES (Strictly OUTSIDE building so indoor HEPA safety contrast is crystal clear!) ===
    const smokeSeeds: Array<{ x: number; y: number; z: number; radius: number; phase: number }> = [];
    for (let i = 0; i < 96 && smokeSeeds.length < 56; i++) {
      const sx = -8.5 + ((i * 5.73) % 33.5);
      const sz = -9.5 + ((i * 3.89) % 27.0);
      // Keep strictly outside building envelope (x: -1.4..17.4, z: -1.4..11.4) so inside remains 100% clear & safe!
      if (sx > -1.4 && sx < 17.4 && sz > -1.4 && sz < 11.4) continue;
      smokeSeeds.push({
        x: sx,
        y: 1.0 + ((i * 0.77) % 3.8),
        z: sz,
        radius: 0.52 + ((i * 0.29) % 0.78),
        phase: i * 0.61,
      });
    }
    const outdoorSmokeMat = new THREE.MeshStandardMaterial({
      color: '#B89B74',
      emissive: '#785A34',
      emissiveIntensity: 0.14,
      roughness: 0.96,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    const outdoorSmokeMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 14, 14),
      outdoorSmokeMat,
      smokeSeeds.length
    );
    outdoorSmokeMesh.visible = false;
    scene.add(outdoorSmokeMesh);

    const staffGroup = new THREE.Group();
    const patientsGroup = new THREE.Group();
    const patientMeshMap = new Map<number, { mesh: THREE.Group; targetX: number; targetZ: number; isWaiting: boolean; usingToilet: boolean; encounter?: VisualEncounter; exiting?: boolean; toiletJourney?: PatientVisualSnapshot["toiletJourney"] }>();
    scene.add(staffGroup);
    scene.add(patientsGroup);

    sceneRefs.current = {
      scene,
      camera,
      controls,
      renderer,
      sunLight,
      roofGroup,
      wallsGroup,
      furnGroup,
      cleanerMesh: null,
      treesGroup,
      labelsGroup,
      conduitGroup,
      patientsGroup,
      patientMeshMap,
      staffGroup,
      escortNurseMesh: null,
      clinicalEngMesh: null,
      pharmacistMesh: null,
      doctor1Mesh: null,
      doctor2Mesh: null,
      doors,
      acLedMaterials,
      wallMaterials,
      roomFloorMap,
      equipMaterialMap,
      pmScreenMat,
      pmNormalTex: textures.pmScreenNormal,
      pmHazeTex: textures.pmScreenHaze,
      outdoorSmokeMesh,
      outdoorSmokeMat,
      smokeSeeds,
      desiredCamPos: new THREE.Vector3(...initialPreset.pos),
      desiredCamTarget: new THREE.Vector3(...initialPreset.target),
      animatingCam: false,
    };

    // Raycasting for object inspection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(scene.children, true);
      const hitWithData = hits.find((h) => h.object.userData?.inspect);
      if (hitWithData) {
        if (hitWithData.object.userData?.doorId && sceneRefs.current) {
          const targetDoor = sceneRefs.current.doors.find(
            (d) => d.id === hitWithData.object.userData.doorId
          );
          if (targetDoor) {
            targetDoor.manualOpen = !targetDoor.manualOpen;
          }
        }
        setSelectedObject(hitWithData.object.userData.inspect as InspectableObject);
      } else {
        setSelectedObject(null);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const sceneSizeObserver = new ResizeObserver(onResize);
    sceneSizeObserver.observe(container);

    const cePickupProp = addStyledBox(furnGroup,.12,.085,.19,14.27,yFloor+.92,1.71,'#FACC15');
    let frontHold = 0;
    // Test the intended crossing against the animated leaves, not just the doorway geometry.
    function doorTravelLimit(x: number, z: number, nextX: number, nextZ: number, now: number) {
      const dz = nextZ-z;
      if (Math.abs(dz) < 1e-6) return 1;
      let limit = 1;
      const check = (cx: number, cz: number, half: number, ready: boolean, hold: () => void) => {
        const across = (cz-z)/dz;
        if (across < 0 || across > 1.001 || Math.abs(x+(nextX-x)*across-cx) > half) return;
        const gap = Math.abs(cz-z);
        if (gap < 1.65) hold();
        if (!ready) limit = Math.min(limit,Math.max(0,gap-.36)/Math.abs(dz));
      };
      check(3,0,.70,frontDoorPanel.position.x > 4.65,() => { frontHold = now+950; });
      for(const door of doors) {
        check(door.x,door.z,.46,Math.abs(door.pivot.rotation.y)>1.44,() => { door.held = now+950; });
      }
      return limit;
    }

    const smokeDummy = new THREE.Object3D();
    let lastTime = performance.now();
    let vehicleSeconds = CLINIC_VEHICLE_INITIAL_SECONDS;
    let rafId = 0;

    const labelWorld = new THREE.Vector3();
    const labelView = new THREE.Vector3();
    const labelScreen = new THREE.Vector3();
    type LabelBounds = { sprite: THREE.Sprite; depth: number; x: number; y: number; w: number; h: number };
    const nearbyLabels: LabelBounds[] = [];
    const drawnLabels: LabelBounds[] = [];

    const escortPhases = new Map<number, { patientId: number; room: VisualEncounter['room']; leading: boolean }>();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = useSimulatorStore.getState();
      const refs = sceneRefs.current;
      if (!refs) return;
      if (refs.labelsGroup.visible) for (const label of refs.labelsGroup.children) {
        label.visible = label.userData.labelLanguage === state.language;
      }


      // Calm, realistic simulation speed (.84 sim minutes per real second)
      if (!state.tourActive && state.simPlaying) {
        state.advanceSimTime(dt * .84);
      }

      if (state.tourActive ? state.tourPlaying : state.simPlaying) vehicleSeconds += dt;
      const vehicle = getClinicVehiclePose(vehicleSeconds);
      arrivalCar.position.set(vehicle.x,.052,vehicle.z);
      arrivalCar.rotation.y = vehicle.yaw;
      arrivalCar.visible = vehicle.visible;

      const isExt = state.viewingMode === 'exterior';
      const isExp = state.viewingMode === 'exploded';
      const isEng = state.viewingMode === 'engineering';
      hallSafetyGroup.visible = state.viewingMode !== 'exterior';
      hallSafetyMarkers.visible =
        npcLabelsEnabled.current &&
        (state.viewingMode === 'cutaway' || state.viewingMode === 'exploded' || state.viewingMode === 'engineering');

      // Smooth, slow architectural roof lift & exploded easing
      const targetRoofY = isExt ? 0 : isExp ? 3.5 : 9.0;
      refs.roofGroup.position.y = THREE.MathUtils.lerp(refs.roofGroup.position.y, targetRoofY, dt * 2.2);
      refs.roofGroup.visible = isExt || isExp || refs.roofGroup.position.y < 8.4;

      refs.wallsGroup.position.y = THREE.MathUtils.lerp(refs.wallsGroup.position.y, isExp ? 1.25 : 0, dt * 2.2);
      refs.furnGroup.position.y = THREE.MathUtils.lerp(refs.furnGroup.position.y, isExp ? 0.3 : 0, dt * 2.2);

      refs.wallMaterials.forEach((m) => {
        m.transparent = isEng;
        m.opacity = isEng ? 0.22 : 1;
      });

      // Gentle slow tropical breeze sway on perimeter trees
      const tSec = now * 0.001;
      refs.treesGroup.children.forEach((tree, idx) => {
        tree.rotation.z = Math.sin(tSec * 0.55 + idx * 1.1) * 0.016;
        tree.rotation.x = Math.cos(tSec * 0.42 + idx * 0.7) * 0.012;
      });

      // Helper for smooth shortest-arc yaw rotation (prevents awkward 270-degree backward spins!)
      const lerpAngle = (cur: number, target: number, alpha: number) => {
        const diff = Math.atan2(Math.sin(target - cur), Math.cos(target - cur));
        return cur + diff * Math.min(1, alpha);
      };

      // Care starts only for the assigned patient who reached the real station.
      const workingPatients = new Map<string, THREE.Group>();
      const nurseAssignments = new Map<number, VisualEncounter>();
      const escortingNurses = new Set<number>();
      const nurseActor = (index: number) => index === 0
        ? refs.escortNurseMesh : refs.staffGroup.getObjectByName('staff-nurse2');
      const directionRequests = new Map<'cleaner'|'security', { patient: THREE.Group; phase: 'approach'|'ask' }>();
      for (const entry of refs.patientMeshMap.values()) {
        const visit = entry.toiletJourney;
        if (visit && (visit.phase === 'approach' || visit.phase === 'ask')) {
          directionRequests.set(visit.helper, { patient: entry.mesh, phase: visit.phase });
        }
      }
      const security = refs.staffGroup.getObjectByName('staff-security');
      function talkAboutToilet(actor: THREE.Group, other: THREE.Group, intensity: number) {
        actor.rotation.y = lerpAngle(actor.rotation.y,
          Math.atan2(other.position.x-actor.position.x, other.position.z-actor.position.z), dt*8);
        actor.userData.reach = intensity * (.85+.15*Math.sin(tSec*6));
        updateGait(actor,dt,0);
      }
      for (const [pid, entry] of refs.patientMeshMap.entries()) {
        const patient = entry.mesh;
        patient.userData.reach = 0;
        if (entry.toiletJourney?.phase === 'ask') {
          const helper = entry.toiletJourney.helper === 'cleaner' ? refs.cleanerMesh : security;
          const atMeeting = Math.hypot(patient.position.x-entry.targetX,patient.position.z-entry.targetZ)<.23;
          if (helper instanceof THREE.Group && atMeeting &&
            Math.hypot(patient.position.x-helper.position.x,patient.position.z-helper.position.z)<1.12) {
            talkAboutToilet(patient,helper,.37);
            continue;
          }
        }
        const encounter = entry.encounter;
        const arrived = atEncounter(encounter,patient.position.x,patient.position.z,.048);
        const room = encounter?.room;
        if (encounter && (room === 'triage' || room === 'treat')) {
          nurseAssignments.set(encounter.resource, encounter);
        }
        const lying = poseOnBed(patient,dt,arrived && (room==='treat' || room==='consult2') ? room : undefined);
        if (arrived && room) {
          updateGait(patient,dt,0);
          const ready = room === 'treat' || room === 'consult2' ? lying > .93 : patient.userData.seatedAmount > .75;
          if (ready) workingPatients.set(room,patient);
          continue;
        }
        if (lying > .001) {
          updateGait(patient,dt,0);
          continue;
        }
        let destination: [number, number] = [entry.targetX, entry.targetZ];
        if (encounter && (room === 'triage' || room === 'treat')) {
          const nurse = nurseActor(encounter.resource);
          if (nurse instanceof THREE.Group) {
            const index = encounter.resource;
            let escort = escortPhases.get(index);
            if (!escort || escort.patientId !== pid || escort.room !== room) {
              escort = { patientId: pid, room, leading: false };
              escortPhases.set(index, escort);
            }
            const patientMeet: [number, number] = room === 'triage' ? [4.25,4.88] : [7.85,4.88];
            const nurseMeet: [number, number] = room === 'triage' ? [4.25,5.55] : [8.48,5.13];
            const nurseEnd = STAFF_CARE_STOPS[room === 'triage' ? 'triage' : 'treatment'].care;
            const near = (actor: THREE.Group, [x,z]: [number, number], epsilon: number) =>
              Math.hypot(actor.position.x-x, actor.position.z-z) < epsilon;
            if (!escort.leading && near(nurse, nurseMeet,.20) && near(patient,patientMeet,.20)) escort.leading = true;
            const nurseTarget = escort.leading ? nurseEnd : nurseMeet;
            escortingNurses.add(index);
            const device = nurse.getObjectByName('check-device');
            if (device) device.visible = false;
            nurse.userData.reach = 0;
            moveOnClinicPath(nurse,nurseTarget[0],nurseTarget[1],escort.leading ? 1.75 : 2.4,nextClinicStaffWaypoint);
            if (!escort.leading) destination = patientMeet;
            else if (!near(nurse,nurseEnd,.22) &&
              Math.hypot(nurse.position.x-patient.position.x,nurse.position.z-patient.position.z) > 2.65) {
              destination = [patient.position.x,patient.position.z];
            }
          }
        }
        const [nextX, nextZ] = nextClinicWaypoint([patient.position.x, patient.position.z], destination);
        const dx = nextX - entry.mesh.position.x;
        const dz = nextZ - entry.mesh.position.z;
        const dist = Math.hypot(dx, dz);
        // Responsive smooth glide so patients hug doorways & corridor turns cleanly without cutting corners
        const speed = dist < 0.025 ? 0 : Math.min(1.95, dist * 5.6);
        const maxFraction = doorTravelLimit(entry.mesh.position.x,entry.mesh.position.z,nextX,nextZ,now);
        const followRate = dist > 0 ? Math.min(maxFraction, speed * dt / dist) : 0;
        entry.mesh.position.x += dx * followRate;
        entry.mesh.position.z += dz * followRate;
        updateGait(entry.mesh, dt, dt > 0 ? dist*followRate/dt : 0);
        if (dist > 0.04 && followRate > .0001) {
          const desiredRot = Math.atan2(dx, dz);
          entry.mesh.rotation.y = lerpAngle(entry.mesh.rotation.y, desiredRot, dt * 7.5);
          entry.mesh.position.y = 0.28 + Math.abs(Math.sin(tSec * 5.5 + pid)) * 0.036;
        } else {
          entry.mesh.position.y = THREE.MathUtils.lerp(entry.mesh.position.y, 0.28, dt * 6.0);
        }
      }

      // Cleaning stays in one clear corridor lane, with brief pauses to work at each end.
      if (refs.cleanerMesh) {
        const cleaner = refs.cleanerMesh;
        const request = directionRequests.get('cleaner');
        if (request) {
          const [x,z] = TOILET_JOURNEY_STOPS.cleaner.staff;
          cleaner.userData.reach = 0;
          const mop = cleaner.getObjectByName('cleaning-mop');
          if (mop) mop.rotation.z = .03;
          if (request.phase === 'ask' && Math.hypot(cleaner.position.x-x,cleaner.position.z-z)<.23 &&
            Math.hypot(cleaner.position.x-request.patient.position.x,cleaner.position.z-request.patient.position.z)<1.12) {
            talkAboutToilet(cleaner,request.patient,.6);
          } else moveOnClinicPath(cleaner,x,z,1.9);
        } else {
          cleaner.userData.reach = 0;
          const elapsed = (Number(cleaner.userData.patrolTime) || 0) + dt;
          cleaner.userData.patrolTime = elapsed;
          const legTime = 12;
          const dwell = 2;
          const cycle = elapsed % (2 * (legTime + dwell));
          const returning = cycle >= legTime + dwell;
          const along = THREE.MathUtils.clamp((cycle % (legTime + dwell)) / legTime, 0, 1);
          const eased = along * along * (3 - 2 * along);
          const patrolX = returning ? 12.2 - 8.2 * eased : 4 + 8.2 * eased;
          const beforeX = cleaner.position.x;
          cleaner.position.x += THREE.MathUtils.clamp(patrolX-beforeX,-1.12*dt,1.12*dt);
          const speed = dt > 0 ? Math.abs(cleaner.position.x-beforeX)/dt : 0;
          if (speed > .04) cleaner.rotation.y = lerpAngle(cleaner.rotation.y, cleaner.position.x<beforeX ? -Math.PI/2 : Math.PI/2, dt*5);
          updateGait(cleaner,dt,speed);
          const mop = cleaner.getObjectByName('cleaning-mop');
          if (mop) mop.rotation.z = 0.12 + (speed < 0.06 ? 0.16 * Math.sin(elapsed * 4) : 0.04 * Math.sin(elapsed * 5));
        }
      }

      function moveOnClinicPath(actor: THREE.Group, x: number, z: number, maxSpeed: number, waypoint = nextClinicWaypoint) {
        const [nextX, nextZ] = waypoint([actor.position.x, actor.position.z], [x,z]);
        const dx = nextX - actor.position.x;
        const dz = nextZ - actor.position.z;
        const dist = Math.hypot(dx,dz);
        const speed = dist > .018 ? Math.min(maxSpeed, dist * 4) : 0;
        if (speed > 0) {
          const fraction = Math.min(doorTravelLimit(actor.position.x,actor.position.z,nextX,nextZ,now), speed * dt / dist);
          actor.position.x += dx * fraction;
          actor.position.z += dz * fraction;
          actor.rotation.y = lerpAngle(actor.rotation.y, Math.atan2(dx,dz), dt * 7);
        }
        const advance = dist > 0 ? Math.min(doorTravelLimit(actor.position.x,actor.position.z,nextX,nextZ,now)*dist/dt,speed) : 0;
        updateGait(actor,dt,Number.isFinite(advance) ? advance : 0);
      }

      const workAt = (actor: THREE.Group, duty: keyof typeof STAFF_CARE_STOPS, assigned: boolean) => {
        const stations = STAFF_CARE_STOPS[duty];
        const destination = assigned ? stations.care : stations.rest;
        const atStation = Math.hypot(actor.position.x-destination[0],actor.position.z-destination[1])<.085;
        const room = duty === 'general' ? 'consult1' : duty === 'dental' ? 'consult2' : duty === 'treatment' ? 'treat' : 'triage';
        const subject = workingPatients.get(room);
        const working = Boolean(assigned && atStation && subject);
        const previousReach = Number(actor.userData.reach)||0;
        const desiredReach = working ? .40+.26*Math.sin(tSec*2.2) : 0;
        actor.userData.reach = THREE.MathUtils.lerp(previousReach,desiredReach,1-Math.exp(-dt*10));
        const prop = actor.getObjectByName('check-device');
        if (prop) prop.visible = working;
        if (working && subject) {
          const poseCentre = room === 'treat' ? [9.1,8.45] : room === 'consult2' ? [6.06,8.12] :
            [subject.position.x,subject.position.z];
          actor.rotation.y = lerpAngle(actor.rotation.y,Math.atan2(poseCentre[0]-actor.position.x,
            poseCentre[1]-actor.position.z),dt*7);
        }
        moveOnClinicPath(actor,destination[0],destination[1],1.40,nextClinicStaffWaypoint);
      };
      for (const index of [0,1]) {
        const nurse = nurseActor(index);
        if (!(nurse instanceof THREE.Group)) continue;
        const assignment = nurseAssignments.get(index);
        if (!assignment) escortPhases.delete(index);
        if (escortingNurses.has(index)) continue;
        const work = assignment ? (assignment.room === 'treat' ? 'treatment' : 'triage') : (index===0 ? 'triage' : 'treatment');
        workAt(nurse,work,!!assignment);
      }
      if (refs.doctor1Mesh) workAt(refs.doctor1Mesh,'general',workingPatients.has('consult1'));
      if (refs.doctor2Mesh) workAt(refs.doctor2Mesh,'dental',workingPatients.has('consult2'));

      // CE visits modeled rooms only. All transfers funnel through real doors.
      if (refs.clinicalEngMesh) {
        const ce = refs.clinicalEngMesh;
        const visits = CLINICAL_ENGINEER_STOPS;
        const visit = Number(ce.userData.visit) || 0;
        const [x,z] = visits[visit];
        const arrived = Math.hypot(ce.position.x-x, ce.position.z-z)<.10;
        const dwell = arrived ? (Number(ce.userData.dwell)||0)+dt : 0;
        ce.userData.dwell = dwell;
        const pickup = arrived && visit===0 && dwell>.45 && dwell<2.05;
        ce.userData.reach = pickup ? Math.sin(Math.PI*Math.min(1,(dwell-.45)/1.60)) : 0;
        if (arrived && visit===0) ce.rotation.y = lerpAngle(ce.rotation.y,-Math.PI/2,dt*7);
        if (arrived && visit===0 && dwell>1.22) ce.userData.carrying = true;
        if (visit===2 && dwell>2.8) ce.userData.carrying = false;
        const caseInHand = ce.getObjectByName('ce-hand-device');
        if (caseInHand) caseInHand.visible = Boolean(ce.userData.carrying);
        cePickupProp.visible = !ce.userData.carrying;
        if (dwell>3.1) {
          ce.userData.visit = (visit+1)%visits.length;
          ce.userData.dwell = 0;
        }
        moveOnClinicPath(ce,x,z,1.08,nextClinicalEngineerWaypoint);
      }

      // Pharmacist stays beside Administration dispensing medicine and periodically walks to Storage Room to restock
      if (refs.pharmacistMesh) {
        const pharma = refs.pharmacistMesh;
        const route: Array<[number, number]> = [
          [7.35, 2.95], // 0: Pharmacy counter beside Administration
          [5.35, 3.05], // 1: Clear west end of counter
          [4.25, 3.64], // 2: Waiting room corridor door (north)
          [4.25, 5.0],  // 3: Main corridor west
          [12.25, 5.0], // 4: Main corridor outside Storage
          [12.25, 6.36],// 5: Storage room door (south)
          [12.15, 7.85],// 6: Beside Storage supply shelves
          [12.25, 6.36],// 7: Return out of Storage door
          [12.25, 5.0], // 8: Return corridor east
          [4.25, 5.0],  // 9: Return corridor west
          [4.25, 3.64], // 10: Return into Waiting room
          [5.35, 3.05], // 11: Return behind counter
        ];
        const stepIdx = Number(pharma.userData.stepIdx) || 0;
        const [tx, tz] = route[stepIdx];
        const dx = tx - pharma.position.x;
        const dz = tz - pharma.position.z;
        const dist = Math.hypot(dx, dz);
        const arrived = dist < 0.09;
        const dwell = arrived ? (Number(pharma.userData.dwell) || 0) + dt : 0;
        pharma.userData.dwell = dwell;
        const medBox = pharma.getObjectByName('pharma-med-box');
        if (arrived && stepIdx === 0) {
          // Dispensing at counter: mostly faces North toward patients, occasionally checks back medicine cabinet
          const lookAtShelf = (dwell % 7.5) > 5.2;
          pharma.rotation.y = lerpAngle(pharma.rotation.y, lookAtShelf ? 0 : Math.PI, dt * 4.5);
          pharma.userData.reach = lookAtShelf ? 0.35 : 0;
          pharma.userData.carrying = false;
          updateGait(pharma, dt, 0);
          if (dwell > 14.0) {
            pharma.userData.stepIdx = 1;
            pharma.userData.dwell = 0;
          }
        } else if (arrived && stepIdx === 6) {
          // Picking up medicine stock from Storage Room shelves
          pharma.rotation.y = lerpAngle(pharma.rotation.y, -Math.PI / 2, dt * 6.5);
          const pickup = dwell > 0.35 && dwell < 2.1;
          pharma.userData.reach = pickup ? Math.sin(Math.PI * Math.min(1, (dwell - 0.35) / 1.75)) * 0.72 : 0;
          if (dwell > 1.2) pharma.userData.carrying = true;
          updateGait(pharma, dt, 0);
          if (dwell > 2.8) {
            pharma.userData.stepIdx = 7;
            pharma.userData.dwell = 0;
          }
        } else if (arrived) {
          pharma.userData.stepIdx = (stepIdx + 1) % route.length;
          pharma.userData.dwell = 0;
          updateGait(pharma, dt, 0);
        } else {
          pharma.userData.reach = pharma.userData.carrying ? 0.28 : 0;
          const speed = Math.min(1.18, dist * 4.2);
          const maxFraction = doorTravelLimit(pharma.position.x, pharma.position.z, tx, tz, now);
          const followRate = dist > 0 ? Math.min(maxFraction, (speed * dt) / dist) : 0;
          pharma.position.x += dx * followRate;
          pharma.position.z += dz * followRate;
          if (followRate > 0.0001) {
            pharma.rotation.y = lerpAngle(pharma.rotation.y, Math.atan2(dx, dz), dt * 7);
          }
          updateGait(pharma, dt, dt > 0 ? (dist * followRate) / dt : 0);
        }
        if (medBox) medBox.visible = Boolean(pharma.userData.carrying);
      }
      for (const actor of refs.staffGroup.children) {
        if (actor.userData.shelterTarget) {
          let [x,z] = actor.userData.shelterTarget as [number,number];
          const request = actor === security ? directionRequests.get('security') : undefined;
          if (actor === security) actor.userData.reach = 0;
          if (request) {
            [x,z] = TOILET_JOURNEY_STOPS.security.staff;
            if (request.phase === 'ask' && Math.hypot(actor.position.x-x,actor.position.z-z)<.23 &&
              Math.hypot(actor.position.x-request.patient.position.x,actor.position.z-request.patient.position.z)<1.12) {
              talkAboutToilet(actor as THREE.Group, request.patient,.6);
              continue;
            }
          }
          moveOnClinicPath(actor as THREE.Group, x, z, request ? 2.25 : 1.16);
        }
      }

      const feet = [...refs.patientsGroup.children, ...refs.staffGroup.children];
      const frontInThreshold = feet.some(actor => Math.abs(actor.position.x-3) < .72 && Math.abs(actor.position.z)<.24);
      if (frontInThreshold) frontHold = now+850;
      const frontTarget = frontHold > now ? 4.8 : 3;
      frontDoorPanel.position.x = THREE.MathUtils.lerp(frontDoorPanel.position.x,frontTarget,1-Math.exp(-dt*5.8));
      for (const door of doors) {
        const inThreshold = feet.some(actor => Math.abs(actor.position.x-door.x)<.44 && Math.abs(actor.position.z-door.z)<.28);
        if (inThreshold) door.held = now+850;
        const target = door.manualOpen || door.held>now ? door.openDir*Math.PI/2 : 0;
        door.pivot.rotation.y = THREE.MathUtils.lerp(door.pivot.rotation.y,target,1-Math.exp(-dt*5.8));
      }

      // Slow dignified camera orbit during guided tour
      if (state.tourActive && state.tourPlaying && state.viewingMode !== 'walkthrough') {
        const angle = (state.tourElapsedSec * 0.075) % (Math.PI * 2);
        const radius = isExt ? 19.5 : 17.5;
        const height = isExt ? 9.5 : 14.0;
        camera.position.lerp(
          new THREE.Vector3(8.0 + Math.cos(angle) * radius, height, 5.0 + Math.sin(angle) * radius),
          dt * 1.2
        );
        controls.target.lerp(new THREE.Vector3(8.0, 1.1, 5.0), dt * 1.8);
      } else if (refs.animatingCam) {
        camera.position.lerp(refs.desiredCamPos, dt * 2.5);
        controls.target.lerp(refs.desiredCamTarget, dt * 2.5);
        if (camera.position.distanceTo(refs.desiredCamPos) < 0.08) {
          refs.animatingCam = false;
        }
      }

      if (state.viewingMode === 'walkthrough') {
        camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.45, 2.35);
        camera.position.x = THREE.MathUtils.clamp(camera.position.x, 0.7, 15.3);
        camera.position.z = THREE.MathUtils.clamp(camera.position.z, 4.35, 5.65);
      } else {
        camera.position.y = Math.max(1.2, camera.position.y);
      }

      // Animate drifting Karhutla smoke bubbles strictly outside the clinic perimeter
      const smokeIntensity = THREE.MathUtils.clamp((state.simParams.outdoorPm25 - 45) / 135, 0, 1);
      refs.outdoorSmokeMesh.visible = smokeIntensity > 0.02;
      if (refs.outdoorSmokeMesh.visible) {
        refs.outdoorSmokeMat.opacity = 0.16 + smokeIntensity * 0.34;
        for (let i = 0; i < refs.smokeSeeds.length; i++) {
          const s = refs.smokeSeeds[i];
          const drift = tSec * 0.42 + s.phase;
          smokeDummy.position.set(
            s.x + Math.sin(drift) * 0.75,
            s.y + Math.cos(drift * 0.75) * 0.35,
            s.z + Math.cos(drift * 0.6) * 0.65
          );
          const sc = s.radius * (0.65 + smokeIntensity * 0.55) * (0.92 + Math.sin(drift * 1.1) * 0.08);
          smokeDummy.scale.set(sc * 1.18, sc * 0.84, sc * 1.12);
          smokeDummy.updateMatrix();
          refs.outdoorSmokeMesh.setMatrixAt(i, smokeDummy.matrix);
        }
        refs.outdoorSmokeMesh.instanceMatrix.needsUpdate = true;
      }

      controls.update();
      camera.updateMatrixWorld();
      nearbyLabels.length = 0;
      drawnLabels.length = 0;
      const viewportWidth = renderer.domElement.clientWidth;
      const viewportHeight = renderer.domElement.clientHeight;
      const metresToPixels = viewportHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
      // Move with each NPC, then keep the nearest non-overlapping tags at a legible screen size.
      for (const actor of [...refs.staffGroup.children, ...refs.patientsGroup.children]) {
        const clearance = Math.hypot(camera.position.x - actor.position.x, camera.position.z - actor.position.z);
        actor.visible = state.viewingMode !== 'walkthrough' || clearance > 0.48;
        const sprite = actor.children.find((obj) => obj.userData.isRoleTag) as THREE.Sprite | undefined;
        if (!sprite) continue;
        sprite.visible = false;
        if (!actor.visible || !npcLabelsEnabled.current || metresToPixels <= 0 || viewportWidth <= 0) continue;
        sprite.getWorldPosition(labelWorld);
        labelView.copy(labelWorld).applyMatrix4(camera.matrixWorldInverse);
        const depth = -labelView.z;
        if (depth < 0.72 || depth > 26) continue;
        labelScreen.copy(labelWorld).project(camera);
        if (labelScreen.z < -1 || labelScreen.z > 1) continue;
        const factor = Math.min(1, metresToPixels * 0.92 / (depth * 80));
        if (factor < 0.47) continue;
        const w = sprite.userData.labelWidth * factor;
        const h = Math.max(12, 22 * factor);
        const x = (labelScreen.x + 1) * viewportWidth * 0.5;
        const y = (1 - labelScreen.y) * viewportHeight * 0.5;
        if (x - w / 2 < 4 || x + w / 2 > viewportWidth - 4 || y - h / 2 < 6 || y + h / 2 > viewportHeight - 6) continue;
        nearbyLabels.push({ sprite, depth, x, y, w, h });
      }
      nearbyLabels.sort((a, b) => a.depth - b.depth);
      for (const label of nearbyLabels) {
        if (drawnLabels.some((other) => Math.abs(other.x - label.x) < (other.w + label.w) / 2 + 5 &&
          Math.abs(other.y - label.y) < (other.h + label.h) / 2 + 4)) continue;
        const unitsPerPixel = label.depth / metresToPixels;
        label.sprite.scale.set(label.w * unitsPerPixel, label.h * unitsPerPixel, 1);
        label.sprite.visible = true;
        drawnLabels.push(label);
      }
      for (const actor of [...refs.staffGroup.children, ...refs.patientsGroup.children]) {
        const seat = actor.userData.seat as WaitSeat | undefined;
        if (seat && (actor.userData.seatedAmount ?? 0) > .01) actor.position.y = THREE.MathUtils.lerp(.28,seat.topY-.62,actor.userData.seatedAmount);
      }
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      sceneSizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => {
            const sm = m as THREE.MeshStandardMaterial;
            if (sm.map && sm.map.dispose) sm.map.dispose();
            m.dispose();
          });
        }
      });
      envTex.dispose();
      pmrem.dispose();
      textures.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
  }, [viewingMode === 'floorplan', graphicsQuality, setSelectedObject]);

  // Camera Presets
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs || viewingMode === 'floorplan') return;
    const preset = CAMERA_PRESETS[viewingMode];
    refs.desiredCamPos.set(...preset.pos);
    refs.desiredCamTarget.set(...preset.target);
    refs.animatingCam = true;
  }, [viewingMode, cameraResetNonce]);

  // The same toolbar switch controls every moving role; static room names keep their mode rules.
  useEffect(() => {
    npcLabelsEnabled.current = showLabels;
    const refs = sceneRefs.current;
    if (refs) refs.labelsGroup.visible = showLabels && viewingMode !== 'exterior' && viewingMode !== 'walkthrough';
  }, [showLabels, viewingMode, graphicsQuality]);

  // Sync Haze, Room/Equipment Highlights, Conduits, Staff & Live Patients
  const simTimeMin = useSimulatorStore((s) => s.simTimeMin);
  const activeEngineeringLayer = useSimulatorStore((s) => s.activeEngineeringLayer);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const hazeFactor = Math.max(0, Math.min(1, (simParams.outdoorPm25 - 20) / 220));
    const blended = new THREE.Color('#D5E6F5').lerp(new THREE.Color('#C7AA7F'), hazeFactor);
    refs.scene.background = blended;
    refs.scene.fog = new THREE.Fog(
      blended,
      THREE.MathUtils.lerp(44, 12, hazeFactor),
      THREE.MathUtils.lerp(115, 46, hazeFactor)
    );
    refs.sunLight.color.set(hazeFactor > 0.4 ? '#F5C487' : '#FFFDF8');
    refs.sunLight.intensity = hazeFactor > 0.5 ? 1.15 : 1.65;

    // Live PM2.5 wall screen texture swap
    refs.pmScreenMat.map = simParams.outdoorPm25 > 80 ? refs.pmHazeTex : refs.pmNormalTex;
    refs.pmScreenMat.needsUpdate = true;

    const showZoning = activeEngineeringLayer === 'zoning';
    CLINIC_ROOMS.forEach((room) => {
      const mat = refs.roomFloorMap.get(room.id);
      if (!mat) return;
      const isSelected = selectedObject?.id === room.id;
      const isBlocked = simResult.bottlenecks.roomConstrained && (room.id === 'consult1' || room.id === 'consult2');
      mat.color.set(
        isSelected ? '#A5B4FC' : isBlocked ? '#FDE68A' : showZoning ? ZONE_COLORS[room.zone] : SUBTLE_ROOM_TINTS[room.zone]
      );
    });

    CLINIC_EQUIPMENT.forEach((eq) => {
      const mat = refs.equipMaterialMap.get(eq.id);
      if (!mat) return;
      const isSelected = selectedObject?.id === eq.id;
      const isLayerMatch =
        activeEngineeringLayer === eq.category ||
        (activeEngineeringLayer === 'backup' && eq.backupSupported);
      if (isSelected) {
        mat.emissive.set('#3d4ee8');
        mat.emissiveIntensity = 0.72;
      } else if (isLayerMatch) {
        mat.emissive.set(activeEngineeringLayer === 'backup' ? '#F59E0B' : '#3d4ee8');
        mat.emissiveIntensity = 0.5;
      } else {
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
      }
    });

    refs.conduitGroup.visible =
      activeEngineeringLayer === 'backup' || activeEngineeringLayer === 'electrical';

    // Sync AC LED power status indicators
    refs.acLedMaterials.forEach((mat) => {
      mat.color.set(simParams.powerAvailable ? '#38BDF8' : '#334155');
      mat.emissive.set(simParams.powerAvailable ? '#38BDF8' : '#000000');
      mat.emissiveIntensity = simParams.powerAvailable ? 0.85 : 0;
    });

    // Articulated Staff: Finance Manager, Pharmacist, 2 Doctors, 2 Nurses (with Suster 1 Escort), 1 Maintenance / Clinical Engineer, and 1 Satpam
    const cleanerPatrolTime = refs.cleanerMesh?.userData.patrolTime ?? 0;
    const ceMotion = refs.clinicalEngMesh?.userData;
    const pharmaMotion = refs.pharmacistMesh?.userData;
    const oldStaff = new Map(refs.staffGroup.children.filter(actor => actor.name).map(actor => [actor.name, actor.position.clone()]));
    refs.staffGroup.clear();
    refs.escortNurseMesh = null;
    refs.clinicalEngMesh = null;
    refs.pharmacistMesh = null;
    refs.doctor1Mesh = null;
    refs.doctor2Mesh = null;

    // 1. Manajemen Keuangan & Administrasi (at Reception / Billing Desk)
    const financeOfficer = createArticulatedHuman('#4F46E5', '#0F172A', '#E0E7FF', {
      roleTag: { label: language === 'id' ? 'Keuangan' : 'Billing', bg: '#4F46E5' },
      inspectData: {
        kind: 'staff',
        id: 'staff-finance',
        title: { id: 'Manajemen Keuangan dan Kasir', en: 'Financial Management and Billing' },
        metricValue: '1 orang',
        metricLabel: { id: 'Administrasi, kasir, dan pelaporan', en: 'Administration, billing, and finance' },
        summary: {
          id: 'Mengelola pendaftaran pasien, penagihan kunjungan, pencatatan arus kas harian, serta pengendalian biaya operasional klinik',
          en: 'Manages patient check in, visit billing, daily cash flow logging, and clinic operating cost control',
        },
        details: [
          {
            id: 'Memantau titik impas sesuai hasil simulasi dengan biaya gaji terbaru',
            en: 'Tracks operating break-even using the updated staffing costs',
          },
        ],
        evidence: 'planning_assumption',
      },
    });
    financeOfficer.position.set(6.25, 0.28, 2.95);
    // Face directly toward the front entrance door (3.0, 0.0) so Finance clearly sees arriving patients!
    financeOfficer.rotation.y = Math.atan2(3.0 - 6.25, 0.0 - 2.95);
    refs.staffGroup.add(financeOfficer);

    // 1b. Apoteker / Farmasi Klinik (1 orang stationed beside Administrasi & Keuangan with periodic stock rounds to Storage Room)
    const pharmacist = createArticulatedHuman('#ECFDF5', '#0F172A', '#10B981', {
      roleTag: { label: language === 'id' ? 'Apoteker' : 'Pharmacist', bg: '#059669' },
      inspectData: {
        kind: 'staff',
        id: 'staff-pharmacist',
        title: { id: 'Apoteker dan Layanan Farmasi', en: 'Pharmacist and Dispensing' },
        metricValue: '1 orang',
        metricLabel: { id: 'Penyerahan obat dan pengelolaan stok', en: 'Medicine dispensing and stock control' },
        summary: {
          id: 'Bertugas tepat di samping meja Administrasi untuk penyerahan obat rawat jalan, konseling dosis, serta secara berkala mengambil stok obat dari Ruang Sterilisasi dan Penyimpanan',
          en: 'Stationed right beside Administration for outpatient medicine dispensing, dosage counseling, and periodic medicine restocking from the Sterilization and Storage Room',
        },
        details: [
          {
            id: 'Sudah dianggarkan penuh dalam struktur gaji klinik bersama tim medis dan operasional',
            en: 'Fully budgeted in the clinic payroll structure alongside clinical and operations staff',
          },
        ],
        evidence: 'planning_assumption',
      },
    });
    const pharmaMedBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.11, 0.22),
      new THREE.MeshStandardMaterial({ color: '#10B981', roughness: 0.42 })
    );
    pharmaMedBox.name = 'pharma-med-box';
    pharmaMedBox.position.set(0, -0.02, 0.08);
    pharmaMedBox.visible = false;
    pharmacist.getObjectByName('right-hand')?.add(pharmaMedBox);
    if (pharmaMotion) Object.assign(pharmacist.userData, pharmaMotion);
    pharmacist.position.set(7.35, 0.28, 2.95);
    pharmacist.rotation.y = Math.PI;
    pharmacist.name = 'staff-pharmacist';
    if (oldStaff.has(pharmacist.name)) pharmacist.position.copy(oldStaff.get(pharmacist.name)!);
    refs.staffGroup.add(pharmacist);
    refs.pharmacistMesh = pharmacist;

    // 2. Maintenance / Teknisi & Clinical Engineer (1 orang inspecting Utility & HEPA)
    const clinicalEng = createArticulatedHuman('#F59E0B', '#334155', '#0F172A', {
      hasHelmet: true,
      roleTag: { label: language === 'id' ? 'Teknisi CE' : 'CE technician', bg: '#D97706' },
      inspectData: {
        kind: 'staff',
        id: 'staff-engineer',
        title: { id: 'Maintenance Teknisi dan Clinical Engineer', en: 'Maintenance Technician and Clinical Engineer' },
        metricValue: '1 orang',
        metricLabel: { id: 'Pemeliharaan alat medis dan utilitas', en: 'Medical device and utility maintenance' },
        summary: {
          id: 'Mengelola gudang suku cadang, perbaikan dan kalibrasi alat medis, pemilahan scrap komponen bekas, serta inspeksi rutin ke Ruang Tindakan, HEPA Ruang Tunggu, dan Sterilisasi',
          en: 'Manages spare parts warehouse, medical equipment repair and calibration, scrap parts segregation, and routine inspection rounds to Treatment Room, Waiting HEPA, and Sterilization',
        },
        details: [
          {
            id: 'Secara berkala mengecek regulator oksigen, defibrilator crash cart di Ruang Tindakan, filter HEPA, serta genset cadangan',
            en: 'Periodically inspects oxygen regulators, emergency crash cart in Treatment Room, HEPA filters, and backup generator',
          },
        ],
        evidence: 'planning_assumption',
      },
    });
    // Add handheld yellow CE calibration toolcase to Teknisi CE
    const ceToolCase = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.22, 0.28),
      new THREE.MeshStandardMaterial({ color: '#F59E0B', roughness: 0.4, metalness: 0.2 })
    );
    ceToolCase.geometry.dispose();
    ceToolCase.geometry = new THREE.BoxGeometry(.12,.085,.19);
    ceToolCase.name = 'ce-hand-device';
    ceToolCase.position.set(0,-.025,.055);
    ceToolCase.visible = false;
    clinicalEng.getObjectByName('right-hand')?.add(ceToolCase);
    if (ceMotion) Object.assign(clinicalEng.userData,ceMotion);
    clinicalEng.position.set(14.77, 0.28, 1.71); clinicalEng.name = 'staff-engineer'; if (oldStaff.has(clinicalEng.name)) clinicalEng.position.copy(oldStaff.get(clinicalEng.name)!);
    refs.staffGroup.add(clinicalEng);
    refs.clinicalEngMesh = clinicalEng;

    // 3. Staff Medis: Dokter Umum 1 & 2
    if (simResult.activeConsultRooms >= 1) {
      const d1 = createArticulatedHuman('#F8FAFC', '#1E293B', '#025aab', {
        roleTag: { label: language === 'id' ? 'Dokter Umum' : 'General doctor', bg: '#0F172A', text: '#F8FAFC' },
        inspectData: {
          kind: 'staff',
          id: 'doctor-1',
          title: { id: 'Dokter Umum 1 (Staff Medis)', en: 'General Practitioner 1 (Medical Staff)' },
          metricValue: `${simParams.consultMinutes} mnt`,
          metricLabel: { id: 'Durasi konsultasi nominal', en: 'Nominal consultation duration' },
          summary: {
            id: 'Melayani konsultasi klinis rawat jalan di Poli Umum dengan produktivitas 80 persen',
            en: 'Conducts outpatient clinical consultations in Consultation Room 1 at 80 percent productivity',
          },
          details: [],
          evidence: 'planning_assumption',
        },
      });
      d1.position.set(STAFF_CARE_STOPS.general.rest[0],.28,STAFF_CARE_STOPS.general.rest[1]); d1.name = 'staff-doctor1'; if (oldStaff.has(d1.name)) d1.position.copy(oldStaff.get(d1.name)!);
      refs.staffGroup.add(d1);
      refs.doctor1Mesh = d1;
    }
    if (simResult.activeConsultRooms >= 2) {
      const d2 = createArticulatedHuman('#F8FAFC', '#1E293B', '#025aab', {
        roleTag: { label: language === 'id' ? 'Dokter Gigi' : 'Dentist', bg: '#0F172A', text: '#F8FAFC' },
        inspectData: {
          kind: 'staff',
          id: 'doctor-2',
          title: { id: 'Dokter Gigi', en: 'Dentist' },
          metricValue: `${simParams.consultMinutes} mnt`,
          metricLabel: { id: 'Durasi konsultasi nominal', en: 'Nominal consultation duration' },
          summary: {
            id: 'Memeriksa pasien dengan kunjungan gigi di Poli Gigi',
            en: 'Provides dental consultations for patients assigned to the Dental Clinic',
          },
          details: [],
          evidence: 'planning_assumption',
        },
      });
      d2.position.set(STAFF_CARE_STOPS.dental.rest[0],.28,STAFF_CARE_STOPS.dental.rest[1]); d2.name = 'staff-doctor2'; if (oldStaff.has(d2.name)) d2.position.copy(oldStaff.get(d2.name)!);
      refs.staffGroup.add(d2);
      refs.doctor2Mesh = d2;
    }

    // 4. Staff Medis: Suster / Perawat 1 & 2
    if (simParams.nurses >= 1) {
      const n1 = createArticulatedHuman('#025aab', '#0F172A', '#DBEAFE', {
        roleTag: { label: language === 'id' ? 'Perawat 1' : 'Nurse 1', bg: '#025aab' },
        inspectData: {
          kind: 'staff',
          id: 'nurse-1',
          title: { id: 'Perawat 1', en: 'Nurse 1' },
          metricValue: `${simParams.triageMinutes} mnt`,
          metricLabel: { id: 'Durasi asesmen triase', en: 'Triage screening duration' },
          summary: {
            id: 'Melakukan pemeriksaan tanda vital, saturasi oksigen SpO2, dan skrining gejala pernapasan di Ruang Triase',
            en: 'Performs vital signs check, SpO2 screening, and respiratory symptom triage',
          },
          details: [],
          evidence: 'planning_assumption',
        },
      });
      n1.position.set(11.98, 0.28, 2.98); n1.name = 'staff-nurse1'; if (oldStaff.has(n1.name)) n1.position.copy(oldStaff.get(n1.name)!);
      refs.staffGroup.add(n1);
      refs.escortNurseMesh = n1;
    }
    if (simParams.nurses >= 2) {
      const n2 = createArticulatedHuman('#025aab', '#0F172A', '#DBEAFE', {
        roleTag: { label: language === 'id' ? 'Perawat 2' : 'Nurse 2', bg: '#025aab' },
        inspectData: {
          kind: 'staff',
          id: 'nurse-2',
          title: { id: 'Perawat 2', en: 'Nurse 2' },
          metricValue: '12 mnt',
          metricLabel: { id: 'Asumsi durasi tindakan', en: 'Assumed treatment duration' },
          summary: {
            id: 'Menangani terapi oksigen medis, nebulisasi pasien sesak napas, dan stabilisasi rujukan',
            en: 'Administers medical oxygen therapy, nebulization, and pre-referral stabilization',
          },
          details: [],
          evidence: 'planning_assumption',
        },
      });
      n2.name = 'staff-nurse2';
      n2.position.set(STAFF_CARE_STOPS.treatment.rest[0],.28,STAFF_CARE_STOPS.treatment.rest[1]);
      const oldN2 = oldStaff.get(n2.name);
      if (oldN2) n2.position.copy(oldN2);
      const device = new THREE.Mesh(new THREE.BoxGeometry(.13,.035,.17),
        new THREE.MeshStandardMaterial({color:'#47D2DB',roughness:.38}));
      device.name = 'check-device';
      device.position.set(0,-.025,.05);
      device.visible = false;
      n2.getObjectByName('right-hand')?.add(device);
      refs.staffGroup.add(n2);
    }

    // 5. Keamanan / Satpam (1 orang stationed on widened front veranda overseeing drop-off, parking & outdoor waiting)
    const securityGuard = createArticulatedHuman('#1E3A5F', '#0F172A', '#F59E0B', {
      roleTag: { label: language === 'id' ? 'Satpam' : 'Security', bg: '#1E3A5F' },
      inspectData: {
        kind: 'staff',
        id: 'staff-security',
        title: { id: 'Satpam Keamanan dan Pengatur Akses', en: 'Security Officer and Access Control' },
        metricValue: '1 orang',
        metricLabel: { id: 'Keamanan klinik, parkir, dan alur masuk', en: 'Facility security, parking, and drop off' },
        summary: {
          id: 'Menjaga keamanan lingkungan klinik, mengatur parkir mobil dan motor, membantu pasien lansia di ramp aksesibel, serta menjaga jalur ambulans tetap bebas hambatan',
          en: 'Maintains clinic security, directs car and motorcycle parking, assists patients on the accessible ramp, and keeps ambulance access clear',
        },
        details: [
          {
            id: 'Merangkap penyambut dan membantu mengarahkan pengunjung. Saat uji asap, pos berpindah ke area penerimaan dalam.',
            en: 'Also greets and directs visitors. During the haze demo, the officer moves to indoor reception.',
          },
        ],
        evidence: 'planning_assumption',
      },
    });
    securityGuard.name = 'staff-security';
    const guardTarget = wildfireVisible ? [3.95, .74] : [.65, -1.75];
    const oldGuard = oldStaff.get(securityGuard.name);
    if (oldGuard) securityGuard.position.copy(oldGuard);
    else securityGuard.position.set(guardTarget[0], .28, guardTarget[1]);
    securityGuard.userData.shelterTarget = guardTarget;
    securityGuard.rotation.y = Math.PI; // Faces arriving patients in either location
    refs.staffGroup.add(securityGuard);

    const cleaner = createArticulatedHuman('#16A34A', '#14532D', '#E2E8F0', {
      roleTag: { label: language === 'id' ? 'Petugas Kebersihan' : 'Cleaning staff', bg: '#166534' },
      inspectData: {
        kind: 'staff',
        id: 'staff-cleaning',
        title: { id: 'Petugas Kebersihan', en: 'Cleaning Service' },
        metricValue: '1',
        metricLabel: { id: 'Representasi visual', en: 'Visual representation' },
        summary: { id: 'Menjaga area publik dan sanitasi, terpisah dari peran Satpam.', en: 'Maintains public areas and sanitation, separate from security.' },
        details: [],
        evidence: 'planning_assumption',
      },
    });
    cleaner.position.set(4, 0.28, 5.42);
    cleaner.rotation.y = Math.PI / 2;
    cleaner.userData.patrolTime = cleanerPatrolTime;
    const mop = new THREE.Group();
    mop.name = 'cleaning-mop';
    mop.position.set(0.28, 0.03, 0.25);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.94, 8), new THREE.MeshStandardMaterial({ color: '#94A3B8' }));
    handle.position.y = 0.49;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.13), new THREE.MeshStandardMaterial({ color: '#D1FAE5' }));
    head.position.y = 0.025;
    mop.add(handle, head);
    cleaner.add(mop);
    refs.cleanerMesh = cleaner;
    refs.staffGroup.add(cleaner);

    // 6. Outdoor Visitors & Accompanying Family (4 orang waiting on shaded veranda benches & walking from parking)
    const outdoorSpecs: Array<{
      id: string;
      label: string;
      shirt: string;
      pants: string;
      x: number;
      y: number;
      z: number;
      rotY: number;
      summaryId: string;
      summaryEn: string;
    }> = [
      {
        id: 'visitor-veranda-1',
        label: 'Pengantar',
        shirt: '#64748B',
        pants: '#1E293B',
        x: 6.45,
        y: 0.28,
        z: -1.95,
        rotY: Math.PI * 0.92,
        summaryId: 'Keluarga pengantar pasien yang menunggu dengan nyaman di kursi teras luar yang teduh',
        summaryEn: 'Accompanying family member waiting comfortably by the shaded outdoor veranda benches',
      },
      {
        id: 'visitor-veranda-2',
        label: 'Pengantar',
        shirt: '#0D9488',
        pants: '#334155',
        x: 8.55,
        y: 0.28,
        z: -1.95,
        rotY: -Math.PI * 0.85,
        summaryId: 'Pengunjung luar yang menunggu pasien di area teras terbuka agar ruang tunggu dalam tetap lapang',
        summaryEn: 'Outdoor companion waiting on the covered veranda to keep indoor waiting room uncrowded',
      },
      {
        id: 'visitor-carpark-1',
        label: 'Pengunjung',
        shirt: '#475569',
        pants: '#0F172A',
        x: -1.95,
        y: 0.06,
        z: -3.55,
        rotY: 0.35,
        summaryId: 'Pengunjung yang baru turun dari area parkir mobil menuju ramp aksesibel dan pos satpam',
        summaryEn: 'Arriving visitor walking from the car parking bay toward the accessible ramp and security post',
      },
      {
        id: 'visitor-motopark-1',
        label: 'Pengunjung',
        shirt: '#6366F1',
        pants: '#1E293B',
        x: 11.45,
        y: 0.06,
        z: -3.65,
        rotY: -0.65,
        summaryId: 'Pengunjung yang berjalan dari area parkir motor menuju teras depan dan pintu masuk utama',
        summaryEn: 'Arriving visitor walking from the motorcycle parking bay toward the front veranda entrance',
      },
    ];
    // Visitors use distinct indoor spots, separate from the simulated patient queue and main door.
    outdoorSpecs.forEach((vis, index) => {
      const seat = wildfireVisible ? INDOOR_SEATS[index] : VERANDA_SEATS[index];
      const person = createArticulatedHuman(vis.shirt, vis.pants, '#E2E8F0', {
        hasMask: simParams.outdoorPm25 > 80,
        roleTag: { label: language === 'id' ? vis.label : (vis.label === 'Pengantar' ? 'Companion' : 'Visitor'), bg: '#475569' },
        inspectData: {
          kind: 'patient',
          id: vis.id,
          title: { id: 'Pengunjung dan Keluarga Pengantar', en: 'Visitor and Family Companion' },
          metricValue: wildfireVisible ? 'Dalam / Indoor' : 'Luar / Outdoor',
          metricLabel: wildfireVisible
            ? { id: 'Area tunggu terlindung', en: 'Protected indoor waiting area' }
            : { id: 'Teras tunggu dan parkir', en: 'Veranda and parking zone' },
          summary: wildfireVisible
            ? { id: 'Menunggu di dalam, bukan di teras, selama uji asap.', en: 'Waits indoors rather than on the veranda during the haze demo.' }
            : { id: vis.summaryId, en: vis.summaryEn },
          details: [],
          evidence: 'planning_assumption',
        },
      });
      person.name = vis.id;
      const destination = [seat.x,seat.z];
      person.userData.seat = seat;
      const oldVisitor = oldStaff.get(vis.id);
      if (oldVisitor) person.position.copy(oldVisitor);
      else person.position.set(destination[0], wildfireVisible ? .28 : vis.y, destination[1]);
      person.userData.shelterTarget = destination;
      person.rotation.y = wildfireVisible ? 0 : vis.rotY;
      refs.staffGroup.add(person);
    });

  }, [simParams, simResult, activeEngineeringLayer, selectedObject, wildfireVisible, graphicsQuality, language, viewingMode === 'floorplan']);

  // Lightweight per-tick Patient Position Update (ZERO staff rebuilds, ZERO GPU texture leaks!)
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    const pts = getPatientPositionsAtTime(simResult, simTimeMin, wildfireVisible).filter(p => !p.waitingBeyondVisualCapacity);
    const previous = refs.patientsGroup.userData.visualTime as number | undefined;
    refs.patientsGroup.userData.visualTime = simTimeMin;
    const continuous = previous !== undefined && simTimeMin >= previous && simTimeMin-previous < 5;
    const activeIds = new Set(pts.map((p) => p.patientId));
    refs.patientMeshMap.forEach((entry, pid) => {
      if (!activeIds.has(pid)) {
        if (continuous && entry.exiting && Math.hypot(entry.mesh.position.x-3,entry.mesh.position.z+3.2)>.15) {
          // Let a patient already in the exit stage complete the walk before removing their mesh.
          entry.targetX = 3;
          entry.targetZ = -3.2;
          entry.encounter = undefined;
          entry.mesh.userData.seat = undefined;
          return;
        }
        entry.mesh.traverse((obj) => {
          const m = obj as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          if (m.material) {
            const mats = Array.isArray(m.material) ? m.material : [m.material];
            mats.forEach((mt) => {
              const sm = mt as THREE.MeshStandardMaterial;
              if (sm.map && sm.map.dispose) sm.map.dispose();
              mt.dispose();
            });
          }
        });
        refs.patientsGroup.remove(entry.mesh);
        refs.patientMeshMap.delete(pid);
      }
    });
    pts.forEach((pt) => {
      const existing = refs.patientMeshMap.get(pt.patientId);
      const isToilet = Boolean(pt.usingToilet);
      // Route to the assigned chair or standing mark instead of chasing the interpolated schedule.
      const targetX = pt.toiletJourney?.x ?? pt.encounter?.x ?? pt.waitingTarget?.x ?? pt.x;
      const targetZ = pt.toiletJourney?.z ?? pt.encounter?.z ?? pt.waitingTarget?.z ?? pt.z;
      const seat = pt.encounter?.room === 'triage' ? ENCOUNTER_SEATS.triage :
        pt.encounter?.room === 'consult1' ? ENCOUNTER_SEATS.consult1 : pt.toiletJourney ? pt.toiletJourney.seat : pt.waitingTarget?.seat;
      if (existing && existing.isWaiting === pt.isWaiting && existing.usingToilet === isToilet && existing.mesh.userData.labelLanguage === language) {
        existing.mesh.userData.seat = seat;
        existing.encounter = pt.encounter;
        existing.toiletJourney = pt.toiletJourney;
        existing.exiting = pt.state === "completion" || pt.state === "referral";
        existing.targetX = targetX;
        existing.targetZ = targetZ;
        return;
      }
      if (existing) {
        refs.patientsGroup.remove(existing.mesh);
      }
      const shirt = isToilet ? '#0D9488' : pt.isWaiting ? '#F59E0B' : pt.isRespiratory ? '#3d4ee8' : '#0EA5E9';
      const actor = createArticulatedHuman(shirt, '#334155', '#F8FAFC', {
        hasMask: pt.isRespiratory,
        roleTag: isToilet
          ? { label: language === 'id' ? 'Pasien Toilet' : 'Patient using restroom', bg: '#0D9488' }
          : pt.isWaiting
            ? { label: language === 'id' ? 'Pasien Antre' : 'Patients waiting', bg: '#D97706' }
            : { label: language === 'id' ? 'Pasien' : 'Patient', bg: pt.isRespiratory ? '#3d4ee8' : '#0284C7' },
        inspectData: {
          kind: 'patient',
          id: `patient-${pt.patientId}`,
          title: {
            id: `Pasien Simulasi ${pt.patientId + 1}`,
            en: `Simulated Patient ${pt.patientId + 1}`,
          },
          metricValue: isToilet ? 'TOILET' : pt.state.toUpperCase(),
          metricLabel: {
            id: isToilet
              ? 'Menggunakan Toilet Aksesibel di koridor utama'
              : pt.isRespiratory
                ? 'Keluhan pernapasan sintetis'
                : 'Kunjungan rawat jalan umum',
            en: isToilet
              ? 'Using corridor-accessible toilet'
              : pt.isRespiratory
                ? 'Synthetic respiratory case'
                : 'General outpatient visit',
          },
          summary: {
            id: isToilet
              ? 'Pasien berjalan mandiri melewati koridor utama menuju Toilet Aksesibel yang mudah dijangkau lalu kembali ke ruang layanan'
              : pt.isWaiting
                ? 'Sedang menunggu ketersediaan tenaga kesehatan atau ruang layanan'
                : 'Sedang menjalani tahap pelayanan klinis sesuai jalur simulasi',
            en: isToilet
              ? 'Patient walks cleanly along the central corridor to the Accessible Toilet and returns to care flow'
              : pt.isWaiting
                ? 'Currently waiting for healthcare staff or room availability'
                : 'Currently progressing through structured clinical service pathway',
          },
          details: [
            {
              id: 'Alur pasien bersifat ilustrasi perencanaan dan bukan algoritma keputusan klinis tervalidasi',
              en: 'Patient pathways are planning illustrations rather than validated clinical decision algorithms',
            },
          ],
          evidence: 'simulation_result',
        },
      });
      const arriving = !existing && continuous && pt.state === 'registration';
      actor.position.set(existing ? existing.mesh.position.x : arriving ? 3 : targetX, 0.28,
        existing ? existing.mesh.position.z : arriving ? -3.35 : targetZ);
      actor.userData.labelLanguage = language;
      actor.userData.seat = seat;
      if (existing) {
        actor.userData.recline = existing.mesh.userData.recline;
        actor.userData.reclineKind = existing.mesh.userData.reclineKind;
        actor.rotation.y = existing.mesh.rotation.y;
      }
      if (pt.isWaiting) {
        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 10, 10),
          new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.9 })
        );
        halo.position.y = 1.66;
        actor.add(halo);
      }
      refs.patientsGroup.add(actor);
      refs.patientMeshMap.set(pt.patientId, {
        mesh: actor,
        targetX,
        targetZ,
        isWaiting: pt.isWaiting,
        usingToilet: isToilet,
        exiting: pt.state === "completion" || pt.state === "referral",
        encounter: pt.encounter,
        toiletJourney: pt.toiletJourney,
      });
    });
  }, [simResult, simTimeMin, wildfireVisible, graphicsQuality, language, viewingMode === 'floorplan']);

  const activePatientsNow = useMemo(
    () => getPatientPositionsAtTime(simResult, simTimeMin, wildfireVisible),
    [simResult, simTimeMin, wildfireVisible]
  );
  const waitingBeyondVisualCount = activePatientsNow.filter(p => p.waitingBeyondVisualCapacity).length;
  const askingToilet = activePatientsNow.find(p => p.toiletJourney?.phase === 'ask')?.toiletJourney?.helper;
  const waitingNowCount = activePatientsNow.filter((p) => p.isWaiting).length;
  const activeCareCount = activePatientsNow.length - waitingNowCount;
  const activeNurseCount = Math.min(2,simParams.nurses);
  const activeStaffCount = simResult.activeConsultRooms + activeNurseCount + 5; // Pharmacist, engineer, finance, security and cleaning in addition to clinical staff
  const visitorsCount = 4; // Same visitor actors move indoors in haze; counted just once.
  const totalPeopleAround = activeStaffCount + activePatientsNow.length + visitorsCount;

  if (viewingMode === 'floorplan') {
    return (
      <div className="relative w-full h-full bg-[#F1F5F9]">
        <FloorPlanView simResult={simResult} />
        {!tourActive && (
          <ViewingModeToolbar
            viewingMode={viewingMode}
            setViewingMode={setViewingMode}
            onReset={triggerCameraReset}
            showLabels={showLabels}
            onToggleLabels={() => setShowLabels((v) => !v)}
            labels={t.viewModes}
          />
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#0B1724]">
      {webglError ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-slate-200">
          <p className="text-lg font-semibold mb-2">{language === 'id' ? 'WebGL tidak tersedia pada peramban ini' : 'WebGL is not available in this browser'}</p>
          <p className="text-sm text-slate-400 mb-4">{webglError}</p>
          <button
            type="button"
            onClick={() => setViewingMode('floorplan')}
            className="px-4 py-2 rounded bg-[#3d4ee8] text-white text-sm font-medium"
          >
            {t.viewModes.floorplan}
          </button>
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      )}

      {!tourActive && viewingMode === 'walkthrough' && !webglError && (
        <div className="absolute inset-x-0 bottom-20 z-20 flex justify-center gap-2 px-2" aria-label={language === 'id' ? 'Lihat ujung koridor' : 'View hall ends'}>
          {FIRE_EXTINGUISHERS.map((unit, i) => (
            <button key={unit.id} type="button" className="min-h-10 rounded-lg border border-slate-600 bg-[#0B1724] px-3 text-xs font-semibold text-slate-100 shadow"
              onClick={() => {
                const refs = sceneRefs.current;
                if (!refs) return;
                const west = i === 0;
                const x = west ? 4.5 : 11.5;
                refs.camera.position.set(x, 1.75, 5.0);
                refs.controls.target.set(west ? 0.16 : 15.84, 1.72, 5.0);
                refs.animatingCam = false;
                refs.controls.update();
              }}>
              {language === 'id' ? (i === 0 ? 'APAR Barat' : 'APAR Timur') : (i === 0 ? 'West APAR' : 'East APAR')}
            </button>
          ))}
          <button type="button" className="min-h-10 rounded-lg border border-emerald-700 bg-[#0B1724] px-3 text-xs font-semibold text-emerald-100 shadow"
            onClick={() => {
              const refs = sceneRefs.current;
              const actor = refs?.cleanerMesh;
              if (!refs || !actor) return;
              refs.camera.position.set(Math.max(.9, actor.position.x - 4.1), 1.72, 4.68);
              refs.controls.target.set(actor.position.x, 1.05, actor.position.z);
              refs.animatingCam = false;
              refs.controls.update();
            }}>
            {language === 'id' ? 'Petugas Kebersihan' : 'Cleaning staff'}
          </button>
        </div>
      )}

      {/* Crisp 3D Role Legend & Live Total People Counter + Outdoor vs Indoor Karhutla Air Comparison */}
      {!tourActive && (
        <div className="clinic-scene-metrics absolute top-2 lg:top-14 left-2 lg:left-4 z-10 flex max-w-[calc(100%-1rem)] flex-col gap-2 sm:max-w-[300px]">
          <div className="pointer-events-none rounded-lg bg-[#0B1724] border border-[#025aab] px-2.5 sm:px-3 py-1.5 sm:py-2.5 text-[11px] text-slate-200 shadow-xl space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-2.5 sm:gap-4 sm:border-b sm:border-slate-800 sm:pb-1.5">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#6d7bf0]">
                {language === 'id' ? 'Total di Area Klinik' : 'People at the clinic'}
              </span>
              <span className="rounded bg-[#3d4ee8] px-2 py-0.5 text-[11px] sm:text-xs font-bold text-white">
                {totalPeopleAround} {language === 'id' ? 'orang' : 'people'}
              </span>
            </div>
            <div className="hidden lg:grid grid-cols-2 gap-x-4 gap-y-1">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-400" />{language === 'id' ? 'Dokter' : 'Doctors'} ({simResult.activeConsultRooms})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#025aab]" />{language === 'id' ? 'Perawat' : 'Nurses'} ({activeNurseCount})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" />{language === 'id' ? 'Teknisi CE' : 'CE technician'} (1)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />{language === 'id' ? 'Keuangan' : 'Billing'} (1)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white" />{language === 'id' ? 'Apoteker' : 'Pharmacist'} (1)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#1E3A5F] border border-amber-400" />{language === 'id' ? 'Satpam' : 'Security'} (1)</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-green-500" />{language === 'id' ? 'Kebersihan (1)' : 'Cleaning (1)'}</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-sky-500" />{language === 'id' ? 'Pasien Layanan' : 'Patients in care'} ({activeCareCount})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-300/60" />{language === 'id' ? 'Pasien Antre' : 'Patients waiting'} ({waitingNowCount})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-slate-400" />{wildfireVisible ? (language === 'id' ? 'Pengantar Dalam' : 'Indoor companions') : (language === 'id' ? 'Pengantar Luar' : 'Outdoor companions')} ({visitorsCount})</span>
            </div>
            {askingToilet && <p className="text-slate-200">
              {askingToilet === 'cleaner'
                ? (language === 'id' ? 'Pasien bertanya arah toilet ke petugas kebersihan.' : 'A patient asks the cleaner where the toilet is.')
                : (language === 'id' ? 'Pasien bertanya arah toilet ke satpam.' : 'A patient asks security where the toilet is.')}
            </p>}
            {waitingBeyondVisualCount > 0 && <p className="text-amber-200">
              {language === 'id'
                ? 'Antrean di atas kapasitas visual: ' + waitingBeyondVisualCount + ' pasien tidak ditampilkan.'
                : 'Queue exceeds visual capacity: ' + waitingBeyondVisualCount + ' patients not shown.'}
            </p>}
          </div>

          {/* Live Outdoor Karhutla Smoke vs Indoor HEPA Safe Comparison Card */}
          <div className="rounded-lg bg-[#0B1724] border border-[#025aab] px-2.5 sm:px-3 py-2 text-[11px] text-slate-200 shadow-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-wider font-bold text-[#6d7bf0]">
                {language === 'id' ? 'Perbandingan Udara' : 'Air Comparison'}
              </span>
              <button
                type="button"
                onClick={() => applyScenarioPreset(simParams.outdoorPm25 > 60 ? 'normal' : 'karhutla')}
                className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold transition-colors ${
                  simParams.outdoorPm25 > 60
                    ? 'bg-amber-600 hover:bg-amber-500 text-white'
                    : 'bg-[#025aab] hover:bg-[#3d4ee8] text-white'
                }`}
              >
                <Flame className="w-3 h-3" />
                {simParams.outdoorPm25 > 60
                  ? language === 'id' ? 'Mode Normal' : 'Normal Air'
                  : language === 'id' ? 'Uji Asap Karhutla' : 'Test Wildfire Haze'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <div className={`rounded border px-2 py-1 ${simParams.outdoorPm25 > 60 ? 'border-amber-500/70 bg-amber-950/50' : 'border-slate-700 bg-slate-900'}`}>
                <div className="text-[9.5px] uppercase text-slate-400 font-semibold">
                  {language === 'id' ? 'Luar Klinik' : 'Outside'}
                </div>
                <div className={`text-xs font-extrabold ${simParams.outdoorPm25 > 60 ? 'text-amber-300' : 'text-slate-100'}`}>
                  {Math.round(simParams.outdoorPm25)} µg/m³
                </div>
                <div className={`text-[9.5px] font-semibold ${simParams.outdoorPm25 > 60 ? 'text-amber-400' : 'text-slate-400'}`}>
                  {simParams.outdoorPm25 > 60
                    ? language === 'id' ? 'Asap Karhutla' : 'Wildfire Smoke'
                    : language === 'id' ? 'Udara Normal' : 'Normal Air'}
                </div>
              </div>
              <div className={`rounded border px-2 py-1 ${airResult.sixHourIndoorPm25 <= 55 ? 'border-[#3d4ee8] bg-[#0F2342]' : 'border-red-500/70 bg-red-950/50'}`}>
                <div className="flex items-center gap-1 text-[9.5px] uppercase text-slate-300 font-semibold">
                  <ShieldCheck className="w-3 h-3 text-[#6d7bf0]" />
                  {language === 'id' ? 'Dalam HEPA' : 'Indoor HEPA'}
                </div>
                <div className="text-xs font-extrabold text-white">
                  {Math.round(airResult.sixHourIndoorPm25)} µg/m³
                </div>
                <div className={`text-[9.5px] font-bold ${airResult.sixHourIndoorPm25 <= 55 ? 'text-sky-300' : 'text-red-300'}`}>
                  {airResult.sixHourIndoorPm25 <= 55
                    ? language === 'id' ? 'Di bawah ambang model' : 'Below model threshold'
                    : language === 'id' ? 'Di atas ambang model' : 'Above model threshold'}
                </div>
              </div>
            </div>
            {/* Compact Dual-Path Legend & Smoke-Alert Exterior Door Status */}
            <div className="border-t border-slate-800 pt-1.5 space-y-1 text-[10px]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-sky-200 font-semibold">
                  <span className="w-3 h-1.5 rounded-sm bg-[#025aab]" />
                  {language === 'id' ? 'Jalur Umum (Pintu Utama)' : 'General Path (Main Door)'}
                </span>
                <span className="flex items-center gap-1.5 text-orange-300 font-semibold">
                  <span className="w-3 h-1.5 rounded-sm bg-[#EA580C]" />
                  {language === 'id' ? 'Jalur Tindakan (Langsung)' : 'Treatment Path (Direct)'}
                </span>
              </div>
              {simParams.outdoorPm25 > 60 && (
                <p className="text-[9.5px] text-amber-200 leading-tight">
                  {language === 'id'
                    ? 'Siaga asap: pintu Akses Tindakan dan Rujukan ditutup, dibuka hanya saat pasien melintas.'
                    : 'Smoke alert: Treatment and Referral Access door stays closed and opens only on demand.'}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {!tourActive && (
        <ViewingModeToolbar
          viewingMode={viewingMode}
          setViewingMode={setViewingMode}
          onReset={triggerCameraReset}
          showLabels={showLabels}
          onToggleLabels={() => setShowLabels((v) => !v)}
          labels={t.viewModes}
        />
      )}
    </div>
  );
}

function ViewingModeToolbar({
  viewingMode,
  setViewingMode,
  onReset,
  showLabels,
  onToggleLabels,
  labels,
}: {
  viewingMode: ViewingMode;
  setViewingMode: (m: ViewingMode) => void;
  onReset: () => void;
  showLabels: boolean;
  onToggleLabels: () => void;
  labels: Record<ViewingMode, string>;
}) {
  const language = useSimulatorStore((state) => state.language);
  const modes: ViewingMode[] = [
    'exterior',
    'cutaway',
    'floorplan',
    'walkthrough',
    'exploded',
    'engineering',
  ];

  return (
    <div aria-label={language === 'id' ? 'Tampilan 3D' : '3D views'} role="group" className="clinic-view-toolbar no-print absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-20 grid grid-cols-8 items-center gap-0.5 rounded-lg bg-[#0B1724] border border-[#025aab] px-1.5 py-1.5 shadow-2xl lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:bottom-5 lg:flex lg:gap-1 lg:px-2">
      {modes.map((m, index) => {
        const Icon = [Box, DoorOpen, MapIcon, Footprints, Layers, Settings][index];
        return (
        <button
          key={m}
          type="button"
          onClick={() => setViewingMode(m)}
          aria-pressed={viewingMode === m}
          aria-label={labels[m]}
          title={labels[m]}
          className={`flex min-h-10 min-w-0 items-center justify-center gap-1 rounded px-1 text-xs font-medium transition-colors lg:whitespace-nowrap lg:px-2 ${
            viewingMode === m
              ? 'bg-[#3d4ee8] text-white'
              : 'text-slate-300 hover:bg-[#025aab]/45 hover:text-white'
          }`}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline">{labels[m]}</span>
        </button>
        );
      })}
      <button
        type="button"
        onClick={onToggleLabels}
        title={language === 'id' ? 'Tampilkan atau sembunyikan label 3D' : 'Show or hide 3D labels'}
        aria-label={language === 'id' ? 'Tampilkan atau sembunyikan label 3D' : 'Toggle 3D labels'}
        aria-pressed={showLabels}
        className={`flex min-h-10 items-center justify-center gap-1 rounded text-xs font-medium transition-colors lg:px-2 ${
          showLabels ? 'bg-[#025aab] text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
        }`}
      >
        <Tag className="w-3.5 h-3.5" />
        <span className="hidden xl:inline">{language === 'id' ? 'Label' : 'Labels'}</span>
      </button>
      <button
        type="button"
        onClick={onReset}
        title={language === 'id' ? 'Atur ulang kamera' : 'Reset camera'}
        aria-label={language === 'id' ? 'Atur ulang kamera' : 'Reset camera'}
        className="flex min-h-10 items-center justify-center rounded text-slate-300 transition-colors hover:bg-slate-800 hover:text-white lg:px-2"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
