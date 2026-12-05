'use client';

import * as THREE from 'three';
import type { InspectableObject } from '@/types/clinic';
import type { ClinicTexturePack } from './proceduralTextures';

function tagInspect(obj: THREE.Object3D, data?: InspectableObject) {
  if (!data) return;
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.inspect = data;
    }
  });
}

/** Wall-mounted visual APAR. Top of cylinder assembly is 1.2 m above finished floor. */
export function buildFireExtinguisher(data: InspectableObject): THREE.Group {
  const group = new THREE.Group();
  function put(mesh: THREE.Mesh, x: number, y: number, z: number) {
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  }
  const red = '#D71922';
  put(box(0.22, 0.32, 0.033, '#64748B'), 0, 0.95, -0.085);
  put(cyl(0.085, 0.085, 0.33, red, { roughness: 0.4, metalness: 0.2 }), 0, 0.915, 0);
  put(cyl(0.042, 0.085, 0.045, red), 0, 1.1025, 0);
  put(cyl(0.027, 0.027, 0.04, '#D4AF37'), 0, 1.1425, 0);
  put(box(0.135, 0.026, 0.046, '#18181B'), 0.045, 1.185, 0.006);
  put(box(0.07, 0.11, 0.007, '#F8FAFC'), 0, 0.945, 0.088);
  const hose = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.028, 1.15, 0.012), new THREE.Vector3(0.121, 1.12, 0.028),
    new THREE.Vector3(0.14, 0.95, 0.026), new THREE.Vector3(0.094, 0.875, 0.025),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(hose, 12, 0.012, 6, false),
    new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.85 })));

  const sign = document.createElement('canvas');
  sign.width = 256;
  sign.height = 160;
  const ctx = sign.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#B91C1C'; ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.strokeRect(7, 7, 242, 146);
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
    ctx.font = 'bold 61px sans-serif'; ctx.fillText('APAR', 128, 80);
    ctx.beginPath(); ctx.moveTo(108, 109); ctx.lineTo(148, 109);
    ctx.lineTo(128, 137); ctx.closePath(); ctx.fill();
    const map = new THREE.CanvasTexture(sign);
    map.colorSpace = THREE.SRGBColorSpace;
    put(new THREE.Mesh(new THREE.PlaneGeometry(0.29, 0.181),
      new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide })), 0, 1.47, -0.08);
  }
  tagInspect(group, data);
  group.name = data.id;
  return group;
}

function box(
  w: number,
  h: number,
  d: number,
  color: string,
  opts?: { roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number; map?: THREE.Texture; opacity?: number; transparent?: boolean }
) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts?.roughness ?? 0.55,
    metalness: opts?.metalness ?? 0.1,
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color('#000000'),
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
    map: opts?.map ?? null,
    opacity: opts?.opacity ?? 1,
    transparent: opts?.transparent ?? false,
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = !opts?.transparent;
  m.receiveShadow = true;
  return m;
}

function cyl(
  rt: number,
  rb: number,
  h: number,
  color: string,
  opts?: { roughness?: number; metalness?: number; segs?: number; emissive?: string; emissiveIntensity?: number }
) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts?.roughness ?? 0.4,
    metalness: opts?.metalness ?? 0.35,
    emissive: opts?.emissive ? new THREE.Color(opts.emissive) : new THREE.Color('#000000'),
    emissiveIntensity: opts?.emissiveIntensity ?? 0,
  });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, opts?.segs ?? 16), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/**
 * Detailed Clinical Examination / Treatment Bed with steel frame, angled backrest, mattress, pillow, and footstool.
 */
export function buildExaminationBed(mattressColor = '#025aab', withSideRails = false): THREE.Group {
  const g = new THREE.Group();
  // Chrome tubular frame & 4 legs
  const legPos = [
    [-0.36, 0.27, -0.88],
    [0.36, 0.27, -0.88],
    [-0.36, 0.27, 0.88],
    [0.36, 0.27, 0.88],
  ];
  legPos.forEach(([lx, ly, lz]) => {
    const leg = cyl(0.025, 0.025, 0.54, '#CBD5E1', { metalness: 0.8, roughness: 0.2 });
    leg.position.set(lx, ly, lz);
    g.add(leg);
  });
  const frame = box(0.78, 0.06, 1.88, '#E2E8F0', { metalness: 0.65, roughness: 0.25 });
  frame.position.set(0, 0.56, 0);
  g.add(frame);

  // Main mattress
  const matMain = box(0.8, 0.14, 1.32, mattressColor, { roughness: 0.6 });
  matMain.position.set(0, 0.66, 0.28);
  g.add(matMain);

  // Elevated backrest angled 22 deg
  const back = box(0.8, 0.13, 0.58, mattressColor, { roughness: 0.6 });
  back.position.set(0, 0.77, -0.62);
  back.rotation.x = 0.36;
  g.add(back);

  // Crisp white pillow + sheet drape
  const pillow = box(0.56, 0.11, 0.3, '#F8FAFC', { roughness: 0.85 });
  pillow.position.set(0, 0.88, -0.68);
  pillow.rotation.x = 0.32;
  g.add(pillow);

  const sheet = box(0.81, 0.02, 0.85, '#F8FAFC', { roughness: 0.9 });
  sheet.position.set(0, 0.74, 0.42);
  g.add(sheet);

  // Optional side rails for Treatment Room bed
  if (withSideRails) {
    [-0.43, 0.43].forEach((sx) => {
      const rail = box(0.03, 0.22, 1.05, '#CBD5E1', { metalness: 0.75, roughness: 0.2 });
      rail.position.set(sx, 0.82, 0.1);
      g.add(rail);
    });
  }

  // Two-step stainless patient footstool next to bed
  const stool1 = box(0.42, 0.16, 0.26, '#334155', { roughness: 0.6 });
  stool1.position.set(-0.62, 0.08, 0.35);
  g.add(stool1);
  const stoolTop = box(0.42, 0.02, 0.26, '#CBD5E1', { metalness: 0.7, roughness: 0.2 });
  stoolTop.position.set(-0.62, 0.17, 0.35);
  g.add(stoolTop);

  return g;
}

/**
 * Wheeled Gooseneck Clinical Examination Lamp with warm illuminated lens.
 */
export function buildExamLamp(): THREE.Group {
  const g = new THREE.Group();
  const base = cyl(0.22, 0.24, 0.05, '#475569', { metalness: 0.6, roughness: 0.3 });
  base.position.y = 0.04;
  g.add(base);
  const pole = cyl(0.018, 0.022, 1.42, '#CBD5E1', { metalness: 0.85, roughness: 0.2 });
  pole.position.y = 0.75;
  g.add(pole);
  const arm = cyl(0.014, 0.014, 0.42, '#94A3B8', { metalness: 0.8 });
  arm.position.set(0.14, 1.52, 0);
  arm.rotation.z = -0.85;
  g.add(arm);
  const head = cyl(0.09, 0.13, 0.12, '#F8FAFC', { roughness: 0.35 });
  head.position.set(0.28, 1.62, 0);
  head.rotation.z = 0.4;
  g.add(head);
  const lens = cyl(0.08, 0.08, 0.02, '#FEF9C3', { emissive: '#FEF08A', emissiveIntensity: 0.9 });
  lens.position.set(0.31, 1.56, 0);
  lens.rotation.z = 0.4;
  g.add(lens);
  return g;
}

/**
 * Doctor / Nurse Workstation Desk with monitor, keyboard, swivel chair, and patient chairs.
 */
export function buildDoctorWorkstation(withPatientChairs = true): THREE.Group {
  const g = new THREE.Group();
  // Desk wooden top + steel legs
  const top = box(1.36, 0.05, 0.7, '#E2E8F0', { roughness: 0.4 });
  top.position.set(0, 0.75, 0);
  g.add(top);
  const modPanel = box(1.24, 0.56, 0.04, '#CBD5E1', { roughness: 0.6 });
  modPanel.position.set(0, 0.45, 0.3);
  g.add(modPanel);
  const drawer = box(0.38, 0.68, 0.6, '#F1F5F9', { roughness: 0.5 });
  drawer.position.set(0.44, 0.36, 0);
  g.add(drawer);
  [-0.62, 0.62].forEach((lx) => {
    const leg = box(0.05, 0.72, 0.64, '#334155', { metalness: 0.4 });
    leg.position.set(lx, 0.36, 0);
    g.add(leg);
  });

  // Desktop Computer Monitor + Stand + Keyboard
  const stand = box(0.14, 0.14, 0.1, '#1E293B');
  stand.position.set(-0.18, 0.84, 0.12);
  g.add(stand);
  const screen = box(0.5, 0.32, 0.03, '#0F172A', { roughness: 0.25 });
  screen.position.set(-0.18, 1.04, 0.12);
  g.add(screen);
  const glow = box(0.46, 0.28, 0.01, '#3d4ee8', { emissive: '#3d4ee8', emissiveIntensity: 0.5 });
  glow.position.set(-0.18, 1.04, 0.1);
  g.add(glow);
  const kb = box(0.36, 0.02, 0.13, '#334155');
  kb.position.set(-0.18, 0.785, -0.1);
  g.add(kb);

  // Swivel Doctor Chair
  const dBase = cyl(0.24, 0.24, 0.04, '#1E293B');
  dBase.position.set(-0.12, 0.04, -0.58);
  g.add(dBase);
  const dStem = cyl(0.03, 0.03, 0.4, '#64748B', { metalness: 0.7 });
  dStem.position.set(-0.12, 0.24, -0.58);
  g.add(dStem);
  const dSeat = box(0.46, 0.08, 0.44, '#025aab', { roughness: 0.7 });
  dSeat.position.set(-0.12, 0.46, -0.58);
  g.add(dSeat);
  const dBack = box(0.44, 0.46, 0.07, '#025aab', { roughness: 0.7 });
  dBack.position.set(-0.12, 0.72, -0.78);
  g.add(dBack);

  // Two Patient Chairs across desk
  if (withPatientChairs) {
    [-0.3, 0.3].forEach((cx) => {
      const seat = box(0.42, 0.06, 0.42, '#3d4ee8', { roughness: 0.65 });
      seat.position.set(cx, 0.45, 0.62);
      g.add(seat);
      const back = box(0.42, 0.38, 0.05, '#3d4ee8', { roughness: 0.65 });
      back.position.set(cx, 0.66, 0.82);
      g.add(back);
      const legs = box(0.38, 0.44, 0.38, '#475569', { metalness: 0.6, opacity: 0.9 });
      legs.scale.set(0.12, 1, 0.12);
      legs.position.set(cx, 0.22, 0.62);
      g.add(legs);
    });
  }
  return g;
}

/**
 * Stainless Steel Clinical Handwash Sink with swan-neck faucet, mirror, and pedal waste bin.
 */
export function buildClinicalSink(): THREE.Group {
  const g = new THREE.Group();
  const cab = box(0.62, 0.82, 0.48, '#F8FAFC', { roughness: 0.4 });
  cab.position.set(0, 0.41, 0);
  g.add(cab);
  const basin = box(0.64, 0.06, 0.5, '#CBD5E1', { metalness: 0.75, roughness: 0.2 });
  basin.position.set(0, 0.85, 0);
  g.add(basin);
  const faucet = cyl(0.015, 0.018, 0.28, '#E2E8F0', { metalness: 0.9, roughness: 0.15 });
  faucet.position.set(0, 1.0, 0.16);
  g.add(faucet);
  const mirror = box(0.52, 0.62, 0.03, '#BAE6FD', { metalness: 0.85, roughness: 0.1 });
  mirror.position.set(0, 1.48, 0.22);
  g.add(mirror);
  // Pedal clinical waste bin
  const bin = cyl(0.14, 0.12, 0.42, '#F59E0B', { roughness: 0.5 });
  bin.position.set(0.48, 0.21, 0.04);
  g.add(bin);
  return g;
}

/**
 * Multi-Part Selectable Medical & Utility Equipment Builders
 */
export function buildHepaPurifierUnit(inspect: InspectableObject): { group: THREE.Group; highlightMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const chassis = box(0.66, 1.24, 0.54, '#F8FAFC', { roughness: 0.3 });
  chassis.position.y = 0.62;
  g.add(chassis);
  // Dark intake louver front grille
  const grille = box(0.54, 0.68, 0.04, '#1E293B', { roughness: 0.7 });
  grille.position.set(0, 0.44, 0.27);
  g.add(grille);
  // Top clean-air diffuser vent
  const topVent = box(0.56, 0.05, 0.42, '#0F172A', { roughness: 0.5 });
  topVent.position.set(0, 1.25, 0);
  g.add(topVent);
  // Glowing #3d4ee8 status collar ring
  const ring = box(0.68, 0.07, 0.56, '#3d4ee8', { emissive: '#3d4ee8', emissiveIntensity: 0.75 });
  ring.position.set(0, 1.12, 0);
  g.add(ring);
  tagInspect(g, inspect);
  return { group: g, highlightMat: chassis.material as THREE.MeshStandardMaterial };
}

export function buildOxygenAndIVSystem(inspect: InspectableObject): { group: THREE.Group; highlightMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  // Oxygen Concentrator Box on wheels
  const conc = box(0.44, 0.74, 0.38, '#F1F5F9', { roughness: 0.35 });
  conc.position.set(-0.24, 0.4, 0);
  g.add(conc);
  const panel = box(0.32, 0.2, 0.03, '#025aab', { emissive: '#025aab', emissiveIntensity: 0.4 });
  panel.position.set(-0.24, 0.62, -0.19);
  g.add(panel);
  // Tall Medical Oxygen Cylinder + Regulator Dome
  const tank = cyl(0.13, 0.13, 1.18, '#0284C7', { metalness: 0.45, roughness: 0.25 });
  tank.position.set(0.22, 0.6, 0);
  g.add(tank);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#0284C7', metalness: 0.45, roughness: 0.25 })
  );
  dome.position.set(0.22, 1.19, 0);
  g.add(dome);
  const valve = cyl(0.03, 0.03, 0.18, '#F59E0B', { metalness: 0.85, roughness: 0.2 });
  valve.position.set(0.22, 1.36, 0);
  g.add(valve);
  // IV Drip Pole next to it
  const ivPole = cyl(0.015, 0.018, 1.85, '#CBD5E1', { metalness: 0.85, roughness: 0.15 });
  ivPole.position.set(-0.62, 0.94, 0.1);
  g.add(ivPole);
  const ivBag = box(0.1, 0.18, 0.05, '#E0F2FE', { opacity: 0.85, transparent: true });
  ivBag.position.set(-0.54, 1.72, 0.1);
  g.add(ivBag);

  tagInspect(g, inspect);
  return { group: g, highlightMat: tank.material as THREE.MeshStandardMaterial };
}

export function buildVitalSignsStand(textures: ClinicTexturePack, inspect: InspectableObject): { group: THREE.Group; highlightMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const base = cyl(0.24, 0.26, 0.06, '#334155', { metalness: 0.6 });
  base.position.y = 0.04;
  g.add(base);
  const pole = cyl(0.022, 0.026, 1.12, '#CBD5E1', { metalness: 0.85, roughness: 0.2 });
  pole.position.y = 0.62;
  g.add(pole);
  const basket = box(0.26, 0.16, 0.2, '#94A3B8', { metalness: 0.5 });
  basket.position.set(0, 0.82, 0.08);
  g.add(basket);
  const monitor = box(0.36, 0.28, 0.14, '#F8FAFC', { roughness: 0.35 });
  monitor.position.set(0, 1.24, 0);
  g.add(monitor);
  const screen = box(0.32, 0.22, 0.01, '#FFFFFF', { map: textures.ecgScreen, emissive: '#1D4ED8', emissiveIntensity: 0.25 });
  screen.position.set(0, 1.24, 0.075);
  g.add(screen);
  tagInspect(g, inspect);
  return { group: g, highlightMat: monitor.material as THREE.MeshStandardMaterial };
}

export function buildAutoclaveUnit(inspect: InspectableObject): { group: THREE.Group; highlightMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const body = box(0.62, 0.46, 0.56, '#E2E8F0', { metalness: 0.55, roughness: 0.28 });
  body.position.y = 0.23;
  g.add(body);
  const door = cyl(0.16, 0.16, 0.06, '#CBD5E1', { metalness: 0.8, roughness: 0.2 });
  door.rotation.x = Math.PI / 2;
  door.position.set(-0.08, 0.23, -0.29);
  g.add(door);
  const display = box(0.14, 0.28, 0.03, '#0B1724', { emissive: '#3d4ee8', emissiveIntensity: 0.5 });
  display.position.set(0.2, 0.24, -0.285);
  g.add(display);
  tagInspect(g, inspect);
  return { group: g, highlightMat: body.material as THREE.MeshStandardMaterial };
}

export function buildBackupGenerator(inspect: InspectableObject): { group: THREE.Group; highlightMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  // Concrete vibration pad
  const pad = box(2.0, 0.18, 1.45, '#64748B', { roughness: 0.9 });
  pad.position.y = 0.09;
  g.add(pad);
  // Acoustic steel canopy
  const housing = box(1.75, 1.18, 1.12, '#D97706', { metalness: 0.35, roughness: 0.4 });
  housing.position.y = 0.77;
  g.add(housing);
  // Roof cap + exhaust muffler stack
  const top = box(1.82, 0.1, 1.18, '#1E293B', { roughness: 0.5 });
  top.position.y = 1.4;
  g.add(top);
  const exhaust = cyl(0.06, 0.06, 0.55, '#475569', { metalness: 0.75 });
  exhaust.position.set(0.65, 1.72, 0);
  g.add(exhaust);
  // Acoustic vent louvers
  [-0.4, 0.3].forEach((vx) => {
    const vent = box(0.45, 0.55, 1.15, '#1E293B', { roughness: 0.7 });
    vent.position.set(vx, 0.76, 0);
    g.add(vent);
  });
  tagInspect(g, inspect);
  return { group: g, highlightMat: housing.material as THREE.MeshStandardMaterial };
}

export function buildWaterTower(inspect: InspectableObject): { group: THREE.Group; highlightMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  // Galvanized Steel Frame Tower (4 corner columns + cross braces)
  [
    [-0.55, -0.55],
    [0.55, -0.55],
    [-0.55, 0.55],
    [0.55, 0.55],
  ].forEach(([cx, cz]) => {
    const col = box(0.09, 1.5, 0.09, '#475569', { metalness: 0.65, roughness: 0.35 });
    col.position.set(cx, 0.75, cz);
    g.add(col);
  });
  const platform = box(1.36, 0.1, 1.36, '#334155', { metalness: 0.6 });
  platform.position.y = 1.5;
  g.add(platform);
  // 3000L Ribbed Cylindrical Tank in #025aab
  const tank = cyl(0.66, 0.68, 1.55, '#025aab', { roughness: 0.35, metalness: 0.15, segs: 24 });
  tank.position.y = 2.32;
  g.add(tank);
  const lid = cyl(0.28, 0.66, 0.24, '#0369A1', { roughness: 0.35, segs: 24 });
  lid.position.y = 3.21;
  g.add(lid);
  // Supply downpipe
  const pipe = cyl(0.045, 0.045, 1.6, '#CBD5E1', { metalness: 0.6 });
  pipe.position.set(-0.5, 0.85, 0);
  g.add(pipe);
  tagInspect(g, inspect);
  return { group: g, highlightMat: tank.material as THREE.MeshStandardMaterial };
}

export function buildWasteShelter(inspect: InspectableObject): { group: THREE.Group; highlightMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();
  const base = box(1.65, 0.14, 1.5, '#64748B');
  base.position.y = 0.07;
  g.add(base);
  const body = box(1.48, 1.65, 1.32, '#E2E8F0', { roughness: 0.7 });
  body.position.y = 0.96;
  g.add(body);
  // Hazard amber-yellow identification band
  const band = box(1.52, 0.26, 1.36, '#F59E0B', { roughness: 0.45 });
  band.position.y = 1.48;
  g.add(band);
  // Sloped metal roof overhang
  const roof = box(1.8, 0.08, 1.62, '#334155', { roughness: 0.55 });
  roof.position.y = 1.86;
  roof.rotation.z = -0.09;
  g.add(roof);
  // Ventilated locked steel door
  const door = box(0.06, 1.35, 0.75, '#475569', { metalness: 0.4 });
  door.position.set(-0.74, 0.82, 0);
  g.add(door);
  tagInspect(g, inspect);
  return { group: g, highlightMat: body.material as THREE.MeshStandardMaterial };
}

/**
 * Detailed Rural Transfer Ambulance with cab, sloped windshield, red cross livery, roof lightbar, wheels & rims.
 */
export function buildDetailedAmbulance(): THREE.Group {
  const g = new THREE.Group();
  // Rear medical box body
  const rear = box(3.15, 1.58, 1.94, '#F8FAFC', { roughness: 0.25, metalness: 0.15 });
  rear.position.set(-0.65, 1.12, 0);
  g.add(rear);
  // Front cab & sloped hood
  const cab = box(1.45, 1.32, 1.88, '#F8FAFC', { roughness: 0.25, metalness: 0.15 });
  cab.position.set(1.58, 0.98, 0);
  g.add(cab);
  const hood = box(0.7, 0.78, 1.84, '#F8FAFC', { roughness: 0.25, metalness: 0.15 });
  hood.position.set(2.35, 0.72, 0);
  g.add(hood);
  // Tinted Windshield & Side Cab Windows
  const ws = box(0.12, 0.58, 1.68, '#1E3A5F', { roughness: 0.1, metalness: 0.7 });
  ws.position.set(2.16, 1.24, 0);
  ws.rotation.z = 0.28;
  g.add(ws);
  const sideWin = box(0.85, 0.48, 1.91, '#1E3A5F', { roughness: 0.1, metalness: 0.7 });
  sideWin.position.set(1.55, 1.25, 0);
  g.add(sideWin);
  // Clinical Blue & Red Livery Stripes
  const redStripe = box(4.2, 0.16, 1.97, '#DC2626', { roughness: 0.35 });
  redStripe.position.set(0.1, 0.92, 0);
  g.add(redStripe);
  const blueStripe = box(3.18, 0.1, 1.97, '#025aab', { roughness: 0.35 });
  blueStripe.position.set(-0.65, 0.76, 0);
  g.add(blueStripe);
  // Emergency Lightbar (Glowing #3d4ee8)
  const bar = box(0.32, 0.14, 1.1, '#3d4ee8', { emissive: '#3d4ee8', emissiveIntensity: 0.85 });
  bar.position.set(1.42, 1.96, 0);
  g.add(bar);
  // Headlights
  [-0.64, 0.64].forEach((hz) => {
    const hl = box(0.06, 0.18, 0.28, '#FEF9C3', { emissive: '#FEF08A', emissiveIntensity: 0.7 });
    hl.position.set(2.7, 0.68, hz);
    g.add(hl);
  });
  // Wheels with alloy rims
  [
    [-1.4, 0.38, 0.94],
    [1.75, 0.38, 0.94],
    [-1.4, 0.38, -0.94],
    [1.75, 0.38, -0.94],
  ].forEach(([wx, wy, wz]) => {
    const tire = cyl(0.38, 0.38, 0.24, '#0F172A', { roughness: 0.85, segs: 20 });
    tire.rotation.x = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    g.add(tire);
    const rim = cyl(0.21, 0.21, 0.26, '#CBD5E1', { metalness: 0.8, roughness: 0.2, segs: 16 });
    rim.rotation.x = Math.PI / 2;
    rim.position.set(wx, wy, wz);
    g.add(rim);
  });
  return g;
}

/**
 * Detailed A-Frame Tropical Gable Roof Assembly with closed triangular gable walls,
 * louvered vents, overhangs, gutters & 4 corner downspouts.
 * Math verified with Three.js right-hand rule:
 * - Ridge at z = 5.0, y = 5.21
 * - Wall top at y = 3.36 (z = 0.08 and z = 9.92)
 * - Eaves at z = -0.85 and z = 10.85, y = 3.05
 * - North slope (z = 2.075): rotation.x = -0.354 raises +Z (ridge) and lowers -Z (eave)
 * - South slope (z = 7.925): rotation.x = +0.354 raises -Z (ridge) and lowers +Z (eave)
 */
export function buildTropicalRoof(textures: ClinicTexturePack): THREE.Group {
  const g = new THREE.Group();
  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.metalRoof,
    roughness: 0.52,
    metalness: 0.28,
  });

  const pitchAngle = Math.atan2(1.85, 5.0); // ~0.3544 rad (~20.3 deg tropical pitch)

  // North pitched roof slope (sloping DOWN toward North front z = -0.85, UP to ridge z = 5.0)
  const slopeN = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.14, 6.26), roofMat);
  slopeN.position.set(8.0, 4.14, 2.075);
  slopeN.rotation.x = -pitchAngle;
  slopeN.castShadow = true;
  slopeN.receiveShadow = true;
  g.add(slopeN);

  // South pitched roof slope (sloping DOWN toward South rear z = 10.85, UP to ridge z = 5.0)
  const slopeS = new THREE.Mesh(new THREE.BoxGeometry(18.0, 0.14, 6.26), roofMat);
  slopeS.position.set(8.0, 4.14, 7.925);
  slopeS.rotation.x = pitchAngle;
  slopeS.castShadow = true;
  slopeS.receiveShadow = true;
  g.add(slopeS);

  // Ridge beam cap cleanly sealing the A-frame peak
  const ridge = box(18.12, 0.18, 0.36, '#1E293B', { metalness: 0.4, roughness: 0.45 });
  ridge.position.set(8.0, 5.24, 5.0);
  g.add(ridge);

  // Closed Triangular Gable End Infill Walls (West x = 0.08..0.24, East x = 15.76..15.92)
  // Shape in XY where shape-X spans 0..9.84 -> mapped cleanly to world Z = 0.08..9.92 via rotateY(Math.PI/2) + position.z = 9.92
  const gableShape = new THREE.Shape();
  gableShape.moveTo(0, 0);
  gableShape.lineTo(9.84, 0);
  gableShape.lineTo(4.92, 1.85);
  gableShape.closePath();

  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.16, bevelEnabled: false });
  // Rotate around Y by -90 deg: local +X -> world +Z, local +Z (depth) -> world -X
  gableGeo.rotateY(-Math.PI / 2);
  const gableMat = new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.78 });

  const gableWest = new THREE.Mesh(gableGeo, gableMat);
  gableWest.position.set(0.24, 3.36, 0.08);
  gableWest.castShadow = true;
  gableWest.receiveShadow = true;
  g.add(gableWest);

  const gableEast = new THREE.Mesh(gableGeo, gableMat);
  gableEast.position.set(15.92, 3.36, 0.08);
  gableEast.castShadow = true;
  gableEast.receiveShadow = true;
  g.add(gableEast);

  // Gable ventilation louver panels in #025aab centered under the A-frame peak
  [0.06, 15.94].forEach((gx) => {
    const louver = box(0.08, 0.52, 2.1, '#025aab', { roughness: 0.5 });
    louver.position.set(gx, 4.15, 5.0);
    g.add(louver);
  });

  // Fascia Boards & Rainwater Gutters in #025aab flush at the lower eaves
  [-0.88, 10.88].forEach((gz) => {
    const gutter = box(18.04, 0.14, 0.16, '#025aab', { metalness: 0.35, roughness: 0.4 });
    gutter.position.set(8.0, 3.04, gz);
    g.add(gutter);
  });

  // 4 Corner Rainwater Downspouts running from eaves to perimeter drain
  [
    [-0.1, -0.82],
    [16.1, -0.82],
    [-0.1, 10.82],
    [16.1, 10.82],
  ].forEach(([dx, dz]) => {
    const pipe = cyl(0.045, 0.045, 3.0, '#CBD5E1', { metalness: 0.5 });
    pipe.position.set(dx, 1.54, dz);
    g.add(pipe);
  });

  return g;
}

/**
 * Lush Tropical Palm & Shade Tree Assembly
 */
export function buildTropicalTree(x: number, z: number, scale = 1, isPalm = false): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  if (isPalm) {
    const trunk = cyl(0.11, 0.18, 4.4, '#6B5240', { roughness: 0.92, segs: 10 });
    trunk.position.y = 2.2;
    trunk.rotation.z = 0.06;
    g.add(trunk);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const frond = box(0.32, 0.06, 2.1, i % 2 === 0 ? '#2F6644' : '#3B7A52', { roughness: 0.85 });
      frond.position.set(Math.sin(ang) * 0.85 + 0.12, 4.35, Math.cos(ang) * 0.85);
      frond.rotation.y = ang;
      frond.rotation.x = 0.38;
      g.add(frond);
    }
  } else {
    const trunk = cyl(0.15, 0.24, 2.8, '#5C4033', { roughness: 0.92, segs: 10 });
    trunk.position.y = 1.4;
    g.add(trunk);
    const crownPositions: Array<[number, number, number, number, string]> = [
      [0, 3.3, 0, 1.45, '#2E5E40'],
      [0.85, 2.85, 0.4, 1.0, '#3C724E'],
      [-0.75, 2.9, -0.35, 1.05, '#275237'],
      [0.15, 3.9, -0.3, 0.95, '#3E7A54'],
    ];
    crownPositions.forEach(([cx, cy, cz, r, col]) => {
      const foliage = new THREE.Mesh(
        new THREE.IcosahedronGeometry(r, 1),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.88 })
      );
      foliage.position.set(cx, cy, cz);
      foliage.castShadow = true;
      g.add(foliage);
    });
  }
  return g;
}

/**
 * Compact Parked Patient / Staff Car (MPV Silhouette) for clear car parking visualization.
 */
export function buildParkedCar(bodyColor = '#CBD5E1'): THREE.Group {
  const g = new THREE.Group();
  // Lower chassis
  const lower = box(1.78, 0.62, 3.85, bodyColor, { roughness: 0.28, metalness: 0.35 });
  lower.position.set(0, 0.56, 0);
  g.add(lower);
  // Cabin roof
  const cabin = box(1.56, 0.58, 2.05, bodyColor, { roughness: 0.28, metalness: 0.35 });
  cabin.position.set(0, 1.12, 0.15);
  g.add(cabin);
  // Tinted front & rear windshields + side glass
  const glass = box(1.6, 0.46, 1.9, '#1E3A5F', { roughness: 0.12, metalness: 0.7 });
  glass.position.set(0, 1.12, 0.15);
  g.add(glass);
  // Headlights & Taillights
  [-0.6, 0.6].forEach((hx) => {
    const hl = box(0.28, 0.14, 0.06, '#FEF9C3', { emissive: '#FEF08A', emissiveIntensity: 0.35 });
    hl.position.set(hx, 0.6, -1.93);
    g.add(hl);
    const tl = box(0.28, 0.14, 0.06, '#DC2626');
    tl.position.set(hx, 0.6, 1.93);
    g.add(tl);
  });
  // 4 Wheels with rims
  [
    [-0.86, 0.32, -1.2],
    [0.86, 0.32, -1.2],
    [-0.86, 0.32, 1.2],
    [0.86, 0.32, 1.2],
  ].forEach(([wx, wy, wz]) => {
    const tire = cyl(0.32, 0.32, 0.2, '#0F172A', { roughness: 0.85, segs: 16 });
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, wy, wz);
    g.add(tire);
    const rim = cyl(0.17, 0.17, 0.22, '#E2E8F0', { metalness: 0.8, roughness: 0.2, segs: 12 });
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx, wy, wz);
    g.add(rim);
  });
  return g;
}

/**
 * Indonesian Commuter Motorcycle / Scooter for the Motorcycle Parking Bay.
 */
export function buildParkedMotorcycle(color = '#025aab'): THREE.Group {
  const g = new THREE.Group();
  const body = box(0.42, 0.45, 1.35, color, { roughness: 0.35, metalness: 0.25 });
  body.position.set(0, 0.56, 0);
  g.add(body);
  const seat = box(0.36, 0.12, 0.72, '#1E293B', { roughness: 0.8 });
  seat.position.set(0, 0.82, 0.18);
  g.add(seat);
  const bar = box(0.62, 0.06, 0.08, '#334155', { metalness: 0.6 });
  bar.position.set(0, 1.02, -0.48);
  g.add(bar);
  [-0.56, 0.56].forEach((wz) => {
    const w = cyl(0.24, 0.24, 0.1, '#0F172A', { roughness: 0.85, segs: 14 });
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.24, wz);
    g.add(w);
  });
  return g;
}

/**
 * Standing Blue-and-White "P PARKIR KLINIK" Signboard Pole.
 */
export function buildParkingSignPole(textures: ClinicTexturePack): THREE.Group {
  const g = new THREE.Group();
  const pole = cyl(0.04, 0.045, 2.35, '#CBD5E1', { metalness: 0.7, roughness: 0.25 });
  pole.position.y = 1.18;
  g.add(pole);
  const board = box(0.75, 0.75, 0.06, '#FFFFFF', { map: textures.parkingSign, roughness: 0.35 });
  board.position.y = 2.42;
  g.add(board);
  return g;
}

/**
 * Folding Accessible Clinic Wheelchair.
 */
export function buildWheelchair(): THREE.Group {
  const g = new THREE.Group();
  const seat = box(0.46, 0.06, 0.44, '#025aab', { roughness: 0.65 });
  seat.position.set(0, 0.48, 0);
  g.add(seat);
  const back = box(0.46, 0.44, 0.06, '#025aab', { roughness: 0.65 });
  back.position.set(0, 0.72, -0.2);
  g.add(back);
  [-0.27, 0.27].forEach((wx) => {
    const wheel = cyl(0.3, 0.3, 0.05, '#334155', { metalness: 0.6, roughness: 0.3, segs: 18 });
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.3, -0.05);
    g.add(wheel);
    const arm = box(0.04, 0.04, 0.42, '#CBD5E1', { metalness: 0.8 });
    arm.position.set(wx * 0.9, 0.68, 0);
    g.add(arm);
  });
  return g;
}

/**
 * Anthropometric Weighing Scale & Stadiometer Height Rod for Triage Room.
 */
export function buildAnthropometricScale(): THREE.Group {
  const g = new THREE.Group();
  const base = box(0.38, 0.08, 0.42, '#F8FAFC', { roughness: 0.4 });
  base.position.y = 0.04;
  g.add(base);
  const pad = box(0.32, 0.02, 0.34, '#334155', { roughness: 0.8 });
  pad.position.y = 0.09;
  g.add(pad);
  const rod = cyl(0.018, 0.02, 1.92, '#CBD5E1', { metalness: 0.8, roughness: 0.2 });
  rod.position.set(0, 1.0, -0.17);
  g.add(rod);
  const slider = box(0.18, 0.03, 0.16, '#3d4ee8');
  slider.position.set(0, 1.72, -0.1);
  g.add(slider);
  return g;
}
