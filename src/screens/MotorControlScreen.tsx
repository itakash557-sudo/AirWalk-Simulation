import React from 'react';
import { Gauge, SlidersHorizontal, Zap } from 'lucide-react';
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
import { HandleControlPad } from '../components/HandleControlPad';
import { useSimulationStore } from '../store/useSimulationStore';

export const MotorControlScreen: React.FC = () => {
  const inputs = useSimulationStore((s) => s.inputs);
  const config = useSimulationStore((s) => s.config);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const telemetry = useSimulationStore((s) => s.telemetry);
  const updateConfig = useSimulationStore((s) => s.updateConfig);
  const updateInputs = useSimulationStore((s) => s.updateInputs);

  const leftPct = Math.round((Math.abs(motors.actualPwmLeft) / config.pwmMax) * 100);
  const rightPct = Math.round(
    (Math.abs(motors.actualPwmRight) / config.pwmMax) * 100
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Motor Control Center</h1>
        <p className="text-xs text-slate-400">
          Weight-aware proportional assist formula, differential steering mixing,
          and slew-rate ramping workbench
        </p>
      </div>

      {/* Live Equation Banner */}
      <div className="rounded-xl border border-cyan-500/30 bg-gradient-to-r from-[#111827] to-[#0F172A] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
              Weight-Aware Control Law (FR-03)
            </div>
            <div className="mt-1 font-mono text-sm sm:text-base text-white">
              PWM<sub>base</sub> = K<sub>f</sub> × |F<sub>eff</sub>| × (1 + α × W<sub>n</sub>)
            </div>
          </div>
          <div className="rounded-lg border border-gray-700 bg-[#0B0F14] px-3 py-2 font-mono text-xs text-cyan-200">
            {config.kf.toFixed(2)} × {motors.effectiveForce.toFixed(1)} × (1 +{' '}
            {config.alpha.toFixed(2)} × {motors.normalizedWeightWn.toFixed(2)}) ={' '}
            <span className="font-bold text-white">
              {motors.basePwmMagnitude.toFixed(1)} PWM
            </span>
          </div>
        </div>
      </div>

      {/* Dual Motor Gauges + Handle Pad */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Motor Card */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white">
              Left DC Geared Motor (Sim)
            </span>
            <Gauge className="h-5 w-5 text-cyan-400" />
          </div>
          <div className="flex items-baseline justify-between font-mono">
            <div>
              <div className="text-3xl font-bold tabular-nums text-cyan-300">
                {motors.actualPwmLeft}
              </div>
              <div className="text-[11px] text-slate-400">
                Target: {motors.targetPwmLeft} | {leftPct}% Duty
              </div>
            </div>
            <span
              className={`rounded px-2.5 py-1 text-xs font-bold ${
                motors.leftDirection === 'FWD'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : motors.leftDirection === 'REV'
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-gray-800 text-slate-400'
              }`}
            >
              {motors.leftDirection}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full bg-cyan-400 transition-all"
              style={{ width: `${leftPct}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-xs text-slate-400">
            <span>Est. Speed: {motors.leftRpm} RPM</span>
            <span>Tier: {safety.activePriorityTier}</span>
          </div>
        </div>

        {/* Right Motor Card */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white">
              Right DC Geared Motor (Sim)
            </span>
            <Gauge className="h-5 w-5 text-blue-400" />
          </div>
          <div className="flex items-baseline justify-between font-mono">
            <div>
              <div className="text-3xl font-bold tabular-nums text-blue-300">
                {motors.actualPwmRight}
              </div>
              <div className="text-[11px] text-slate-400">
                Target: {motors.targetPwmRight} | {rightPct}% Duty
              </div>
            </div>
            <span
              className={`rounded px-2.5 py-1 text-xs font-bold ${
                motors.rightDirection === 'FWD'
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : motors.rightDirection === 'REV'
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-gray-800 text-slate-400'
              }`}
            >
              {motors.rightDirection}
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-800">
            <div
              className="h-full bg-blue-500 transition-all"
              style={{ width: `${rightPct}%` }}
            />
          </div>
          <div className="flex justify-between font-mono text-xs text-slate-400">
            <span>Est. Speed: {motors.rightRpm} RPM</span>
            <span>
              Linear: {motors.simulatedLinearVelMps.toFixed(2)} m/s
            </span>
          </div>
        </div>

        {/* Quick Handle & Weight Controls */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <HandleControlPad compact />
          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Backpack Weight</span>
              <span className="font-mono text-cyan-300">
                {inputs.grossWeightKg.toFixed(1)} kg (Wn=
                {motors.normalizedWeightWn.toFixed(2)})
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={20}
              step={0.5}
              value={Math.min(20, inputs.grossWeightKg)}
              onChange={(e) =>
                updateInputs({ grossWeightKg: Number(e.target.value) })
              }
              aria-label="Motor center weight slider"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Control Tuning & Step-Response Chart */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Control Gain & Ramp Tuning
            </h2>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Force Sensitivity (Kf)</span>
              <span className="font-mono text-cyan-300">
                {config.kf.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={3.5}
              step={0.1}
              value={config.kf}
              onChange={(e) => updateConfig({ kf: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Weight Compensation (α)</span>
              <span className="font-mono text-cyan-300">
                {config.alpha.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={config.alpha}
              onChange={(e) => updateConfig({ alpha: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Steering Differential Gain (Ks)</span>
              <span className="font-mono text-blue-300">
                {config.steeringGain.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1.0}
              step={0.05}
              value={config.steeringGain}
              onChange={(e) =>
                updateConfig({ steeringGain: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Ramp Slew Rate (PWM/s)</span>
              <span className="font-mono text-emerald-300">
                {config.rampRatePwmPerSec} /s
              </span>
            </div>
            <input
              type="range"
              min={50}
              max={800}
              step={25}
              value={config.rampRatePwmPerSec}
              onChange={(e) =>
                updateConfig({ rampRatePwmPerSec: Number(e.target.value) })
              }
              className="w-full"
            />
          </div>

          <label className="flex items-center justify-between rounded-lg border border-gray-800 bg-[#0B0F14] px-3 py-2 text-xs">
            <span className="text-slate-300">Allow Zero-Force Pivot Turn</span>
            <input
              type="checkbox"
              checked={config.allowInPlacePivot}
              onChange={(e) =>
                updateConfig({ allowInPlacePivot: e.target.checked })
              }
              className="h-4 w-4 accent-cyan-500"
            />
          </label>
        </div>

        {/* Target vs Actual Ramped Step Response */}
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">
                Target vs. Ramped Actual PWM Response
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              Tier 1–3 cutoffs bypass ramp immediately
            </span>
          </div>
          <div className="h-72 w-full">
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
                  type="stepAfter"
                  dataKey="targetPwmLeft"
                  name="Target Left"
                  stroke="#22D3EE"
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="actualPwmLeft"
                  name="Actual Left"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  type="monotone"
                  dataKey="actualPwmRight"
                  name="Actual Right"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
