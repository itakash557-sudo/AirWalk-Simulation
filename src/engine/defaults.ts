import type {
  ControlConfig,
  GpsCoordinate,
  KinematicPose,
  MotorOutputState,
  SafetyMonitorState,
  SensorFaults,
  SensorInputs,
} from './types';

export const GPS_PRESETS: GpsCoordinate[] = [
  {
    lat: 12.9716,
    lng: 77.5946,
    locationLabel: 'Engineering Campus Quad (Simulated)',
  },
  {
    lat: 12.9784,
    lng: 77.6408,
    locationLabel: 'Metro Transit Plaza (Simulated)',
  },
  {
    lat: 13.0213,
    lng: 77.567,
    locationLabel: 'Central Library Walkway (Simulated)',
  },
];

export const DEFAULT_SENSOR_INPUTS: SensorInputs = {
  grossWeightKg: 10.0,
  tareOffsetKg: 0.0,
  calibrationFactor: 22800,
  handleForceN: 0,
  steeringInput: 0,
  obstacleDistanceCm: 200,
  imuAccelG: { ax: 0.0, ay: 0.0, az: 1.0 },
  imuTiltDeg: 0,
  bleConnected: true,
  bleDistanceM: 1.2,
  batteryPercent: 84,
  simulatedGps: GPS_PRESETS[0],
};

export const DEFAULT_SENSOR_FAULTS: SensorFaults = {
  loadCell: 'OK',
  handleForce: 'OK',
  obstacleSensor: 'OK',
  imu: 'OK',
};

export const DEFAULT_CONTROL_CONFIG: ControlConfig = {
  kf: 1.5,
  alpha: 0.8,
  maxWeightKg: 20.0,
  pwmMax: 255,
  forceDeadband: 5.0,
  steeringDeadband: 0.05,
  steeringGain: 0.6,
  allowInPlacePivot: false,
  rampRatePwmPerSec: 300,
  wheelRadiusM: 0.12,
  trackWidthM: 0.48,
  maxMotorRpm: 120,
  obstacleThresholdCm: 50,
  obstacleHysteresisCm: 5,
  fallImpactThresholdG: 2.5,
  fallTiltThresholdDeg: 60,
  fallConfirmSeconds: 10,
  abandonmentThresholdM: 5.0,
  abandonmentDelaySeconds: 10,
  simulateBatteryDrain: false,
};

export const INITIAL_MOTOR_STATE: MotorOutputState = {
  netWeightKg: 10.0,
  normalizedWeightWn: 0.5,
  hx711RawAdc: 228000,
  overloadWarning: false,
  effectiveForce: 0,
  forceDirection: 0,
  intentLabel: 'NEUTRAL',
  basePwmMagnitude: 0,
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
};

export const INITIAL_SAFETY_STATE: SafetyMonitorState = {
  eStopLatched: false,
  eStopTimestampIso: null,
  obstacleStopActive: false,
  activeSensorFaults: [],
  validatedFaults: { ...DEFAULT_SENSOR_FAULTS },
  handleNeutral: true,
  activePriorityTier: 4,
  activeReason: 'NO_USER_INPUT',
  fallState: 'NORMAL',
  fallCountdownRemainingSec: 0,
  abandonmentState: 'SECURE',
  abandonmentCountdownRemainingSec: 0,
  smsStatus: 'IDLE',
  lastSmsPayload: null,
  bleRssiDbm: -52,
  batteryStatus: 'NOMINAL',
  simulatedVoltageV: 24.5,
};

export const INITIAL_KINEMATIC_POSE: KinematicPose = {
  xM: 0,
  zM: 0,
  headingRad: 0,
  leftWheelAngleRad: 0,
  rightWheelAngleRad: 0,
};
