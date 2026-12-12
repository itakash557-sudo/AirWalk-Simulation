import { describe, expect, it } from 'vitest';
import { AIRWALK_TEST_SUITE } from './testSuite';
import { stepSimulation } from './simulationStep';
import { useSimulationStore } from '../store/useSimulationStore';
import {
  DEFAULT_CONTROL_CONFIG,
  DEFAULT_SENSOR_FAULTS,
  DEFAULT_SENSOR_INPUTS,
  INITIAL_KINEMATIC_POSE,
  INITIAL_MOTOR_STATE,
  INITIAL_SAFETY_STATE,
} from './defaults';

describe('AirWalk Simulation Engine', () => {
  it('never actuates motors from backpack weight alone when handle is neutral', () => {
    let state = {
      inputs: { ...DEFAULT_SENSOR_INPUTS, grossWeightKg: 20, handleForceN: 0 },
      faults: { ...DEFAULT_SENSOR_FAULTS },
      config: { ...DEFAULT_CONTROL_CONFIG },
      motors: { ...INITIAL_MOTOR_STATE },
      safety: { ...INITIAL_SAFETY_STATE },
      pose: { ...INITIAL_KINEMATIC_POSE },
    };

    for (let i = 0; i < 20; i++) {
      state = stepSimulation(state, 0.05).nextState;
    }

    expect(state.motors.actualPwmLeft).toBe(0);
    expect(state.motors.actualPwmRight).toBe(0);
    expect(state.safety.activePriorityTier).toBe(4);
  });

  for (const tc of AIRWALK_TEST_SUITE) {
    it(`${tc.id}: ${tc.name}`, () => {
      const result = tc.run();
      expect(result.status).toBe('PASS');
    });
  }

  it('physically translates forward, reverse, turns left/right, and halts on obstacle/E-Stop', () => {
    const base = {
      inputs: { ...DEFAULT_SENSOR_INPUTS, grossWeightKg: 10, handleForceN: 65, steeringInput: 0 },
      faults: { ...DEFAULT_SENSOR_FAULTS },
      config: { ...DEFAULT_CONTROL_CONFIG },
      motors: { ...INITIAL_MOTOR_STATE },
      safety: { ...INITIAL_SAFETY_STATE },
      pose: { ...INITIAL_KINEMATIC_POSE },
    };

    // 1. Forward translation (+Z)
    let fwd = base;
    for (let i = 0; i < 30; i++) fwd = stepSimulation(fwd, 0.05).nextState;
    expect(fwd.pose.zM).toBeGreaterThan(0.3);
    expect(fwd.pose.leftWheelAngleRad).toBeGreaterThan(0);

    // 2. Reverse translation (-Z)
    let rev = {
      ...base,
      inputs: { ...base.inputs, handleForceN: -65 },
    };
    for (let i = 0; i < 30; i++) rev = stepSimulation(rev, 0.05).nextState;
    expect(rev.pose.zM).toBeLessThan(-0.3);
    expect(rev.pose.leftWheelAngleRad).toBeLessThan(0);

    // 3. Left turn (+X, +headingRad)
    let left = {
      ...base,
      inputs: { ...base.inputs, handleForceN: 50, steeringInput: -0.75 },
    };
    for (let i = 0; i < 30; i++) left = stepSimulation(left, 0.05).nextState;
    expect(left.pose.headingRad).toBeGreaterThan(0.1);
    expect(left.pose.xM).toBeGreaterThan(0.05);

    // 4. Right turn (-X, -headingRad)
    let right = {
      ...base,
      inputs: { ...base.inputs, handleForceN: 50, steeringInput: 0.75 },
    };
    for (let i = 0; i < 30; i++) right = stepSimulation(right, 0.05).nextState;
    expect(right.pose.headingRad).toBeLessThan(-0.1);
    expect(right.pose.xM).toBeLessThan(-0.05);

    // 5. Obstacle stops translation immediately
    const obsStopped = stepSimulation(
      { ...fwd, inputs: { ...fwd.inputs, obstacleDistanceCm: 25 } },
      0.05
    ).nextState;
    expect(obsStopped.motors.simulatedLinearVelMps).toBe(0);
    expect(obsStopped.pose.zM).toBeCloseTo(fwd.pose.zM, 5);
  });

  it('keeps obstacleWorldPos stationary while backpack drives forward toward it', () => {
    const store = useSimulationStore.getState();
    store.resetSimulation();
    const initialObs = { ...useSimulationStore.getState().obstacleWorldPos };

    store.updateInputs({ handleForceN: 70, steeringInput: 0 });
    for (let i = 0; i < 40; i++) {
      useSimulationStore.getState().tick(0.05);
    }

    const after = useSimulationStore.getState();
    expect(after.pose.zM).toBeGreaterThan(0.5);
    expect(after.obstacleWorldPos.xM).toBe(initialObs.xM);
    expect(after.obstacleWorldPos.zM).toBe(initialObs.zM);
    expect(after.inputs.obstacleDistanceCm).toBeLessThan(200);
  });

  it('allows safe pivot turn and reverse escape when front obstacle stops forward motion', () => {
    const blocked = stepSimulation(
      {
        inputs: {
          ...DEFAULT_SENSOR_INPUTS,
          grossWeightKg: 10,
          handleForceN: 60,
          steeringInput: 0,
          obstacleDistanceCm: 35,
        },
        faults: { ...DEFAULT_SENSOR_FAULTS },
        config: { ...DEFAULT_CONTROL_CONFIG },
        motors: { ...INITIAL_MOTOR_STATE },
        safety: { ...INITIAL_SAFETY_STATE },
        pose: { ...INITIAL_KINEMATIC_POSE },
      },
      0.05
    ).nextState;

    expect(blocked.safety.activePriorityTier).toBe(2);
    expect(blocked.motors.actualPwmLeft).toBe(0);

    // Steering Left while front obstacle is present pivots without advancing forward
    let pivoted = blocked;
    for (let i = 0; i < 15; i++) {
      pivoted = stepSimulation(
        {
          ...pivoted,
          inputs: { ...pivoted.inputs, handleForceN: 50, steeringInput: -0.75 },
        },
        0.05
      ).nextState;
    }
    expect(pivoted.motors.actualPwmLeft).toBeLessThan(0);
    expect(pivoted.motors.actualPwmRight).toBeGreaterThan(0);
    expect(pivoted.motors.simulatedLinearVelMps).toBe(0);
    expect(pivoted.pose.headingRad).toBeGreaterThan(0.05);

    // Reversing backs away safely
    const backed = stepSimulation(
      {
        ...blocked,
        inputs: { ...blocked.inputs, handleForceN: -60, steeringInput: 0 },
      },
      0.05
    ).nextState;
    expect(backed.motors.actualPwmLeft).toBeLessThan(0);
    expect(backed.motors.actualPwmRight).toBeLessThan(0);
  });
});
