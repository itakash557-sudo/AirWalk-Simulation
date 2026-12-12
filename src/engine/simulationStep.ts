import type {
  AlertRecord,
  BatteryStatus,
  EngineTickState,
  MotorOutputState,
  SafetyMonitorState,
  SafetyOverrideReason,
  SafetyPriorityTier,
  SensorFaults,
  SensorHealthStatus,
  SensorInputs,
} from './types';

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function rampTowards(
  current: number,
  target: number,
  maxDelta: number
): number {
  const diff = target - current;
  if (Math.abs(diff) <= maxDelta) {
    return target;
  }
  return current + Math.sign(diff) * maxDelta;
}

export function validateSensors(
  inputs: SensorInputs,
  injectedFaults: SensorFaults
): SensorFaults {
  let loadCell: SensorHealthStatus = injectedFaults.loadCell;
  if (loadCell === 'OK') {
    if (
      !Number.isFinite(inputs.grossWeightKg) ||
      !Number.isFinite(inputs.tareOffsetKg) ||
      !Number.isFinite(inputs.calibrationFactor)
    ) {
      loadCell = 'INVALID_NAN';
    } else if (inputs.grossWeightKg < 0 || inputs.grossWeightKg > 20.5) {
      loadCell = 'OUT_OF_RANGE';
    }
  }

  let handleForce: SensorHealthStatus = injectedFaults.handleForce;
  if (handleForce === 'OK') {
    if (
      !Number.isFinite(inputs.handleForceN) ||
      !Number.isFinite(inputs.steeringInput)
    ) {
      handleForce = 'INVALID_NAN';
    } else if (
      inputs.handleForceN < -100 ||
      inputs.handleForceN > 100 ||
      inputs.steeringInput < -1 ||
      inputs.steeringInput > 1
    ) {
      handleForce = 'OUT_OF_RANGE';
    }
  }

  let obstacleSensor: SensorHealthStatus = injectedFaults.obstacleSensor;
  if (obstacleSensor === 'OK') {
    if (!Number.isFinite(inputs.obstacleDistanceCm)) {
      obstacleSensor = 'INVALID_NAN';
    } else if (
      inputs.obstacleDistanceCm < 0 ||
      inputs.obstacleDistanceCm > 400
    ) {
      obstacleSensor = 'OUT_OF_RANGE';
    }
  }

  let imu: SensorHealthStatus = injectedFaults.imu;
  if (imu === 'OK') {
    const { ax, ay, az } = inputs.imuAccelG;
    if (
      !Number.isFinite(ax) ||
      !Number.isFinite(ay) ||
      !Number.isFinite(az) ||
      !Number.isFinite(inputs.imuTiltDeg)
    ) {
      imu = 'INVALID_NAN';
    }
  }

  return { loadCell, handleForce, obstacleSensor, imu };
}

export function getBatteryStatus(percent: number): {
  status: BatteryStatus;
  simulatedVoltageV: number;
} {
  const clamped = clamp(percent, 0, 100);
  // 6S Li-ion simulated curve: 21.0V empty -> 25.2V full (simulation estimate only)
  const simulatedVoltageV = Number((21.0 + (clamped / 100) * 4.2).toFixed(2));
  if (clamped <= 0) return { status: 'DEPLETED', simulatedVoltageV };
  if (clamped <= 10) return { status: 'CRITICAL', simulatedVoltageV };
  if (clamped <= 20) return { status: 'LOW_WARNING', simulatedVoltageV };
  return { status: 'NOMINAL', simulatedVoltageV };
}

export function estimateBleRssi(connected: boolean, distanceM: number): number {
  if (!connected) return -105;
  const d = Math.max(0.3, distanceM);
  // Log-distance path loss simulation approximation
  return Math.round(clamp(-48 - 22 * Math.log10(d), -100, -35));
}

export interface StepResult {
  nextState: EngineTickState;
  emittedAlerts: AlertRecord[];
}

function makeAlert(
  partial: Omit<AlertRecord, 'id' | 'timestampIso' | 'isSimulated'>,
  nowIso: string
): AlertRecord {
  return {
    ...partial,
    id: `ALT-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    timestampIso: nowIso,
    isSimulated: true,
  };
}

export function stepSimulation(
  prev: EngineTickState,
  dtSec: number,
  nowIso: string = new Date().toISOString()
): StepResult {
  const { inputs, faults, config } = prev;
  const emittedAlerts: AlertRecord[] = [];
  const validatedFaults = validateSensors(inputs, faults);

  const activeSensorFaults: string[] = [];
  if (validatedFaults.loadCell !== 'OK') {
    activeSensorFaults.push(`LoadCell/HX711 (${validatedFaults.loadCell})`);
  }
  if (validatedFaults.handleForce !== 'OK') {
    activeSensorFaults.push(`HandleForce (${validatedFaults.handleForce})`);
  }
  if (validatedFaults.obstacleSensor !== 'OK') {
    activeSensorFaults.push(`ObstacleToF (${validatedFaults.obstacleSensor})`);
  }
  if (validatedFaults.imu !== 'OK') {
    activeSensorFaults.push(`MPU6050 (${validatedFaults.imu})`);
  }

  // 1. Weight measurements (FR-01)
  const safeGross = Number.isFinite(inputs.grossWeightKg)
    ? inputs.grossWeightKg
    : 0;
  const safeTare = Number.isFinite(inputs.tareOffsetKg)
    ? inputs.tareOffsetKg
    : 0;
  const netWeightKg = Math.max(0, Number((safeGross - safeTare).toFixed(2)));
  const normalizedWeightWn = clamp(netWeightKg / config.maxWeightKg, 0, 1);
  const hx711RawAdc = Math.round(safeGross * inputs.calibrationFactor + 8420);
  const overloadWarning = netWeightKg > config.maxWeightKg;

  // 2. Handle force & deadband (FR-02)
  const rawF = Number.isFinite(inputs.handleForceN) ? inputs.handleForceN : 0;
  const rawS = Number.isFinite(inputs.steeringInput) ? inputs.steeringInput : 0;

  const forceInDeadband = Math.abs(rawF) <= config.forceDeadband;
  const steerInDeadband = Math.abs(rawS) <= config.steeringDeadband;

  const forceDirection: -1 | 0 | 1 = forceInDeadband
    ? 0
    : rawF > 0
      ? 1
      : -1;
  const effectiveForce = forceInDeadband
    ? 0
    : Math.max(0, Math.abs(rawF) - config.forceDeadband);
  const effectiveSteer = steerInDeadband ? 0 : clamp(rawS, -1, 1);

  const handleNeutral =
    forceInDeadband && (!config.allowInPlacePivot || steerInDeadband);

  let intentLabel: MotorOutputState['intentLabel'] = 'NEUTRAL';
  if (forceDirection === 1) {
    if (effectiveSteer < -config.steeringDeadband) intentLabel = 'STEER_LEFT';
    else if (effectiveSteer > config.steeringDeadband)
      intentLabel = 'STEER_RIGHT';
    else intentLabel = 'FORWARD';
  } else if (forceDirection === -1) {
    intentLabel = 'REVERSE';
  } else if (config.allowInPlacePivot && !steerInDeadband) {
    intentLabel = effectiveSteer < 0 ? 'STEER_LEFT' : 'STEER_RIGHT';
  }

  // 3. Obstacle detection with hysteresis (FR-04)
  let obstacleStopActive = false;
  if (validatedFaults.obstacleSensor === 'OK') {
    if (prev.safety.obstacleStopActive) {
      obstacleStopActive =
        inputs.obstacleDistanceCm <
        config.obstacleThresholdCm + config.obstacleHysteresisCm;
    } else {
      obstacleStopActive =
        inputs.obstacleDistanceCm <= config.obstacleThresholdCm;
    }
  }

  if (obstacleStopActive && !prev.safety.obstacleStopActive) {
    emittedAlerts.push(
      makeAlert(
        {
          category: 'OBSTACLE',
          severity: 'WARNING',
          outcome: 'TRIGGERED',
          bleContext: inputs.bleConnected ? 'BLE_NEARBY' : 'BLE_ABSENT',
          simulatedGps: inputs.simulatedGps,
          message: `Obstacle detected at ${inputs.obstacleDistanceCm.toFixed(0)} cm (threshold ${config.obstacleThresholdCm} cm). Motors halted.`,
        },
        nowIso
      )
    );
  }

  if (
    activeSensorFaults.length > 0 &&
    prev.safety.activeSensorFaults.length === 0
  ) {
    emittedAlerts.push(
      makeAlert(
        {
          category: 'SENSOR_FAULT',
          severity: 'CRITICAL',
          outcome: 'TRIGGERED',
          bleContext: inputs.bleConnected ? 'BLE_NEARBY' : 'BLE_ABSENT',
          simulatedGps: inputs.simulatedGps,
          message: `Sensor fault detected: ${activeSensorFaults.join(', ')}. Safe motor shutdown engaged.`,
        },
        nowIso
      )
    );
  }

  // 4. Simulated Battery
  let nextBatteryPercent = inputs.batteryPercent;
  if (config.simulateBatteryDrain && dtSec > 0) {
    const avgLoad =
      (Math.abs(prev.motors.actualPwmLeft) +
        Math.abs(prev.motors.actualPwmRight)) /
      (2 * config.pwmMax);
    const drainRatePerSec = 0.04 + avgLoad * 0.25;
    nextBatteryPercent = clamp(
      inputs.batteryPercent - drainRatePerSec * dtSec,
      0,
      100
    );
  }
  const { status: batteryStatus, simulatedVoltageV } =
    getBatteryStatus(nextBatteryPercent);

  // 5. Mandatory 5-Tier Safety Priority Arbiter
  // Note: When front obstacle is active (Tier 2), straight forward is blocked immediately,
  // while intentional Reverse (backing away) or Turning Away (zero-advance pivot) is permitted safely.
  const obstacleEscapeReverse =
    obstacleStopActive && forceDirection === -1;
  const obstacleEscapeTurn =
    obstacleStopActive && forceDirection >= 0 && !steerInDeadband;

  let activePriorityTier: SafetyPriorityTier = 5;
  let activeReason: SafetyOverrideReason = 'NORMAL_ASSISTANCE';
  let hardCutoff = false;

  if (prev.safety.eStopLatched) {
    activePriorityTier = 1;
    activeReason = 'EMERGENCY_STOP';
    hardCutoff = true;
  } else if (
    validatedFaults.obstacleSensor === 'OK' &&
    obstacleStopActive &&
    !obstacleEscapeReverse &&
    !obstacleEscapeTurn
  ) {
    activePriorityTier = 2;
    activeReason = 'OBSTACLE_DETECTED';
    hardCutoff = true;
  } else if (activeSensorFaults.length > 0) {
    activePriorityTier = 3;
    activeReason = 'SENSOR_FAULT';
    hardCutoff = true;
  } else if (handleNeutral || batteryStatus === 'DEPLETED') {
    activePriorityTier = 4;
    activeReason = 'NO_USER_INPUT';
  } else {
    activePriorityTier = 5;
    activeReason = 'NORMAL_ASSISTANCE';
  }

  // 6. Motor Control Law (Section 19)
  let basePwmMagnitude = 0;
  let targetPwmLeft = 0;
  let targetPwmRight = 0;

  if (activePriorityTier === 5) {
    if (obstacleEscapeTurn) {
      // Zero-forward-advance in-place pivot away from front obstacle
      const pivotForce = Math.abs(effectiveSteer) * 45;
      basePwmMagnitude =
        config.kf * pivotForce * (1 + config.alpha * normalizedWeightWn);
      const clampedPivot = Math.round(
        clamp(basePwmMagnitude, 0, config.pwmMax)
      );
      targetPwmLeft = effectiveSteer > 0 ? clampedPivot : -clampedPivot;
      targetPwmRight = -targetPwmLeft;
      intentLabel = effectiveSteer < 0 ? 'STEER_LEFT' : 'STEER_RIGHT';
    } else if (forceDirection !== 0) {
      basePwmMagnitude =
        config.kf * effectiveForce * (1 + config.alpha * normalizedWeightWn);
      const rawLeft =
        forceDirection *
        basePwmMagnitude *
        (1 + config.steeringGain * effectiveSteer);
      const rawRight =
        forceDirection *
        basePwmMagnitude *
        (1 - config.steeringGain * effectiveSteer);

      targetPwmLeft = Math.round(
        clamp(rawLeft, -config.pwmMax, config.pwmMax)
      );
      targetPwmRight = Math.round(
        clamp(rawRight, -config.pwmMax, config.pwmMax)
      );
    } else if (config.allowInPlacePivot && !steerInDeadband) {
      const pivotForce = Math.abs(effectiveSteer) * 30;
      basePwmMagnitude =
        config.kf * pivotForce * (1 + config.alpha * normalizedWeightWn);
      const clampedPivot = Math.round(
        clamp(basePwmMagnitude, 0, config.pwmMax)
      );
      targetPwmLeft = effectiveSteer > 0 ? clampedPivot : -clampedPivot;
      targetPwmRight = -targetPwmLeft;
    }
  } else {
    intentLabel = activePriorityTier <= 3 ? 'INHIBITED' : 'NEUTRAL';
  }

  // 7. Slew-Rate Ramping vs Hard Cutoff
  let actualPwmLeft = 0;
  let actualPwmRight = 0;
  if (hardCutoff) {
    actualPwmLeft = 0;
    actualPwmRight = 0;
  } else {
    const maxStep = Math.max(1, config.rampRatePwmPerSec * dtSec);
    actualPwmLeft = Math.round(
      rampTowards(prev.motors.actualPwmLeft, targetPwmLeft, maxStep)
    );
    actualPwmRight = Math.round(
      rampTowards(prev.motors.actualPwmRight, targetPwmRight, maxStep)
    );
  }

  const leftDirection =
    actualPwmLeft > 0 ? 'FWD' : actualPwmLeft < 0 ? 'REV' : 'STOP';
  const rightDirection =
    actualPwmRight > 0 ? 'FWD' : actualPwmRight < 0 ? 'REV' : 'STOP';

  // Simulated kinematic projections from configurable wheel radius & track width
  const leftRpm = Math.round(
    (actualPwmLeft / config.pwmMax) * config.maxMotorRpm
  );
  const rightRpm = Math.round(
    (actualPwmRight / config.pwmMax) * config.maxMotorRpm
  );
  const omegaLeft = (leftRpm * 2 * Math.PI) / 60;
  const omegaRight = (rightRpm * 2 * Math.PI) / 60;
  const vLeft = omegaLeft * config.wheelRadiusM;
  const vRight = omegaRight * config.wheelRadiusM;

  const simulatedLinearVelMps = Number(((vLeft + vRight) / 2).toFixed(2));
  // Positive yaw turns +Z forward toward +X (Left when viewed from behind)
  const rawAngularVel = (vRight - vLeft) / Math.max(0.1, config.trackWidthM);
  const simulatedAngularVelRadS = Number(rawAngularVel.toFixed(2));

  const nextHeadingRad = prev.pose.headingRad + rawAngularVel * dtSec;
  const nextXM =
    prev.pose.xM +
    ((vLeft + vRight) / 2) * Math.sin(nextHeadingRad) * dtSec;
  const nextZM =
    prev.pose.zM +
    ((vLeft + vRight) / 2) * Math.cos(nextHeadingRad) * dtSec;
  const nextLeftWheelAngle = prev.pose.leftWheelAngleRad + omegaLeft * dtSec;
  const nextRightWheelAngle = prev.pose.rightWheelAngleRad + omegaRight * dtSec;

  // 8. Fall Detection State Machine (FR-07)
  let fallState = prev.safety.fallState;
  let fallCountdownRemainingSec = prev.safety.fallCountdownRemainingSec;
  let smsStatus = prev.safety.smsStatus;
  let lastSmsPayload = prev.safety.lastSmsPayload;

  const accelMag = Math.hypot(
    inputs.imuAccelG.ax,
    inputs.imuAccelG.ay,
    inputs.imuAccelG.az
  );
  const bleNearby =
    inputs.bleConnected && inputs.bleDistanceM <= config.abandonmentThresholdM;
  const bleContext: 'BLE_NEARBY' | 'BLE_ABSENT' = bleNearby
    ? 'BLE_NEARBY'
    : 'BLE_ABSENT';

  if (
    validatedFaults.imu === 'OK' &&
    fallState === 'NORMAL' &&
    accelMag >= config.fallImpactThresholdG &&
    inputs.imuTiltDeg >= config.fallTiltThresholdDeg
  ) {
    fallState = 'FALL_SUSPECTED';
    fallCountdownRemainingSec = config.fallConfirmSeconds;
    smsStatus = 'PENDING_COUNTDOWN';
    emittedAlerts.push(
      makeAlert(
        {
          category: 'FALL',
          severity: 'WARNING',
          outcome: 'TRIGGERED',
          bleContext,
          simulatedGps: inputs.simulatedGps,
          message: `Possible fall detected (Impact ${accelMag.toFixed(1)}g, Tilt ${inputs.imuTiltDeg.toFixed(0)} deg). Confirmation timer started (${config.fallConfirmSeconds}s).`,
        },
        nowIso
      )
    );
  } else if (fallState === 'FALL_SUSPECTED') {
    fallCountdownRemainingSec = Math.max(0, fallCountdownRemainingSec - dtSec);
    if (fallCountdownRemainingSec <= 0) {
      fallState = 'FALL_CONFIRMED';
      smsStatus = 'DISPATCHED_SIMULATED';
      lastSmsPayload = `[SIMULATED SMS - NO REAL TRANSMISSION] ALERT: Your AirWalk bag triggered a sudden fall${bleContext === 'BLE_ABSENT' ? ' & BLE tag separated from bag — possible kidnapping, snatching, or emergency' : ' — please check children safety'}! | BLE: ${bleContext} | Sim GPS: ${inputs.simulatedGps.lat.toFixed(4)}, ${inputs.simulatedGps.lng.toFixed(4)} (${inputs.simulatedGps.locationLabel})`;
      emittedAlerts.push(
        makeAlert(
          {
            category: 'FALL',
            severity: 'CRITICAL',
            outcome: 'DISPATCHED_SIMULATED',
            bleContext,
            simulatedGps: inputs.simulatedGps,
            message: `Fall confirmed after timeout. Simulated SMS sent to demo phone (${bleContext}).`,
          },
          nowIso
        )
      );
    }
  }

  // 9. BLE Abandonment Detection State Machine (FR-08)
  let abandonmentState = prev.safety.abandonmentState;
  let abandonmentCountdownRemainingSec =
    prev.safety.abandonmentCountdownRemainingSec;

  if (!bleNearby) {
    if (abandonmentState === 'SECURE') {
      abandonmentState = 'SEPARATION_WARNING';
      abandonmentCountdownRemainingSec = config.abandonmentDelaySeconds;
      if (smsStatus === 'IDLE' || smsStatus === 'CANCELLED') {
        smsStatus = 'PENDING_COUNTDOWN';
      }
      emittedAlerts.push(
        makeAlert(
          {
            category: 'ABANDONMENT',
            severity: 'WARNING',
            outcome: 'TRIGGERED',
            bleContext: 'BLE_ABSENT',
            simulatedGps: inputs.simulatedGps,
            message: `BLE separation detected (${inputs.bleConnected ? `${inputs.bleDistanceM.toFixed(1)}m > ${config.abandonmentThresholdM}m` : 'BLE Disconnected'}). Abandonment timer started (${config.abandonmentDelaySeconds}s).`,
          },
          nowIso
        )
      );
    } else if (abandonmentState === 'SEPARATION_WARNING') {
      abandonmentCountdownRemainingSec = Math.max(
        0,
        abandonmentCountdownRemainingSec - dtSec
      );
      if (abandonmentCountdownRemainingSec <= 0) {
        abandonmentState = 'ABANDONED_CONFIRMED';
        smsStatus = 'DISPATCHED_SIMULATED';
        lastSmsPayload = `[SIMULATED SMS - NO REAL TRANSMISSION] ALERT: BLE tag separated from your AirWalk bag (> ${config.abandonmentDelaySeconds}s) — possible snatching, kidnapping, or abandonment! | Sim GPS: ${inputs.simulatedGps.lat.toFixed(4)}, ${inputs.simulatedGps.lng.toFixed(4)} (${inputs.simulatedGps.locationLabel})`;
        emittedAlerts.push(
          makeAlert(
            {
              category: 'ABANDONMENT',
              severity: 'CRITICAL',
              outcome: 'DISPATCHED_SIMULATED',
              bleContext: 'BLE_ABSENT',
              simulatedGps: inputs.simulatedGps,
              message:
                'Sustained BLE separation confirmed. Simulated snatching/abandonment SMS sent to demo phone.',
            },
            nowIso
          )
        );
      }
    }
  } else {
    if (abandonmentState === 'SEPARATION_WARNING') {
      abandonmentState = 'SECURE';
      abandonmentCountdownRemainingSec = 0;
      if (fallState !== 'FALL_SUSPECTED') {
        smsStatus = 'CANCELLED';
      }
      emittedAlerts.push(
        makeAlert(
          {
            category: 'ABANDONMENT',
            severity: 'INFO',
            outcome: 'CANCELLED',
            bleContext: 'BLE_NEARBY',
            simulatedGps: inputs.simulatedGps,
            message: `Pending abandonment alert auto-cancelled: BLE proximity returned (${inputs.bleDistanceM.toFixed(1)}m).`,
          },
          nowIso
        )
      );
    } else if (abandonmentState === 'ABANDONED_CONFIRMED') {
      // Owner returned after confirmation -> allow recovery to SECURE
      abandonmentState = 'SECURE';
      abandonmentCountdownRemainingSec = 0;
      emittedAlerts.push(
        makeAlert(
          {
            category: 'ABANDONMENT',
            severity: 'INFO',
            outcome: 'RESOLVED',
            bleContext: 'BLE_NEARBY',
            simulatedGps: inputs.simulatedGps,
            message: `BLE proximity restored (${inputs.bleDistanceM.toFixed(1)}m). Abandonment state cleared.`,
          },
          nowIso
        )
      );
    }
  }

  const nextMotors: MotorOutputState = {
    netWeightKg,
    normalizedWeightWn: Number(normalizedWeightWn.toFixed(3)),
    hx711RawAdc,
    overloadWarning,
    effectiveForce: Number(effectiveForce.toFixed(2)),
    forceDirection,
    intentLabel,
    basePwmMagnitude: Number(basePwmMagnitude.toFixed(2)),
    targetPwmLeft,
    targetPwmRight,
    actualPwmLeft,
    actualPwmRight,
    leftDirection,
    rightDirection,
    leftRpm,
    rightRpm,
    simulatedLinearVelMps,
    simulatedAngularVelRadS,
  };

  const nextSafety: SafetyMonitorState = {
    ...prev.safety,
    obstacleStopActive,
    activeSensorFaults,
    validatedFaults,
    handleNeutral,
    activePriorityTier,
    activeReason,
    fallState,
    fallCountdownRemainingSec: Number(fallCountdownRemainingSec.toFixed(3)),
    abandonmentState,
    abandonmentCountdownRemainingSec: Number(
      abandonmentCountdownRemainingSec.toFixed(3)
    ),
    smsStatus,
    lastSmsPayload,
    bleRssiDbm: estimateBleRssi(inputs.bleConnected, inputs.bleDistanceM),
    batteryStatus,
    simulatedVoltageV,
  };

  return {
    nextState: {
      inputs: {
        ...inputs,
        batteryPercent: Number(nextBatteryPercent.toFixed(2)),
      },
      faults,
      config,
      motors: nextMotors,
      safety: nextSafety,
      pose: {
        xM: nextXM,
        zM: nextZM,
        headingRad: nextHeadingRad,
        leftWheelAngleRad: nextLeftWheelAngle,
        rightWheelAngleRad: nextRightWheelAngle,
      },
    },
    emittedAlerts,
  };
}
