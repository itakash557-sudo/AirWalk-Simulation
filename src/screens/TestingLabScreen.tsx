import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Info,
  Play,
  RotateCcw,
  Workflow,
  XCircle,
} from 'lucide-react';
import { AIRWALK_TEST_SUITE } from '../engine/testSuite';
import { useSimulationStore } from '../store/useSimulationStore';

export const TestingLabScreen: React.FC = () => {
  const testResults = useSimulationStore((s) => s.testResults);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const inputs = useSimulationStore((s) => s.inputs);
  const runSingleTest = useSimulationStore((s) => s.runSingleTest);
  const runAllTests = useSimulationStore((s) => s.runAllTests);
  const resetTestResults = useSimulationStore((s) => s.resetTestResults);

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const total = AIRWALK_TEST_SUITE.length;
  const executed = Object.values(testResults);
  const passedCount = executed.filter((r) => r.status === 'PASS').length;
  const failedCount = executed.filter((r) => r.status === 'FAIL').length;
  const notRunCount = total - passedCount - failedCount;

  const pipelines = [
    {
      title: 'Weight & Motor Assist',
      nodes: ['Load Cell', 'HX711', 'ESP32', 'Motor Driver', 'L/R Motors'],
      active: motors.actualPwmLeft !== 0 || motors.actualPwmRight !== 0,
      alert: false,
    },
    {
      title: 'Human Handle Control',
      nodes: ['Force Sensor', 'ESP32', 'Motor Assistance'],
      active: !safety.handleNeutral && safety.activePriorityTier === 5,
      alert: false,
    },
    {
      title: 'Obstacle Safety',
      nodes: ['Obstacle Sensor', 'ESP32', 'Safety Override'],
      active: true,
      alert: safety.obstacleStopActive,
    },
    {
      title: 'Fall & BLE Alert',
      nodes: ['MPU6050 + BLE', 'ESP32', 'Fall/BLE Logic', 'Simulated Alert'],
      active: true,
      alert: safety.fallState !== 'NORMAL' || safety.abandonmentState !== 'SECURE',
    },
    {
      title: 'Live OLED Output',
      nodes: ['ESP32', 'OLED Display', `${motors.netWeightKg.toFixed(1)}kg / Tier ${safety.activePriorityTier}`],
      active: true,
      alert: safety.activePriorityTier <= 3,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Animated System Data Flow */}
      <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Workflow className="h-5 w-5 text-cyan-400" />
            <h1 className="text-base font-bold text-white">
              AirWalk Animated System Workflow
            </h1>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Weight: {motors.netWeightKg.toFixed(1)} kg | Force:{' '}
            {inputs.handleForceN} N | Tier {safety.activePriorityTier}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {pipelines.map((p) => (
            <div
              key={p.title}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gray-800 bg-[#0B0F14] px-3 py-2.5"
            >
              <span className="w-40 text-xs font-semibold text-slate-300">
                {p.title}
              </span>
              <div className="flex flex-1 flex-wrap items-center gap-1.5">
                {p.nodes.map((node, idx) => (
                  <React.Fragment key={node}>
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                        node === 'ESP32'
                          ? 'border-blue-500/60 bg-blue-500/15 text-blue-200'
                          : 'border-gray-700 bg-[#111827] text-slate-200'
                      }`}
                    >
                      {node}
                    </span>
                    {idx < p.nodes.length - 1 && (
                      <span className="flex items-center">
                        <span
                          className={`h-1 w-6 rounded-full ${
                            p.alert
                              ? 'flow-arrow-alert'
                              : p.active
                                ? 'flow-arrow-active'
                                : 'bg-gray-700'
                          }`}
                        />
                        <ArrowRight
                          className={`-ml-1 h-3.5 w-3.5 ${
                            p.alert
                              ? 'text-red-400'
                              : p.active
                                ? 'text-cyan-300'
                                : 'text-gray-600'
                          }`}
                        />
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Automated Verification Suite */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              Automated Testing Laboratory ({total} Scenarios)
            </h2>
            <p className="text-xs text-slate-400">
              Tests run directly against the simulation engine. Status remains
              NOT RUN until executed.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={runAllTests}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white hover:from-blue-500 hover:to-cyan-500"
            >
              <Play className="h-3.5 w-3.5" />
              Run All {total} Tests
            </button>
            <button
              type="button"
              onClick={resetTestResults}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#111827] px-3 py-2 text-xs text-slate-300 hover:bg-gray-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-4 gap-3">
          <div className="rounded-lg border border-gray-800 bg-[#111827] p-3">
            <div className="text-[10px] text-slate-400">TOTAL</div>
            <div className="font-mono text-xl font-bold text-white">{total}</div>
          </div>
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3">
            <div className="text-[10px] text-emerald-300">PASSED</div>
            <div className="font-mono text-xl font-bold text-emerald-200">
              {passedCount}
            </div>
          </div>
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
            <div className="text-[10px] text-red-300">FAILED</div>
            <div className="font-mono text-xl font-bold text-red-200">
              {failedCount}
            </div>
          </div>
          <div className="rounded-lg border border-gray-800 bg-[#111827] p-3">
            <div className="text-[10px] text-slate-400">NOT RUN</div>
            <div className="font-mono text-xl font-bold text-slate-300">
              {notRunCount}
            </div>
          </div>
        </div>

        {/* Clean Test Matrix */}
        <div className="overflow-x-auto rounded-xl border border-gray-800 bg-[#111827]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-800 bg-[#0F151E] text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-3 py-2.5">ID</th>
                <th className="px-3 py-2.5">Scenario</th>
                <th className="px-3 py-2.5">Expected</th>
                <th className="px-3 py-2.5">Actual Simulation Result</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 text-right">Run</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/80">
              {AIRWALK_TEST_SUITE.map((tc) => {
                const res = testResults[tc.id];
                const status = res?.status ?? 'NOT_RUN';
                return (
                  <React.Fragment key={tc.id}>
                    <tr className="hover:bg-gray-800/25">
                      <td className="whitespace-nowrap px-3 py-2.5 font-mono font-bold text-cyan-300">
                        {tc.id}
                      </td>
                      <td className="px-3 py-2.5 font-semibold text-white">
                        {tc.name}
                      </td>
                      <td className="px-3 py-2.5 text-[11px] text-slate-300">
                        {tc.expectedResult}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-cyan-200">
                        {res ? (
                          res.actualResult
                        ) : (
                          <span className="italic text-slate-500">
                            [Pending Execution]
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {status === 'PASS' ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            PASS
                          </span>
                        ) : status === 'FAIL' ? (
                          <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-red-300">
                            <XCircle className="h-3.5 w-3.5" />
                            FAIL
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-gray-800 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                            <FlaskConical className="h-3.5 w-3.5" />
                            NOT RUN
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            runSingleTest(tc.id);
                            setExpandedId(expandedId === tc.id ? null : tc.id);
                          }}
                          className="rounded border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 font-semibold text-cyan-200 hover:bg-cyan-500/20"
                        >
                          Run
                        </button>
                      </td>
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Concise Simulation Scope Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-gray-800 bg-[#0F151E] p-3.5 text-xs text-slate-400">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
        <span>
          <strong>Scope Note:</strong> AirWalk is currently a browser-based
          software simulation of proposed ESP32 hardware. No physical motors,
          real HX711/MPU6050/ToF sensors, live GPS tracking, or real GSM/SMS
          transmissions are active.
        </span>
      </div>
    </div>
  );
};
