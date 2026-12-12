import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Backpack,
  Box,
  CheckCircle2,
  Eye,
  Gauge,
  Monitor,
  Radar,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  AirWalkGlbCanvas,
  GlbErrorBoundary,
} from '../components/AirWalkGlbViewer';
import { DemoPhoneSmsCard } from '../components/DemoPhoneSmsCard';
import { MovementControls } from '../components/MovementControls';
import type { CameraPreset } from '../engine/types';
import { useSimulationStore } from '../store/useSimulationStore';

const AUTO_DEMO_CAPTIONS = [
  '1/5 — Backpack Mode (16 kg, Handle Retracted): Motors stay safely at 0%.',
  '2/5 — Convert to Trolley Mode & Push Forward: Handle extends & weight-aware assist drives forward!',
  '3/5 — Differential Steering: Left & Right wheels spin at different speeds to turn along a curve.',
  '4/5 — Obstacle Detected (≤ 50 cm): Tier-2 stops forward motion! (Steer Left/Right or Reverse to go around).',
  '5/5 — Sudden Bag Fall Detected: 3D backpack tips onto floor & starts confirmation alert timer.',
];

const AirWalk2DSchematic: React.FC = () => {
  const inputs = useSimulationStore((s) => s.inputs);
  const config = useSimulationStore((s) => s.config);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);

  const obstacleY = Math.max(25, 220 - (inputs.obstacleDistanceCm / 400) * 185);
  const thresholdY = 220 - (config.obstacleThresholdCm / 400) * 185;

  return (
    <div className="flex h-[560px] w-full items-center justify-center rounded-xl border border-gray-800 bg-[#070A0E] p-4">
      <svg viewBox="0 0 420 360" className="h-full max-h-[440px] w-full max-w-[480px]">
        <rect width="420" height="360" fill="#0B0F14" rx="12" />
        <line x1="70" y1={thresholdY} x2="350" y2={thresholdY} stroke="#F59E0B" strokeDasharray="4 4" strokeWidth="1.2" />
        <rect x="150" y={obstacleY - 18} width="120" height="18" rx="4" fill={safety.obstacleStopActive ? '#EF4444' : '#F97316'} />
        <text x="210" y={obstacleY - 6} textAnchor="middle" fill="#F8FAFC" fontSize="10" fontFamily="monospace">
          CONE ({inputs.obstacleDistanceCm.toFixed(0)} cm)
        </text>
        <rect x="155" y="220" width="110" height="85" rx="10" fill="#111827" stroke="#2563EB" strokeWidth="2" />
        <text x="210" y="265" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="monospace">
          {motors.netWeightKg.toFixed(1)} kg
        </text>
      </svg>
    </div>
  );
};

export const ModelScreen: React.FC = () => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');

  const inputs = useSimulationStore((s) => s.inputs);
  const faults = useSimulationStore((s) => s.faults);
  const config = useSimulationStore((s) => s.config);
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const productMode = useSimulationStore((s) => s.productMode);
  const showHotspots = useSimulationStore((s) => s.showHotspots);
  const cameraPreset = useSimulationStore((s) => s.cameraPreset);
  const guidedDemoActive = useSimulationStore((s) => s.guidedDemoActive);
  const guidedDemoStep = useSimulationStore((s) => s.guidedDemoStep);

  const setProductMode = useSimulationStore((s) => s.setProductMode);
  const setShowHotspots = useSimulationStore((s) => s.setShowHotspots);
  const setCameraPreset = useSimulationStore((s) => s.setCameraPreset);
  const setGuidedDemoStep = useSimulationStore((s) => s.setGuidedDemoStep);
  const stopGuidedDemo = useSimulationStore((s) => s.stopGuidedDemo);
  const updateInputs = useSimulationStore((s) => s.updateInputs);
  const updateFaults = useSimulationStore((s) => s.updateFaults);
  const tareWeight = useSimulationStore((s) => s.tareWeight);
  const triggerSimulatedFall = useSimulationStore((s) => s.triggerSimulatedFall);
  const cancelFallAlert = useSimulationStore((s) => s.cancelFallAlert);
  const resetFallAndImu = useSimulationStore((s) => s.resetFallAndImu);
  const resetPose = useSimulationStore((s) => s.resetPose);
  const releaseHandle = useSimulationStore((s) => s.releaseHandle);

  // Automated 15-second live 5-step showcase runner
  useEffect(() => {
    if (!guidedDemoActive) return;

    const applyPhase = (step: number) => {
      setGuidedDemoStep(step);
      switch (step) {
        case 0:
          resetFallAndImu();
          setProductMode('backpack');
          updateInputs({
            grossWeightKg: 16,
            handleForceN: 0,
            steeringInput: 0,
            obstacleDistanceCm: 200,
          });
          break;
        case 1:
          setProductMode('trolley');
          updateInputs({
            grossWeightKg: 16,
            handleForceN: 65,
            steeringInput: 0,
          });
          break;
        case 2:
          updateInputs({
            grossWeightKg: 16,
            handleForceN: 55,
            steeringInput: 0.7,
          });
          break;
        case 3:
          updateInputs({
            handleForceN: 55,
            steeringInput: 0,
            obstacleDistanceCm: 35,
          });
          break;
        case 4:
          updateInputs({ obstacleDistanceCm: 200 });
          triggerSimulatedFall();
          break;
      }
    };

    applyPhase(0);
    const t1 = window.setTimeout(() => applyPhase(1), 3000);
    const t2 = window.setTimeout(() => applyPhase(2), 6000);
    const t3 = window.setTimeout(() => applyPhase(3), 9000);
    const t4 = window.setTimeout(() => applyPhase(4), 12000);
    const tEnd = window.setTimeout(() => {
      resetFallAndImu();
      releaseHandle();
      resetPose();
      stopGuidedDemo();
    }, 15500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
      window.clearTimeout(tEnd);
    };
  }, [
    guidedDemoActive,
    setGuidedDemoStep,
    setProductMode,
    updateInputs,
    triggerSimulatedFall,
    resetFallAndImu,
    releaseHandle,
    resetPose,
    stopGuidedDemo,
  ]);

  const leftPct = Math.round(
    (Math.abs(motors.actualPwmLeft) / config.pwmMax) * 100
  );
  const rightPct = Math.round(
    (Math.abs(motors.actualPwmRight) / config.pwmMax) * 100
  );
  const dirText =
    motors.intentLabel === 'STEER_LEFT'
      ? 'LEFT TURN'
      : motors.intentLabel === 'STEER_RIGHT'
        ? 'RIGHT TURN'
        : motors.intentLabel;

  const hasFault = faults.loadCell !== 'OK';
  const weightBoostPct = Math.round(
    motors.normalizedWeightWn * config.alpha * 100
  );

  return (
    <div className="space-y-3">
      {/* Slim 3-Step Story Strip OR Active Demo Narration */}
      {guidedDemoActive ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/50 bg-gradient-to-r from-cyan-950/80 to-blue-950/80 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-cyan-100">
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-300" />
            <span>
              {AUTO_DEMO_CAPTIONS[guidedDemoStep] ?? AUTO_DEMO_CAPTIONS[0]}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              resetFallAndImu();
              releaseHandle();
              stopGuidedDemo();
            }}
            className="rounded border border-cyan-400/40 bg-black/30 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 hover:bg-black/50"
          >
            Stop Demo
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-gray-800 bg-[#111827]/80 px-4 py-2 text-xs text-slate-300">
          <span className="rounded-md bg-cyan-500/15 px-2.5 py-0.5 font-semibold text-cyan-200">
            1. Sense Load (0–20 kg)
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          <span className="rounded-md bg-blue-500/15 px-2.5 py-0.5 font-semibold text-blue-200">
            2. Push Handle to Assist Motors
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
          <span className="rounded-md bg-emerald-500/15 px-2.5 py-0.5 font-semibold text-emerald-200">
            3. Obstacle Stop, E-Stop &amp; Sudden Fall Alert
          </span>
        </div>
      )}

      {/* Main 3-Column Studio */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT: Clean Operating Controls */}
        <aside className="space-y-4 rounded-xl border border-gray-800 bg-[#111827] p-4 lg:col-span-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Operate AirWalk
            </span>
            <span className="rounded bg-blue-500/15 px-1.5 py-0.5 font-mono text-[10px] text-blue-300">
              VIRTUAL
            </span>
          </div>

          <MovementControls />

          {/* Weight Slider + Effort Boost Meter */}
          <div className="space-y-1.5 border-t border-gray-800 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Scale className="h-3.5 w-3.5 text-cyan-400" />
                Backpack Weight
              </span>
              <span className="font-mono font-bold text-cyan-300">
                {motors.netWeightKg.toFixed(1)} kg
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
              aria-label="Backpack weight"
              className="w-full"
            />
            <div className="flex items-center justify-between text-[10px]">
              <span className="font-mono text-emerald-300">
                Assist Boost: +{weightBoostPct}% (Sim)
              </span>
              <button
                type="button"
                onClick={tareWeight}
                className="text-cyan-400 hover:underline"
              >
                Tare
              </button>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                style={{ width: `${Math.min(100, (weightBoostPct / 80) * 100)}%` }}
              />
            </div>
          </div>

          {/* Obstacle Slider */}
          <div className="border-t border-gray-800 pt-3">
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Radar className="h-3.5 w-3.5 text-blue-400" />
                Obstacle Distance
              </span>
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
              min={5}
              max={350}
              step={5}
              value={inputs.obstacleDistanceCm}
              onChange={(e) =>
                updateInputs({ obstacleDistanceCm: Number(e.target.value) })
              }
              aria-label="Obstacle distance"
              className="w-full"
            />
          </div>

          {/* Sudden Bag Fall + Sensor Fault */}
          <div className="space-y-2 border-t border-gray-800 pt-3">
            {safety.fallState === 'NORMAL' ? (
              <button
                type="button"
                onClick={triggerSimulatedFall}
                className="w-full rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs font-bold text-red-200 transition hover:bg-red-500/25"
              >
                <AlertTriangle className="mr-1.5 inline h-3.5 w-3.5" />
                Trigger Sudden Bag Fall
              </button>
            ) : (
              <div className="space-y-1.5 rounded-lg border border-amber-500/50 bg-amber-500/15 p-2.5 text-xs">
                <div className="flex items-center justify-between font-bold text-amber-200">
                  <span>{safety.fallState}</span>
                  {safety.fallState === 'FALL_SUSPECTED' && (
                    <span className="font-mono">
                      {safety.fallCountdownRemainingSec.toFixed(1)}s
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={
                    safety.fallState === 'FALL_SUSPECTED'
                      ? cancelFallAlert
                      : resetFallAndImu
                  }
                  className="w-full rounded bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  <CheckCircle2 className="mr-1 inline h-3.5 w-3.5" />
                  {safety.fallState === 'FALL_SUSPECTED'
                    ? "I'm OK — Cancel Fall Alert"
                    : 'Stand Bag Upright'}
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                updateFaults({
                  loadCell: hasFault ? 'OK' : 'DISCONNECTED',
                })
              }
              className={`w-full rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                hasFault
                  ? 'border-red-500/60 bg-red-500/20 text-red-200'
                  : 'border-gray-700 bg-[#0B0F14] text-slate-300 hover:border-gray-500'
              }`}
            >
              {hasFault
                ? 'Fault Active: Restore Sensors'
                : 'Simulate Sensor Fault'}
            </button>
          </div>
        </aside>

        {/* CENTER: Large Bright 3D Showroom + Uploaded GLB */}
        <section className="space-y-2.5 lg:col-span-6">
          <div className="relative">
            {viewMode === '3d' && (
              <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1">
                {(
                  [
                    { id: 'iso', label: '3/4 Front' },
                    { id: 'front', label: 'Front' },
                    { id: 'rear', label: 'Rear' },
                    { id: 'left', label: 'Left' },
                    { id: 'right', label: 'Right' },
                  ] as { id: CameraPreset; label: string }[]
                ).map((cam) => (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => setCameraPreset(cam.id)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold backdrop-blur transition ${
                      cameraPreset === cam.id
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300/80 bg-white/85 text-slate-800 hover:bg-white'
                    }`}
                  >
                    {cam.label}
                  </button>
                ))}
              </div>
            )}

            <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setProductMode(
                    productMode === 'backpack' ? 'trolley' : 'backpack'
                  )
                }
                className="inline-flex items-center gap-1 rounded-md border border-slate-300/80 bg-white/90 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-800 shadow-sm hover:bg-white"
              >
                {productMode === 'backpack' ? (
                  <Backpack className="h-3 w-3 text-blue-600" />
                ) : (
                  <Box className="h-3 w-3 text-blue-600" />
                )}
                {productMode.toUpperCase()}
              </button>

              <button
                type="button"
                onClick={() => setShowHotspots(!showHotspots)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] font-semibold shadow-sm ${
                  showHotspots
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300/80 bg-white/90 text-slate-700'
                }`}
              >
                <Eye className="h-3 w-3" />
                Labels
              </button>

              <button
                type="button"
                onClick={resetPose}
                className="inline-flex items-center gap-1 rounded-md border border-slate-300/80 bg-white/90 px-2 py-1 font-mono text-[10px] font-semibold text-slate-800 shadow-sm hover:bg-white"
              >
                <RotateCcw className="h-3 w-3" />
                Reset Pos
              </button>

              <button
                type="button"
                onClick={() => setViewMode(viewMode === '3d' ? '2d' : '3d')}
                className="rounded-md border border-slate-300/80 bg-white/90 px-2 py-1 font-mono text-[10px] font-semibold text-slate-800 shadow-sm hover:bg-white"
              >
                {viewMode === '3d' ? '2D' : '3D'}
              </button>
            </div>

            {viewMode === '3d' ? (
              <GlbErrorBoundary fallback={<AirWalk2DSchematic />}>
                <AirWalkGlbCanvas
                  modelUrl="/models/textured_articulated.glb"
                  interactive
                  heightClass="h-[455px] xl:h-[485px]"
                />
              </GlbErrorBoundary>
            ) : (
              <AirWalk2DSchematic />
            )}

            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex items-center justify-between font-mono text-[10px]">
              <span className="rounded bg-white/90 px-2.5 py-1 text-slate-700 shadow-sm">
                Drag 360° • Scroll Zoom • Hold WASD or Pad to Drive
              </span>
              <span className="rounded bg-slate-900/85 px-2.5 py-1 text-cyan-300">
                GLB: Backpack_Body + Telescopic_Handle
              </span>
            </div>
          </div>
        </section>

        {/* RIGHT: Live OLED + Left/Right Motor Outputs + Safety Status */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-xl border border-cyan-500/40 bg-[#030712] p-4 font-mono text-xs">
            <div className="mb-2 flex items-center justify-between border-b border-gray-800 pb-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
                <Monitor className="h-3.5 w-3.5" />
                LIVE OLED [SIMULATED]
              </span>
            </div>

            {safety.eStopLatched ? (
              <div className="space-y-1 text-red-400">
                <div className="text-sm font-bold">EMERGENCY STOP</div>
                <div className="font-bold text-white">MOTORS: OFF</div>
              </div>
            ) : safety.fallState !== 'NORMAL' ? (
              <div className="space-y-1 text-amber-300">
                <div className="text-sm font-bold">{safety.fallState}</div>
                <div className="font-bold text-white">
                  TILT: {inputs.imuTiltDeg.toFixed(0)}°
                </div>
                <div className="text-[11px]">
                  SMS: {safety.smsStatus} (Sim)
                </div>
              </div>
            ) : safety.obstacleStopActive ? (
              <div className="space-y-1">
                <div className="font-bold text-amber-300">WARNING: OBSTACLE</div>
                <div className="font-bold text-white">MOTORS: STOPPED</div>
                <div className="text-[11px] text-slate-300">
                  {inputs.obstacleDistanceCm.toFixed(0)} cm (≤{' '}
                  {config.obstacleThresholdCm} cm)
                </div>
              </div>
            ) : safety.activeSensorFaults.length > 0 ? (
              <div className="space-y-1">
                <div className="font-bold text-red-300">SENSOR FAULT</div>
                <div className="font-bold text-white">MOTORS: OFF</div>
              </div>
            ) : (
              <div className="space-y-1 text-xs text-slate-200">
                <div className="font-bold text-cyan-300">AIRWALK</div>
                <div>Weight: {motors.netWeightKg.toFixed(1)} kg</div>
                <div>Mode: {productMode.toUpperCase()}</div>
                <div className="text-sky-300">Direction: {dirText}</div>
                <div className="text-cyan-300">Left Motor: {leftPct}%</div>
                <div className="text-blue-300">Right Motor: {rightPct}%</div>
                <div className="font-bold text-emerald-400">Status: NORMAL</div>
              </div>
            )}
          </div>

          {/* Demo Phone SMS Pops In Above-the-Fold During Sudden Fall or Abandonment */}
          {(safety.fallState !== 'NORMAL' ||
            safety.abandonmentState !== 'SECURE' ||
            safety.smsStatus === 'DISPATCHED_SIMULATED') && (
            <DemoPhoneSmsCard compact />
          )}

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-cyan-300">
                Left Motor (Sim)
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                  motors.actualPwmLeft !== 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-gray-800 text-slate-400'
                }`}
              >
                {motors.actualPwmLeft !== 0 ? 'ACTIVE' : 'STOPPED'}
              </span>
            </div>
            <div className="flex items-baseline justify-between font-mono">
              <span className="text-2xl font-bold tabular-nums text-white">
                {leftPct}%
              </span>
              <span className="text-xs text-cyan-300">
                {motors.leftDirection} • {motors.leftRpm} RPM
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full bg-cyan-400 transition-all"
                style={{ width: `${leftPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-blue-300">
                Right Motor (Sim)
              </span>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
                  motors.actualPwmRight !== 0
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-gray-800 text-slate-400'
                }`}
              >
                {motors.actualPwmRight !== 0 ? 'ACTIVE' : 'STOPPED'}
              </span>
            </div>
            <div className="flex items-baseline justify-between font-mono">
              <span className="text-2xl font-bold tabular-nums text-white">
                {rightPct}%
              </span>
              <span className="text-xs text-blue-300">
                {motors.rightDirection} • {motors.rightRpm} RPM
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-800">
              <div
                className="h-full bg-blue-500 transition-all"
                style={{ width: `${rightPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <ShieldAlert className="h-4 w-4 text-cyan-400" />
                Safety Status
              </span>
              <span className="rounded bg-gray-800 px-2 py-0.5 font-mono text-[10px] font-bold text-cyan-300">
                TIER {safety.activePriorityTier}
              </span>
            </div>
            <div className="font-mono text-xs text-slate-300">
              {safety.activeReason}
            </div>
            <div className="flex items-center gap-1 pt-1 text-[10px] text-slate-500">
              <Gauge className="h-3 w-3" />
              <span>
                Priority: E-Stop &gt; Obstacle &gt; Fault &gt; Neutral &gt; Assist
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Bottom Status Strip */}
      <footer className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-800 bg-[#0F151E] px-4 py-2 font-mono text-[11px]">
        <div className="flex flex-wrap items-center gap-4 text-slate-300">
          <span>
            STATE: <strong className="text-cyan-300">{safety.activeReason}</strong>
          </span>
          <span>
            FALL: <strong className="text-white">{safety.fallState}</strong>
          </span>
          <span>
            BLE: <strong className="text-white">{safety.abandonmentState}</strong>
          </span>
        </div>
        <span className="text-amber-300">
          SIMULATED SENSORS, MOTORS, GPS &amp; SMS (NO HARDWARE CONNECTED)
        </span>
      </footer>
    </div>
  );
};
