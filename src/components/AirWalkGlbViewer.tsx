import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Grid,
  Html,
  Line,
  OrbitControls,
  useGLTF,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { HARDWARE_CATALOG } from '../engine/hardwareCatalog';
import type { CameraPreset, HardwareComponentId } from '../engine/types';
import { useSimulationStore } from '../store/useSimulationStore';

export class GlbErrorBoundary extends Component<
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

export interface GlbInspectionReport {
  fileName: string;
  meshCount: number;
  meshNames: string[];
  vertexCount: number;
  materialNames: string[];
  hasSeparateWheels: boolean;
  hasSeparateHandle: boolean;
  hasSeparateOled: boolean;
  isCombinedMesh: boolean;
}

/** Full 360-degree bright daylight studio PMREM environment (100% local, zero network calls) */
const BrightStudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#EEF3F9');

    const panelMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
    const softMat = new THREE.MeshBasicMaterial({ color: '#F1F5F9' });

    // Overhead studio softbox ceiling
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), panelMat);
    ceiling.position.set(0, 7, 0);
    ceiling.rotation.x = Math.PI / 2;
    envScene.add(ceiling);

    // 4-sided studio bounce walls so black fabric & metallic handles catch reflections from every angle
    const walls: Array<{ pos: [number, number, number]; rotY: number }> = [
      { pos: [0, 3, 9], rotY: Math.PI },
      { pos: [0, 3, -9], rotY: 0 },
      { pos: [9, 3, 0], rotY: -Math.PI / 2 },
      { pos: [-9, 3, 0], rotY: Math.PI / 2 },
    ];
    walls.forEach((w) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(20, 12), softMat);
      m.position.set(...w.pos);
      m.rotation.y = w.rotY;
      envScene.add(m);
    });

    const envRT = pmrem.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;

    return () => {
      scene.environment = null;
      envRT.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
};

/** Bright light-grey / soft-white polished tiled showroom floor texture */
function createShowroomTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#EEF2F6';
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(3, 3, 250, 250);
    ctx.fillRect(259, 259, 250, 250);

    ctx.fillStyle = '#E8EEF5';
    ctx.fillRect(259, 3, 250, 250);
    ctx.fillRect(3, 259, 250, 250);

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 512, 512);
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 512);
    ctx.moveTo(0, 256);
    ctx.lineTo(512, 256);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  tex.anisotropy = 8;
  return tex;
}

/** Three-quarter front camera default (facing +Z front of backpack + stationary obstacle ahead) */
const CAMERA_OFFSETS: Record<
  Exclude<CameraPreset, 'component'>,
  { offset: [number, number, number]; targetY: number }
> = {
  iso: { offset: [1.55, 1.25, 2.25], targetY: 0.62 },
  front: { offset: [0, 0.82, 2.45], targetY: 0.62 },
  rear: { offset: [0, 1.0, -2.45], targetY: 0.62 },
  left: { offset: [2.45, 0.85, 0], targetY: 0.62 },
  right: { offset: [-2.45, 0.85, 0], targetY: 0.62 },
  top: { offset: [0, 2.85, 0.45], targetY: 0.55 },
  bottom: { offset: [0, 0.32, 2.1], targetY: 0.25 },
};

/** Independent CameraRig tracking BackpackRoot without moving WorldScene */
const FollowCameraRig: React.FC<{
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}> = ({ controlsRef }) => {
  const cameraPreset = useSimulationStore((s) => s.cameraPreset);
  const selectedComponentId = useSimulationStore((s) => s.selectedComponentId);
  const { camera } = useThree();

  const isPresetAnimating = useRef(false);
  const goalOffset = useRef(new THREE.Vector3(1.55, 1.25, 2.25));
  const goalTargetY = useRef(0.62);
  const prevPose = useRef({ x: 0, z: 0 });
  const initialized = useRef(false);

  useEffect(() => {
    const pose = useSimulationStore.getState().pose;
    if (!initialized.current) {
      prevPose.current = { x: pose.xM, z: pose.zM };
      initialized.current = true;
    }

    if (cameraPreset === 'component' && selectedComponentId) {
      const spec = HARDWARE_CATALOG.find((c) => c.id === selectedComponentId);
      if (spec) {
        goalOffset.current.set(
          spec.focusCameraPos[0],
          Math.max(0.35, spec.focusCameraPos[1]),
          spec.focusCameraPos[2]
        );
        goalTargetY.current = spec.position3D[1];
        isPresetAnimating.current = true;
      }
    } else if (cameraPreset !== 'component') {
      const p = CAMERA_OFFSETS[cameraPreset];
      goalOffset.current.set(...p.offset);
      goalTargetY.current = p.targetY;
      isPresetAnimating.current = true;
    }
  }, [cameraPreset, selectedComponentId]);

  useFrame((_, delta) => {
    const pose = useSimulationStore.getState().pose;

    // Track BackpackRoot displacement smoothly while keeping OrbitControls free
    const dx = pose.xM - prevPose.current.x;
    const dz = pose.zM - prevPose.current.z;
    prevPose.current.x = pose.xM;
    prevPose.current.z = pose.zM;

    if (Math.abs(dx) > 1e-6 || Math.abs(dz) > 1e-6) {
      camera.position.x += dx;
      camera.position.z += dz;
      if (controlsRef.current) {
        controlsRef.current.target.x += dx;
        controlsRef.current.target.z += dz;
      }
    }

    if (isPresetAnimating.current && controlsRef.current) {
      const targetPos = new THREE.Vector3(
        pose.xM + goalOffset.current.x,
        goalOffset.current.y,
        pose.zM + goalOffset.current.z
      );
      const targetLook = new THREE.Vector3(
        pose.xM,
        goalTargetY.current,
        pose.zM
      );
      const step = 1 - Math.exp(-5.5 * delta);
      camera.position.lerp(targetPos, step);
      controlsRef.current.target.lerp(targetLook, step);
      if (camera.position.distanceTo(targetPos) < 0.03) {
        isPresetAnimating.current = false;
      }
    }

    // Prevent camera from clipping below the floor
    if (camera.position.y < 0.2) {
      camera.position.y = 0.2;
    }

    controlsRef.current?.update();
  });

  return null;
};

interface ShowroomSceneProps {
  modelUrl:
    | '/models/textured_articulated.glb'
    | '/models/textured.glb'
    | '/models/highres.glb';
  interactive?: boolean;
  onInspected?: (report: GlbInspectionReport) => void;
}

const ShowroomScene: React.FC<ShowroomSceneProps> = ({
  modelUrl,
  interactive = true,
  onInspected,
}) => {
  const gltf = useGLTF(modelUrl);

  const config = useSimulationStore((s) => s.config);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const pose = useSimulationStore((s) => s.pose);
  const productMode = useSimulationStore((s) => s.productMode);
  const obstacleWorldPos = useSimulationStore((s) => s.obstacleWorldPos);
  const showHotspots = useSimulationStore((s) => s.showHotspots);
  const selectedComponentId = useSimulationStore((s) => s.selectedComponentId);
  const selectComponent = useSimulationStore((s) => s.selectComponent);

  // ONLY BackpackRoot moves in world coordinates!
  const backpackRootRef = useRef<THREE.Group>(null);
  const fallTiltRef = useRef<THREE.Group>(null);
  const handleObjRef = useRef<THREE.Object3D | null>(null);
  const trolleyAnimRef = useRef(productMode === 'trolley' ? 1 : 0);
  const trailPointsRef = useRef<[number, number, number][]>([[0, 0.012, 0]]);
  const [trailPoints, setTrailPoints] = React.useState<
    [number, number, number][]
  >([[0, 0.012, 0]]);

  const tileTex = useMemo(() => createShowroomTileTexture(), []);

  // Clone & brighten PBR material reflectance on uploaded GLB without changing black/blue colors
  const { normalizedScene, report, modelBounds, handleNode } = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const meshNames: string[] = [];
    const materialSet = new Set<string>();
    let vertexCount = 0;
    let foundHandle: THREE.Object3D | null = null;

    clone.traverse((obj) => {
      if (obj.name === 'Telescopic_Handle') {
        foundHandle = obj;
      }
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
        meshNames.push(obj.name || 'UnnamedMesh');
        const posAttr = obj.geometry?.attributes?.position;
        if (posAttr) vertexCount += posAttr.count;

        const mats = Array.isArray(obj.material)
          ? obj.material
          : [obj.material];
        mats.forEach((m) => {
          if (!m) return;
          materialSet.add(m.name || m.type);
          if (m instanceof THREE.MeshStandardMaterial) {
            m.envMapIntensity = 1.75;
            m.needsUpdate = true;
          }
          if (modelUrl.includes('highres') && obj.geometry) {
            obj.geometry.computeVertexNormals();
          }
        });
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const uniformScale = 1.35 / maxDim;

    clone.scale.setScalar(uniformScale);
    clone.position.set(
      -center.x * uniformScale,
      -box.min.y * uniformScale,
      -center.z * uniformScale
    );

    const scaledBox = new THREE.Box3().setFromObject(clone);
    const scaledSize = new THREE.Vector3();
    scaledBox.getSize(scaledSize);

    const joinedNames = meshNames.join(' ').toLowerCase();
    const inspectionReport: GlbInspectionReport = {
      fileName: modelUrl.split('/').pop() ?? 'textured.glb',
      meshCount: meshNames.length,
      meshNames,
      vertexCount,
      materialNames: Array.from(materialSet),
      hasSeparateWheels: meshNames.length > 1 && joinedNames.includes('wheel'),
      hasSeparateHandle:
        meshNames.length > 1 && joinedNames.includes('handle'),
      hasSeparateOled: meshNames.length > 1 && joinedNames.includes('oled'),
      isCombinedMesh: meshNames.length <= 1,
    };

    return {
      normalizedScene: clone,
      report: inspectionReport,
      modelBounds: scaledSize,
      handleNode: foundHandle,
    };
  }, [gltf.scene, modelUrl]);

  useEffect(() => {
    handleObjRef.current = handleNode;
    onInspected?.(report);
  }, [handleNode, report, onInspected]);

  useEffect(() => {
    if (
      Math.abs(pose.xM) < 0.001 &&
      Math.abs(pose.zM) < 0.001 &&
      Math.abs(pose.headingRad) < 0.001
    ) {
      const origin: [number, number, number] = [0, 0.012, 0];
      trailPointsRef.current = [origin];
      setTrailPoints([origin]);
    }
  }, [pose.xM, pose.zM, pose.headingRad]);

  // Move ONLY BackpackRoot via delta-time simulation pose
  useFrame((_, delta) => {
    const live = useSimulationStore.getState();
    const livePose = live.pose;

    if (backpackRootRef.current) {
      backpackRootRef.current.position.set(livePose.xM, 0, livePose.zM);
      backpackRootRef.current.rotation.y = livePose.headingRad;
    }

    if (fallTiltRef.current) {
      const fallRad = (live.inputs.imuTiltDeg * Math.PI) / 180;
      const nextZ = THREE.MathUtils.damp(
        fallTiltRef.current.rotation.z,
        fallRad,
        7,
        delta
      );
      fallTiltRef.current.rotation.z = nextZ;
      // Keep fallen backpack resting cleanly on the floor surface
      fallTiltRef.current.position.y = Math.sin(Math.abs(nextZ)) * 0.34;
    }

    // Smoothly retract/extend Telescopic_Handle between Backpack Mode (0) and Trolley Mode (1)
    const targetTrolley = live.productMode === 'trolley' ? 1 : 0;
    trolleyAnimRef.current = THREE.MathUtils.damp(
      trolleyAnimRef.current,
      targetTrolley,
      6.5,
      delta
    );
    if (handleObjRef.current) {
      const t = trolleyAnimRef.current;
      // Inside AirWalk_Root (+90 deg X rotated), local +Z retracts downward into the bag spine
      handleObjRef.current.position.z = (1 - t) * 0.34;
      handleObjRef.current.position.y = -(1 - t) * 0.04;
      handleObjRef.current.visible = t > 0.06;
    }

    const lastPt = trailPointsRef.current[trailPointsRef.current.length - 1];
    const distMoved = Math.hypot(
      livePose.xM - lastPt[0],
      livePose.zM - lastPt[2]
    );
    if (distMoved >= 0.08) {
      const nextPts = [
        ...trailPointsRef.current,
        [livePose.xM, 0.012, livePose.zM] as [number, number, number],
      ].slice(-240);
      trailPointsRef.current = nextPts;
      setTrailPoints(nextPts);
    }
  });

  const getScaledSpot = (id: HardwareComponentId): [number, number, number] => {
    const h = modelBounds.y || 1.35;
    const w = modelBounds.x || 0.85;
    const d = modelBounds.z || 0.8;
    switch (id) {
      case 'oled':
        return [0, h * 0.6, d * 0.38];
      case 'estop':
        return [0, h * 0.44, d * 0.41];
      case 'force':
        return [0, h * 0.94, -d * 0.12];
      case 'tof':
        return [0, h * 0.08, d * 0.44];
      case 'motors':
        return [w * 0.42, h * 0.14, -d * 0.12];
      case 'loadcell':
        return [0, h * 0.09, 0];
      case 'esp32':
        return [0, h * 0.54, 0];
      case 'hx711':
        return [-w * 0.2, h * 0.18, 0];
      case 'mpu6050':
        return [w * 0.18, h * 0.48, 0];
      case 'driver':
        return [0, h * 0.22, -d * 0.15];
      case 'battery':
        return [0, h * 0.22, d * 0.12];
      case 'ble':
        return [w * 0.16, h * 0.66, 0];
      case 'gsm':
        return [w * 0.22, h * 0.56, d * 0.08];
      case 'gps':
        return [0, h * 0.78, 0];
    }
  };

  return (
    <>
      {/* ================================================================== */}
      {/* 1. STATIONARY WORLD SCENE (NEVER TRANSLATES OR ROTATES)            */}
      {/* ================================================================== */}
      <group name="WorldScene">
        <BrightStudioEnvironment />

        {/* Bright Natural Daylight + Multi-Directional Fill Lighting */}
        <hemisphereLight args={['#FFFFFF', '#E2E8F0', 1.75]} />
        <ambientLight color="#FFFFFF" intensity={0.95} />
        <directionalLight
          position={[5, 9, 6]}
          intensity={2.4}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-14}
          shadow-camera-right={14}
          shadow-camera-top={14}
          shadow-camera-bottom={-14}
          shadow-bias={-0.0003}
        />
        {/* Front-Left Fill Light (illuminates black front pockets, zippers, blue trim, OLED) */}
        <directionalLight
          position={[-4, 4, 6]}
          intensity={1.65}
          color="#FFFFFF"
        />
        {/* Rear Fill Light (illuminates shoulder straps, back mesh & silver trolley rails) */}
        <directionalLight
          position={[-5, 5, -6]}
          intensity={1.45}
          color="#F0F9FF"
        />
        {/* Side Rim Fill Light */}
        <directionalLight
          position={[6, 3.5, -2]}
          intensity={1.25}
          color="#FFFFFF"
        />

        {/* Bright Polished Light-Grey Tiled Showroom Floor */}
        <mesh
          name="Floor"
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial
            map={tileTex}
            color="#F8FAFC"
            roughness={0.38}
            metalness={0.05}
            envMapIntensity={0.85}
          />
        </mesh>

        {/* Crisp Architectural Floor Grid Reference */}
        <Grid
          args={[60, 60]}
          cellSize={0.5}
          cellThickness={0.55}
          cellColor="#CBD5E1"
          sectionSize={2}
          sectionThickness={1.1}
          sectionColor="#94A3B8"
          fadeDistance={28}
          position={[0, 0.003, 0]}
        />

        {/* Stationary Showroom Origin Pad & Distance Lane Markers */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
          <ringGeometry args={[0.52, 0.58, 32]} />
          <meshBasicMaterial color="#0284C7" transparent opacity={0.45} />
        </mesh>
        {[1, 2, 3, 4].map((meter) => (
          <mesh
            key={`tick-${meter}`}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.004, meter]}
          >
            <planeGeometry args={[1.1, 0.035]} />
            <meshBasicMaterial color="#94A3B8" transparent opacity={0.55} />
          </mesh>
        ))}

        {/* Stationary Showroom Reference Pillars (World-Fixed Visual Landmarks) */}
        {[
          [-3.2, 0, 2.5],
          [3.2, 0, 2.5],
          [-3.2, 0, 7.5],
          [3.2, 0, 7.5],
          [-3.2, 0, -2.5],
          [3.2, 0, -2.5],
        ].map(([px, py, pz], idx) => (
          <group key={`pillar-${idx}`} name="ReferenceObject" position={[px, py, pz]}>
            <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.14, 0.16, 1.8, 20]} />
              <meshStandardMaterial
                color="#CBD5E1"
                roughness={0.4}
                metalness={0.2}
              />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.24, 0.26, 0.1, 20]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.5} />
            </mesh>
          </group>
        ))}

        {/* Stationary Striped Safety Cone Obstacle (Fixed in World Coordinates) */}
        <group
          name="StationaryObstacle"
          position={[obstacleWorldPos.xM, 0, obstacleWorldPos.zM]}
        >
          {/* Heavy Rubber Base */}
          <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.46, 0.05, 0.46]} />
            <meshStandardMaterial color="#1E293B" roughness={0.8} />
          </mesh>
          {/* Safety Orange Tapered Cone */}
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.18, 0.58, 24]} />
            <meshStandardMaterial
              color={safety.obstacleStopActive ? '#DC2626' : '#F97316'}
              emissive={safety.obstacleStopActive ? '#991B1B' : '#000000'}
              roughness={0.38}
            />
          </mesh>
          {/* White Reflective Collar Bands */}
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.088, 0.112, 0.1, 24]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.24, 0]}>
            <cylinderGeometry args={[0.132, 0.155, 0.09, 24]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
          </mesh>
          {/* Floor Hazard Ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
            <ringGeometry args={[0.46, 0.54, 32]} />
            <meshBasicMaterial
              color={safety.obstacleStopActive ? '#EF4444' : '#F97316'}
              transparent
              opacity={safety.obstacleStopActive ? 0.9 : 0.6}
            />
          </mesh>
        </group>

        {/* Stationary Floor Trajectory Trail */}
        {trailPoints.length >= 2 && (
          <Line
            points={trailPoints}
            color="#0284C7"
            lineWidth={3}
            transparent
            opacity={0.75}
          />
        )}
      </group>

      {/* Soft Contact Shadows Tracking Directly Under Moving Wheels */}
      <ContactShadows
        position={[pose.xM, 0.005, pose.zM]}
        opacity={0.48}
        scale={3.6}
        blur={2.0}
        far={1.8}
        color="#0F172A"
      />

      {/* ================================================================== */}
      {/* 2. MOVING BACKPACK ROOT (ONLY GROUP THAT TRANSLATES & ROTATES)     */}
      {/* ================================================================== */}
      <group name="BackpackRoot" ref={backpackRootRef}>
        <group ref={fallTiltRef}>
          {/* Exact Uploaded GLB Model */}
          <primitive object={normalizedScene} />

          {/* Simulated Wheel Speed Indicator Rings */}
          {([-1, 1] as const).map((side) => {
            const isLeft = side === -1;
            const pwm = isLeft ? motors.actualPwmLeft : motors.actualPwmRight;
            const angle = isLeft
              ? pose.leftWheelAngleRad
              : pose.rightWheelAngleRad;
            const xPos = side * ((modelBounds.x || 0.85) * 0.43);
            const yPos = (modelBounds.y || 1.35) * 0.14;
            const zPos = -((modelBounds.z || 0.8) * 0.12);

            return (
              <group
                key={side}
                name={isLeft ? 'LeftWheelIndicator' : 'RightWheelIndicator'}
                position={[xPos, yPos, zPos]}
                rotation={[angle, 0, Math.PI / 2]}
              >
                <mesh>
                  <torusGeometry args={[0.14, 0.009, 8, 24]} />
                  <meshBasicMaterial
                    color={
                      pwm !== 0 ? (isLeft ? '#0284C7' : '#2563EB') : '#64748B'
                    }
                    transparent
                    opacity={pwm !== 0 ? 0.95 : 0.45}
                  />
                </mesh>
                <mesh position={[0.14, 0, 0]}>
                  <sphereGeometry args={[0.022, 10, 10]} />
                  <meshBasicMaterial
                    color={pwm !== 0 ? '#06B6D4' : '#64748B'}
                  />
                </mesh>
              </group>
            );
          })}

          {/* Glowing Handle Force Sensor Touch Highlight when user lightly touches/moves handle in Trolley mode */}
          {productMode === 'trolley' &&
            (!safety.handleNeutral || selectedComponentId === 'force') && (
              <group
                position={[
                  0,
                  (modelBounds.y || 1.35) * 0.94,
                  -((modelBounds.z || 0.8) * 0.12),
                ]}
              >
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.036, 0.036, 0.14, 18]} />
                  <meshBasicMaterial
                    color="#06B6D4"
                    transparent
                    opacity={0.45}
                  />
                </mesh>
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.055, 0.008, 8, 24]} />
                  <meshBasicMaterial color="#22D3EE" />
                </mesh>
              </group>
            )}

          {/* Forward ToF Detection Cone & Stop Line mounted on BackpackRoot */}
          <mesh
            position={[
              0,
              (modelBounds.y || 1.35) * 0.08,
              (modelBounds.z || 0.8) * 0.42 +
                (config.obstacleThresholdCm / 100) * 0.5,
            ]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <coneGeometry
              args={[0.24, config.obstacleThresholdCm / 100, 20, 1, true]}
            />
            <meshBasicMaterial
              color={safety.obstacleStopActive ? '#DC2626' : '#0284C7'}
              transparent
              opacity={0.22}
              wireframe
            />
          </mesh>
          {safety.obstacleStopActive && (
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[
                0,
                0.014,
                (modelBounds.z || 0.8) * 0.42 +
                  config.obstacleThresholdCm / 100,
              ]}
            >
              <planeGeometry args={[0.9, 0.06]} />
              <meshBasicMaterial color="#EF4444" transparent opacity={0.85} />
            </mesh>
          )}

          {/* ComponentLabels attached to BackpackRoot so they follow the backpack */}
          <group name="ComponentLabels">
            {interactive &&
              showHotspots &&
              HARDWARE_CATALOG.filter(
                (c) =>
                  !c.requiresExplodedView || selectedComponentId === c.id
              ).map((spec) => {
                const pos = getScaledSpot(spec.id);
                const active = selectedComponentId === spec.id;
                return (
                  <Html
                    key={spec.id}
                    position={pos}
                    center
                    distanceFactor={3.8}
                  >
                    <button
                      type="button"
                      onClick={() => selectComponent(spec.id)}
                      className={`whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold shadow-md transition ${
                        active
                          ? 'scale-110 border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-300 bg-white/95 text-slate-900 hover:border-blue-500 hover:bg-blue-50'
                      }`}
                    >
                      {spec.shortName}
                    </button>
                  </Html>
                );
              })}
          </group>
        </group>
      </group>
    </>
  );
};

useGLTF.preload('/models/textured_articulated.glb');

export const AirWalkGlbCanvas: React.FC<{
  modelUrl?:
    | '/models/textured_articulated.glb'
    | '/models/textured.glb'
    | '/models/highres.glb';
  interactive?: boolean;
  autoRotate?: boolean;
  heightClass?: string;
  onInspected?: (report: GlbInspectionReport) => void;
}> = ({
  modelUrl = '/models/textured_articulated.glb',
  interactive = true,
  autoRotate = false,
  heightClass = 'h-[540px]',
  onInspected,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <div
      className={`relative w-full ${heightClass} overflow-hidden rounded-xl border border-slate-300/40 bg-[#EDF2F7]`}
    >
      <Suspense
        fallback={
          <div className="flex h-full items-center justify-center bg-[#EDF2F7] font-mono text-xs text-slate-700">
            Loading Bright Showroom & Uploaded GLB ({modelUrl})...
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.48,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          camera={{ position: [1.55, 1.25, 2.25], fov: 42 }}
        >
          <color attach="background" args={['#EDF2F7']} />
          <fog attach="fog" args={['#EDF2F7', 18, 42]} />

          <ShowroomScene
            modelUrl={modelUrl}
            interactive={interactive}
            onInspected={onInspected}
          />
          <FollowCameraRig controlsRef={controlsRef} />
          <OrbitControls
            ref={controlsRef}
            enablePan
            enableZoom
            autoRotate={autoRotate}
            autoRotateSpeed={0.9}
            minDistance={1.15}
            maxDistance={8.5}
            maxPolarAngle={Math.PI / 2 - 0.04}
          />
        </Canvas>
      </Suspense>
    </div>
  );
};
