export type ScreenId =
  | 'landing'
  | 'model'
  | 'proposed'
  | 'hardware'
  | 'overview'
  | 'sensors'
  | 'motors'
  | 'safety'
  | 'testing'
  | 'architecture'
  | 'about';

export type ProductMode = 'backpack' | 'trolley';

export type CameraPreset =
  | 'iso'
  | 'front'
  | 'rear'
  | 'left'
  | 'right'
  | 'top'
  | 'bottom'
  | 'component';

export type HardwareComponentId =
  | 'esp32'
  | 'loadcell'
  | 'hx711'
  | 'force'
  | 'mpu6050'
  | 'motors'
  | 'driver'
  | 'battery'
  | 'tof'
  | 'oled'
  | 'ble'
  | 'gsm'
  | 'gps'
  | 'estop';

export type SafetyPriorityTier = 1 | 2 | 3 | 4 | 5;

export type SafetyOverrideReason =
  | 'EMERGENCY_STOP'
  | 'OBSTACLE_DETECTED'
  | 'SENSOR_FAULT'
  | 'NO_USER_INPUT'
  | 'NORMAL_ASSISTANCE';

export type SensorHealthStatus =
  | 'OK'
  | 'DISCONNECTED'
  | 'OUT_OF_RANGE'
  | 'INVALID_NAN';

export type FallState = 'NORMAL' | 'FALL_SUSPECTED' | 'FALL_CONFIRMED';
export type AbandonmentState =
  | 'SECURE'
  | 'SEPARATION_WARNING'
  | 'ABANDONED_CONFIRMED';
export type SmsSimStatus =
  | 'IDLE'
  | 'PENDING_COUNTDOWN'
  | 'DISPATCHED_SIMULATED'
  | 'CANCELLED';

export type BatteryStatus = 'NOMINAL' | 'LOW_WARNING' | 'CRITICAL' | 'DEPLETED';

export interface GpsCoordinate {
  lat: number;
  lng: number;
  locationLabel: string;
}

export interface SensorInputs {
  grossWeightKg: number;
  tareOffsetKg: number;
  calibrationFactor: number; // simulated HX711 counts per kg
  handleForceN: number; // -100 to +100
  steeringInput: number; // -1.0 (left) to +1.0 (right)
  obstacleDistanceCm: number; // 0 to 400 cm
  imuAccelG: { ax: number; ay: number; az: number };
  imuTiltDeg: number; // 0 to 180 deg
  bleConnected: boolean;
  bleDistanceM: number; // 0 to 30 m
  batteryPercent: number; // 0 to 100 %
  simulatedGps: GpsCoordinate;
}

export interface SensorFaults {
  loadCell: SensorHealthStatus;
  handleForce: SensorHealthStatus;
  obstacleSensor: SensorHealthStatus;
  imu: SensorHealthStatus;
}

export interface ControlConfig {
  kf: number;
  alpha: number;
  maxWeightKg: number;
  pwmMax: number;
  forceDeadband: number;
  steeringDeadband: number;
  steeringGain: number;
  allowInPlacePivot: boolean;
  rampRatePwmPerSec: number;
  wheelRadiusM: number;
  trackWidthM: number;
  maxMotorRpm: number;
  obstacleThresholdCm: number;
  obstacleHysteresisCm: number;
  fallImpactThresholdG: number;
  fallTiltThresholdDeg: number;
  fallConfirmSeconds: number;
  abandonmentThresholdM: number;
  abandonmentDelaySeconds: number;
  simulateBatteryDrain: boolean;
}

export interface MotorOutputState {
  netWeightKg: number;
  normalizedWeightWn: number;
  hx711RawAdc: number;
  overloadWarning: boolean;
  effectiveForce: number;
  forceDirection: -1 | 0 | 1;
  intentLabel:
    | 'NEUTRAL'
    | 'FORWARD'
    | 'REVERSE'
    | 'STEER_LEFT'
    | 'STEER_RIGHT'
    | 'INHIBITED';
  basePwmMagnitude: number;
  targetPwmLeft: number;
  targetPwmRight: number;
  actualPwmLeft: number;
  actualPwmRight: number;
  leftDirection: 'FWD' | 'REV' | 'STOP';
  rightDirection: 'FWD' | 'REV' | 'STOP';
  leftRpm: number;
  rightRpm: number;
  simulatedLinearVelMps: number;
  simulatedAngularVelRadS: number;
}

export interface SafetyMonitorState {
  eStopLatched: boolean;
  eStopTimestampIso: string | null;
  obstacleStopActive: boolean;
  activeSensorFaults: string[];
  validatedFaults: SensorFaults;
  handleNeutral: boolean;
  activePriorityTier: SafetyPriorityTier;
  activeReason: SafetyOverrideReason;
  fallState: FallState;
  fallCountdownRemainingSec: number;
  abandonmentState: AbandonmentState;
  abandonmentCountdownRemainingSec: number;
  smsStatus: SmsSimStatus;
  lastSmsPayload: string | null;
  bleRssiDbm: number;
  batteryStatus: BatteryStatus;
  simulatedVoltageV: number;
}

export interface AlertRecord {
  id: string;
  timestampIso: string;
  category: 'FALL' | 'ABANDONMENT' | 'E_STOP' | 'SENSOR_FAULT' | 'OBSTACLE';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  outcome: 'TRIGGERED' | 'CANCELLED' | 'DISPATCHED_SIMULATED' | 'RESOLVED';
  bleContext: 'BLE_NEARBY' | 'BLE_ABSENT';
  simulatedGps: GpsCoordinate;
  message: string;
  isSimulated: true;
}

export interface TelemetrySample {
  seq: number;
  timeLabel: string;
  netWeightKg: number;
  handleForceN: number;
  targetPwmLeft: number;
  targetPwmRight: number;
  actualPwmLeft: number;
  actualPwmRight: number;
  obstacleDistanceCm: number;
  activeTier: SafetyPriorityTier;
}

export interface KinematicPose {
  xM: number;
  zM: number;
  headingRad: number;
  leftWheelAngleRad: number;
  rightWheelAngleRad: number;
}

export interface EngineTickState {
  inputs: SensorInputs;
  faults: SensorFaults;
  config: ControlConfig;
  motors: MotorOutputState;
  safety: SafetyMonitorState;
  pose: KinematicPose;
}

export type TestStatus = 'NOT_RUN' | 'PASS' | 'FAIL';

export interface TestCaseDefinition {
  id: string;
  name: string;
  requirementRefs: string[];
  initialConditions: string;
  inputValues: string;
  expectedResult: string;
  run: () => TestExecutionResult;
}

export interface TestExecutionResult {
  testId: string;
  status: TestStatus;
  actualResult: string;
  details: string[];
  executedAtIso: string | null;
  snapshotToLoad?: {
    inputs: Partial<SensorInputs>;
    faults?: Partial<SensorFaults>;
    config?: Partial<ControlConfig>;
    eStopLatched?: boolean;
  };
}
