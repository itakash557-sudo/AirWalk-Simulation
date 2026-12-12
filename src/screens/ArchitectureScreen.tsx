import React, { useState } from 'react';
import { ArrowRight, Cpu, Layers, Radio, ShieldCheck, Workflow } from 'lucide-react';
import { HARDWARE_CATALOG } from '../engine/hardwareCatalog';
import { useSimulationStore } from '../store/useSimulationStore';

interface FlowPipeline {
  id: string;
  title: string;
  nodes: string[];
  status: 'active' | 'alert' | 'idle';
  liveDetail: string;
}

export const ArchitectureScreen: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('esp32');
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const inputs = useSimulationStore((s) => s.inputs);
  const inspectComponentIn3D = useSimulationStore((s) => s.inspectComponentIn3D);

  const selected =
    HARDWARE_CATALOG.find((n) => n.id === selectedId) ?? HARDWARE_CATALOG[0];

  const pipelines: FlowPipeline[] = [
    {
      id: 'load-propulsion',
      title: '1. Weight-Aware Propulsion Loop',
      nodes: [
        'Load Cell',
        'HX711',
        'ESP32',
        'Motor Driver',
        'Left & Right Motors',
      ],
      status:
        safety.activePriorityTier === 5 &&
        (motors.actualPwmLeft !== 0 || motors.actualPwmRight !== 0)
          ? 'active'
          : 'idle',
      liveDetail: `Wn=${motors.normalizedWeightWn.toFixed(2)} -> L:${motors.actualPwmLeft}, R:${motors.actualPwmRight} PWM`,
    },
    {
      id: 'force-assist',
      title: '2. Human Handle Intent Pipeline',
      nodes: ['Force Sensor', 'ESP32', 'Motor Assistance'],
      status: !safety.handleNeutral && safety.activePriorityTier === 5 ? 'active' : 'idle',
      liveDetail: `F=${inputs.handleForceN} N, S=${inputs.steeringInput.toFixed(2)} (${motors.intentLabel})`,
    },
    {
      id: 'obstacle-override',
      title: '3. Collision Safety Override',
      nodes: ['Obstacle Sensor', 'ESP32', 'Safety Override'],
      status: safety.obstacleStopActive ? 'alert' : 'active',
      liveDetail: `${inputs.obstacleDistanceCm.toFixed(0)} cm (${safety.obstacleStopActive ? 'STOP ACTIVE' : 'CLEAR'})`,
    },
    {
      id: 'fall-ble',
      title: '4. Fall & Abandonment Alert Pipeline',
      nodes: [
        'MPU6050 + BLE',
        'ESP32',
        'Fall/Abandonment Logic',
        'Simulated Alert',
      ],
      status:
        safety.fallState !== 'NORMAL' || safety.abandonmentState !== 'SECURE'
          ? 'alert'
          : 'active',
      liveDetail: `Fall=${safety.fallState} | BLE=${safety.abandonmentState} | SMS=${safety.smsStatus}`,
    },
    {
      id: 'oled-telemetry',
      title: '5. Live On-Bag OLED Telemetry',
      nodes: ['ESP32', 'OLED Display', 'Live System Status'],
      status: safety.activePriorityTier <= 3 ? 'alert' : 'active',
      liveDetail: `Tier ${safety.activePriorityTier}: ${safety.activeReason} (Simulated)`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">
          System Architecture & Animated Data Workflow
        </h1>
        <p className="text-xs text-slate-400">
          Live animated sensor-to-controller-to-actuator pipelines plus
          interactive inspection of all 14 proposed hardware modules
        </p>
      </div>

      {/* Animated System Workflow Visualization (Section 11) */}
      <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Workflow className="h-5 w-5 text-cyan-400" />
            <h2 className="text-sm font-semibold text-white">
              Animated System Workflow Visualization (Live Simulation State)
            </h2>
          </div>
          <span className="font-mono text-[11px] text-cyan-300">
            Directional packets pulse with live simulation activity
          </span>
        </div>

        <div className="space-y-3">
          {pipelines.map((pipe) => (
            <div
              key={pipe.id}
              className={`rounded-xl border p-3.5 transition ${
                pipe.status === 'alert'
                  ? 'border-red-500/40 bg-red-950/20'
                  : pipe.status === 'active'
                    ? 'border-cyan-500/30 bg-[#0B0F14]'
                    : 'border-gray-800 bg-[#0B0F14]/60'
              }`}
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-200">
                  {pipe.title}
                </span>
                <span
                  className={`rounded px-2 py-0.5 font-mono text-[11px] ${
                    pipe.status === 'alert'
                      ? 'bg-red-500/20 text-red-300'
                      : pipe.status === 'active'
                        ? 'bg-cyan-500/15 text-cyan-300'
                        : 'bg-gray-800 text-slate-400'
                  }`}
                >
                  {pipe.liveDetail}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {pipe.nodes.map((node, idx) => (
                  <React.Fragment key={node}>
                    <div
                      className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
                        node === 'ESP32'
                          ? 'border-blue-500/60 bg-blue-500/15 text-blue-200'
                          : pipe.status === 'alert'
                            ? 'border-red-500/40 bg-red-500/10 text-red-200'
                            : 'border-gray-700 bg-[#111827] text-slate-200'
                      }`}
                    >
                      {node}
                    </div>
                    {idx < pipe.nodes.length - 1 && (
                      <div className="flex items-center">
                        <div
                          className={`h-1 w-8 rounded-full sm:w-12 ${
                            pipe.status === 'alert'
                              ? 'flow-arrow-alert'
                              : pipe.status === 'active'
                                ? 'flow-arrow-active'
                                : 'bg-gray-700'
                          }`}
                        />
                        <ArrowRight
                          className={`-ml-1 h-4 w-4 ${
                            pipe.status === 'alert'
                              ? 'text-red-400'
                              : pipe.status === 'active'
                                ? 'text-cyan-300'
                                : 'text-gray-600'
                          }`}
                        />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Software Simulation Stack */}
      <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">
            Modular Browser Simulation Architecture (Zero Hardware/API Required)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          {[
            {
              title: 'Presentation & 3D Studio',
              tech: 'React + TS + Three.js (R3F)',
              desc: 'Realistic backpack-trolley 3D mesh, live OLED texture, hotspots & exploded view.',
            },
            {
              title: 'Telemetry & Charts',
              tech: 'Recharts + Tailwind + Lucide',
              desc: '150-sample circular telemetry buffer, responsive dark engineering UI.',
            },
            {
              title: 'Central Store',
              tech: 'Zustand (20 Hz Tick Loop)',
              desc: 'Single source of truth synchronized across all application screens.',
            },
            {
              title: 'Pure Control Engine',
              tech: 'src/engine/simulationStep.ts',
              desc: 'Isolated sensor validation, 5-tier arbiter, motor law, and test suite.',
            },
          ].map((box) => (
            <div
              key={box.title}
              className="rounded-lg border border-gray-800 bg-[#0B0F14] p-3.5"
            >
              <div className="text-xs font-bold text-cyan-300">{box.title}</div>
              <div className="mt-0.5 font-mono text-[11px] text-blue-300">
                {box.tech}
              </div>
              <p className="mt-2 text-xs text-slate-400">{box.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Proposed Hardware Blueprint Inspector */}
      <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-blue-400" />
            <h2 className="text-sm font-semibold text-white">
              Proposed ESP32 Hardware Reference (14 Components — Not Physically Connected)
            </h2>
          </div>
          <span className="rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-300">
            PROPOSED HARDWARE BLUEPRINT
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-2">
            {HARDWARE_CATALOG.map((node) => {
              const active = node.id === selected.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  className={`rounded-lg border p-3 text-left transition ${
                    active
                      ? 'border-cyan-500/60 bg-cyan-500/10'
                      : 'border-gray-800 bg-[#0B0F14] hover:border-gray-700'
                  }`}
                >
                  <div className="text-xs font-semibold text-white">
                    {node.name}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-cyan-300">
                    {node.esp32Connection}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-cyan-500/30 bg-[#0B0F14] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Radio className="h-4 w-4" />
              Module Spec Inspector
            </div>
            <div className="text-sm font-bold text-white">{selected.name}</div>
            <div className="font-mono text-xs text-blue-300">
              {selected.esp32Connection}
            </div>
            <p className="text-xs text-slate-300">{selected.mainPurpose}</p>
            <div className="flex items-start gap-1.5 rounded border border-gray-800 bg-[#111827] p-2 text-[11px] text-slate-300">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>{selected.physicalPosition}</span>
            </div>
            <button
              type="button"
              onClick={() => inspectComponentIn3D(selected.id)}
              className="w-full rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              Highlight in 3D Explorer →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
