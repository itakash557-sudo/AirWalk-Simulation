import React from 'react';
import {
  AlertTriangle,
  BellRing,
  Bluetooth,
  CheckCircle,
  MapPin,
  Radio,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { DemoPhoneSmsCard } from '../components/DemoPhoneSmsCard';
import { PriorityLadder } from '../components/PriorityLadder';
import { GPS_PRESETS } from '../engine/defaults';
import { useSimulationStore } from '../store/useSimulationStore';

export const SafetyMonitoringScreen: React.FC = () => {
  const inputs = useSimulationStore((s) => s.inputs);
  const config = useSimulationStore((s) => s.config);
  const safety = useSimulationStore((s) => s.safety);
  const alerts = useSimulationStore((s) => s.alerts);
  const updateInputs = useSimulationStore((s) => s.updateInputs);
  const updateConfig = useSimulationStore((s) => s.updateConfig);
  const triggerSimulatedFall = useSimulationStore((s) => s.triggerSimulatedFall);
  const cancelFallAlert = useSimulationStore((s) => s.cancelFallAlert);
  const resetFallAndImu = useSimulationStore((s) => s.resetFallAndImu);
  const clearAlerts = useSimulationStore((s) => s.clearAlerts);
  const setActiveScreen = useSimulationStore((s) => s.setActiveScreen);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">
            Sudden Bag Fall & Safety Monitoring
          </h1>
          <p className="text-xs text-slate-400">
            Test sudden fall impacts, BLE proximity abandonment, simulated
            GPS/SMS emergency alerts, and 5-tier motor cutoffs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            triggerSimulatedFall();
            setActiveScreen('model');
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-red-500"
        >
          <AlertTriangle className="h-4 w-4" />
          Trigger Sudden Fall & View in 3D
        </button>
      </div>

      {/* Simulated GPS/SMS Notice */}
      <div className="flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
        <Radio className="h-4 w-4 shrink-0 text-amber-400" />
        <span>
          <strong>SIMULATED ALERTS ONLY:</strong> GPS coordinates and SMS
          notifications are software-simulated; no real cellular SMS or GPS
          tracking occurs.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Sudden Bag Fall Console */}
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-red-400" />
              <h2 className="text-sm font-semibold text-white">
                Sudden Bag Fall (MPU6050 Sim)
              </h2>
            </div>
            <span
              className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${
                safety.fallState === 'NORMAL'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : safety.fallState === 'FALL_SUSPECTED'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-red-500/25 text-red-200'
              }`}
            >
              {safety.fallState}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-lg border border-gray-800 bg-[#0B0F14] p-3 font-mono text-xs">
            <div>
              <div className="text-[10px] text-slate-500">IMPACT FORCE</div>
              <div className="text-base font-bold text-white">
                {Math.hypot(
                  inputs.imuAccelG.ax,
                  inputs.imuAccelG.ay,
                  inputs.imuAccelG.az
                ).toFixed(2)}{' '}
                g
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">BAG TILT ANGLE</div>
              <div className="text-base font-bold text-cyan-300">
                {inputs.imuTiltDeg.toFixed(0)}°
              </div>
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">Confirmation Timer</span>
              <span className="font-mono text-slate-200">
                {config.fallConfirmSeconds} s
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={20}
              step={1}
              value={config.fallConfirmSeconds}
              onChange={(e) =>
                updateConfig({ fallConfirmSeconds: Number(e.target.value) })
              }
              aria-label="Fall confirmation seconds"
              className="w-full"
            />
          </div>

          {safety.fallState === 'FALL_SUSPECTED' && (
            <div className="space-y-2 rounded-lg border border-amber-500/50 bg-amber-500/15 p-3">
              <div className="flex items-center justify-between text-xs font-semibold text-amber-200">
                <span>Sudden Fall Detected — Confirm Safety</span>
                <span className="font-mono text-sm">
                  {safety.fallCountdownRemainingSec.toFixed(1)}s
                </span>
              </div>
              <button
                type="button"
                onClick={cancelFallAlert}
                className="w-full rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
              >
                <CheckCircle className="mr-1.5 inline h-4 w-4" />
                I&apos;m OK — Cancel Alert & Stand Upright
              </button>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={triggerSimulatedFall}
              className="flex-1 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-200 hover:bg-red-500/25"
            >
              Simulate Sudden Fall (3.3g, 82°)
            </button>
            <button
              type="button"
              onClick={resetFallAndImu}
              className="rounded-lg border border-gray-700 bg-[#0B0F14] px-3 py-2 text-xs text-slate-300 hover:bg-gray-800"
            >
              Stand Upright
            </button>
          </div>
        </section>

        {/* BLE Abandonment Console */}
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bluetooth className="h-5 w-5 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">
                BLE Tag Proximity (Abandonment)
              </h2>
            </div>
            <span
              className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${
                safety.abandonmentState === 'SECURE'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : safety.abandonmentState === 'SEPARATION_WARNING'
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-red-500/25 text-red-200'
              }`}
            >
              {safety.abandonmentState}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-gray-800 bg-[#0B0F14] px-3 py-2 text-xs">
            <span className="text-slate-300">
              BLE Safety Tag ({inputs.bleConnected ? 'Nearby' : 'Separated'})
            </span>
            <button
              type="button"
              onClick={() =>
                updateInputs({ bleConnected: !inputs.bleConnected })
              }
              className={`rounded px-2.5 py-1 font-mono text-xs font-semibold ${
                inputs.bleConnected
                  ? 'bg-blue-500/20 text-blue-300'
                  : 'bg-red-500/20 text-red-300'
              }`}
            >
              {inputs.bleConnected ? 'CONNECTED' : 'DISCONNECTED'}
            </button>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">
                BLE Tag Distance (Threshold ≤ {config.abandonmentThresholdM} m)
              </span>
              <span className="font-mono text-cyan-300">
                {inputs.bleDistanceM.toFixed(1)} m ({safety.bleRssiDbm} dBm)
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={20}
              step={0.5}
              value={inputs.bleDistanceM}
              onChange={(e) =>
                updateInputs({ bleDistanceM: Number(e.target.value) })
              }
              aria-label="BLE separation distance"
              className="w-full"
            />
          </div>

          {safety.abandonmentState === 'SEPARATION_WARNING' && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              BLE tag separated from bag! Simulated alert in{' '}
              <span className="font-mono font-bold">
                {safety.abandonmentCountdownRemainingSec.toFixed(1)}s
              </span>{' '}
              — reduce distance ≤ {config.abandonmentThresholdM}m to cancel.
            </div>
          )}
        </section>

        {/* Demo Phone Side Preview */}
        <div className="flex items-center justify-center">
          <DemoPhoneSmsCard />
        </div>
      </div>

      {/* Simulated GPS & Alert History */}
      <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Simulated GSM / GPS Alert Log ({safety.smsStatus})
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#0B0F14] px-2.5 py-1 text-xs">
              <MapPin className="h-3.5 w-3.5 text-cyan-400" />
              <select
                aria-label="Simulated GPS location"
                value={inputs.simulatedGps.locationLabel}
                onChange={(e) => {
                  const found = GPS_PRESETS.find(
                    (g) => g.locationLabel === e.target.value
                  );
                  if (found) updateInputs({ simulatedGps: found });
                }}
                className="bg-transparent text-xs text-slate-200 focus:outline-none"
              >
                {GPS_PRESETS.map((g) => (
                  <option
                    key={g.locationLabel}
                    value={g.locationLabel}
                    className="bg-[#0B0F14]"
                  >
                    {g.locationLabel}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={clearAlerts}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-700 bg-[#0B0F14] px-2.5 py-1 text-xs text-slate-300 hover:bg-gray-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        {safety.lastSmsPayload && (
          <div className="rounded-lg border border-cyan-500/30 bg-[#0B0F14] p-2.5 font-mono text-xs text-cyan-200">
            {safety.lastSmsPayload}
          </div>
        )}

        <div className="max-h-52 overflow-y-auto rounded-lg border border-gray-800 bg-[#0B0F14]">
          {alerts.length === 0 ? (
            <div className="p-5 text-center text-xs text-slate-500">
              No alert events yet. Trigger a Sudden Fall or BLE Separation above
              to view simulated logs.
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 border-b border-gray-800 bg-[#111827] text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-3 py-2">Time</th>
                  <th className="px-3 py-2">Event</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Details (Simulated)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/70">
                {alerts.map((a) => (
                  <tr key={a.id}>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-slate-400">
                      {a.timestampIso.slice(11, 19)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-cyan-300">
                      {a.category}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-amber-300">
                      {a.outcome}
                    </td>
                    <td className="px-3 py-2 text-slate-200">{a.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <PriorityLadder />
    </div>
  );
};
