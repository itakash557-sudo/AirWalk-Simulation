import React from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  Bluetooth,
  Radar,
  RotateCcw,
  Scale,
  Wrench,
} from 'lucide-react';
import { HandleControlPad } from '../components/HandleControlPad';
import { useSimulationStore } from '../store/useSimulationStore';
import type { SensorHealthStatus } from '../engine/types';

const FAULT_OPTIONS: { value: SensorHealthStatus; label: string }[] = [
  { value: 'OK', label: 'OK (Healthy)' },
  { value: 'DISCONNECTED', label: 'DISCONNECTED' },
  { value: 'OUT_OF_RANGE', label: 'OUT_OF_RANGE' },
  { value: 'INVALID_NAN', label: 'INVALID_NAN' },
];

export const SensorControlScreen: React.FC = () => {
  const inputs = useSimulationStore((s) => s.inputs);
  const faults = useSimulationStore((s) => s.faults);
  const config = useSimulationStore((s) => s.config);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const updateInputs = useSimulationStore((s) => s.updateInputs);
  const updateFaults = useSimulationStore((s) => s.updateFaults);
  const updateConfig = useSimulationStore((s) => s.updateConfig);
  const tareWeight = useSimulationStore((s) => s.tareWeight);
  const resetTare = useSimulationStore((s) => s.resetTare);
  const triggerSimulatedFall = useSimulationStore((s) => s.triggerSimulatedFall);
  const resetFallAndImu = useSimulationStore((s) => s.resetFallAndImu);
  const clearAllFaults = useSimulationStore((s) => s.clearAllFaults);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">
            Virtual Sensor Control Center
          </h1>
          <p className="text-xs text-slate-400">
            Configure virtual sensor stimuli, HX711 calibration, and inject
            hardware faults (all readings are software-simulated)
          </p>
        </div>
        <button
          type="button"
          onClick={clearAllFaults}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Restore All Sensors to OK
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 1. Load Cell & HX711 Panel (FR-01) */}
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">
                FR-01: Load Cell & HX711 24-Bit ADC (Simulated)
              </h2>
            </div>
            <select
              aria-label="Load Cell Fault Mode"
              value={faults.loadCell}
              onChange={(e) =>
                updateFaults({ loadCell: e.target.value as SensorHealthStatus })
              }
              className="rounded border border-gray-700 bg-[#0B0F14] px-2 py-1 font-mono text-xs text-slate-200"
            >
              {FAULT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Gross Backpack Weight</span>
              <span className="font-mono tabular-nums text-cyan-300">
                {inputs.grossWeightKg.toFixed(1)} kg
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={0.1}
              value={Math.min(20, inputs.grossWeightKg)}
              onChange={(e) =>
                updateInputs({ grossWeightKg: Number(e.target.value) })
              }
              aria-label="Gross backpack weight slider"
              className="w-full"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500">
              <span>0.0 kg</span>
              <span>10.0 kg</span>
              <span>20.0 kg</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-lg border border-gray-800 bg-[#0B0F14] p-3 font-mono text-xs">
            <div>
              <div className="text-[10px] text-slate-500">NET WEIGHT</div>
              <div className="text-sm font-bold text-white">
                {motors.netWeightKg.toFixed(2)} kg
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">NORMALIZED Wn</div>
              <div className="text-sm font-bold text-cyan-300">
                {motors.normalizedWeightWn.toFixed(3)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">SIM HX711 ADC</div>
              <div className="text-sm font-bold text-blue-300">
                {motors.hx711RawAdc.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Calibration (counts/kg)</span>
                <span className="font-mono text-slate-200">
                  {inputs.calibrationFactor}
                </span>
              </div>
              <input
                type="range"
                min={18000}
                max={28000}
                step={200}
                value={inputs.calibrationFactor}
                onChange={(e) =>
                  updateInputs({ calibrationFactor: Number(e.target.value) })
                }
                aria-label="HX711 calibration factor"
                className="w-full"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={tareWeight}
                className="flex-1 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
              >
                Tare ({inputs.tareOffsetKg.toFixed(1)} kg)
              </button>
              <button
                type="button"
                onClick={resetTare}
                className="rounded-lg border border-gray-700 bg-[#0B0F14] px-2.5 py-1.5 text-xs text-slate-300 hover:bg-gray-800"
              >
                Zero Tare
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-gray-800 pt-2 text-[11px] text-slate-400">
            <span>Weight-alone safety check: F=0 ⇒ PWM always 0</span>
            <button
              type="button"
              onClick={() => updateInputs({ grossWeightKg: 22.0 })}
              className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300 hover:bg-amber-500/20"
            >
              Inject 22 kg Overload
            </button>
          </div>
        </section>

        {/* 2. Handle Force & Steering Panel (FR-02) */}
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">
              FR-02: Handle Force & Steering Sensor (Simulated)
            </h2>
            <select
              aria-label="Handle Force Fault Mode"
              value={faults.handleForce}
              onChange={(e) =>
                updateFaults({
                  handleForce: e.target.value as SensorHealthStatus,
                })
              }
              className="rounded border border-gray-700 bg-[#0B0F14] px-2 py-1 font-mono text-xs text-slate-200"
            >
              {FAULT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <HandleControlPad />

          <div className="grid grid-cols-2 gap-3 border-t border-gray-800 pt-3">
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Force Deadband</span>
                <span className="font-mono text-slate-200">
                  ±{config.forceDeadband} N
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                step={1}
                value={config.forceDeadband}
                onChange={(e) =>
                  updateConfig({ forceDeadband: Number(e.target.value) })
                }
                aria-label="Handle force deadband"
                className="w-full"
              />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-slate-400">Steering Deadband</span>
                <span className="font-mono text-slate-200">
                  ±{config.steeringDeadband.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={0.2}
                step={0.01}
                value={config.steeringDeadband}
                onChange={(e) =>
                  updateConfig({ steeringDeadband: Number(e.target.value) })
                }
                aria-label="Steering deadband"
                className="w-full"
              />
            </div>
          </div>
        </section>

        {/* 3. Obstacle Ultrasonic/ToF Panel (FR-04) */}
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radar className="h-5 w-5 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">
                FR-04: Ultrasonic / ToF Obstacle Sensor (Simulated)
              </h2>
            </div>
            <select
              aria-label="Obstacle Sensor Fault Mode"
              value={faults.obstacleSensor}
              onChange={(e) =>
                updateFaults({
                  obstacleSensor: e.target.value as SensorHealthStatus,
                })
              }
              className="rounded border border-gray-700 bg-[#0B0F14] px-2 py-1 font-mono text-xs text-slate-200"
            >
              {FAULT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Simulated Obstacle Distance</span>
              <span
                className={`font-mono font-bold ${
                  safety.obstacleStopActive ? 'text-red-400' : 'text-emerald-300'
                }`}
              >
                {inputs.obstacleDistanceCm.toFixed(0)} cm
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={400}
              step={1}
              value={inputs.obstacleDistanceCm}
              onChange={(e) =>
                updateInputs({ obstacleDistanceCm: Number(e.target.value) })
              }
              aria-label="Obstacle distance in cm"
              className="w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Safety Stop Threshold</span>
              <span className="font-mono text-amber-300">
                ≤ {config.obstacleThresholdCm} cm (Hysteresis +
                {config.obstacleHysteresisCm} cm)
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={150}
              step={5}
              value={config.obstacleThresholdCm}
              onChange={(e) =>
                updateConfig({ obstacleThresholdCm: Number(e.target.value) })
              }
              aria-label="Obstacle safety stop threshold"
              className="w-full"
            />
          </div>
        </section>

        {/* 4. MPU6050 IMU Panel (FR-07) */}
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">
                FR-07: MPU6050 6-Axis IMU (Simulated)
              </h2>
            </div>
            <select
              aria-label="IMU Fault Mode"
              value={faults.imu}
              onChange={(e) =>
                updateFaults({ imu: e.target.value as SensorHealthStatus })
              }
              className="rounded border border-gray-700 bg-[#0B0F14] px-2 py-1 font-mono text-xs text-slate-200"
            >
              {FAULT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <div className="rounded border border-gray-800 bg-[#0B0F14] p-2">
              <div className="text-[10px] text-slate-500">Ax (g)</div>
              <div className="text-sm text-white">
                {inputs.imuAccelG.ax.toFixed(2)}
              </div>
            </div>
            <div className="rounded border border-gray-800 bg-[#0B0F14] p-2">
              <div className="text-[10px] text-slate-500">Ay (g)</div>
              <div className="text-sm text-white">
                {inputs.imuAccelG.ay.toFixed(2)}
              </div>
            </div>
            <div className="rounded border border-gray-800 bg-[#0B0F14] p-2">
              <div className="text-[10px] text-slate-500">Az (g)</div>
              <div className="text-sm text-white">
                {inputs.imuAccelG.az.toFixed(2)}
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Chassis Tilt Angle</span>
              <span className="font-mono text-amber-300">
                {inputs.imuTiltDeg.toFixed(0)}° (Fall threshold ≥{' '}
                {config.fallTiltThresholdDeg}°)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={120}
              step={1}
              value={inputs.imuTiltDeg}
              onChange={(e) =>
                updateInputs({ imuTiltDeg: Number(e.target.value) })
              }
              aria-label="Simulated IMU tilt angle"
              className="w-full"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={triggerSimulatedFall}
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              Simulate Impact + Fall (3.2g, 75°)
            </button>
            <button
              type="button"
              onClick={resetFallAndImu}
              className="rounded-lg border border-gray-700 bg-[#0B0F14] px-3 py-2 text-xs text-slate-300 hover:bg-gray-800"
            >
              Reset Upright
            </button>
          </div>
        </section>

        {/* 5. BLE Proximity & Battery Simulation (FR-08, FR-10) */}
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4 lg:col-span-2">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bluetooth className="h-5 w-5 text-blue-400" />
                  <h2 className="text-sm font-semibold text-white">
                    FR-08: BLE Paired Device Proximity (Simulated)
                  </h2>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={inputs.bleConnected}
                    onChange={(e) =>
                      updateInputs({ bleConnected: e.target.checked })
                    }
                    className="h-4 w-4 accent-cyan-500"
                  />
                  <span>{inputs.bleConnected ? 'Connected' : 'Disconnected'}</span>
                </label>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-400">Owner Separation Distance</span>
                  <span className="font-mono text-cyan-300">
                    {inputs.bleDistanceM.toFixed(1)} m (RSSI:{' '}
                    {safety.bleRssiDbm} dBm)
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={25}
                  step={0.5}
                  value={inputs.bleDistanceM}
                  onChange={(e) =>
                    updateInputs({ bleDistanceM: Number(e.target.value) })
                  }
                  aria-label="BLE separation distance"
                  className="w-full"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BatteryCharging className="h-5 w-5 text-emerald-400" />
                  <h2 className="text-sm font-semibold text-white">
                    FR-10: Battery Monitor (Simulated Estimate Only)
                  </h2>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={config.simulateBatteryDrain}
                    onChange={(e) =>
                      updateConfig({ simulateBatteryDrain: e.target.checked })
                    }
                    className="h-4 w-4 accent-cyan-500"
                  />
                  <span>Auto-Drain</span>
                </label>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-slate-400">
                    Simulated SoC ({safety.batteryStatus})
                  </span>
                  <span className="font-mono text-emerald-300">
                    {inputs.batteryPercent.toFixed(0)}% (~
                    {safety.simulatedVoltageV.toFixed(2)} V est.)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={inputs.batteryPercent}
                  onChange={(e) =>
                    updateInputs({ batteryPercent: Number(e.target.value) })
                  }
                  aria-label="Simulated battery percentage"
                  className="w-full"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-md border border-gray-800 bg-[#0B0F14] px-3 py-2 text-[11px] text-slate-400">
            <Wrench className="h-3.5 w-3.5 text-slate-500" />
            <span>
              All sensor telemetry, HX711 counts, BLE RSSI, and battery voltages
              are computed mathematically in software. No physical hardware is
              connected.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};
