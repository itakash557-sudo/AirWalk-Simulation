import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Grid, Html, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { HARDWARE_CATALOG } from '../engine/hardwareCatalog';
import type { CameraPreset, HardwareComponentId } from '../engine/types';
import { useSimulationStore } from '../store/useSimulationStore';

export class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/** Procedural black textured ballistic nylon fabric */
function createBlackFabricTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#151922';
    ctx.fillRect(0, 0, 256, 256);

    for (let y = 0; y < 256; y += 3) {
      for (let x = 0; x < 256; x += 3) {
        const alt = ((x + y) / 3) % 2 === 0;
        ctx.fillStyle = alt
          ? 'rgba(255,255,255,0.035)'
          : 'rgba(0,0,0,0.18)';
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Subtle stitched border seam
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(6, 6, 244, 244);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

/** Procedural black diamond mesh texture for side pockets & rear lumbar padding */
function createMeshTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0D1117';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.2)';
    ctx.lineWidth = 1.5;
    for (let i = -128; i < 256; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 128, 128);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(i + 128, 0);
      ctx.lineTo(i, 128);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/** Authentic AirWalk front pocket branding (blue curved arc + white AirWalk text) */
function createAirWalkLogoTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Match black woven fabric background
    ctx.fillStyle = '#141821';
    ctx.fillRect(0, 0, 512, 384);
    for (let y = 0; y < 384; y += 4) {
      for (let x = 0; x < 512; x += 4) {
        ctx.fillStyle =
          ((x + y) / 4) % 2 === 0
            ? 'rgba(255,255,255,0.03)'
            : 'rgba(0,0,0,0.16)';
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // Blue curved arc swoosh above text (as shown in reference image)
    ctx.beginPath();
    ctx.moveTo(155, 165);
    ctx.quadraticCurveTo(256, 118, 357, 165);
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Crisp white bold AirWalk lettering
    ctx.fillStyle = '#F8FAFC';
    ctx.font = 'italic bold 64px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AirWalk', 256, 218);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  return tex;
}

/** Sculpted arched backpack silhouette matching the uploaded photo */
function createArchedShellGeometry(
  w: number,
  h: number,
  d: number,
  topArch = 0.085,
  cornerR = 0.065
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;

  shape.moveTo(-hw + cornerR, -hh);
  shape.lineTo(hw - cornerR, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + cornerR);
  shape.lineTo(hw * 0.96, hh - topArch * 1.6);
  shape.quadraticCurveTo(hw * 0.9, hh, hw * 0.45, hh + topArch * 0.55);
  shape.quadraticCurveTo(0, hh + topArch, -hw * 0.45, hh + topArch * 0.55);
  shape.quadraticCurveTo(-hw * 0.9, hh, -hw * 0.96, hh - topArch * 1.6);
  shape.lineTo(-hw, -hh + cornerR);
  shape.quadraticCurveTo(-hw, -hh, -hw + cornerR, -hh);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 4,
  });
  geom.center();
  return geom;
}

/** Cobalt blue curved piping frame around the middle compartment */
function createBlueArchTube(
  width: number,
  height: number,
  zOffset: number
): THREE.TubeGeometry {
  const hw = width / 2;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-hw, -height * 0.48, zOffset),
    new THREE.Vector3(-hw, 0.05, zOffset),
    new THREE.Vector3(-hw * 0.85, height * 0.38, zOffset - 0.01),
    new THREE.Vector3(0, height * 0.52, zOffset - 0.015),
    new THREE.Vector3(hw * 0.85, height * 0.38, zOffset - 0.01),
    new THREE.Vector3(hw, 0.05, zOffset),
    new THREE.Vector3(hw, -height * 0.48, zOffset),
  ]);
  return new THREE.TubeGeometry(curve, 36, 0.014, 10, false);
}

const CAMERA_PRESETS: Record<
  Exclude<CameraPreset, 'component'>,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  iso: { pos: [1.55, 1.05, 1.85], target: [0, 0.56, 0] },
  front: { pos: [0, 0.68, 2.15], target: [0, 0.56, 0] },
  rear: { pos: [0, 0.72, -2.15], target: [0, 0.56, 0] },
  left: { pos: [-2.15, 0.68, 0.05], target: [0, 0.56, 0] },
  right: { pos: [2.15, 0.68, 0.05], target: [0, 0.56, 0] },
  top: { pos: [0, 2.35, 0.35], target: [0, 0.52, 0] },
  bottom: { pos: [0, -1.35, 0.85], target: [0, 0.14, 0] },
};

const CameraRig: React.FC<{
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}> = ({ controlsRef }) => {
  const cameraPreset = useSimulationStore((s) => s.cameraPreset);
  const selectedComponentId = useSimulationStore((s) => s.selectedComponentId);
  const { camera } = useThree();
  const isAnimating = useRef(false);
  const goalPos = useRef(new THREE.Vector3(1.55, 1.05, 1.85));
  const goalTarget = useRef(new THREE.Vector3(0, 0.56, 0));

  useEffect(() => {
    if (cameraPreset === 'component' && selectedComponentId) {
      const spec = HARDWARE_CATALOG.find((c) => c.id === selectedComponentId);
      if (spec) {
        goalPos.current.set(...spec.focusCameraPos);
        goalTarget.current.set(...spec.position3D);
        isAnimating.current = true;
      }
    } else if (cameraPreset !== 'component') {
      const p = CAMERA_PRESETS[cameraPreset];
      goalPos.current.set(...p.pos);
      goalTarget.current.set(...p.target);
      isAnimating.current = true;
    }
  }, [cameraPreset, selectedComponentId]);

  useFrame((_, delta) => {
    if (!isAnimating.current) return;
    const step = 1 - Math.exp(-5.5 * delta);
    camera.position.lerp(goalPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(goalTarget.current, step);
      controlsRef.current.update();
    }
    if (camera.position.distanceTo(goalPos.current) < 0.02) {
      isAnimating.current = false;
    }
  });

  return null;
};

/** Live Front OLED Display mounted centered in upper front panel (matching photo) */
const FrontOledDisplay: React.FC<{
  position: [number, number, number];
  highlighted: boolean;
  onSelect: () => void;
}> = ({ position, highlighted, onSelect }) => {
  const inputs = useSimulationStore((s) => s.inputs);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const productMode = useSimulationStore((s) => s.productMode);
  const config = useSimulationStore((s) => s.config);

  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 360;
    c.height = 220;
    return c;
  }, []);

  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.minFilter = THREE.LinearFilter;
    return t;
  }, [canvas]);

  useEffect(() => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, 360, 220);

    ctx.strokeStyle = safety.eStopLatched
      ? '#EF4444'
      : safety.obstacleStopActive || safety.activeSensorFaults.length > 0
        ? '#F59E0B'
        : '#0EA5E9';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 352, 212);

    if (safety.eStopLatched) {
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(10, 10, 340, 44);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('EMERGENCY STOP', 24, 40);
      ctx.fillStyle = '#FCA5A5';
      ctx.font = 'bold 24px monospace';
      ctx.fillText('MOTORS: OFF', 24, 102);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '15px monospace';
      ctx.fillText('MANUAL RESET REQUIRED', 24, 145);
      ctx.fillStyle = '#94A3B8';
      ctx.font = '12px monospace';
      ctx.fillText('[SIMULATED DISPLAY]', 24, 194);
    } else if (safety.obstacleStopActive) {
      ctx.fillStyle = '#78350F';
      ctx.fillRect(10, 10, 340, 36);
      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('AIRWALK [SIMULATED]', 18, 34);
      ctx.fillStyle = '#F87171';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('WARNING: OBSTACLE', 18, 86);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('MOTORS: STOPPED', 18, 126);
      ctx.fillStyle = '#93C5FD';
      ctx.font = '15px monospace';
      ctx.fillText(
        `Range: ${inputs.obstacleDistanceCm.toFixed(0)} cm (≤ ${config.obstacleThresholdCm} cm)`,
        18,
        166
      );
      ctx.fillStyle = '#64748B';
      ctx.font = '12px monospace';
      ctx.fillText('Safety Priority Tier 2', 18, 196);
    } else if (safety.activeSensorFaults.length > 0) {
      ctx.fillStyle = '#7C2D12';
      ctx.fillRect(10, 10, 340, 36);
      ctx.fillStyle = '#FDBA74';
      ctx.font = 'bold 18px monospace';
      ctx.fillText('AIRWALK [SIMULATED]', 18, 34);
      ctx.fillStyle = '#F87171';
      ctx.font = 'bold 22px monospace';
      ctx.fillText('SENSOR FAULT', 18, 88);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('MOTORS: OFF', 18, 128);
      ctx.fillStyle = '#CBD5E1';
      ctx.font = '13px monospace';
      ctx.fillText(safety.activeSensorFaults[0].slice(0, 32), 18, 168);
    } else {
      ctx.fillStyle = '#0369A1';
      ctx.fillRect(10, 10, 340, 30);
      ctx.fillStyle = '#F0F9FF';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('AIRWALK [SIMULATED]', 18, 30);

      const leftPct = Math.round(
        (Math.abs(motors.actualPwmLeft) / config.pwmMax) * 100
      );
      const rightPct = Math.round(
        (Math.abs(motors.actualPwmRight) / config.pwmMax) * 100
      );
      const dirText =
        motors.intentLabel === 'STEER_LEFT'
          ? 'LEFT TURN'
          : motors.intentLabel === 'STEER_RIGHT'
            ? 'RIGHT TURN'
            : motors.intentLabel;

      ctx.fillStyle = '#E2E8F0';
      ctx.font = '16px monospace';
      ctx.fillText(`Weight: ${motors.netWeightKg.toFixed(1)} kg`, 18, 64);
      ctx.fillText(`Mode: ${productMode.toUpperCase()}`, 18, 88);
      ctx.fillStyle = '#38BDF8';
      ctx.fillText(`Direction: ${dirText}`, 18, 114);
      ctx.fillStyle = '#22D3EE';
      ctx.fillText(`Left Motor:  ${leftPct}%`, 18, 140);
      ctx.fillStyle = '#60A5FA';
      ctx.fillText(`Right Motor: ${rightPct}%`, 18, 164);
      ctx.fillStyle = '#34D399';
      ctx.font = 'bold 15px monospace';
      ctx.fillText('Status: NORMAL', 18, 196);
    }

    texture.needsUpdate = true;
  }, [
    canvas,
    texture,
    motors,
    safety,
    productMode,
    inputs.obstacleDistanceCm,
    config.obstacleThresholdCm,
    config.pwmMax,
  ]);

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Glossy Plastic Bezel with Metallic Trim */}
      <mesh castShadow>
        <boxGeometry args={[0.25, 0.165, 0.024]} />
        <meshStandardMaterial
          color={highlighted ? '#06B6D4' : '#0B0F17'}
          metalness={0.55}
          roughness={0.22}
          emissive={highlighted ? '#0891B2' : '#000000'}
          emissiveIntensity={0.5}
        />
      </mesh>
      {/* Subtle Silver Inner Trim Frame */}
      <mesh position={[0, 0, 0.008]}>
        <boxGeometry args={[0.226, 0.142, 0.01]} />
        <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Glass-like Active OLED Face */}
      <mesh position={[0, 0, 0.014]}>
        <planeGeometry args={[0.214, 0.13]} />
        <meshBasicMaterial map={texture} />
      </mesh>
    </group>
  );
};

const AirWalkAssembly: React.FC<{ interactive?: boolean }> = ({
  interactive = true,
}) => {
  const inputs = useSimulationStore((s) => s.inputs);
  const config = useSimulationStore((s) => s.config);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const pose = useSimulationStore((s) => s.pose);
  const productMode = useSimulationStore((s) => s.productMode);
  const explodedView = useSimulationStore((s) => s.explodedView);
  const showHotspots = useSimulationStore((s) => s.showHotspots);
  const selectedComponentId = useSimulationStore((s) => s.selectedComponentId);
  const selectComponent = useSimulationStore((s) => s.selectComponent);
  const triggerEStop = useSimulationStore((s) => s.triggerEStop);
  const resetEStop = useSimulationStore((s) => s.resetEStop);

  const fabricTex = useMemo(() => createBlackFabricTexture(), []);
  const meshTex = useMemo(() => createMeshTexture(), []);
  const logoTex = useMemo(() => createAirWalkLogoTexture(), []);

  // Geometries matching the exact multi-view reference silhouette
  const rearShellGeom = useMemo(
    () => createArchedShellGeometry(0.49, 0.71, 0.15, 0.085, 0.055),
    []
  );
  const midCompartmentGeom = useMemo(
    () => createArchedShellGeometry(0.44, 0.65, 0.09, 0.075, 0.05),
    []
  );
  const lowerPocketGeom = useMemo(
    () => createArchedShellGeometry(0.35, 0.28, 0.055, 0.035, 0.045),
    []
  );
  const blueMidArchGeom = useMemo(
    () => createBlueArchTube(0.45, 0.66, 0.145),
    []
  );
  const bluePocketArchGeom = useMemo(
    () => createBlueArchTube(0.36, 0.29, 0.03),
    []
  );

  // Refs for smooth animations
  const rootRef = useRef<THREE.Group>(null);
  const handleRef = useRef<THREE.Group>(null);
  const frontPocketRef = useRef<THREE.Group>(null);
  const midCompRef = useRef<THREE.Group>(null);
  const strapsRef = useRef<THREE.Group>(null);
  const baseTubRef = useRef<THREE.Group>(null);

  const trolleyAnim = useRef(productMode === 'trolley' ? 1 : 0);
  const explodeAnim = useRef(explodedView ? 1 : 0);

  useFrame((_, delta) => {
    const targetTrolley = productMode === 'trolley' ? 1 : 0;
    const targetExplode = explodedView ? 1 : 0;

    trolleyAnim.current = THREE.MathUtils.damp(
      trolleyAnim.current,
      targetTrolley,
      5.5,
      delta
    );
    explodeAnim.current = THREE.MathUtils.damp(
      explodeAnim.current,
      targetExplode,
      5.5,
      delta
    );

    const t = trolleyAnim.current;
    const ex = explodeAnim.current;

    // Retractable silver trolley handle
    if (handleRef.current) {
      // Backpack mode: retracted down behind top grab handle; Trolley mode: extended up
      handleRef.current.position.y = 0.26 + t * 0.44 + ex * 0.15;
      handleRef.current.position.z = -0.13 - ex * 0.2;
    }

    // Exploded view offsets for sub-assemblies
    if (midCompRef.current) {
      midCompRef.current.position.z = 0.1 + ex * 0.16;
    }
    if (frontPocketRef.current) {
      frontPocketRef.current.position.z = 0.19 + ex * 0.36;
    }
    if (strapsRef.current) {
      strapsRef.current.position.z = -0.15 - (1 - t) * 0.015 - ex * 0.34;
    }
    if (baseTubRef.current) {
      baseTubRef.current.position.y = 0.095 - ex * 0.12;
    }

    // Subtle rolling tilt in Trolley Mode + IMU Fall tilt
    if (rootRef.current) {
      const fallRad = (inputs.imuTiltDeg * Math.PI) / 180;
      const isDriving =
        motors.actualPwmLeft !== 0 || motors.actualPwmRight !== 0;
      const trolleyLean = t * (isDriving ? -0.065 : -0.02);
      rootRef.current.rotation.x = trolleyLean;
      rootRef.current.rotation.z = fallRad;
    }
  });

  const getCompPos = (id: HardwareComponentId): [number, number, number] => {
    const spec = HARDWARE_CATALOG.find((c) => c.id === id);
    if (!spec) return [0, 0, 0];
    const ex = explodedView ? 1 : 0;
    // Special case: Force sensor tracks handle extension in Trolley/Backpack mode
    if (id === 'force') {
      const handleExtendOffset = productMode === 'trolley' ? 0.0 : -0.44;
      return [
        spec.position3D[0] + spec.explodeOffset3D[0] * ex,
        spec.position3D[1] + handleExtendOffset + spec.explodeOffset3D[1] * ex,
        spec.position3D[2] + spec.explodeOffset3D[2] * ex,
      ];
    }
    return [
      spec.position3D[0] + spec.explodeOffset3D[0] * ex,
      spec.position3D[1] + spec.explodeOffset3D[1] * ex,
      spec.position3D[2] + spec.explodeOffset3D[2] * ex,
    ];
  };

  const espPos = getCompPos('esp32');
  const selectedSpec = HARDWARE_CATALOG.find(
    (c) => c.id === selectedComponentId
  );
  const selectedPos = selectedComponentId
    ? getCompPos(selectedComponentId)
    : null;

  const obstacleDistM = Math.min(
    2.4,
    Math.max(0.38, inputs.obstacleDistanceCm / 100 + 0.25)
  );

  return (
    <group>
      <group ref={rootRef} position={[0, 0, 0]}>
        {/* 1. MOLDED BLACK POLYMER BOTTOM BASEPLATE & FRAME (Matches Bottom & Front Views) */}
        <group ref={baseTubRef} position={[0, 0.095, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.51, 0.095, 0.34]} />
            <meshStandardMaterial
              color="#11161F"
              roughness={0.55}
              metalness={0.25}
            />
          </mesh>
          {/* Underbody Structural Ribs & Dual Front Caster/Skid Bumper Feet */}
          {[-0.18, 0.18].map((x) => (
            <mesh key={`foot-${x}`} position={[x, -0.052, 0.12]} castShadow>
              <cylinderGeometry args={[0.028, 0.032, 0.04, 16]} />
              <meshStandardMaterial color="#090C10" roughness={0.85} />
            </mesh>
          ))}
          {[-0.14, 0, 0.14].map((x) => (
            <mesh key={`rib-${x}`} position={[x, -0.048, -0.02]}>
              <boxGeometry args={[0.04, 0.015, 0.28]} />
              <meshStandardMaterial color="#1E293B" roughness={0.6} />
            </mesh>
          ))}
        </group>

        {/* 2. MAIN REAR BACKPACK COMPARTMENT (Black Textured Fabric) */}
        <mesh
          geometry={rearShellGeom}
          position={[0, 0.51, -0.04]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={fabricTex}
            color="#1B212C"
            roughness={0.88}
            metalness={0.05}
            transparent={explodedView}
            opacity={explodedView ? 0.28 : 1}
          />
        </mesh>

        {/* Top Padded Webbing Grab Handle (just ahead of silver rails) */}
        <mesh position={[0, 0.915, -0.03]} rotation={[0.15, 0, 0]} castShadow>
          <torusGeometry args={[0.085, 0.015, 10, 24, Math.PI]} />
          <meshStandardMaterial color="#111827" roughness={0.85} />
        </mesh>

        {/* 3. MIDDLE COMPARTMENT + COBALT BLUE CURVED TRIM PIPING */}
        <group ref={midCompRef} position={[0, 0.49, 0.1]}>
          <mesh geometry={midCompartmentGeom} castShadow receiveShadow>
            <meshStandardMaterial
              map={fabricTex}
              color="#161C26"
              roughness={0.86}
              transparent={explodedView}
              opacity={explodedView ? 0.32 : 1}
            />
          </mesh>
          {/* Prominent Royal Blue Curved Piping Strips (exact match to photo) */}
          <mesh geometry={blueMidArchGeom} position={[0, 0.01, -0.075]}>
            <meshStandardMaterial
              color="#2563EB"
              roughness={0.45}
              metalness={0.15}
            />
          </mesh>
          {/* Top Metallic Twin Zippers */}
          {[-0.025, 0.025].map((x, idx) => (
            <mesh key={idx} position={[x, 0.37, 0.01]} castShadow>
              <boxGeometry args={[0.018, 0.028, 0.018]} />
              <meshStandardMaterial
                color="#94A3B8"
                metalness={0.9}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>

        {/* 4. LOWER FRONT POCKET + BLUE ARCH TRIM + AIRWALK LOGO */}
        <group ref={frontPocketRef} position={[0, 0.305, 0.19]}>
          <mesh geometry={lowerPocketGeom} castShadow>
            <meshStandardMaterial
              map={fabricTex}
              color="#141923"
              roughness={0.86}
              transparent={explodedView}
              opacity={explodedView ? 0.45 : 1}
            />
          </mesh>
          {/* Blue Arch Trim around Lower Pocket */}
          <mesh geometry={bluePocketArchGeom} position={[0, 0.005, 0.004]}>
            <meshStandardMaterial color="#2563EB" roughness={0.45} />
          </mesh>
          {/* AirWalk Branding Panel */}
          <mesh position={[0, -0.01, 0.049]}>
            <planeGeometry args={[0.27, 0.2]} />
            <meshStandardMaterial map={logoTex} roughness={0.8} />
          </mesh>
          {/* Side Zipper Pulls on Lower Pocket */}
          {[-0.175, 0.175].map((x) => (
            <mesh key={x} position={[x, 0.03, 0.01]}>
              <boxGeometry args={[0.014, 0.026, 0.014]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.85} />
            </mesh>
          ))}
        </group>

        {/* 5. LEFT & RIGHT SIDE MESH POCKETS + COMPRESSION STRAPS + BLUE ACCENTS */}
        {([-1, 1] as const).map((side) => (
          <group key={`side-${side}`} position={[side * 0.255, 0, 0]}>
            {/* Lower Black Diamond-Mesh Elastic Side Pocket */}
            <mesh position={[0, 0.3, 0.01]} castShadow>
              <boxGeometry args={[0.045, 0.23, 0.19]} />
              <meshStandardMaterial
                map={meshTex}
                color="#121720"
                roughness={0.9}
                transparent={explodedView}
                opacity={explodedView ? 0.5 : 1}
              />
            </mesh>
            {/* Upper Side Compression Strap & Quick-Release Buckle */}
            <mesh position={[side * 0.005, 0.54, 0.0]} castShadow>
              <boxGeometry args={[0.025, 0.035, 0.23]} />
              <meshStandardMaterial color="#0F172A" roughness={0.7} />
            </mesh>
            <mesh position={[side * 0.018, 0.54, 0.03]}>
              <boxGeometry args={[0.018, 0.045, 0.05]} />
              <meshStandardMaterial color="#334155" roughness={0.4} />
            </mesh>
            {/* Vertical Blue Piping Accent on Side */}
            <mesh position={[side * 0.006, 0.45, 0.11]}>
              <boxGeometry args={[0.014, 0.44, 0.018]} />
              <meshStandardMaterial color="#2563EB" roughness={0.45} />
            </mesh>
          </group>
        ))}

        {/* 6. REAR 3-PAD MESH LUMBAR + S-CURVED SHOULDER STRAPS WITH BLUE ACCENTS */}
        <group ref={strapsRef} position={[0, 0.49, -0.15]}>
          {/* Breathable 3-Zone Back Cushion Pads */}
          {[-0.11, 0.11].map((x) => (
            <mesh key={`upad-${x}`} position={[x, 0.14, 0.005]} castShadow>
              <boxGeometry args={[0.16, 0.32, 0.028]} />
              <meshStandardMaterial map={meshTex} color="#151B24" roughness={0.9} />
            </mesh>
          ))}
          <mesh position={[0, -0.18, 0.005]} castShadow>
            <boxGeometry args={[0.38, 0.2, 0.032]} />
            <meshStandardMaterial map={meshTex} color="#151B24" roughness={0.9} />
          </mesh>

          {/* Twin S-Curved Padded Shoulder Straps */}
          {([-1, 1] as const).map((side) => (
            <group key={`strap-${side}`} position={[side * 0.145, 0.03, -0.025]}>
              <mesh rotation={[0.06, 0, side * -0.06]} castShadow>
                <boxGeometry args={[0.082, 0.54, 0.028]} />
                <meshStandardMaterial
                  map={fabricTex}
                  color="#131822"
                  roughness={0.85}
                />
              </mesh>
              {/* Blue Edge Piping along Shoulder Strap (matching Rear View) */}
              <mesh
                position={[side * 0.038, 0.02, -0.004]}
                rotation={[0.06, 0, side * -0.06]}
              >
                <boxGeometry args={[0.012, 0.46, 0.024]} />
                <meshStandardMaterial color="#2563EB" roughness={0.45} />
              </mesh>
            </group>
          ))}

          {/* Horizontal Chest / Sternum Strap */}
          <mesh position={[0, 0.06, -0.042]}>
            <boxGeometry args={[0.28, 0.026, 0.014]} />
            <meshStandardMaterial color="#0F172A" roughness={0.7} />
          </mesh>
        </group>

        {/* 7. SILVER RETRACTABLE TROLLEY HANDLE & SUPPORT RAILS */}
        <group ref={handleRef} position={[0, 0.7, -0.13]}>
          {/* Twin Brushed Silver Aluminum Telescopic Rails */}
          {[-0.105, 0.105].map((x) => (
            <mesh key={`rail-${x}`} position={[x, 0.28, 0]} castShadow>
              <boxGeometry args={[0.026, 0.54, 0.02]} />
              <meshStandardMaterial
                color="#D1D5DB"
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>
          ))}
          {/* Ergonomic Matte-Black Handle Grip + Force Sensor */}
          <group
            position={[0, 0.56, 0]}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              selectComponent('force');
            }}
          >
            <mesh castShadow>
              <boxGeometry args={[0.26, 0.042, 0.038]} />
              <meshStandardMaterial
                color={
                  selectedComponentId === 'force'
                    ? '#06B6D4'
                    : safety.handleNeutral
                      ? '#111827'
                      : '#0E7490'
                }
                emissive={
                  selectedComponentId === 'force'
                    ? '#06B6D4'
                    : safety.handleNeutral
                      ? '#000000'
                      : '#06B6D4'
                }
                emissiveIntensity={0.45}
                roughness={0.45}
              />
            </mesh>
            {/* Silver Corner Elbows */}
            {[-0.108, 0.108].map((x) => (
              <mesh key={`cap-${x}`} position={[x, -0.008, 0]}>
                <boxGeometry args={[0.036, 0.048, 0.032]} />
                <meshStandardMaterial
                  color="#94A3B8"
                  metalness={0.88}
                  roughness={0.22}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* 8. RECESSED LEFT & RIGHT REAR WHEELS (5-TWIN-SPOKE SILVER RIMS) + MOTOR HOUSINGS */}
        {([-1, 1] as const).map((side) => {
          const isLeft = side === -1;
          const wheelAngle = isLeft
            ? pose.leftWheelAngleRad
            : pose.rightWheelAngleRad;
          const xBase = side * 0.265 + (explodedView ? side * 0.22 : 0);
          const pwmVal = isLeft
            ? motors.actualPwmLeft
            : motors.actualPwmRight;
          const isMotorsSelected = selectedComponentId === 'motors';

          return (
            <group key={`wheel-${side}`} position={[xBase, 0.13, -0.09]}>
              {/* Inboard DC Geared Motor Housing */}
              <mesh
                position={[-side * 0.06, 0, 0]}
                rotation={[0, 0, Math.PI / 2]}
                onClick={(e) => {
                  if (!interactive) return;
                  e.stopPropagation();
                  selectComponent('motors');
                }}
              >
                <cylinderGeometry args={[0.048, 0.048, 0.11, 18]} />
                <meshStandardMaterial
                  color={isMotorsSelected ? '#22D3EE' : '#64748B'}
                  metalness={0.85}
                  roughness={0.28}
                  emissive={isMotorsSelected ? '#06B6D4' : '#000000'}
                  emissiveIntensity={0.6}
                />
              </mesh>

              {/* Rotating Wheel Assembly */}
              <group rotation={[wheelAngle, 0, Math.PI / 2]}>
                {/* Black Rubber Treaded Tire */}
                <mesh castShadow>
                  <cylinderGeometry args={[0.125, 0.125, 0.064, 32]} />
                  <meshStandardMaterial color="#0A0D14" roughness={0.92} />
                </mesh>
                {/* Dark Inner Barrel */}
                <mesh>
                  <cylinderGeometry args={[0.095, 0.095, 0.067, 24]} />
                  <meshStandardMaterial color="#1E293B" roughness={0.5} />
                </mesh>
                {/* Silver Outer Rim Ring */}
                <mesh position={[0, side * 0.032, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.088, 0.008, 10, 24]} />
                  <meshStandardMaterial
                    color="#E2E8F0"
                    metalness={0.92}
                    roughness={0.18}
                  />
                </mesh>
                {/* 5-Spoke Silver Alloy Rim Pattern (matching Side View in photo) */}
                {[0, 1, 2, 3, 4].map((spokeIdx) => {
                  const angle = (spokeIdx * Math.PI * 2) / 5;
                  return (
                    <mesh
                      key={spokeIdx}
                      position={[
                        Math.cos(angle) * 0.045,
                        side * 0.032,
                        Math.sin(angle) * 0.045,
                      ]}
                      rotation={[0, -angle, 0]}
                    >
                      <boxGeometry args={[0.085, 0.008, 0.016]} />
                      <meshStandardMaterial
                        color={
                          pwmVal !== 0
                            ? isLeft
                              ? '#38BDF8'
                              : '#60A5FA'
                            : '#CBD5E1'
                        }
                        metalness={0.88}
                        roughness={0.2}
                      />
                    </mesh>
                  );
                })}
                {/* Center Silver Hub Cap */}
                <mesh position={[0, side * 0.033, 0]}>
                  <cylinderGeometry args={[0.022, 0.022, 0.01, 16]} />
                  <meshStandardMaterial
                    color="#F1F5F9"
                    metalness={0.9}
                    roughness={0.18}
                  />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* 9. LIVE CENTERED UPPER-FRONT OLED DISPLAY */}
        <FrontOledDisplay
          position={getCompPos('oled')}
          highlighted={selectedComponentId === 'oled'}
          onSelect={() => interactive && selectComponent('oled')}
        />

        {/* 10. CENTERED RED EMERGENCY STOP BUTTON WITH YELLOW COLLAR */}
        <group
          position={getCompPos('estop')}
          rotation={[Math.PI / 2, 0, 0]}
          onClick={(e) => {
            if (!interactive) return;
            e.stopPropagation();
            if (safety.eStopLatched) {
              resetEStop();
            } else {
              triggerEStop();
            }
            selectComponent('estop');
          }}
        >
          {/* Yellow Safety Collar */}
          <mesh>
            <cylinderGeometry args={[0.038, 0.042, 0.016, 24]} />
            <meshStandardMaterial color="#FACC15" roughness={0.35} />
          </mesh>
          {/* Red Mushroom Cap */}
          <mesh position={[0, safety.eStopLatched ? 0.01 : 0.022, 0]}>
            <cylinderGeometry args={[0.03, 0.024, 0.028, 24]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive="#DC2626"
              emissiveIntensity={safety.eStopLatched ? 0.85 : 0.25}
              roughness={0.3}
            />
          </mesh>
        </group>

        {/* 11. FRONT BOTTOM BASEPLATE ULTRASONIC / ToF SENSOR BEZEL */}
        <group
          position={getCompPos('tof')}
          onClick={(e) => {
            if (!interactive) return;
            e.stopPropagation();
            selectComponent('tof');
          }}
        >
          <mesh>
            <boxGeometry args={[0.11, 0.036, 0.025]} />
            <meshStandardMaterial
              color={selectedComponentId === 'tof' ? '#06B6D4' : '#0B0F17'}
              metalness={0.5}
              roughness={0.3}
            />
          </mesh>
          {[-0.025, 0.025].map((x) => (
            <mesh key={x} position={[x, 0, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.011, 0.011, 0.01, 16]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
          {/* Forward ToF Detection Cone */}
          <mesh
            position={[0, 0, (config.obstacleThresholdCm / 100) * 0.5 + 0.04]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <coneGeometry
              args={[0.2, config.obstacleThresholdCm / 100, 20, 1, true]}
            />
            <meshBasicMaterial
              color={safety.obstacleStopActive ? '#EF4444' : '#06B6D4'}
              transparent
              opacity={0.15}
              wireframe
            />
          </mesh>
        </group>

        {/* 12. INTERNAL ELECTRONICS MODULES (Visible in Exploded View or Component Selection) */}
        {(
          [
            { id: 'esp32', size: [0.13, 0.075, 0.022], color: '#0284C7' },
            { id: 'loadcell', size: [0.3, 0.022, 0.14], color: '#94A3B8' },
            { id: 'hx711', size: [0.08, 0.045, 0.018], color: '#16A34A' },
            { id: 'mpu6050', size: [0.065, 0.045, 0.018], color: '#2563EB' },
            { id: 'driver', size: [0.14, 0.08, 0.035], color: '#DC2626' },
            { id: 'battery', size: [0.22, 0.095, 0.11], color: '#0EA5E9' },
            { id: 'ble', size: [0.055, 0.055, 0.018], color: '#6366F1' },
            { id: 'gsm', size: [0.08, 0.06, 0.022], color: '#B91C1C' },
            { id: 'gps', size: [0.07, 0.026, 0.07], color: '#15803D' },
          ] as Array<{
            id: HardwareComponentId;
            size: [number, number, number];
            color: string;
          }>
        ).map((item) => {
          const isSelected = selectedComponentId === item.id;
          const pos = getCompPos(item.id);
          return (
            <mesh
              key={item.id}
              position={pos}
              onClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                selectComponent(item.id);
              }}
            >
              <boxGeometry args={item.size} />
              <meshStandardMaterial
                color={isSelected ? '#22D3EE' : item.color}
                emissive={isSelected ? '#06B6D4' : '#000000'}
                emissiveIntensity={isSelected ? 0.85 : 0.1}
                metalness={0.45}
                roughness={0.35}
              />
            </mesh>
          );
        })}

        {/* Animated Data-Flow Link from Selected Component to ESP32 */}
        {selectedPos && selectedComponentId !== 'esp32' && (
          <Line
            points={[selectedPos, espPos]}
            color="#22D3EE"
            lineWidth={2.5}
            dashed
            dashSize={0.07}
            gapSize={0.035}
          />
        )}

        {/* Clickable Hotspot Tags */}
        {interactive &&
          showHotspots &&
          HARDWARE_CATALOG.filter(
            (c) =>
              explodedView ||
              !c.requiresExplodedView ||
              selectedComponentId === c.id
          ).map((spec) => {
            const pos = getCompPos(spec.id);
            const active = selectedComponentId === spec.id;
            return (
              <Html
                key={spec.id}
                position={[pos[0], pos[1] + 0.055, pos[2]]}
                center
                distanceFactor={3.4}
              >
                <button
                  type="button"
                  onClick={() => selectComponent(spec.id)}
                  className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold shadow transition ${
                    active
                      ? 'scale-110 border-cyan-300 bg-cyan-500 text-slate-950'
                      : 'border-cyan-500/50 bg-[#0B0F14]/90 text-cyan-200 hover:bg-cyan-500/30'
                  }`}
                >
                  {spec.shortName}
                </button>
              </Html>
            );
          })}
      </group>

      {/* Movable Virtual Obstacle Ahead (+Z Forward) */}
      <mesh position={[0, 0.22, obstacleDistM]} castShadow>
        <boxGeometry args={[0.56, 0.44, 0.14]} />
        <meshStandardMaterial
          color={safety.obstacleStopActive ? '#EF4444' : '#334155'}
          emissive={safety.obstacleStopActive ? '#991B1B' : '#000000'}
          roughness={0.6}
        />
      </mesh>

      {/* Selected Component Callout Card */}
      {interactive && selectedSpec && selectedPos && (
        <Html
          position={[selectedPos[0], selectedPos[1] + 0.18, selectedPos[2]]}
          center
        >
          <div className="pointer-events-none w-56 rounded-lg border border-cyan-400/60 bg-[#0B0F14]/95 p-2.5 text-left shadow-xl">
            <div className="font-mono text-[10px] uppercase text-cyan-400">
              {selectedSpec.esp32Connection}
            </div>
            <div className="text-xs font-bold text-white">
              {selectedSpec.name}
            </div>
            <div className="mt-1 text-[10px] text-slate-300">
              {selectedSpec.dataFlowLabel}
            </div>
          </div>
        </Html>
      )}
    </group>
  );
};

export const AirWalk3DCanvas: React.FC<{
  interactive?: boolean;
  autoRotate?: boolean;
  heightClass?: string;
}> = ({
  interactive = true,
  autoRotate = false,
  heightClass = 'h-[540px]',
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden rounded-xl border border-gray-800 bg-[#070A0E]`}
    >
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Loading 3D AirWalk Model...
          </div>
        }
      >
        <Canvas shadows camera={{ position: [1.55, 1.05, 1.85], fov: 40 }}>
          <color attach="background" args={['#090D14']} />
          <ambientLight intensity={0.75} />
          <directionalLight
            position={[3.5, 6, 4.5]}
            intensity={1.45}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <directionalLight
            position={[-3, 3, -3]}
            intensity={0.65}
            color="#93C5FD"
          />
          <pointLight position={[0, 1.4, 2.2]} intensity={0.5} color="#FFFFFF" />

          <Grid
            args={[14, 14]}
            cellSize={0.4}
            cellColor="#1E293B"
            sectionSize={2}
            sectionColor="#334155"
            fadeDistance={10}
            position={[0, 0.001, 0]}
          />
          <ContactShadows
            position={[0, 0.002, 0]}
            opacity={0.6}
            scale={6}
            blur={2}
          />

          <AirWalkAssembly interactive={interactive} />
          <CameraRig controlsRef={controlsRef} />
          <OrbitControls
            ref={controlsRef}
            enablePan
            enableZoom
            autoRotate={autoRotate}
            autoRotateSpeed={1.1}
            minDistance={1.0}
            maxDistance={6.0}
          />
        </Canvas>
      </Suspense>
    </div>
  );
};
