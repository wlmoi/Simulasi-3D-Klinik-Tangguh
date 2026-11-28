'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic, getPatientPositionsAtTime } from '@/engines/simulationEngine';
import { BUILDING_DIMENSIONS, CLINIC_ROOMS, CLINIC_EQUIPMENT } from '@/data/clinicLayout';
import { FloorPlanView } from './FloorPlanView';
import { UI_TEXT } from '@/data/translations';
import type { ViewingMode, InspectableObject, RoomSpec } from '@/types/clinic';
import { RotateCcw, Eye } from 'lucide-react';

const CAMERA_PRESETS: Record<
  ViewingMode,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  exterior: { pos: [-7.5, 11.5, -10.5], target: [8.0, 1.4, 5.0] },
  cutaway: { pos: [8.0, 16.5, -9.2], target: [8.0, 0.5, 5.0] },
  floorplan: { pos: [8.0, 24.0, 5.01], target: [8.0, 0.0, 5.0] },
  walkthrough: { pos: [3.0, 1.65, 5.0], target: [9.5, 1.55, 5.0] },
  exploded: { pos: [-6.5, 13.0, -9.8], target: [8.0, 2.2, 5.0] },
  engineering: { pos: [21.5, 12.8, -6.5], target: [9.2, 1.2, 5.0] },
};

const ZONE_COLORS: Record<RoomSpec['zone'], string> = {
  public: '#DBEAFE',
  clinical: '#E0E7FF',
  resilience: '#C7D2FE',
  support: '#E2E8F0',
  utility: '#FEF3C7',
};

function addBox(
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
    rotX?: number;
    rotZ?: number;
    inspectData?: InspectableObject;
  }
) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts?.roughness ?? 0.72,
    metalness: opts?.metalness ?? 0.05,
    opacity: opts?.opacity ?? 1,
    transparent: opts?.transparent ?? false,
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color('#000000'),
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
  });
  const mesh = new THREE.Mesh(geo, mat);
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

function createHumanMesh(coatColor: string, accentColor: string, inspectData?: InspectableObject) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.16, 0.56, 6, 12),
    new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.6 })
  );
  body.position.y = 0.58;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#E5C4A8', roughness: 0.7 })
  );
  head.position.y = 1.18;
  head.castShadow = true;
  group.add(head);

  const badge = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.14, 0.04),
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.5 })
  );
  badge.position.set(0, 0.85, 0.16);
  group.add(badge);

  if (inspectData) {
    body.userData.inspect = inspectData;
    head.userData.inspect = inspectData;
  }
  return group;
}

export function ClinicViewport3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const language = useSimulatorStore((s) => s.language);
  const viewingMode = useSimulatorStore((s) => s.viewingMode);
  const setViewingMode = useSimulatorStore((s) => s.setViewingMode);
  const graphicsQuality = useSimulatorStore((s) => s.graphicsQuality);
  const simParams = useSimulatorStore((s) => s.simParams);
  const triggerCameraReset = useSimulatorStore((s) => s.triggerCameraReset);
  const cameraResetNonce = useSimulatorStore((s) => s.cameraResetNonce);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const t = UI_TEXT[language];
  const simResult = useMemo(() => simulateClinic(simParams), [simParams]);

  // Refs holding live scene objects for smooth reactive updates without recreating renderer
  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    renderer: THREE.WebGLRenderer;
    sunLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    roofGroup: THREE.Group;
    wallsGroup: THREE.Group;
    furnGroup: THREE.Group;
    conduitGroup: THREE.Group;
    patientsGroup: THREE.Group;
    staffGroup: THREE.Group;
    wallMaterials: THREE.MeshStandardMaterial[];
    roomFloorMap: Map<string, THREE.MeshStandardMaterial>;
    equipMaterialMap: Map<string, THREE.MeshStandardMaterial>;
    particlesMesh: THREE.InstancedMesh;
    particleSeeds: Array<{ x: number; y: number; z: number; phase: number }>;
    desiredCamPos: THREE.Vector3;
    desiredCamTarget: THREE.Vector3;
    animatingCam: boolean;
  } | null>(null);

  const simResultRef = useRef(simResult);
  simResultRef.current = simResult;

  // Initialize pure Three.js PBR scene once (zero React reconciler conflicts!)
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
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = graphicsQuality === 'high';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#DCE9F2');
    scene.fog = new THREE.Fog('#DCE9F2', 42, 110);

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.2,
      160
    );
    const initialPreset = CAMERA_PRESETS[useSimulatorStore.getState().viewingMode] || CAMERA_PRESETS.cutaway;
    camera.position.set(...initialPreset.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(...initialPreset.target);
    controls.minDistance = 4;
    controls.maxDistance = 44;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.update();

    // Architectural Daylight Lighting
    const hemiLight = new THREE.HemisphereLight('#F0F9FF', '#475569', 0.78);
    scene.add(hemiLight);
    scene.add(new THREE.AmbientLight('#FFFFFF', 0.28));

    const sunLight = new THREE.DirectionalLight('#FFFDF7', 1.55);
    sunLight.position.set(22, 28, -14);
    sunLight.castShadow = graphicsQuality === 'high';
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 22;
    sunLight.shadow.camera.bottom = -22;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight('#CBD5E1', 0.35);
    fillLight.position.set(-16, 12, 18);
    scene.add(fillLight);

    // === SITE & GROUND ===
    addBox(scene, 50, 0.12, 40, 8, -0.06, 5, '#4A6752', { roughness: 0.95, castShadow: false });
    addBox(scene, 24, 0.06, 7.2, 8, 0.01, -3.5, '#94A3B8', { roughness: 0.88, castShadow: false });
    addBox(scene, 10, 0.06, 5.2, 9.2, 0.01, 13.0, '#8795A6', { roughness: 0.88, castShadow: false });
    addBox(scene, 3.4, 0.06, 10.6, 17.6, 0.01, 5.2, '#8B96A3', { roughness: 0.9, castShadow: false });
    // Perimeter Drainage
    addBox(scene, 17.2, 0.04, 0.3, 8, 0.02, -0.45, '#475569', { castShadow: false });
    addBox(scene, 17.2, 0.04, 0.3, 8, 0.02, 10.45, '#475569', { castShadow: false });
    // Parking Stripes
    [-1.5, 0.8, 3.1, 12.2, 14.4].forEach((px) =>
      addBox(scene, 0.1, 0.01, 2.8, px, 0.045, -5.2, '#F8FAFC', { castShadow: false })
    );
    // Foundation Plinth (16m x 10m)
    addBox(scene, 16.3, 0.24, 10.3, 8, 0.12, 5, '#CBD5E1', { roughness: 0.82 });
    // Entrance Porch & Accessible Ramp with #3d4ee8 / #025aab accents
    addBox(scene, 5.4, 0.24, 2.5, 3.0, 0.12, -1.25, '#CBD5E1', { roughness: 0.8 });
    addBox(scene, 2.9, 0.12, 1.4, -1.0, 0.06, -1.25, '#94A3B8', { rotZ: 0.06 });
    addBox(scene, 2.8, 0.05, 0.05, -1.0, 0.58, -1.9, '#025aab', { metalness: 0.4, roughness: 0.4 });
    addBox(scene, 2.8, 0.05, 0.05, -1.0, 0.58, -0.6, '#025aab', { metalness: 0.4, roughness: 0.4 });
    addBox(scene, 0.24, 3.0, 0.24, 0.6, 1.65, -2.2, '#E2E8F0', { roughness: 0.65 });
    addBox(scene, 0.24, 3.0, 0.24, 5.4, 1.65, -2.2, '#E2E8F0', { roughness: 0.65 });
    addBox(scene, 5.8, 0.28, 2.7, 3.0, 3.15, -1.3, '#025aab', { roughness: 0.45 });
    // Central Corridor Floor
    addBox(scene, 15.9, 0.02, 2.0, 8, 0.25, 5.0, '#F1F5F9', { roughness: 0.65, castShadow: false });

    // === ROOM FLOOR SLABS (Clickable) ===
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
      const mesh = addBox(
        scene,
        room.w - 0.16,
        0.03,
        room.d - 0.16,
        room.x + room.w / 2,
        0.255,
        room.z + room.d / 2,
        room.floorColor,
        { castShadow: false, inspectData }
      );
      roomFloorMap.set(room.id, mesh.material as THREE.MeshStandardMaterial);
    });

    // === WALLS GROUP ===
    const wallsGroup = new THREE.Group();
    const wallMaterials: THREE.MeshStandardMaterial[] = [];
    const wh = BUILDING_DIMENSIONS.wallHeight;
    const addWall = (w: number, d: number, x: number, z: number, color = '#F1F5F9') => {
      const m = addBox(wallsGroup, w, wh, d, x, wh / 2 + 0.24, z, color, { roughness: 0.82 });
      wallMaterials.push(m.material as THREE.MeshStandardMaterial);
    };
    // Perimeter Walls
    addWall(2.2, 0.15, 1.1, 0.075);
    addWall(2.2, 0.15, 4.9, 0.075);
    addWall(10.0, 0.15, 11.0, 0.075);
    addWall(16.0, 0.15, 8.0, 9.925);
    addWall(0.15, 10.0, 0.075, 5.0);
    addWall(0.15, 10.0, 15.925, 5.0);
    // Exterior #025aab Architectural Accent Band
    addBox(wallsGroup, 16.1, 0.22, 0.04, 8, 0.48, -0.02, '#025aab', { castShadow: false });
    addBox(wallsGroup, 16.1, 0.22, 0.04, 8, 0.48, 10.02, '#025aab', { castShadow: false });
    // Windows
    [1.2, 7.5, 11.0].forEach((wx) => {
      addBox(wallsGroup, 1.55, 1.15, 0.18, wx, 1.55, 0.06, '#334155', { castShadow: false });
      addBox(wallsGroup, 1.4, 1.0, 0.2, wx, 1.55, 0.06, '#7DD3FC', {
        roughness: 0.15,
        metalness: 0.5,
        opacity: 0.65,
        transparent: true,
        castShadow: false,
      });
    });
    [1.75, 5.25, 9.0, 12.25, 14.75].forEach((wx) => {
      addBox(wallsGroup, 1.55, 1.15, 0.18, wx, 1.55, 9.94, '#334155', { castShadow: false });
      addBox(wallsGroup, 1.4, 1.0, 0.2, wx, 1.55, 9.94, '#7DD3FC', {
        roughness: 0.15,
        metalness: 0.5,
        opacity: 0.65,
        transparent: true,
        castShadow: false,
      });
    });
    // Interior Partition Walls
    addWall(0.14, 4.0, 6.0, 2.0, '#E8EEF2');
    addWall(0.14, 4.0, 9.0, 2.0, '#E8EEF2');
    addWall(0.14, 4.0, 13.0, 2.0, '#E8EEF2');
    addWall(3.0, 0.14, 14.5, 2.0, '#E8EEF2');
    addWall(2.3, 0.14, 1.15, 4.0, '#E8EEF2');
    addWall(3.3, 0.14, 5.35, 4.0, '#E8EEF2');
    addWall(2.4, 0.14, 9.25, 4.0, '#E8EEF2');
    addWall(2.5, 0.14, 12.8, 4.0, '#E8EEF2');
    addWall(0.14, 4.0, 3.5, 8.0, '#E8EEF2');
    addWall(0.14, 4.0, 7.0, 8.0, '#E8EEF2');
    addWall(0.14, 4.0, 11.0, 8.0, '#E8EEF2');
    addWall(0.14, 4.0, 13.5, 8.0, '#E8EEF2');
    addWall(1.25, 0.14, 0.62, 6.0, '#E8EEF2');
    addWall(2.5, 0.14, 3.5, 6.0, '#E8EEF2');
    addWall(2.6, 0.14, 7.1, 6.0, '#E8EEF2');
    addWall(2.2, 0.14, 10.7, 6.0, '#E8EEF2');
    addWall(1.6, 0.14, 13.5, 6.0, '#E8EEF2');
    scene.add(wallsGroup);

    // === TROPICAL PITCHED ROOF GROUP ===
    const roofGroup = new THREE.Group();
    addBox(roofGroup, 17.8, 0.14, 6.2, 8, 4.18, 2.3, '#334155', { roughness: 0.62, metalness: 0.25, rotX: 0.32 });
    addBox(roofGroup, 17.8, 0.14, 6.2, 8, 4.18, 7.7, '#334155', { roughness: 0.62, metalness: 0.25, rotX: -0.32 });
    addBox(roofGroup, 17.9, 0.16, 0.32, 8, 5.18, 5.0, '#1E293B', { roughness: 0.5, metalness: 0.35 });
    // Rainwater Gutters in #025aab
    addBox(roofGroup, 17.8, 0.12, 0.14, 8, 3.22, -0.75, '#025aab', { roughness: 0.45, metalness: 0.3 });
    addBox(roofGroup, 17.8, 0.12, 0.14, 8, 3.22, 10.75, '#025aab', { roughness: 0.45, metalness: 0.3 });
    scene.add(roofGroup);

    // === FURNITURE & CLICKABLE EQUIPMENT GROUP ===
    const furnGroup = new THREE.Group();
    // Reception desk & waiting benches
    addBox(furnGroup, 2.2, 1.04, 0.72, 4.5, 0.79, 1.0, '#F8FAFC');
    addBox(furnGroup, 2.24, 0.06, 0.78, 4.5, 1.32, 1.0, '#025aab');
    addBox(furnGroup, 0.52, 0.34, 0.05, 4.5, 1.55, 0.95, '#0F172A');
    [1.1, 2.25].forEach((bz) => {
      addBox(furnGroup, 2.6, 0.08, 0.48, 1.8, 0.51, bz, '#3d4ee8');
      addBox(furnGroup, 2.6, 0.44, 0.06, 1.8, 0.77, bz - 0.22, '#025aab');
    });
    // Triage
    addBox(furnGroup, 1.2, 0.76, 0.65, 7.9, 0.65, 1.0, '#E2E8F0');
    addBox(furnGroup, 0.65, 0.56, 0.65, 6.9, 0.55, 2.2, '#3d4ee8');
    // Clean Air Room seating
    [1.1, 2.5].forEach((cz) => addBox(furnGroup, 1.5, 0.52, 0.65, 10.2, 0.53, cz, '#025aab'));
    // Consult 1 & 2
    [0, 3.5].forEach((ox) => {
      addBox(furnGroup, 1.35, 0.76, 0.7, ox + 1.05, 0.65, 7.35, '#E2E8F0');
      addBox(furnGroup, 0.82, 0.68, 1.95, ox + 2.55, 0.61, 8.6, '#025aab');
      addBox(furnGroup, 0.58, 0.14, 0.35, ox + 2.55, 0.99, 7.85, '#F8FAFC');
      addBox(furnGroup, 0.55, 0.9, 0.48, ox + 0.45, 0.72, 9.45, '#F8FAFC');
    });
    // Treatment room
    addBox(furnGroup, 0.92, 0.72, 2.05, 8.9, 0.63, 8.2, '#025aab');
    addBox(furnGroup, 0.68, 0.9, 0.52, 7.75, 0.72, 8.5, '#DC2626');
    addBox(furnGroup, 0.58, 0.9, 0.48, 7.55, 0.72, 9.5, '#F8FAFC');
    // Sterilization, Staff, WC
    addBox(furnGroup, 2.0, 0.88, 0.65, 12.25, 0.71, 9.3, '#CBD5E1', { metalness: 0.3 });
    addBox(furnGroup, 0.45, 1.7, 1.6, 11.35, 1.12, 8.0, '#94A3B8');
    addBox(furnGroup, 0.55, 1.8, 1.8, 15.55, 1.17, 8.2, '#64748B');
    addBox(furnGroup, 0.8, 0.7, 0.8, 14.35, 0.62, 9.1, '#3d4ee8');
    addBox(furnGroup, 0.55, 0.48, 0.65, 15.2, 0.51, 0.9, '#F8FAFC');

    // Clickable Medical & Engineering Equipment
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
      const dims: Record<string, [number, number, number, string]> = {
        'eq-hepa': [0.62, 1.15, 0.55, '#F8FAFC'],
        'eq-pm-sensor': [0.38, 0.26, 0.1, '#0F172A'],
        'eq-oxygen': [0.32, 1.25, 0.32, '#0284C7'],
        'eq-triage-kit': [0.42, 0.34, 0.34, '#3d4ee8'],
        'eq-autoclave': [0.58, 0.44, 0.52, '#E2E8F0'],
        'eq-backup-gen': [1.6, 1.25, 1.1, '#D97706'],
        'eq-electrical': [0.68, 0.95, 0.26, '#334155'],
        'eq-water': [1.3, 1.65, 1.3, '#025aab'],
        'eq-waste': [1.4, 1.35, 1.25, '#B45309'],
      };
      const [w, h, d, col] = dims[eq.id] || [0.5, 0.5, 0.5, '#3d4ee8'];
      const mesh = addBox(
        furnGroup,
        w,
        h,
        d,
        eq.position[0],
        eq.position[1],
        eq.position[2],
        col,
        { roughness: 0.4, metalness: 0.2, inspectData }
      );
      equipMaterialMap.set(eq.id, mesh.material as THREE.MeshStandardMaterial);
    });
    scene.add(furnGroup);

    // === AMBULANCE & TROPICAL TREES ===
    const amb = new THREE.Group();
    amb.position.set(9.2, 0.04, 13.0);
    addBox(amb, 4.4, 1.55, 1.9, 0, 0.95, 0, '#F8FAFC', { roughness: 0.35 });
    addBox(amb, 3.6, 0.22, 0.02, 0, 1.05, 0.96, '#DC2626');
    addBox(amb, 3.6, 0.22, 0.02, 0, 1.05, -0.96, '#DC2626');
    addBox(amb, 0.35, 0.16, 0.85, 1.35, 1.82, 0, '#3d4ee8', { emissive: '#3d4ee8', emissiveIntensity: 0.5 });
    scene.add(amb);

    [
      [-4.5, 1.5],
      [-5.2, 8.2],
      [21.2, 1.2],
      [21.5, 9.5],
      [15.8, -5.8],
      [-3.0, 13.5],
    ].forEach(([tx, tz]) => {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.24, 3.2, 8),
        new THREE.MeshStandardMaterial({ color: '#5C4033', roughness: 0.92 })
      );
      trunk.position.set(tx, 1.6, tz);
      trunk.castShadow = true;
      scene.add(trunk);
      const canopy = new THREE.Mesh(
        new THREE.DodecahedronGeometry(1.5, 1),
        new THREE.MeshStandardMaterial({ color: '#335942', roughness: 0.88 })
      );
      canopy.position.set(tx, 3.4, tz);
      canopy.castShadow = true;
      scene.add(canopy);
    });

    // === ENGINEERING CONDUIT LINES ===
    const conduitGroup = new THREE.Group();
    addBox(conduitGroup, 2.0, 0.08, 0.08, 16.4, 2.25, 2.65, '#F59E0B', { emissive: '#F59E0B', emissiveIntensity: 0.65, castShadow: false });
    addBox(conduitGroup, 5.4, 0.08, 0.08, 12.8, 2.25, 2.0, '#F59E0B', { emissive: '#F59E0B', emissiveIntensity: 0.65, castShadow: false });
    addBox(conduitGroup, 0.08, 0.08, 7.2, 10.35, 2.25, 5.5, '#F59E0B', { emissive: '#F59E0B', emissiveIntensity: 0.65, castShadow: false });
    conduitGroup.visible = false;
    scene.add(conduitGroup);

    // === CLEAN AIR PARTICLES ===
    const particleCount = 28;
    const particlesMesh = new THREE.InstancedMesh(
      new THREE.SphereGeometry(1, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#6d7bf0', emissive: '#3d4ee8', emissiveIntensity: 0.8 }),
      particleCount
    );
    const particleSeeds = Array.from({ length: particleCount }, (_, i) => ({
      x: 9.4 + ((i * 37) % 32) / 10,
      y: 0.6 + ((i * 19) % 16) / 10,
      z: 0.6 + ((i * 29) % 28) / 10,
      phase: i * 0.45,
    }));
    scene.add(particlesMesh);

    const staffGroup = new THREE.Group();
    const patientsGroup = new THREE.Group();
    scene.add(staffGroup);
    scene.add(patientsGroup);

    sceneRefs.current = {
      scene,
      camera,
      controls,
      renderer,
      sunLight,
      hemiLight,
      roofGroup,
      wallsGroup,
      furnGroup,
      conduitGroup,
      patientsGroup,
      staffGroup,
      wallMaterials,
      roomFloorMap,
      equipMaterialMap,
      particlesMesh,
      particleSeeds,
      desiredCamPos: new THREE.Vector3(...initialPreset.pos),
      desiredCamTarget: new THREE.Vector3(...initialPreset.target),
      animatingCam: false,
    };

    // Raycasting for clicking rooms, equipment, staff, patients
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
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Main Render & Animation Loop
    const dummy = new THREE.Object3D();
    let lastTime = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const state = useSimulatorStore.getState();
      const refs = sceneRefs.current;
      if (!refs) return;

      // Advance simulation clock when exploring freely
      if (!state.tourActive && state.simPlaying) {
        state.advanceSimTime(dt * 4.5);
      }

      // Smooth Roof & Exploded Animations
      const isExt = state.viewingMode === 'exterior';
      const isExp = state.viewingMode === 'exploded';
      const isEng = state.viewingMode === 'engineering';

      const targetRoofY = isExt ? 0 : isExp ? 3.5 : 8.5;
      refs.roofGroup.position.y = THREE.MathUtils.lerp(refs.roofGroup.position.y, targetRoofY, dt * 4.5);
      refs.roofGroup.visible = isExt || isExp || refs.roofGroup.position.y < 7.8;

      refs.wallsGroup.position.y = THREE.MathUtils.lerp(refs.wallsGroup.position.y, isExp ? 1.25 : 0, dt * 4.5);
      refs.furnGroup.position.y = THREE.MathUtils.lerp(refs.furnGroup.position.y, isExp ? 0.3 : 0, dt * 4.5);

      refs.wallMaterials.forEach((m) => {
        m.transparent = isEng;
        m.opacity = isEng ? 0.24 : 1;
      });

      // Camera Animation / Tour Orbit / Walkthrough Collision Clamp
      if (state.tourActive && state.tourPlaying && state.viewingMode !== 'walkthrough') {
        const angle = (state.tourElapsedSec * 0.14) % (Math.PI * 2);
        const radius = isExt ? 19.5 : 17.5;
        const height = isExt ? 9.5 : 14.2;
        camera.position.lerp(
          new THREE.Vector3(8.0 + Math.cos(angle) * radius, height, 5.0 + Math.sin(angle) * radius),
          dt * 1.8
        );
        controls.target.lerp(new THREE.Vector3(8.0, 1.0, 5.0), dt * 2.5);
      } else if (refs.animatingCam) {
        camera.position.lerp(refs.desiredCamPos, dt * 4.2);
        controls.target.lerp(refs.desiredCamTarget, dt * 4.2);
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

      // Clean Air Particles Animation
      const activeFilter = state.simParams.powerAvailable && state.simParams.filtrationPerformance > 0;
      const pSpeed = activeFilter ? 0.55 + (state.simParams.filtrationPerformance / 100) * 0.9 : 0.08;
      const tSec = now * 0.001;
      for (let i = 0; i < refs.particleSeeds.length; i++) {
        const s = refs.particleSeeds[i];
        const a = tSec * pSpeed + s.phase;
        dummy.position.set(
          9.5 + ((s.x - 9.5 + Math.cos(a) * 0.6 + 3.0) % 3.0),
          0.7 + ((s.y + Math.sin(a * 0.7) * 0.35) % 1.6),
          0.6 + ((s.z + Math.sin(a) * 0.5 + 2.8) % 2.8)
        );
        dummy.scale.setScalar(activeFilter ? 0.055 : 0.035);
        dummy.updateMatrix();
        refs.particlesMesh.setMatrixAt(i, dummy.matrix);
      }
      refs.particlesMesh.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      sceneRefs.current = null;
    };
  }, [viewingMode === 'floorplan', graphicsQuality, setSelectedObject]);

  // Sync Camera Presets on ViewingMode or Reset
  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs || viewingMode === 'floorplan') return;
    const preset = CAMERA_PRESETS[viewingMode];
    refs.desiredCamPos.set(...preset.pos);
    refs.desiredCamTarget.set(...preset.target);
    refs.animatingCam = true;
  }, [viewingMode, cameraResetNonce]);

  // Sync Atmosphere Haze, Highlights, Conduits, Staff & Patients
  const simTimeMin = useSimulatorStore((s) => s.simTimeMin);
  const activeEngineeringLayer = useSimulatorStore((s) => s.activeEngineeringLayer);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;

    // Karhutla Atmospheric Haze
    const hazeFactor = Math.max(0, Math.min(1, (simParams.outdoorPm25 - 20) / 220));
    const blended = new THREE.Color('#DCE9F2').lerp(new THREE.Color('#C7AA7F'), hazeFactor);
    refs.scene.background = blended;
    refs.scene.fog = new THREE.Fog(
      blended,
      THREE.MathUtils.lerp(42, 11, hazeFactor),
      THREE.MathUtils.lerp(110, 44, hazeFactor)
    );
    refs.sunLight.color.set(hazeFactor > 0.4 ? '#F5C487' : '#FFFDF7');
    refs.sunLight.intensity = hazeFactor > 0.5 ? 1.1 : 1.55;

    // Room Floor Colors
    const showZoning = activeEngineeringLayer === 'zoning';
    CLINIC_ROOMS.forEach((room) => {
      const mat = refs.roomFloorMap.get(room.id);
      if (!mat) return;
      const isSelected = selectedObject?.id === room.id;
      const isBlocked = simResult.bottlenecks.roomConstrained && (room.id === 'consult1' || room.id === 'consult2');
      mat.color.set(
        isSelected ? '#A5B4FC' : isBlocked ? '#FDE68A' : showZoning ? ZONE_COLORS[room.zone] : room.floorColor
      );
    });

    // Equipment Emissive Highlights
    CLINIC_EQUIPMENT.forEach((eq) => {
      const mat = refs.equipMaterialMap.get(eq.id);
      if (!mat) return;
      const isSelected = selectedObject?.id === eq.id;
      const isLayerMatch =
        activeEngineeringLayer === eq.category ||
        (activeEngineeringLayer === 'backup' && eq.backupSupported);
      if (isSelected) {
        mat.emissive.set('#3d4ee8');
        mat.emissiveIntensity = 0.7;
      } else if (isLayerMatch) {
        mat.emissive.set(activeEngineeringLayer === 'backup' ? '#F59E0B' : '#3d4ee8');
        mat.emissiveIntensity = 0.48;
      } else {
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
      }
    });

    refs.conduitGroup.visible =
      activeEngineeringLayer === 'backup' || activeEngineeringLayer === 'electrical';

    // Rebuild Staff Meshes
    refs.staffGroup.clear();
    const rec = createHumanMesh('#1E293B', '#3d4ee8');
    rec.position.set(4.5, 0.27, 0.55);
    refs.staffGroup.add(rec);
    if (simResult.activeConsultRooms >= 1) {
      const d1 = createHumanMesh('#F8FAFC', '#025aab');
      d1.position.set(1.05, 0.27, 6.85);
      refs.staffGroup.add(d1);
    }
    if (simResult.activeConsultRooms >= 2) {
      const d2 = createHumanMesh('#F8FAFC', '#025aab');
      d2.position.set(4.55, 0.27, 6.85);
      refs.staffGroup.add(d2);
    }
    if (simParams.nurses >= 1) {
      const n1 = createHumanMesh('#025aab', '#DBEAFE');
      n1.position.set(7.6, 0.27, 1.4);
      refs.staffGroup.add(n1);
    }
    if (simParams.nurses >= 2) {
      const n2 = createHumanMesh('#025aab', '#DBEAFE');
      n2.position.set(8.8, 0.27, 7.4);
      refs.staffGroup.add(n2);
    }

    // Rebuild Live Patient Actors from Discrete-Event Simulation
    refs.patientsGroup.clear();
    const pts = getPatientPositionsAtTime(simResult, simTimeMin);
    pts.forEach((pt) => {
      const color = pt.isWaiting ? '#F59E0B' : pt.isRespiratory ? '#3d4ee8' : '#025aab';
      const actor = createHumanMesh(color, '#F8FAFC', {
        kind: 'patient',
        id: `patient-${pt.patientId}`,
        title: {
          id: `Pasien Simulasi ${pt.patientId + 1}`,
          en: `Simulated Patient ${pt.patientId + 1}`,
        },
        metricValue: pt.state.toUpperCase(),
        metricLabel: {
          id: pt.isRespiratory ? 'Keluhan pernapasan sintetis' : 'Kunjungan rawat jalan umum',
          en: pt.isRespiratory ? 'Synthetic respiratory case' : 'General outpatient visit',
        },
        summary: {
          id: pt.isWaiting
            ? 'Sedang menunggu ketersediaan tenaga kesehatan atau ruang layanan'
            : 'Sedang menjalani tahap pelayanan klinis sesuai jalur simulasi',
          en: pt.isWaiting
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
      });
      actor.position.set(pt.x, 0.27, pt.z);
      if (pt.isWaiting) {
        const halo = new THREE.Mesh(
          new THREE.SphereGeometry(0.08, 10, 10),
          new THREE.MeshStandardMaterial({ color: '#F59E0B', emissive: '#F59E0B', emissiveIntensity: 0.9 })
        );
        halo.position.y = 1.48;
        actor.add(halo);
      }
      refs.patientsGroup.add(actor);
    });
  }, [simParams, simResult, simTimeMin, activeEngineeringLayer, selectedObject]);

  if (viewingMode === 'floorplan') {
    return (
      <div className="relative w-full h-full bg-[#0B1724]">
        <FloorPlanView simResult={simResult} />
        {!tourActive && (
          <ViewingModeToolbar
            viewingMode={viewingMode}
            setViewingMode={setViewingMode}
            onReset={triggerCameraReset}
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
          <p className="text-lg font-semibold mb-2">WebGL tidak tersedia pada peramban ini</p>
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

      {!tourActive && (
        <ViewingModeToolbar
          viewingMode={viewingMode}
          setViewingMode={setViewingMode}
          onReset={triggerCameraReset}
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
  labels,
}: {
  viewingMode: ViewingMode;
  setViewingMode: (m: ViewingMode) => void;
  onReset: () => void;
  labels: Record<ViewingMode, string>;
}) {
  const modes: ViewingMode[] = [
    'exterior',
    'cutaway',
    'floorplan',
    'walkthrough',
    'exploded',
    'engineering',
  ];

  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 rounded-lg bg-[#0B1724]/92 border border-slate-700/80 px-2 py-1.5 shadow-2xl">
      <Eye className="w-3.5 h-3.5 text-[#3d4ee8] ml-1 mr-1 hidden sm:block" />
      {modes.map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => setViewingMode(m)}
          className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
            viewingMode === m
              ? 'bg-[#3d4ee8] text-white'
              : 'text-slate-300 hover:bg-[#025aab]/40 hover:text-white'
          }`}
        >
          {labels[m]}
        </button>
      ))}
      <button
        type="button"
        onClick={onReset}
        title="Reset Camera"
        className="ml-1 p-1.5 rounded text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
