'use client';

import * as THREE from 'three';

export interface ClinicTexturePack {
  ceramicFloor: THREE.CanvasTexture;
  corridorFloor: THREE.CanvasTexture;
  metalRoof: THREE.CanvasTexture;
  stuccoWall: THREE.CanvasTexture;
  pavingConcrete: THREE.CanvasTexture;
  lawnGrass: THREE.CanvasTexture;
  facadeSign: THREE.CanvasTexture;
  queueScreen: THREE.CanvasTexture;
  ecgScreen: THREE.CanvasTexture;
  pmScreenNormal: THREE.CanvasTexture;
  pmScreenHaze: THREE.CanvasTexture;
  parkingSign: THREE.CanvasTexture;
  treatmentAccessSign: THREE.CanvasTexture;
  snellenChart: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function toRepeatTexture(canvas: HTMLCanvasElement, rx: number, ry: number): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createClinicTextures(): ClinicTexturePack {
  // 1. Clinical Ceramic Tile Floor (60x60cm light porcelain tiles)
  const [tileC, tileCtx] = makeCanvas(256, 256);
  tileCtx.fillStyle = '#F3F6FA';
  tileCtx.fillRect(0, 0, 256, 256);
  tileCtx.strokeStyle = '#D5DFEC';
  tileCtx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    tileCtx.beginPath();
    tileCtx.moveTo(i, 0);
    tileCtx.lineTo(i, 256);
    tileCtx.stroke();
    tileCtx.beginPath();
    tileCtx.moveTo(0, i);
    tileCtx.lineTo(256, i);
    tileCtx.stroke();
  }
  const ceramicFloor = toRepeatTexture(tileC, 6, 4);

  // 2. Corridor Floor with subtle directional guide strip
  const [corC, corCtx] = makeCanvas(256, 256);
  corCtx.fillStyle = '#E8EEF6';
  corCtx.fillRect(0, 0, 256, 256);
  corCtx.strokeStyle = '#CBD5E1';
  corCtx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 64) {
    corCtx.beginPath();
    corCtx.moveTo(i, 0);
    corCtx.lineTo(i, 256);
    corCtx.stroke();
  }
  corCtx.fillStyle = 'rgba(2, 90, 171, 0.14)';
  corCtx.fillRect(0, 114, 256, 28);
  const corridorFloor = toRepeatTexture(corC, 8, 1);

  // 3. Standing Seam / Ribbed Tropical Metal Roof
  const [roofC, roofCtx] = makeCanvas(256, 256);
  roofCtx.fillStyle = '#2B3B4E';
  roofCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) {
    roofCtx.fillStyle = '#384B63';
    roofCtx.fillRect(x, 0, 5, 256);
    roofCtx.fillStyle = '#1E293B';
    roofCtx.fillRect(x + 5, 0, 3, 256);
  }
  const metalRoof = toRepeatTexture(roofC, 12, 3);

  // 4. Exterior Painted Masonry Stucco
  const [wallC, wallCtx] = makeCanvas(256, 256);
  wallCtx.fillStyle = '#F5F7FA';
  wallCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1200; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    wallCtx.fillStyle = i % 2 === 0 ? 'rgba(148,163,184,0.08)' : 'rgba(255,255,255,0.22)';
    wallCtx.fillRect(x, y, 3, 3);
  }
  const stuccoWall = toRepeatTexture(wallC, 4, 2);

  // 5. Concrete Site Paving Block
  const [pavC, pavCtx] = makeCanvas(256, 256);
  pavCtx.fillStyle = '#9BA7B6';
  pavCtx.fillRect(0, 0, 256, 256);
  pavCtx.strokeStyle = 'rgba(71,85,105,0.22)';
  pavCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    const offset = (y / 32) % 2 === 0 ? 0 : 32;
    for (let x = -32; x < 256; x += 64) {
      pavCtx.strokeRect(x + offset, y, 64, 32);
    }
  }
  const pavingConcrete = toRepeatTexture(pavC, 10, 4);

  // 6. Tropical Grass Lawn
  const [grC, grCtx] = makeCanvas(256, 256);
  grCtx.fillStyle = '#4B6B51';
  grCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = (i * 59) % 256;
    const y = (i * 97) % 256;
    grCtx.fillStyle = i % 3 === 0 ? '#5A7D5E' : '#3E5B45';
    grCtx.fillRect(x, y, 2, 5);
  }
  const lawnGrass = toRepeatTexture(grC, 16, 12);

  // 7. Crisp Facade Clinic Signboard
  const [signC, signCtx] = makeCanvas(1024, 192);
  signCtx.fillStyle = '#025aab';
  signCtx.fillRect(0, 0, 1024, 192);
  signCtx.fillStyle = '#3d4ee8';
  signCtx.fillRect(0, 166, 1024, 26);
  // White cross emblem on left
  signCtx.fillStyle = '#FFFFFF';
  signCtx.fillRect(58, 44, 26, 86);
  signCtx.fillRect(28, 74, 86, 26);
  signCtx.fillStyle = '#FFFFFF';
  signCtx.font = 'bold 42px system-ui, -apple-system, sans-serif';
  signCtx.fillText('KLINIK PRATAMA TANGGUH KARHUTLA', 136, 92);
  signCtx.fillStyle = '#DBEAFE';
  signCtx.font = '600 25px system-ui, -apple-system, sans-serif';
  signCtx.fillText('DESA PANGKALAN PANDUK  KABUPATEN PELALAWAN  RIAU', 138, 138);
  const facadeSign = new THREE.CanvasTexture(signC);
  facadeSign.colorSpace = THREE.SRGBColorSpace;

  // 8. Queue Display Screen in Reception
  const [qC, qCtx] = makeCanvas(256, 128);
  qCtx.fillStyle = '#0B1724';
  qCtx.fillRect(0, 0, 256, 128);
  qCtx.strokeStyle = '#3d4ee8';
  qCtx.lineWidth = 4;
  qCtx.strokeRect(4, 4, 248, 120);
  qCtx.fillStyle = '#94A3B8';
  qCtx.font = 'bold 18px system-ui, sans-serif';
  qCtx.fillText('ANTRIAN KLINIK', 52, 34);
  qCtx.fillStyle = '#60A5FA';
  qCtx.font = 'bold 52px monospace';
  qCtx.fillText('A 04', 66, 98);
  const queueScreen = new THREE.CanvasTexture(qC);
  queueScreen.colorSpace = THREE.SRGBColorSpace;

  // 9. Vital Signs ECG Monitor Screen
  const [ecgC, ecgCtx] = makeCanvas(256, 160);
  ecgCtx.fillStyle = '#061220';
  ecgCtx.fillRect(0, 0, 256, 160);
  ecgCtx.strokeStyle = '#38BDF8';
  ecgCtx.lineWidth = 3;
  ecgCtx.beginPath();
  ecgCtx.moveTo(10, 80);
  ecgCtx.lineTo(65, 80);
  ecgCtx.lineTo(80, 32);
  ecgCtx.lineTo(95, 118);
  ecgCtx.lineTo(110, 74);
  ecgCtx.lineTo(165, 80);
  ecgCtx.lineTo(180, 36);
  ecgCtx.lineTo(195, 112);
  ecgCtx.lineTo(210, 80);
  ecgCtx.lineTo(246, 80);
  ecgCtx.stroke();
  ecgCtx.fillStyle = '#93C5FD';
  ecgCtx.font = 'bold 20px monospace';
  ecgCtx.fillText('SpO2 98%', 14, 30);
  ecgCtx.fillStyle = '#FDE047';
  ecgCtx.fillText('HR 76', 160, 30);
  const ecgScreen = new THREE.CanvasTexture(ecgC);
  ecgScreen.colorSpace = THREE.SRGBColorSpace;

  // 10. PM2.5 Wall Display (Normal vs Karhutla Haze)
  const makePmScreen = (val: string, status: string, accent: string) => {
    const [pC, pCtx] = makeCanvas(256, 144);
    pCtx.fillStyle = '#0B1724';
    pCtx.fillRect(0, 0, 256, 144);
    pCtx.strokeStyle = accent;
    pCtx.lineWidth = 5;
    pCtx.strokeRect(4, 4, 248, 136);
    pCtx.fillStyle = '#CBD5E1';
    pCtx.font = 'bold 18px system-ui, sans-serif';
    pCtx.fillText('PM2.5 RUANG BERSIH', 26, 34);
    pCtx.fillStyle = accent;
    pCtx.font = 'bold 48px monospace';
    pCtx.fillText(val, 40, 92);
    pCtx.fillStyle = '#F8FAFC';
    pCtx.font = 'bold 16px system-ui, sans-serif';
    pCtx.fillText(status, 40, 124);
    const tex = new THREE.CanvasTexture(pC);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const pmScreenNormal = makePmScreen('3.5 ug', 'UDARA BERSIH', '#3d4ee8');
  const pmScreenHaze = makePmScreen('31.0 ug', 'FILTRASI AKTIF', '#F59E0B');

  // 11. Parking Signboard ("P PARKIR MOBIL")
  const [pkC, pkCtx] = makeCanvas(256, 256);
  pkCtx.fillStyle = '#025aab';
  pkCtx.fillRect(0, 0, 256, 256);
  pkCtx.strokeStyle = '#FFFFFF';
  pkCtx.lineWidth = 10;
  pkCtx.strokeRect(10, 10, 236, 236);
  pkCtx.fillStyle = '#FFFFFF';
  pkCtx.font = 'bold 138px system-ui, sans-serif';
  pkCtx.textAlign = 'center';
  pkCtx.fillText('P', 128, 152);
  pkCtx.font = 'bold 28px system-ui, sans-serif';
  pkCtx.fillText('PARKIR KLINIK', 128, 212);
  const parkingSign = new THREE.CanvasTexture(pkC);
  parkingSign.colorSpace = THREE.SRGBColorSpace;

  // 12. Snellen Vision Eye Chart for Consultation Rooms
  const [snC, snCtx] = makeCanvas(160, 256);
  snCtx.fillStyle = '#FFFFFF';
  snCtx.fillRect(0, 0, 160, 256);
  snCtx.strokeStyle = '#334155';
  snCtx.lineWidth = 4;
  snCtx.strokeRect(4, 4, 152, 248);
  snCtx.fillStyle = '#0F172A';
  snCtx.textAlign = 'center';
  snCtx.font = 'bold 44px monospace';
  snCtx.fillText('E', 80, 56);
  snCtx.font = 'bold 30px monospace';
  snCtx.fillText('F P', 80, 98);
  snCtx.font = 'bold 22px monospace';
  snCtx.fillText('T O Z', 80, 134);
  snCtx.font = 'bold 16px monospace';
  snCtx.fillText('L P E D', 80, 164);
  snCtx.fillStyle = '#DC2626';
  snCtx.fillRect(24, 178, 112, 3);
  snCtx.fillStyle = '#0F172A';
  snCtx.font = 'bold 13px monospace';
  snCtx.fillText('P E C F D', 80, 202);
  snCtx.fillText('E D F C Z P', 80, 224);
  const snellenChart = new THREE.CanvasTexture(snC);
  snellenChart.colorSpace = THREE.SRGBColorSpace;

  // 13. Crisp Orange Exterior Door Signboard ("AKSES TINDAKAN DAN RUJUKAN")
  const [trC, trCtx] = makeCanvas(640, 144);
  trCtx.fillStyle = '#C2410C';
  trCtx.fillRect(0, 0, 640, 144);
  trCtx.fillStyle = '#F97316';
  trCtx.fillRect(0, 120, 640, 24);
  trCtx.strokeStyle = '#FFEDD5';
  trCtx.lineWidth = 5;
  trCtx.strokeRect(8, 8, 624, 108);
  trCtx.fillStyle = '#FFFFFF';
  trCtx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  trCtx.textAlign = 'center';
  trCtx.fillText('AKSES TINDAKAN DAN RUJUKAN', 320, 62);
  trCtx.fillStyle = '#FFEDD5';
  trCtx.font = '600 20px system-ui, -apple-system, sans-serif';
  trCtx.fillText('JALUR LANGSUNG TANPA ANTREAN UMUM', 320, 98);
  const treatmentAccessSign = new THREE.CanvasTexture(trC);
  treatmentAccessSign.colorSpace = THREE.SRGBColorSpace;

  const all = [
    ceramicFloor,
    corridorFloor,
    metalRoof,
    stuccoWall,
    pavingConcrete,
    lawnGrass,
    facadeSign,
    queueScreen,
    ecgScreen,
    pmScreenNormal,
    pmScreenHaze,
    parkingSign,
    treatmentAccessSign,
    snellenChart,
  ];

  return {
    ceramicFloor,
    corridorFloor,
    metalRoof,
    stuccoWall,
    pavingConcrete,
    lawnGrass,
    facadeSign,
    queueScreen,
    ecgScreen,
    pmScreenNormal,
    pmScreenHaze,
    parkingSign,
    treatmentAccessSign,
    snellenChart,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}

/**
 * Creates a crisp high-DPI floating label sprite for rooms or major medical devices.
 */
export function createCalloutSprite(
  title: string,
  subtitle?: string,
  accentColor = '#3d4ee8'
): THREE.Sprite {
  const [c, ctx] = makeCanvas(512, 128);
  ctx.clearRect(0, 0, 512, 128);

  // Rounded dark pill background
  const r = 18;
  ctx.fillStyle = 'rgba(11, 23, 36, 0.9)';
  ctx.beginPath();
  ctx.moveTo(r, 8);
  ctx.lineTo(512 - r, 8);
  ctx.quadraticCurveTo(504, 8, 504, 8 + r);
  ctx.lineTo(504, 120 - r);
  ctx.quadraticCurveTo(504, 120, 504 - r, 120);
  ctx.lineTo(r, 120);
  ctx.quadraticCurveTo(8, 120, 8, 120 - r);
  ctx.lineTo(8, 8 + r);
  ctx.quadraticCurveTo(8, 8, r, 8);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Left accent bar
  ctx.fillStyle = accentColor;
  ctx.fillRect(20, 26, 10, 76);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = 'bold 34px system-ui, -apple-system, sans-serif';
  ctx.fillText(title, 46, subtitle ? 64 : 78);

  if (subtitle) {
    ctx.fillStyle = '#93C5FD';
    ctx.font = '600 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, 46, 100);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.8, 0.7, 1);
  sprite.renderOrder = 10;
  return sprite;
}
