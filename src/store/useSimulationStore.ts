import { create } from 'zustand';
import {
  DEFAULT_CONTROL_CONFIG,
  DEFAULT_SENSOR_FAULTS,
  DEFAULT_SENSOR_INPUTS,
  INITIAL_KINEMATIC_POSE,
  INITIAL_MOTOR_STATE,
  INITIAL_SAFETY_STATE,
} from '../engine/defaults';
import { stepSimulation } from '../engine/simulationStep';
import { AIRWALK_TEST_SUITE } from '../engine/testSuite';
import type {
  AlertRecord,
  CameraPreset,
  ControlConfig,
  EngineTickState,
  HardwareComponentId,
  KinematicPose,
  MotorOutputState,
  ProductMode,
  SafetyMonitorState,
  ScreenId,
  SensorFaults,
  SensorInputs,
  TelemetrySample,
  TestExecutionResult,
} from '../engine/types';
import { HARDWARE_CATALOG } from '../engine/hardwareCatalog';

const MAX_TELEMETRY_SAMPLES = 150;
const MAX_ALERTS = 100;

export type PresetId =
  | 'neutral'
  | 'normal_cruise'
  | 'heavy_load'
  | 'right_turn'
  | 'obstacle'
  | 'sensor_fault';

interface SimulationStore {
  activeScreen: ScreenId;
  isRunning: boolean;
  tickSeq: number;
  telemetryAccumSec: number;
  productMode: ProductMode;
  explodedView: boolean;
  showHotspots: boolean;
  selectedComponentId: HardwareComponentId | null;
  cameraPreset: CameraPreset;
  guidedDemoActive: boolean;
  guidedDemoStep: number;
  inputs: SensorInputs;
  faults: SensorFaults;
  config: ControlConfig;
  motors: MotorOutputState;
  safety: SafetyMonitorState;
  pose: KinematicPose;
  obstacleWorldPos: { xM: number; zM: number };
  telemetry: TelemetrySample[];
  alerts: AlertRecord[];
  testResults: Record<string, TestExecutionResult>;

  setActiveScreen: (screen: ScreenId) => void;
  setProductMode: (mode: ProductMode) => void;
  toggleProductMode: () => void;
  setExplodedView: (exploded: boolean) => void;
  setShowHotspots: (show: boolean) => void;
  selectComponent: (id: HardwareComponentId | null) => void;
  inspectComponentIn3D: (id: HardwareComponentId) => void;
  setCameraPreset: (preset: CameraPreset) => void;
  startGuidedDemo: () => void;
  stopGuidedDemo: () => void;
  setGuidedDemoStep: (step: number) => void;
  setRunning: (running: boolean) => void;
  toggleRunning: () => void;
  tick: (dtSec?: number) => void;

  updateInputs: (partial: Partial<SensorInputs>) => void;
  updateFaults: (partial: Partial<SensorFaults>) => void;
  updateConfig: (partial: Partial<ControlConfig>) => void;

  tareWeight: () => void;
  resetTare: () => void;
  releaseHandle: () => void;

  triggerEStop: () => void;
  resetEStop: () => void;

  triggerSimulatedFall: () => void;
  cancelFallAlert: () => void;
  resetFallAndImu: () => void;
  clearAllFaults: () => void;
  clearAlerts: () => void;

  applyPreset: (preset: PresetId) => void;
  resetSimulation: () => void;
  resetPose: () => void;

  runSingleTest: (testId: string) => void;
  runAllTests: () => void;
  resetTestResults: () => void;
  loadTestIntoSandbox: (testId: string) => void;
}

function formatTimeLabel(date: Date): string {
  return date.toTimeString().slice(0, 8);
}

const FRONT_SENSOR_OFFSET_M = 0.35;
const DEFAULT_OBSTACLE_WORLD_POS = { xM: 0, zM: 2.35 };

function computeWorldObstacleDistanceCm(
  pose: KinematicPose,
  obstacleWorldPos: { xM: number; zM: number }
): number {
  const sinH = Math.sin(pose.headingRad);
  const cosH = Math.cos(pose.headingRad);
  const sensorX = pose.xM + sinH * FRONT_SENSOR_OFFSET_M;
  const sensorZ = pose.zM + cosH * FRONT_SENSOR_OFFSET_M;

  const dx = obstacleWorldPos.xM - sensorX;
  const dz = obstacleWorldPos.zM - sensorZ;

  // Longitudinal projection along backpack's forward heading and lateral offset
  const forwardDistM = dx * sinH + dz * cosH;
  const lateralOffsetM = Math.abs(dx * cosH - dz * sinH);
  const coneHalfWidthM = 0.55 + Math.max(0, forwardDistM) * 0.25;

  if (forwardDistM >= -0.05 && lateralOffsetM <= coneHalfWidthM) {
    return Math.min(400, Math.max(5, Math.round(forwardDistM * 100)));
  }
  return 350;
}

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  activeScreen: 'model',
  isRunning: true,
  tickSeq: 0,
  telemetryAccumSec: 0,
  productMode: 'backpack',
  explodedView: false,
  showHotspots: false,
  selectedComponentId: null,
  cameraPreset: 'iso',
  guidedDemoActive: false,
  guidedDemoStep: 0,
  inputs: { ...DEFAULT_SENSOR_INPUTS },
  faults: { ...DEFAULT_SENSOR_FAULTS },
  config: { ...DEFAULT_CONTROL_CONFIG },
  motors: { ...INITIAL_MOTOR_STATE },
  safety: { ...INITIAL_SAFETY_STATE },
  pose: { ...INITIAL_KINEMATIC_POSE },
  obstacleWorldPos: { ...DEFAULT_OBSTACLE_WORLD_POS },
  telemetry: [],
  alerts: [],
  testResults: {},

  setActiveScreen: (screen) => set({ activeScreen: screen }),
  setProductMode: (mode) => set({ productMode: mode }),
  toggleProductMode: () =>
    set((s) => ({
      productMode: s.productMode === 'backpack' ? 'trolley' : 'backpack',
    })),
  setExplodedView: (exploded) => set({ explodedView: exploded }),
  setShowHotspots: (show) => set({ showHotspots: show }),
  selectComponent: (id) =>
    set((s) => ({
      selectedComponentId: id,
      cameraPreset: id ? 'component' : s.cameraPreset,
    })),
  inspectComponentIn3D: (id) => {
    const spec = HARDWARE_CATALOG.find((c) => c.id === id);
    set({
      activeScreen: 'model',
      selectedComponentId: id,
      cameraPreset: 'component',
      explodedView: spec?.requiresExplodedView ?? false,
      showHotspots: true,
    });
  },
  setCameraPreset: (preset) =>
    set({
      cameraPreset: preset,
      selectedComponentId: preset === 'component' ? get().selectedComponentId : null,
    }),
  startGuidedDemo: () =>
    set({
      activeScreen: 'model',
      guidedDemoActive: true,
      guidedDemoStep: 0,
      explodedView: false,
      productMode: 'backpack',
      selectedComponentId: null,
      cameraPreset: 'iso',
      pose: { ...INITIAL_KINEMATIC_POSE },
      obstacleWorldPos: { ...DEFAULT_OBSTACLE_WORLD_POS },
      inputs: {
        ...DEFAULT_SENSOR_INPUTS,
        grossWeightKg: 16,
        handleForceN: 0,
        steeringInput: 0,
        obstacleDistanceCm: 200,
      },
      faults: { ...DEFAULT_SENSOR_FAULTS },
      safety: { ...INITIAL_SAFETY_STATE },
    }),
  stopGuidedDemo: () =>
    set((s) => ({
      guidedDemoActive: false,
      inputs: {
        ...s.inputs,
        handleForceN: 0,
        steeringInput: 0,
        imuAccelG: { ax: 0, ay: 0, az: 1.0 },
        imuTiltDeg: 0,
      },
      safety: {
        ...s.safety,
        fallState: 'NORMAL',
        fallCountdownRemainingSec: 0,
      },
    })),
  setGuidedDemoStep: (step) => set({ guidedDemoStep: step }),
  setRunning: (running) => set({ isRunning: running }),
  toggleRunning: () => set((s) => ({ isRunning: !s.isRunning })),

  tick: (dtSec = 0.05) => {
    const state = get();
    const now = new Date();
    const liveObstacleCm = computeWorldObstacleDistanceCm(
      state.pose,
      state.obstacleWorldPos
    );
    const syncedInputs: SensorInputs = {
      ...state.inputs,
      obstacleDistanceCm: liveObstacleCm,
    };
    const prevEngine: EngineTickState = {
      inputs: syncedInputs,
      faults: state.faults,
      config: state.config,
      motors: state.motors,
      safety: state.safety,
      pose: state.pose,
    };

    const { nextState, emittedAlerts } = stepSimulation(
      prevEngine,
      dtSec,
      now.toISOString()
    );

    const nextSeq = state.tickSeq + 1;
    const accum = state.telemetryAccumSec + dtSec;
    // Sample chart ~5 Hz (every 0.20s) regardless of frame rate
    let nextTelemetry = state.telemetry;
    let nextAccum = accum;
    if (accum >= 0.2 || state.telemetry.length === 0) {
      nextAccum = 0;
      const sample: TelemetrySample = {
        seq: nextSeq,
        timeLabel: formatTimeLabel(now),
        netWeightKg: nextState.motors.netWeightKg,
        handleForceN: nextState.inputs.handleForceN,
        targetPwmLeft: nextState.motors.targetPwmLeft,
        targetPwmRight: nextState.motors.targetPwmRight,
        actualPwmLeft: nextState.motors.actualPwmLeft,
        actualPwmRight: nextState.motors.actualPwmRight,
        obstacleDistanceCm: nextState.inputs.obstacleDistanceCm,
        activeTier: nextState.safety.activePriorityTier,
      };
      nextTelemetry = [...state.telemetry, sample].slice(
        -MAX_TELEMETRY_SAMPLES
      );
    }

    const nextAlerts =
      emittedAlerts.length > 0
        ? [...emittedAlerts, ...state.alerts].slice(0, MAX_ALERTS)
        : state.alerts;

    set({
      tickSeq: nextSeq,
      telemetryAccumSec: nextAccum,
      inputs: nextState.inputs,
      motors: nextState.motors,
      safety: nextState.safety,
      pose: nextState.pose,
      telemetry: nextTelemetry,
      alerts: nextAlerts,
    });
  },

  updateInputs: (partial) =>
    set((s) => {
      const nextInputs = { ...s.inputs, ...partial };
      let nextObstacleWorldPos = s.obstacleWorldPos;
      // When user explicitly drags Obstacle Distance slider, place stationary world obstacle at that distance ahead
      if (typeof partial.obstacleDistanceCm === 'number') {
        const distM = Math.max(0.05, partial.obstacleDistanceCm / 100);
        const sinH = Math.sin(s.pose.headingRad);
        const cosH = Math.cos(s.pose.headingRad);
        nextObstacleWorldPos = {
          xM: s.pose.xM + sinH * (FRONT_SENSOR_OFFSET_M + distM),
          zM: s.pose.zM + cosH * (FRONT_SENSOR_OFFSET_M + distM),
        };
      }
      return { inputs: nextInputs, obstacleWorldPos: nextObstacleWorldPos };
    }),

  updateFaults: (partial) =>
    set((s) => ({ faults: { ...s.faults, ...partial } })),

  updateConfig: (partial) =>
    set((s) => ({ config: { ...s.config, ...partial } })),

  tareWeight: () =>
    set((s) => ({
      inputs: { ...s.inputs, tareOffsetKg: s.inputs.grossWeightKg },
    })),

  resetTare: () =>
    set((s) => ({
      inputs: { ...s.inputs, tareOffsetKg: 0 },
    })),

  releaseHandle: () =>
    set((s) => ({
      inputs: { ...s.inputs, handleForceN: 0, steeringInput: 0 },
    })),

  triggerEStop: () =>
    set((s) => {
      if (s.safety.eStopLatched) return s;
      const nowIso = new Date().toISOString();
      const alert: AlertRecord = {
        id: `ALT-${Date.now()}-ESTOP`,
        timestampIso: nowIso,
        category: 'E_STOP',
        severity: 'CRITICAL',
        outcome: 'TRIGGERED',
        bleContext:
          s.inputs.bleConnected &&
          s.inputs.bleDistanceM <= s.config.abandonmentThresholdM
            ? 'BLE_NEARBY'
            : 'BLE_ABSENT',
        simulatedGps: s.inputs.simulatedGps,
        message:
          'EMERGENCY STOP latched by operator. Both motors immediately cut to 0 PWM.',
        isSimulated: true,
      };
      return {
        motors: {
          ...s.motors,
          targetPwmLeft: 0,
          targetPwmRight: 0,
          actualPwmLeft: 0,
          actualPwmRight: 0,
          leftDirection: 'STOP',
          rightDirection: 'STOP',
          leftRpm: 0,
          rightRpm: 0,
          simulatedLinearVelMps: 0,
          simulatedAngularVelRadS: 0,
          intentLabel: 'INHIBITED',
        },
        safety: {
          ...s.safety,
          eStopLatched: true,
          eStopTimestampIso: nowIso,
          activePriorityTier: 1,
          activeReason: 'EMERGENCY_STOP',
        },
        alerts: [alert, ...s.alerts].slice(0, MAX_ALERTS),
      };
    }),

  resetEStop: () =>
    set((s) => {
      const nowIso = new Date().toISOString();
      const alert: AlertRecord = {
        id: `ALT-${Date.now()}-ESTOP-RST`,
        timestampIso: nowIso,
        category: 'E_STOP',
        severity: 'INFO',
        outcome: 'RESOLVED',
        bleContext:
          s.inputs.bleConnected &&
          s.inputs.bleDistanceM <= s.config.abandonmentThresholdM
            ? 'BLE_NEARBY'
            : 'BLE_ABSENT',
        simulatedGps: s.inputs.simulatedGps,
        message: 'Emergency Stop manually reset by operator.',
        isSimulated: true,
      };
      return {
        safety: {
          ...s.safety,
          eStopLatched: false,
          eStopTimestampIso: null,
        },
        alerts: [alert, ...s.alerts].slice(0, MAX_ALERTS),
      };
    }),

  triggerSimulatedFall: () =>
    set((s) => ({
      inputs: {
        ...s.inputs,
        handleForceN: 0,
        steeringInput: 0,
        imuAccelG: { ax: 2.4, ay: 1.5, az: 1.7 },
        imuTiltDeg: 82,
      },
    })),

  cancelFallAlert: () =>
    set((s) => {
      const nowIso = new Date().toISOString();
      const alert: AlertRecord = {
        id: `ALT-${Date.now()}-FALL-OK`,
        timestampIso: nowIso,
        category: 'FALL',
        severity: 'INFO',
        outcome: 'CANCELLED',
        bleContext:
          s.inputs.bleConnected &&
          s.inputs.bleDistanceM <= s.config.abandonmentThresholdM
            ? 'BLE_NEARBY'
            : 'BLE_ABSENT',
        simulatedGps: s.inputs.simulatedGps,
        message: 'Fall confirmation countdown cancelled by user ("I am OK").',
        isSimulated: true,
      };
      return {
        inputs: {
          ...s.inputs,
          imuAccelG: { ax: 0, ay: 0, az: 1.0 },
          imuTiltDeg: 0,
        },
        safety: {
          ...s.safety,
          fallState: 'NORMAL',
          fallCountdownRemainingSec: 0,
          smsStatus:
            s.safety.abandonmentState === 'SEPARATION_WARNING'
              ? 'PENDING_COUNTDOWN'
              : 'CANCELLED',
        },
        alerts: [alert, ...s.alerts].slice(0, MAX_ALERTS),
      };
    }),

  resetFallAndImu: () =>
    set((s) => ({
      inputs: {
        ...s.inputs,
        imuAccelG: { ax: 0, ay: 0, az: 1.0 },
        imuTiltDeg: 0,
      },
      safety: {
        ...s.safety,
        fallState: 'NORMAL',
        fallCountdownRemainingSec: 0,
        smsStatus: 'IDLE',
      },
    })),

  clearAllFaults: () => set({ faults: { ...DEFAULT_SENSOR_FAULTS } }),

  clearAlerts: () => set({ alerts: [] }),

  applyPreset: (preset) =>
    set((s) => {
      const baseInputs: SensorInputs = {
        ...s.inputs,
        tareOffsetKg: 0,
        imuAccelG: { ax: 0, ay: 0, az: 1.0 },
        imuTiltDeg: 0,
        bleConnected: true,
        bleDistanceM: 1.2,
      };
      const cleanFaults = { ...DEFAULT_SENSOR_FAULTS };
      const cleanSafety = {
        ...s.safety,
        eStopLatched: false,
        fallState: 'NORMAL' as const,
        fallCountdownRemainingSec: 0,
      };

      switch (preset) {
        case 'neutral':
          return {
            inputs: {
              ...baseInputs,
              grossWeightKg: 10,
              handleForceN: 0,
              steeringInput: 0,
              obstacleDistanceCm: 200,
            },
            obstacleWorldPos: {
              xM:
                s.pose.xM +
                Math.sin(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 2.0),
              zM:
                s.pose.zM +
                Math.cos(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 2.0),
            },
            faults: cleanFaults,
            safety: cleanSafety,
          };
        case 'normal_cruise':
          return {
            inputs: {
              ...baseInputs,
              grossWeightKg: 10,
              handleForceN: 45,
              steeringInput: 0,
              obstacleDistanceCm: 200,
            },
            obstacleWorldPos: {
              xM:
                s.pose.xM +
                Math.sin(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 2.0),
              zM:
                s.pose.zM +
                Math.cos(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 2.0),
            },
            faults: cleanFaults,
            safety: cleanSafety,
          };
        case 'heavy_load':
          return {
            inputs: {
              ...baseInputs,
              grossWeightKg: 18.5,
              handleForceN: 55,
              steeringInput: 0,
              obstacleDistanceCm: 200,
            },
            obstacleWorldPos: {
              xM:
                s.pose.xM +
                Math.sin(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 2.0),
              zM:
                s.pose.zM +
                Math.cos(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 2.0),
            },
            faults: cleanFaults,
            safety: cleanSafety,
          };
        case 'right_turn':
          return {
            inputs: {
              ...baseInputs,
              grossWeightKg: 12,
              handleForceN: 50,
              steeringInput: 0.65,
              obstacleDistanceCm: 180,
            },
            obstacleWorldPos: {
              xM:
                s.pose.xM +
                Math.sin(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 1.8),
              zM:
                s.pose.zM +
                Math.cos(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 1.8),
            },
            faults: cleanFaults,
            safety: cleanSafety,
          };
        case 'obstacle':
          return {
            inputs: {
              ...baseInputs,
              grossWeightKg: 10,
              handleForceN: 50,
              steeringInput: 0,
              obstacleDistanceCm: 32,
            },
            obstacleWorldPos: {
              xM:
                s.pose.xM +
                Math.sin(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 0.32),
              zM:
                s.pose.zM +
                Math.cos(s.pose.headingRad) * (FRONT_SENSOR_OFFSET_M + 0.32),
            },
            faults: cleanFaults,
            safety: cleanSafety,
          };
        case 'sensor_fault':
          return {
            inputs: {
              ...baseInputs,
              grossWeightKg: 10,
              handleForceN: 50,
              steeringInput: 0,
              obstacleDistanceCm: 200,
            },
            faults: { ...cleanFaults, loadCell: 'DISCONNECTED' },
            safety: cleanSafety,
          };
      }
    }),

  resetSimulation: () =>
    set({
      isRunning: true,
      productMode: 'trolley',
      explodedView: false,
      selectedComponentId: null,
      cameraPreset: 'iso',
      guidedDemoActive: false,
      guidedDemoStep: 0,
      inputs: { ...DEFAULT_SENSOR_INPUTS },
      faults: { ...DEFAULT_SENSOR_FAULTS },
      config: { ...DEFAULT_CONTROL_CONFIG },
      motors: { ...INITIAL_MOTOR_STATE },
      safety: { ...INITIAL_SAFETY_STATE },
      pose: { ...INITIAL_KINEMATIC_POSE },
      obstacleWorldPos: { ...DEFAULT_OBSTACLE_WORLD_POS },
      telemetry: [],
      alerts: [],
    }),

  resetPose: () =>
    set({
      pose: { ...INITIAL_KINEMATIC_POSE },
      obstacleWorldPos: { ...DEFAULT_OBSTACLE_WORLD_POS },
    }),

  runSingleTest: (testId) => {
    const def = AIRWALK_TEST_SUITE.find((t) => t.id === testId);
    if (!def) return;
    const result = def.run();
    set((s) => ({
      testResults: { ...s.testResults, [testId]: result },
    }));
  },

  runAllTests: () => {
    const next: Record<string, TestExecutionResult> = {};
    for (const def of AIRWALK_TEST_SUITE) {
      next[def.id] = def.run();
    }
    set({ testResults: next });
  },

  resetTestResults: () => set({ testResults: {} }),

  loadTestIntoSandbox: (testId) => {
    const def = AIRWALK_TEST_SUITE.find((t) => t.id === testId);
    if (!def) return;
    const res = def.run();
    const snap = res.snapshotToLoad;
    set((s) => ({
      testResults: { ...s.testResults, [testId]: res },
      inputs: {
        ...DEFAULT_SENSOR_INPUTS,
        ...(snap?.inputs ?? {}),
      },
      faults: {
        ...DEFAULT_SENSOR_FAULTS,
        ...(snap?.faults ?? {}),
      },
      config: {
        ...s.config,
        ...(snap?.config ?? {}),
      },
      safety: {
        ...INITIAL_SAFETY_STATE,
        eStopLatched: snap?.eStopLatched ?? false,
      },
      activeScreen: 'model',
    }));
  },
}));
