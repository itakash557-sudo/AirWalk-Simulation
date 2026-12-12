import {
  DEFAULT_CONTROL_CONFIG,
  DEFAULT_SENSOR_FAULTS,
  DEFAULT_SENSOR_INPUTS,
  INITIAL_KINEMATIC_POSE,
  INITIAL_MOTOR_STATE,
  INITIAL_SAFETY_STATE,
} from './defaults';
import { stepSimulation } from './simulationStep';
import type {
  AlertRecord,
  ControlConfig,
  EngineTickState,
  SensorFaults,
  SensorInputs,
  TestCaseDefinition,
  TestExecutionResult,
} from './types';

function createCleanState(
  inputOverrides: Partial<SensorInputs> = {},
  faultOverrides: Partial<SensorFaults> = {},
  configOverrides: Partial<ControlConfig> = {},
  eStopLatched = false
): EngineTickState {
  return {
    inputs: { ...DEFAULT_SENSOR_INPUTS, ...inputOverrides },
    faults: { ...DEFAULT_SENSOR_FAULTS, ...faultOverrides },
    config: { ...DEFAULT_CONTROL_CONFIG, ...configOverrides },
    motors: { ...INITIAL_MOTOR_STATE },
    safety: { ...INITIAL_SAFETY_STATE, eStopLatched },
    pose: { ...INITIAL_KINEMATIC_POSE },
  };
}

function advanceTicks(
  state: EngineTickState,
  ticks: number,
  dtSec = 0.05
): { state: EngineTickState; alerts: AlertRecord[] } {
  let curr = state;
  const alerts: AlertRecord[] = [];
  for (let i = 0; i < ticks; i++) {
    const res = stepSimulation(curr, dtSec);
    curr = res.nextState;
    alerts.push(...res.emittedAlerts);
  }
  return { state: curr, alerts };
}

export const AIRWALK_TEST_SUITE: TestCaseDefinition[] = [
  {
    id: 'TC-01',
    name: 'Normal forward movement',
    requirementRefs: ['FR-02', 'FR-03'],
    initialConditions:
      'E-Stop off; all sensors OK; obstacle 200 cm; W_net = 10 kg (Wn=0.5); Kf=1.5, alpha=0.8; handle neutral.',
    inputValues: 'handleForceN = +45, steeringInput = 0, run 40 ticks (2.0s)',
    expectedResult:
      'Tier 5 active; targetPwmLeft = +84, targetPwmRight = +84; actualPwm ramps to +84 FWD.',
    run: (): TestExecutionResult => {
      const init = createCleanState({
        grossWeightKg: 10,
        handleForceN: 45,
        steeringInput: 0,
      });
      const { state } = advanceTicks(init, 40, 0.05);
      const passed =
        state.safety.activePriorityTier === 5 &&
        state.motors.targetPwmLeft === 84 &&
        state.motors.targetPwmRight === 84 &&
        state.motors.actualPwmLeft === 84 &&
        state.motors.actualPwmRight === 84 &&
        state.motors.leftDirection === 'FWD' &&
        state.motors.rightDirection === 'FWD';
      return {
        testId: 'TC-01',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `Tier=${state.safety.activePriorityTier}, Target=(${state.motors.targetPwmLeft}, ${state.motors.targetPwmRight}), Actual=(${state.motors.actualPwmLeft}, ${state.motors.actualPwmRight}) [${state.motors.leftDirection}/${state.motors.rightDirection}]`,
        details: [
          `Wn = ${state.motors.normalizedWeightWn}`,
          `Base PWM magnitude = ${state.motors.basePwmMagnitude}`,
          `Actual PWM = (${state.motors.actualPwmLeft}, ${state.motors.actualPwmRight})`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 10, handleForceN: 45, steeringInput: 0 },
        },
      };
    },
  },
  {
    id: 'TC-02',
    name: 'Reverse movement',
    requirementRefs: ['FR-02', 'FR-03'],
    initialConditions:
      'E-Stop off; sensors OK; obstacle 200 cm; W_net = 10 kg; handle neutral.',
    inputValues: 'handleForceN = -45, steeringInput = 0, run 40 ticks (2.0s)',
    expectedResult:
      'Tier 5 active; targetPwmLeft = -84, targetPwmRight = -84; actualPwm ramps to -84 REV.',
    run: (): TestExecutionResult => {
      const init = createCleanState({
        grossWeightKg: 10,
        handleForceN: -45,
        steeringInput: 0,
      });
      const { state } = advanceTicks(init, 40, 0.05);
      const passed =
        state.safety.activePriorityTier === 5 &&
        state.motors.targetPwmLeft === -84 &&
        state.motors.targetPwmRight === -84 &&
        state.motors.actualPwmLeft === -84 &&
        state.motors.actualPwmRight === -84 &&
        state.motors.leftDirection === 'REV' &&
        state.motors.rightDirection === 'REV';
      return {
        testId: 'TC-02',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `Tier=${state.safety.activePriorityTier}, Target=(${state.motors.targetPwmLeft}, ${state.motors.targetPwmRight}), Actual=(${state.motors.actualPwmLeft}, ${state.motors.actualPwmRight}) [${state.motors.leftDirection}/${state.motors.rightDirection}]`,
        details: [
          `Force direction = ${state.motors.forceDirection}`,
          `Actual PWM = (${state.motors.actualPwmLeft}, ${state.motors.actualPwmRight})`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 10, handleForceN: -45, steeringInput: 0 },
        },
      };
    },
  },
  {
    id: 'TC-03A',
    name: 'Left steering (differential)',
    requirementRefs: ['FR-02', 'FR-03'],
    initialConditions:
      'E-Stop off; sensors OK; obstacle 200 cm; W_net = 10 kg; Ks = 0.6.',
    inputValues:
      'handleForceN = +45, steeringInput = -0.5, run 40 ticks (2.0s)',
    expectedResult:
      'Differential left arc: targetPwmLeft = +59, targetPwmRight = +109 (PWM_R > PWM_L > 0).',
    run: (): TestExecutionResult => {
      const init = createCleanState({
        grossWeightKg: 10,
        handleForceN: 45,
        steeringInput: -0.5,
      });
      const { state } = advanceTicks(init, 40, 0.05);
      const passed =
        state.motors.actualPwmLeft === 59 &&
        state.motors.actualPwmRight === 109 &&
        state.motors.actualPwmRight > state.motors.actualPwmLeft;
      return {
        testId: 'TC-03A',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `PWM_L=${state.motors.actualPwmLeft}, PWM_R=${state.motors.actualPwmRight} (Intent=${state.motors.intentLabel})`,
        details: [
          `Left motor slowed to ${state.motors.actualPwmLeft}, Right motor boosted to ${state.motors.actualPwmRight}`,
          `Simulated angular velocity = ${state.motors.simulatedAngularVelRadS} rad/s`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 10, handleForceN: 45, steeringInput: -0.5 },
        },
      };
    },
  },
  {
    id: 'TC-03B',
    name: 'Right steering (differential)',
    requirementRefs: ['FR-02', 'FR-03'],
    initialConditions:
      'E-Stop off; sensors OK; obstacle 200 cm; W_net = 10 kg; Ks = 0.6.',
    inputValues:
      'handleForceN = +45, steeringInput = +0.5, run 40 ticks (2.0s)',
    expectedResult:
      'Differential right arc: targetPwmLeft = +109, targetPwmRight = +59 (PWM_L > PWM_R > 0).',
    run: (): TestExecutionResult => {
      const init = createCleanState({
        grossWeightKg: 10,
        handleForceN: 45,
        steeringInput: 0.5,
      });
      const { state } = advanceTicks(init, 40, 0.05);
      const passed =
        state.motors.actualPwmLeft === 109 &&
        state.motors.actualPwmRight === 59 &&
        state.motors.actualPwmLeft > state.motors.actualPwmRight;
      return {
        testId: 'TC-03B',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `PWM_L=${state.motors.actualPwmLeft}, PWM_R=${state.motors.actualPwmRight} (Intent=${state.motors.intentLabel})`,
        details: [
          `Left motor boosted to ${state.motors.actualPwmLeft}, Right motor slowed to ${state.motors.actualPwmRight}`,
          `Simulated angular velocity = ${state.motors.simulatedAngularVelRadS} rad/s`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 10, handleForceN: 45, steeringInput: 0.5 },
        },
      };
    },
  },
  {
    id: 'TC-04',
    name: 'Different backpack weights',
    requirementRefs: ['FR-01', 'FR-03'],
    initialConditions:
      'E-Stop off; sensors OK; obstacle 200 cm; constant handleForceN = +45.',
    inputValues: 'Case A: W_net = 0 kg (Wn=0). Case B: W_net = 20 kg (Wn=1.0).',
    expectedResult:
      'Case A steady PWM = +60; Case B steady PWM = +108 (1.8x compensation).',
    run: (): TestExecutionResult => {
      const caseA = advanceTicks(
        createCleanState({ grossWeightKg: 0, handleForceN: 45 }),
        40
      ).state;
      const caseB = advanceTicks(
        createCleanState({ grossWeightKg: 20, handleForceN: 45 }),
        40
      ).state;
      const passed =
        caseA.motors.actualPwmLeft === 60 && caseB.motors.actualPwmLeft === 108;
      return {
        testId: 'TC-04',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `0kg -> PWM=${caseA.motors.actualPwmLeft}; 20kg -> PWM=${caseB.motors.actualPwmLeft} (ratio ${(caseB.motors.actualPwmLeft / Math.max(1, caseA.motors.actualPwmLeft)).toFixed(2)}x)`,
        details: [
          `0 kg Wn=${caseA.motors.normalizedWeightWn}, PWM=${caseA.motors.actualPwmLeft}`,
          `20 kg Wn=${caseB.motors.normalizedWeightWn}, PWM=${caseB.motors.actualPwmLeft}`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 20, handleForceN: 45, steeringInput: 0 },
        },
      };
    },
  },
  {
    id: 'TC-05',
    name: 'Different handle-force levels & PWM clamp',
    requirementRefs: ['FR-02', 'FR-03'],
    initialConditions: 'E-Stop off; sensors OK; W_net = 0 kg, Kf = 1.5.',
    inputValues:
      'Step A: F=+25. Step B: F=+85. Step C: F=+100 with Kf=3.5 (clamp test).',
    expectedResult:
      'Step A PWM = +30; Step B PWM = +120; Step C clamped at pwmMax = +255.',
    run: (): TestExecutionResult => {
      const stepA = advanceTicks(
        createCleanState({ grossWeightKg: 0, handleForceN: 25 }),
        40
      ).state;
      const stepB = advanceTicks(
        createCleanState({ grossWeightKg: 0, handleForceN: 85 }),
        40
      ).state;
      const stepC = advanceTicks(
        createCleanState(
          { grossWeightKg: 0, handleForceN: 100 },
          {},
          { kf: 3.5 }
        ),
        40
      ).state;
      const passed =
        stepA.motors.actualPwmLeft === 30 &&
        stepB.motors.actualPwmLeft === 120 &&
        stepC.motors.actualPwmLeft === 255;
      return {
        testId: 'TC-05',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `F=25 -> ${stepA.motors.actualPwmLeft}; F=85 -> ${stepB.motors.actualPwmLeft}; F=100 (Kf=3.5) -> ${stepC.motors.actualPwmLeft} (clamped <= 255)`,
        details: [
          `Step A (F=25, Feff=20): PWM=${stepA.motors.actualPwmLeft}`,
          `Step B (F=85, Feff=80): PWM=${stepB.motors.actualPwmLeft}`,
          `Step C (F=100, Kf=3.5): unclamped=${stepC.motors.basePwmMagnitude}, clamped=${stepC.motors.actualPwmLeft}`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 0, handleForceN: 85, steeringInput: 0 },
        },
      };
    },
  },
  {
    id: 'TC-06',
    name: 'Neutral handle release & weight-only check',
    requirementRefs: ['FR-01', 'FR-02', 'FR-03'],
    initialConditions:
      'Part A: Active motion (PWM=+84). Part B: Neutral handle at 0 kg.',
    inputValues:
      'Part A: Set handleForceN=0. Part B: Sweep weight 0 -> 20 kg with F=0.',
    expectedResult:
      'Part A: Tier 4, PWM ramps to 0. Part B: PWM remains 0 at 20 kg.',
    run: (): TestExecutionResult => {
      const moving = advanceTicks(
        createCleanState({ grossWeightKg: 10, handleForceN: 45 }),
        40
      ).state;
      const releasedState: EngineTickState = {
        ...moving,
        inputs: { ...moving.inputs, handleForceN: 0, steeringInput: 0 },
      };
      const after1Tick = stepSimulation(releasedState, 0.05).nextState;
      const afterRelease = advanceTicks(releasedState, 30).state;
      const weightOnly = advanceTicks(
        createCleanState({ grossWeightKg: 20, handleForceN: 0 }),
        20
      ).state;

      const passed =
        after1Tick.safety.activePriorityTier === 4 &&
        after1Tick.motors.actualPwmLeft < moving.motors.actualPwmLeft &&
        afterRelease.motors.actualPwmLeft === 0 &&
        afterRelease.motors.actualPwmRight === 0 &&
        weightOnly.motors.actualPwmLeft === 0 &&
        weightOnly.motors.actualPwmRight === 0;
      return {
        testId: 'TC-06',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `Release: ${moving.motors.actualPwmLeft} -> ${after1Tick.motors.actualPwmLeft} (1 tick) -> ${afterRelease.motors.actualPwmLeft}; Weight-only 20kg PWM=${weightOnly.motors.actualPwmLeft}`,
        details: [
          `Tier after release = ${afterRelease.safety.activePriorityTier} (${afterRelease.safety.activeReason})`,
          `Weight 20 kg with F=0 -> PWM=(${weightOnly.motors.actualPwmLeft}, ${weightOnly.motors.actualPwmRight})`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 20, handleForceN: 0, steeringInput: 0 },
        },
      };
    },
  },
  {
    id: 'TC-07',
    name: 'Obstacle detection override',
    requirementRefs: ['FR-04'],
    initialConditions:
      'Active forward motion (PWM=+84), obstacle threshold = 50 cm.',
    inputValues:
      'Set obstacleDistanceCm = 35 cm while handleForceN remains +45.',
    expectedResult:
      'Immediate Tier 2 (OBSTACLE_DETECTED) override in 1 tick; PWM_L = 0, PWM_R = 0 without ramp.',
    run: (): TestExecutionResult => {
      const moving = advanceTicks(
        createCleanState({ grossWeightKg: 10, handleForceN: 45 }),
        40
      ).state;
      const withObstacle: EngineTickState = {
        ...moving,
        inputs: { ...moving.inputs, obstacleDistanceCm: 35 },
      };
      const next = stepSimulation(withObstacle, 0.05).nextState;
      const passed =
        next.safety.activePriorityTier === 2 &&
        next.safety.activeReason === 'OBSTACLE_DETECTED' &&
        next.motors.actualPwmLeft === 0 &&
        next.motors.actualPwmRight === 0;
      return {
        testId: 'TC-07',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `Tier=${next.safety.activePriorityTier} (${next.safety.activeReason}), PWM=(${next.motors.actualPwmLeft}, ${next.motors.actualPwmRight}) in 1 tick`,
        details: [
          `Pre-obstacle PWM = ${moving.motors.actualPwmLeft}`,
          `Post-obstacle 1-tick PWM = (${next.motors.actualPwmLeft}, ${next.motors.actualPwmRight})`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: {
            grossWeightKg: 10,
            handleForceN: 45,
            obstacleDistanceCm: 35,
          },
        },
      };
    },
  },
  {
    id: 'TC-08',
    name: 'Emergency stop trigger, latch & reset',
    requirementRefs: ['FR-05'],
    initialConditions: 'Active forward motion (PWM=+84).',
    inputValues:
      '1) Trigger E-Stop. 2) Apply F=+100 while latched. 3) Reset E-Stop manually.',
    expectedResult:
      '1) Immediate Tier 1 PWM=0. 2) Latched at 0 despite F=+100. 3) Resumes only after reset.',
    run: (): TestExecutionResult => {
      const moving = advanceTicks(
        createCleanState({ grossWeightKg: 10, handleForceN: 45 }),
        40
      ).state;
      const latchedInput: EngineTickState = {
        ...moving,
        inputs: { ...moving.inputs, handleForceN: 100 },
        safety: { ...moving.safety, eStopLatched: true },
      };
      const stepLatched = stepSimulation(latchedInput, 0.05).nextState;
      const pushedWhileLatched = advanceTicks(stepLatched, 10).state;
      const resetState: EngineTickState = {
        ...pushedWhileLatched,
        inputs: { ...pushedWhileLatched.inputs, handleForceN: 45 },
        safety: { ...pushedWhileLatched.safety, eStopLatched: false },
      };
      const afterReset = advanceTicks(resetState, 20).state;
      const passed =
        stepLatched.safety.activePriorityTier === 1 &&
        stepLatched.motors.actualPwmLeft === 0 &&
        pushedWhileLatched.motors.actualPwmLeft === 0 &&
        afterReset.safety.activePriorityTier === 5 &&
        afterReset.motors.actualPwmLeft > 0;
      return {
        testId: 'TC-08',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `E-Stop 1-tick PWM=${stepLatched.motors.actualPwmLeft}; Latched+F=100 PWM=${pushedWhileLatched.motors.actualPwmLeft}; Post-reset PWM=${afterReset.motors.actualPwmLeft}`,
        details: [
          `Latched Tier = ${pushedWhileLatched.safety.activePriorityTier} (${pushedWhileLatched.safety.activeReason})`,
          `Post-manual-reset Tier = ${afterReset.safety.activePriorityTier}, PWM = ${afterReset.motors.actualPwmLeft}`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 10, handleForceN: 45 },
          eStopLatched: true,
        },
      };
    },
  },
  {
    id: 'TC-09',
    name: 'Sensor disconnection fault shutdown',
    requirementRefs: ['FR-06'],
    initialConditions: 'Active forward motion (PWM=+84), all sensors OK.',
    inputValues:
      'Inject DISCONNECTED on LoadCell, HandleForce, and ObstacleSensor.',
    expectedResult:
      'Immediate Tier 3 (SENSOR_FAULT) safe shutdown (PWM_L = 0, PWM_R = 0) for each.',
    run: (): TestExecutionResult => {
      const moving = advanceTicks(
        createCleanState({ grossWeightKg: 10, handleForceN: 45 }),
        40
      ).state;
      const lcFault = stepSimulation(
        { ...moving, faults: { ...moving.faults, loadCell: 'DISCONNECTED' } },
        0.05
      ).nextState;
      const hfFault = stepSimulation(
        {
          ...moving,
          faults: { ...moving.faults, handleForce: 'DISCONNECTED' },
        },
        0.05
      ).nextState;
      const obsFault = stepSimulation(
        {
          ...moving,
          faults: { ...moving.faults, obstacleSensor: 'DISCONNECTED' },
        },
        0.05
      ).nextState;
      const passed =
        lcFault.safety.activePriorityTier === 3 &&
        lcFault.motors.actualPwmLeft === 0 &&
        hfFault.safety.activePriorityTier === 3 &&
        hfFault.motors.actualPwmLeft === 0 &&
        obsFault.safety.activePriorityTier === 3 &&
        obsFault.motors.actualPwmLeft === 0;
      return {
        testId: 'TC-09',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `LoadCell->Tier${lcFault.safety.activePriorityTier}(PWM=${lcFault.motors.actualPwmLeft}), Handle->Tier${hfFault.safety.activePriorityTier}(PWM=${hfFault.motors.actualPwmLeft}), Obstacle->Tier${obsFault.safety.activePriorityTier}(PWM=${obsFault.motors.actualPwmLeft})`,
        details: [
          `LoadCell fault reason: ${lcFault.safety.activeSensorFaults.join(', ')}`,
          `Handle fault reason: ${hfFault.safety.activeSensorFaults.join(', ')}`,
          `Obstacle fault reason: ${obsFault.safety.activeSensorFaults.join(', ')}`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { grossWeightKg: 10, handleForceN: 45 },
          faults: { loadCell: 'DISCONNECTED' },
        },
      };
    },
  },
  {
    id: 'TC-10',
    name: 'Fall event with BLE nearby',
    requirementRefs: ['FR-07', 'FR-09'],
    initialConditions:
      'Normal upright; bleConnected=true, bleDistanceM=1.2 m, fallConfirmSeconds=10s.',
    inputValues:
      'Inject impact 3.2g + tilt 75 deg; advance 10.5s without cancel.',
    expectedResult:
      'Transitions NORMAL -> FALL_SUSPECTED -> FALL_CONFIRMED; simulated SMS logged with BLE_NEARBY.',
    run: (): TestExecutionResult => {
      const init = createCleanState({
        bleConnected: true,
        bleDistanceM: 1.2,
        imuAccelG: { ax: 2.2, ay: 1.5, az: 1.8 }, // mag ~3.21g
        imuTiltDeg: 75,
      });
      const firstTick = stepSimulation(init, 0.05);
      const afterTimeout = advanceTicks(firstTick.nextState, 210, 0.05);
      const allAlerts = [...firstTick.emittedAlerts, ...afterTimeout.alerts];
      const dispatched = allAlerts.find(
        (a) => a.category === 'FALL' && a.outcome === 'DISPATCHED_SIMULATED'
      );
      const passed =
        firstTick.nextState.safety.fallState === 'FALL_SUSPECTED' &&
        afterTimeout.state.safety.fallState === 'FALL_CONFIRMED' &&
        afterTimeout.state.safety.smsStatus === 'DISPATCHED_SIMULATED' &&
        dispatched?.bleContext === 'BLE_NEARBY';
      return {
        testId: 'TC-10',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `Initial=${firstTick.nextState.safety.fallState} -> Final=${afterTimeout.state.safety.fallState}, SMS=${afterTimeout.state.safety.smsStatus}, BLE=${dispatched?.bleContext ?? 'NONE'}`,
        details: [
          `Payload: ${afterTimeout.state.safety.lastSmsPayload ?? 'None'}`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: {
            bleConnected: true,
            bleDistanceM: 1.2,
            imuAccelG: { ax: 2.2, ay: 1.5, az: 1.8 },
            imuTiltDeg: 75,
          },
        },
      };
    },
  },
  {
    id: 'TC-11',
    name: 'Fall event with BLE absent',
    requirementRefs: ['FR-07', 'FR-08', 'FR-09'],
    initialConditions:
      'Normal upright; bleConnected=false, bleDistanceM=15 m.',
    inputValues: 'Inject impact 3.2g + tilt 75 deg; advance 10.5s.',
    expectedResult:
      'FALL_CONFIRMED; simulated SMS logged tagged BLE_ABSENT with simulated GPS.',
    run: (): TestExecutionResult => {
      const init = createCleanState({
        bleConnected: false,
        bleDistanceM: 15,
        imuAccelG: { ax: 2.2, ay: 1.5, az: 1.8 },
        imuTiltDeg: 75,
      });
      const { state, alerts } = advanceTicks(init, 215, 0.05);
      const dispatched = alerts.find(
        (a) => a.category === 'FALL' && a.outcome === 'DISPATCHED_SIMULATED'
      );
      const passed =
        state.safety.fallState === 'FALL_CONFIRMED' &&
        state.safety.smsStatus === 'DISPATCHED_SIMULATED' &&
        dispatched?.bleContext === 'BLE_ABSENT';
      return {
        testId: 'TC-11',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `Fall=${state.safety.fallState}, SMS=${state.safety.smsStatus}, BLE=${dispatched?.bleContext ?? 'NONE'}`,
        details: [
          `Simulated SMS: ${state.safety.lastSmsPayload ?? 'None'}`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: {
            bleConnected: false,
            bleDistanceM: 15,
            imuAccelG: { ax: 2.2, ay: 1.5, az: 1.8 },
            imuTiltDeg: 75,
          },
        },
      };
    },
  },
  {
    id: 'TC-12',
    name: 'Abandonment detection & return cancellation',
    requirementRefs: ['FR-08'],
    initialConditions:
      'bleConnected=true, threshold=5.0 m, delay=10s.',
    inputValues:
      'Step A: distance=8.0 m for 5s then return to 2.0 m. Step B: distance=8.0 m for 11s.',
    expectedResult:
      'Step A: Enters SEPARATION_WARNING then auto-cancels to SECURE. Step B: Escalates to ABANDONED_CONFIRMED.',
    run: (): TestExecutionResult => {
      // Step A: separate for 5s, then return
      const separated = advanceTicks(
        createCleanState({ bleConnected: true, bleDistanceM: 8.0 }),
        100,
        0.05
      );
      const returned = stepSimulation(
        {
          ...separated.state,
          inputs: { ...separated.state.inputs, bleDistanceM: 2.0 },
        },
        0.05
      );
      // Step B: separate for 11s
      const confirmed = advanceTicks(
        createCleanState({ bleConnected: true, bleDistanceM: 8.0 }),
        220,
        0.05
      );

      const cancelAlert = returned.emittedAlerts.find(
        (a) => a.category === 'ABANDONMENT' && a.outcome === 'CANCELLED'
      );

      const passed =
        separated.state.safety.abandonmentState === 'SEPARATION_WARNING' &&
        returned.nextState.safety.abandonmentState === 'SECURE' &&
        Boolean(cancelAlert) &&
        confirmed.state.safety.abandonmentState === 'ABANDONED_CONFIRMED';

      return {
        testId: 'TC-12',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `Step A: ${separated.state.safety.abandonmentState} -> Return -> ${returned.nextState.safety.abandonmentState} (Cancelled=${Boolean(cancelAlert)}); Step B: ${confirmed.state.safety.abandonmentState}`,
        details: [
          `Step A return alert: ${cancelAlert?.message ?? 'None'}`,
          `Step B confirmed SMS status: ${confirmed.state.safety.smsStatus}`,
        ],
        executedAtIso: new Date().toISOString(),
        snapshotToLoad: {
          inputs: { bleConnected: true, bleDistanceM: 8.0 },
        },
      };
    },
  },
  {
    id: 'TC-13',
    name: 'Emergency alert simulation & disclaimer',
    requirementRefs: ['FR-09'],
    initialConditions: 'Clean state with simulated GPS coordinates configured.',
    inputValues:
      'Trigger confirmed alert; inspect AlertRecord.isSimulated and simulated payload.',
    expectedResult:
      'AlertRecord has isSimulated === true, valid simulated GPS coords, and explicit NO REAL TRANSMISSION banner.',
    run: (): TestExecutionResult => {
      const init = createCleanState({
        bleConnected: false,
        bleDistanceM: 12,
        imuAccelG: { ax: 2.5, ay: 1.5, az: 1.0 },
        imuTiltDeg: 80,
      });
      const { state, alerts } = advanceTicks(init, 215, 0.05);
      const dispatched = alerts.find(
        (a) => a.outcome === 'DISPATCHED_SIMULATED'
      );
      const passed =
        Boolean(dispatched) &&
        dispatched?.isSimulated === true &&
        Boolean(state.safety.lastSmsPayload?.includes('SIMULATED SMS')) &&
        Number.isFinite(dispatched?.simulatedGps.lat) &&
        Number.isFinite(dispatched?.simulatedGps.lng);

      return {
        testId: 'TC-13',
        status: passed ? 'PASS' : 'FAIL',
        actualResult: `isSimulated=${String(dispatched?.isSimulated)}, GPS=(${dispatched?.simulatedGps.lat}, ${dispatched?.simulatedGps.lng}), PayloadValid=${Boolean(state.safety.lastSmsPayload?.includes('SIMULATED SMS'))}`,
        details: [
          `Alert ID: ${dispatched?.id ?? 'N/A'}`,
          `Simulated Payload: ${state.safety.lastSmsPayload ?? 'N/A'}`,
        ],
        executedAtIso: new Date().toISOString(),
      };
    },
  },
];
