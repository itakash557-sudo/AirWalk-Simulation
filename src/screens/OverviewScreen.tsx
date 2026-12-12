import React from 'react';
import {
  Battery,
  Bluetooth,
  Gauge,
  Hand,
  Radar,
  Scale,
  Sparkles,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PriorityLadder } from '../components/PriorityLadder';
import { HandleControlPad } from '../components/HandleControlPad';
import { useSimulationStore, type PresetId } from '../store/useSimulationStore';

const PRESETS: { id: PresetId; label: string; desc: string }[] = [
  { id: 'neutral', label: 'Neutral Rest', desc: '10 kg, F=0' },
  { id: 'normal_cruise', label: 'Normal Cruise', desc: '10 kg, Push +45' },
  { id: 'heavy_load', label: 'Heavy Load', desc: '18.5 kg, Push +55' },
  { id: 'right_turn', label: 'Right Arc Turn', desc: '12 kg, Steer +0.65' },
  { id: 'obstacle', label: 'Obstacle Stop', desc: 'Distance 32 cm' },
  { id: 'sensor_fault', label: 'Sensor Fault', desc: 'HX711 Disconnected' },
];

export const OverviewScreen: React.FC = () => {
  const inputs = useSimulationStore((s) => s.inputs);
  const config = useSimulationStore((s) => s.config);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const telemetry = useSimulationStore((s) => s.telemetry);
  const applyPreset = useSimulationStore((s) => s.applyPreset);
  const setActiveScreen = useSimulationStore((s) => s.setActiveScreen);

  const batteryColor =
    safety.batteryStatus === 'NOMINAL'
      ? 'text-emerald-400'
      : safety.batteryStatus === 'LOW_WARNING'
        ? 'text-amber-400'
        : 'text-red-400';

  return (
    <div className="space-y-6">
      {/* Header & Presets */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-white">
            AirWalk Overview Dashboard
          </h1>
          <p className="text-xs text-slate-400">
            Real-time software telemetry for weight-aware assistive backpack
            control & safety arbitration (simulated values only)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              title={p.desc}
              className="rounded-md border border-gray-700 bg-[#111827] px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 6 KPI Telemetry Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {/* Card 1: Net Weight */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Simulated Load Cell (HX711)</span>
            <Scale className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-bold tabular-nums text-white">
              {motors.netWeightKg.toFixed(1)}{' '}
              <span className="text-sm font-normal text-slate-400">kg</span>
            </span>
            <span className="rounded bg-cyan-500/10 px-2 py-0.5 font-mono text-xs text-cyan-300">
              Wn = {motors.normalizedWeightWn.toFixed(2)}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all"
              style={{
                width: `${Math.min(100, (motors.netWeightKg / 20) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Card 2: Handle Force */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Handle Push/Pull & Steering</span>
            <Hand className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-bold tabular-nums text-white">
              {inputs.handleForceN > 0
                ? `+${inputs.handleForceN}`
                : inputs.handleForceN}{' '}
              <span className="text-sm font-normal text-slate-400">N</span>
            </span>
            <span className="rounded bg-blue-500/10 px-2 py-0.5 font-mono text-xs text-blue-300">
              {motors.intentLabel}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-400">
            Steer S = {inputs.steeringInput.toFixed(2)} | Deadband ±
            {config.forceDeadband} N
          </p>
        </div>

        {/* Card 3: Dual Motor PWM */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Dual Motor PWM (L / R)</span>
            <Gauge className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between font-mono">
            <span className="text-2xl font-bold tabular-nums text-white">
              {motors.actualPwmLeft}{' '}
              <span className="text-slate-500">/</span>{' '}
              {motors.actualPwmRight}
            </span>
            <span className="text-xs text-emerald-300">
              {motors.simulatedLinearVelMps.toFixed(2)} m/s (sim)
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-400">
            Dir: L={motors.leftDirection}, R={motors.rightDirection} | Max ±
            {config.pwmMax}
          </p>
        </div>

        {/* Card 4: Obstacle Sensor */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Obstacle ToF / Ultrasonic</span>
            <Radar
              className={`h-4 w-4 ${
                safety.obstacleStopActive ? 'text-red-400' : 'text-cyan-400'
              }`}
            />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-2xl font-bold tabular-nums text-white">
              {inputs.obstacleDistanceCm.toFixed(0)}{' '}
              <span className="text-sm font-normal text-slate-400">cm</span>
            </span>
            <span
              className={`rounded px-2 py-0.5 font-mono text-xs ${
                safety.obstacleStopActive
                  ? 'bg-red-500/20 text-red-300'
                  : 'bg-emerald-500/10 text-emerald-300'
              }`}
            >
              {safety.obstacleStopActive ? 'STOP ZONE' : 'CLEAR'}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-400">
            Safety stop threshold: ≤ {config.obstacleThresholdCm} cm
          </p>
        </div>

        {/* Card 5: Fall & BLE Safety */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>BLE Proximity & Fall Monitor</span>
            <Bluetooth className="h-4 w-4 text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="font-mono text-lg font-bold text-white">
              {safety.fallState}
            </span>
            <span className="font-mono text-xs text-cyan-300">
              BLE {inputs.bleConnected ? `${inputs.bleDistanceM.toFixed(1)}m` : 'OFF'}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-slate-400">
            Abandonment: {safety.abandonmentState} | SMS: {safety.smsStatus}
          </p>
        </div>

        {/* Card 6: Simulated Battery */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Battery Status (Simulated)</span>
            <Battery className={`h-4 w-4 ${batteryColor}`} />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className={`font-mono text-2xl font-bold tabular-nums ${batteryColor}`}>
              {inputs.batteryPercent.toFixed(0)}%
            </span>
            <span className="font-mono text-xs text-slate-400">
              ~{safety.simulatedVoltageV.toFixed(1)} V (est.)
            </span>
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Estimated simulation model only — not measured pack capacity
          </p>
        </div>
      </div>

      {/* Middle Row: Live Telemetry Chart + Quick Handle Control */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Live Control Telemetry Stream
              </h2>
              <p className="text-xs text-slate-400">
                Handle Force (N) vs. Left & Right Motor PWM (actual ramped output)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen('motors')}
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              Open Motor Center →
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={telemetry}>
                <CartesianGrid stroke="#1F2937" strokeDasharray="3 3" />
                <XAxis
                  dataKey="timeLabel"
                  stroke="#64748B"
                  tick={{ fontSize: 10 }}
                  minTickGap={24}
                />
                <YAxis
                  stroke="#64748B"
                  tick={{ fontSize: 10 }}
                  domain={[-260, 260]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B0F14',
                    borderColor: '#1F2937',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="actualPwmLeft"
                  name="Left PWM"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="actualPwmRight"
                  name="Right PWM"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="handleForceN"
                  name="Handle Force (N)"
                  stroke="#F59E0B"
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <HandleControlPad compact />
          <div className="mt-4 flex justify-between text-xs">
            <button
              type="button"
              onClick={() => setActiveScreen('model')}
              className="font-medium text-cyan-400 hover:underline"
            >
              View 3D/2D Model →
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('testing')}
              className="font-medium text-blue-400 hover:underline"
            >
              Run Test Lab →
            </button>
          </div>
        </div>
      </div>

      {/* Bottom: 5-Tier Safety Priority Ladder */}
      <PriorityLadder />
    </div>
  );
};
