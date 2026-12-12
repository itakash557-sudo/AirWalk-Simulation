import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  Box,
  Cpu,
  Film,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Scale,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';
import type { ScreenId } from '../engine/types';

interface NavTab {
  id: ScreenId;
  label: string;
  icon: React.ReactNode;
}

const NAV_TABS: NavTab[] = [
  {
    id: 'model',
    label: '3D Simulator',
    icon: <Box className="h-4 w-4" />,
  },
  {
    id: 'proposed',
    label: 'Proposed System',
    icon: <Scale className="h-4 w-4" />,
  },
  {
    id: 'safety',
    label: 'Fall & Safety',
    icon: <ShieldAlert className="h-4 w-4" />,
  },
  {
    id: 'hardware',
    label: 'Components',
    icon: <Cpu className="h-4 w-4" />,
  },
  {
    id: 'testing',
    label: 'System & Tests',
    icon: <FlaskConical className="h-4 w-4" />,
  },
];

export const LayoutShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const activeScreen = useSimulationStore((s) => s.activeScreen);
  const setActiveScreen = useSimulationStore((s) => s.setActiveScreen);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const toggleRunning = useSimulationStore((s) => s.toggleRunning);
  const safety = useSimulationStore((s) => s.safety);
  const triggerEStop = useSimulationStore((s) => s.triggerEStop);
  const resetEStop = useSimulationStore((s) => s.resetEStop);

  const [demoVideoOpen, setDemoVideoOpen] = useState(false);

  // Global Shift+E for Emergency Stop and Escape to close Demo Video modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && demoVideoOpen) {
        setDemoVideoOpen(false);
        return;
      }
      if (e.shiftKey && (e.key === 'E' || e.key === 'e')) {
        e.preventDefault();
        triggerEStop();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerEStop, demoVideoOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0F14] text-slate-100">
      {/* Clean Single Top Navigation & Safety Bar */}
      <header className="sticky top-0 z-30 border-b border-gray-800 bg-[#0F151E]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/15 text-cyan-300">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white">
                AirWalk
              </span>
              <span className="ml-2 hidden rounded border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] text-cyan-300 sm:inline-block">
                SIMULATION
              </span>
            </div>
          </div>

          {/* 5 Focused Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1" aria-label="Main Tabs">
            {NAV_TABS.map((tab) => {
              const active = activeScreen === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveScreen(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                      : 'border border-transparent text-slate-400 hover:bg-gray-800/70 hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Watch Demo Video + Play/Pause + Emergency Stop */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDemoVideoOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow hover:from-cyan-400 hover:to-blue-500"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Watch Demo</span>
            </button>

            <button
              type="button"
              onClick={toggleRunning}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gray-700 bg-[#111827] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-500/40"
            >
              {isRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="hidden sm:inline">Run</span>
                </>
              )}
            </button>

            {safety.eStopLatched ? (
              <button
                type="button"
                onClick={resetEStop}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/60 bg-amber-500/20 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-500/30"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset E-Stop</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={triggerEStop}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow hover:bg-red-500"
              >
                <AlertOctagon className="h-3.5 w-3.5" />
                <span>Emergency Stop</span>
              </button>
            )}
          </div>
        </div>

        {/* E-Stop Active Alert Strip */}
        {safety.eStopLatched && (
          <div className="flex items-center justify-center gap-3 border-t border-red-500/40 bg-red-950/70 px-4 py-1.5 text-xs text-red-200">
            <AlertOctagon className="h-4 w-4 text-red-400" />
            <span>
              <strong>EMERGENCY STOP ACTIVE:</strong> Motors locked to 0% until
              manual reset.
            </span>
          </div>
        )}
      </header>

      <main className="mx-auto w-full max-w-[1520px] flex-1 p-4 md:p-5">
        {children}
      </main>

      {/* AirWalk Demo Video Modal */}
      {demoVideoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setDemoVideoOpen(false)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0F151E] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-800 px-4 py-3">
              <div className="flex items-center gap-2">
                <Film className="h-4 w-4 text-cyan-400" />
                <span className="text-sm font-bold text-white">
                  AirWalk — Product Action Demo
                </span>
                <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                  CONCEPT DEMO VIDEO
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDemoVideoOpen(false)}
                aria-label="Close demo video"
                className="rounded-lg border border-gray-700 p-1.5 text-slate-300 hover:bg-gray-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-black">
              <video
                src="/videos/airwalk_demo.mp4"
                controls
                autoPlay
                playsInline
                className="max-h-[75vh] w-full"
              />
            </div>

            <div className="flex items-center justify-between border-t border-gray-800 px-4 py-2.5 text-xs text-slate-400">
              <span>
                AirWalk 70-Second Concept &amp; Safety Demonstration Video
              </span>
              <button
                type="button"
                onClick={() => setDemoVideoOpen(false)}
                className="rounded-lg bg-cyan-600 px-3 py-1 font-semibold text-white hover:bg-cyan-500"
              >
                Close Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
