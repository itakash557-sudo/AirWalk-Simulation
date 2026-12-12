import React from 'react';
import {
  ArrowRight,
  Backpack,
  Cpu,
  Play,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { AirWalkGlbCanvas, GlbErrorBoundary } from '../components/AirWalkGlbViewer';
import { useSimulationStore } from '../store/useSimulationStore';

export const LandingScreen: React.FC = () => {
  const productMode = useSimulationStore((s) => s.productMode);
  const setActiveScreen = useSimulationStore((s) => s.setActiveScreen);
  const startGuidedDemo = useSimulationStore((s) => s.startGuidedDemo);
  const applyPreset = useSimulationStore((s) => s.applyPreset);

  return (
    <div className="space-y-6">
      {/* Hero Section centered on the Uploaded GLB Model */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            Uploaded AirWalk GLB Model + Simulation Engine
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            AirWalk Smart Backpack-to-Trolley
          </h1>

          <p className="text-sm leading-relaxed text-slate-300">
            Interactive engineering simulation built around your uploaded{' '}
            <code className="text-cyan-300">textured.glb</code> 3D model.
            Control simulated payload weight (0–20 kg), push/pull/steering
            handle inputs, obstacle detection, Emergency Stop, and safety
            monitoring in real time.
          </p>

          <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-200">
                Simulated Operating Mode
              </span>
              <span className="font-mono text-cyan-300">
                MODE: {productMode.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => useSimulationStore.getState().setProductMode('backpack')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  productMode === 'backpack'
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-gray-700 bg-[#0B0F14] text-slate-400 hover:text-white'
                }`}
              >
                <Backpack className="h-4 w-4" />
                Backpack Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  useSimulationStore.getState().setProductMode('trolley');
                  applyPreset('normal_cruise');
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                  productMode === 'trolley'
                    ? 'border-blue-400 bg-blue-500/20 text-blue-200'
                    : 'border-gray-700 bg-[#0B0F14] text-slate-400 hover:text-white'
                }`}
              >
                <Play className="h-4 w-4" />
                Trolley Mode
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActiveScreen('model')}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:from-blue-500 hover:to-cyan-500"
            >
              Open 3D Simulator
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={startGuidedDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-[#111827] px-4 py-3 text-sm font-semibold text-cyan-200 transition hover:bg-cyan-500/10"
            >
              <Play className="h-4 w-4" />
              Guided Tour
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen('hardware')}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-700 bg-[#111827] px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-gray-500"
            >
              <Cpu className="h-4 w-4 text-blue-400" />
              14 Components
            </button>
          </div>
        </div>

        {/* Right Hero: Exact Uploaded GLB */}
        <div className="lg:col-span-7">
          <GlbErrorBoundary
            fallback={
              <div className="flex h-[460px] items-center justify-center rounded-xl border border-gray-800 bg-[#070A0E] text-xs text-slate-400">
                WebGL unavailable — open 3D Explorer for 2D Engineering Schematic.
              </div>
            }
          >
            <AirWalkGlbCanvas
              modelUrl="/models/textured.glb"
              interactive
              autoRotate
              heightClass="h-[460px]"
            />
          </GlbErrorBoundary>
          <p className="mt-2 text-center font-mono text-[11px] text-slate-500">
            Exact uploaded textured.glb • Drag 360° to rotate • Scroll to zoom
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300">
            <Wrench className="h-4 w-4" />
            Weight-Aware Human Control
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Simulated Load Cell + HX711 scale motor PWM proportionally to load
            (0–20 kg) while neutral handle input strictly keeps motors at 0%.
          </p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
            <ShieldCheck className="h-4 w-4" />
            5-Tier Deterministic Safety
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Latching E-Stop, obstacle detection, and sensor disconnect faults
            override handle throttle immediately in 1 tick.
          </p>
        </div>
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <Cpu className="h-4 w-4" />
            Transparent GLB Inspection
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Inspects the live scene graph of your uploaded GLB and documents
            which parts are fused vs. separable in Blender.
          </p>
        </div>
      </div>
    </div>
  );
};
