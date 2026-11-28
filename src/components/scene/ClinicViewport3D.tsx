'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useSimulatorStore } from '@/store/useSimulatorStore';
import { simulateClinic } from '@/engines/simulationEngine';
import { ClinicArchitecture } from './ClinicArchitecture';
import { ClinicFurnitureAndEquipment } from './ClinicFurnitureAndEquipment';
import { PatientFlowActors } from './PatientFlowActors';
import { FloorPlanView } from './FloorPlanView';
import { UI_TEXT } from '@/data/translations';
import type { ViewingMode } from '@/types/clinic';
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

function CameraRig({
  controlsRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const viewingMode = useSimulatorStore((s) => s.viewingMode);
  const selectedObject = useSimulatorStore((s) => s.selectedObject);
  const cameraResetNonce = useSimulatorStore((s) => s.cameraResetNonce);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const tourPlaying = useSimulatorStore((s) => s.tourPlaying);
  const tourElapsedSec = useSimulatorStore((s) => s.tourElapsedSec);

  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.cutaway.pos));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.cutaway.target));
  const isAnimating = useRef(false);

  useEffect(() => {
    const preset = CAMERA_PRESETS[viewingMode];
    desiredPos.current.set(...preset.pos);
    desiredTarget.current.set(...preset.target);
    isAnimating.current = true;
  }, [viewingMode, cameraResetNonce]);

  useEffect(() => {
    if (selectedObject?.focusPosition && viewingMode !== 'walkthrough') {
      const [fx, fy, fz] = selectedObject.focusPosition;
      desiredTarget.current.set(fx, fy, fz);
      desiredPos.current.set(fx + 5.5, fy + 6.5, fz - 6.0);
      isAnimating.current = true;
    }
  }, [selectedObject, viewingMode]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const controls = controlsRef.current;

    // Subtle cinematic orbit during active guided tour playback (paused cleanly when tour is paused)
    if (tourActive && tourPlaying && viewingMode !== 'walkthrough') {
      const angle = (tourElapsedSec * 0.14) % (Math.PI * 2);
      const radius = viewingMode === 'exterior' ? 19.5 : 17.5;
      const height = viewingMode === 'exterior' ? 9.5 : 14.2;
      const tx = 8.0 + Math.cos(angle) * radius;
      const tz = 5.0 + Math.sin(angle) * radius;
      camera.position.lerp(new THREE.Vector3(tx, height, tz), dt * 1.8);
      if (controls) {
        controls.target.lerp(new THREE.Vector3(8.0, 1.0, 5.0), dt * 2.5);
        controls.update();
      }
      return;
    }

    if (isAnimating.current) {
      camera.position.lerp(desiredPos.current, dt * 4.2);
      if (controls) {
        controls.target.lerp(desiredTarget.current, dt * 4.2);
        controls.update();
      }
      if (camera.position.distanceTo(desiredPos.current) < 0.08) {
        isAnimating.current = false;
      }
    }

    // Walkthrough eye-level collision boundary clamp so camera never clips through walls or floor
    if (viewingMode === 'walkthrough') {
      camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.45, 2.35);
      camera.position.x = THREE.MathUtils.clamp(camera.position.x, 0.7, 15.3);
      camera.position.z = THREE.MathUtils.clamp(camera.position.z, 4.35, 5.65);
    } else {
      camera.position.y = Math.max(1.2, camera.position.y);
    }
  });

  return null;
}

function AtmosphereController() {
  const { scene } = useThree();
  const outdoorPm25 = useSimulatorStore((s) => s.simParams.outdoorPm25);

  useEffect(() => {
    // Realistic atmospheric haze progression from clear tropical daylight (20 ug/m3) to karhutla haze (180+ ug/m3)
    const hazeFactor = Math.max(0, Math.min(1, (outdoorPm25 - 20) / 220));
    const clearSky = new THREE.Color('#DCE9F2');
    const hazeSky = new THREE.Color('#C7AA7F');
    const blended = clearSky.clone().lerp(hazeSky, hazeFactor);

    scene.background = blended;
    const nearDist = THREE.MathUtils.lerp(42, 11, hazeFactor);
    const farDist = THREE.MathUtils.lerp(110, 44, hazeFactor);
    scene.fog = new THREE.Fog(blended, nearDist, farDist);
  }, [outdoorPm25, scene]);

  return null;
}

function SimulationClockDriver() {
  const simPlaying = useSimulatorStore((s) => s.simPlaying);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const advanceSimTime = useSimulatorStore((s) => s.advanceSimTime);

  useFrame((_, delta) => {
    if (!tourActive && simPlaying) {
      advanceSimTime(Math.min(delta, 0.05) * 4.5);
    }
  });

  return null;
}

export function ClinicViewport3D() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  const language = useSimulatorStore((s) => s.language);
  const viewingMode = useSimulatorStore((s) => s.viewingMode);
  const setViewingMode = useSimulatorStore((s) => s.setViewingMode);
  const graphicsQuality = useSimulatorStore((s) => s.graphicsQuality);
  const simParams = useSimulatorStore((s) => s.simParams);
  const triggerCameraReset = useSimulatorStore((s) => s.triggerCameraReset);
  const tourActive = useSimulatorStore((s) => s.tourActive);
  const setSelectedObject = useSimulatorStore((s) => s.setSelectedObject);

  const t = UI_TEXT[language];
  const simResult = useMemo(() => simulateClinic(simParams), [simParams]);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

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

  const hazeFactor = Math.max(0, Math.min(1, (simParams.outdoorPm25 - 20) / 220));
  const sunColor = hazeFactor > 0.4 ? '#F5C487' : '#FFFDF7';

  return (
    <div className="relative w-full h-full bg-[#0B1724]">
      {!webglSupported ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-8 text-slate-200">
          <p className="text-lg font-semibold mb-2">WebGL tidak tersedia pada peramban ini</p>
          <p className="text-sm text-slate-400 mb-4">
            Menampilkan denah arsitektur ortografis interaktif sebagai mode cadangan.
          </p>
          <button
            type="button"
            onClick={() => setViewingMode('floorplan')}
            className="px-4 py-2 rounded bg-teal-700 text-white text-sm font-medium"
          >
            {t.viewModes.floorplan}
          </button>
        </div>
      ) : (
        <Canvas
          shadows={graphicsQuality === 'high'}
          dpr={graphicsQuality === 'high' ? [1, 2] : [1, 1.25]}
          camera={{ position: [8.0, 16.5, -9.2], fov: 40, near: 0.2, far: 160 }}
          onPointerMissed={() => setSelectedObject(null)}
        >
          <AtmosphereController />
          <SimulationClockDriver />
          <CameraRig controlsRef={controlsRef} />

          {/* Architectural Physically Based Daylight */}
          <hemisphereLight args={['#F0F9FF', '#475569', hazeFactor > 0.5 ? 0.58 : 0.78]} />
          <ambientLight intensity={0.28} />
          <directionalLight
            position={[22, 28, -14]}
            intensity={hazeFactor > 0.5 ? 1.1 : 1.55}
            color={sunColor}
            castShadow={graphicsQuality === 'high'}
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-left={-22}
            shadow-camera-right={22}
            shadow-camera-top={22}
            shadow-camera-bottom={-22}
            shadow-bias={-0.0005}
          />
          <directionalLight position={[-16, 12, 18]} intensity={0.35} color="#CBD5E1" />

          <ClinicArchitecture roomConstrained={simResult.bottlenecks.roomConstrained} />
          <ClinicFurnitureAndEquipment />
          <PatientFlowActors simResult={simResult} />

          {graphicsQuality === 'high' && (
            <ContactShadows
              position={[8, 0.03, 5]}
              opacity={0.32}
              scale={34}
              blur={2.1}
              far={8}
            />
          )}

          <OrbitControls
            ref={controlsRef}
            makeDefault
            enableDamping
            dampingFactor={0.08}
            minDistance={viewingMode === 'walkthrough' ? 0.5 : 5}
            maxDistance={viewingMode === 'walkthrough' ? 8 : 42}
            maxPolarAngle={Math.PI / 2 - 0.04}
          />
        </Canvas>
      )}

      {/* Compact viewing mode selector bar */}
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
      <Eye className="w-3.5 h-3.5 text-teal-400 ml-1 mr-1 hidden sm:block" />
      {modes.map((m) => (
        <button
          key={m}
          type="button"
          onClick={() => setViewingMode(m)}
          className={`px-2.5 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
            viewingMode === m
              ? 'bg-teal-700 text-white'
              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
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
