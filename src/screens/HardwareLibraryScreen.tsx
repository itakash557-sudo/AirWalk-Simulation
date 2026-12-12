import React from 'react';
import { Box } from 'lucide-react';
import { ComponentVisualSvg } from '../components/ComponentVisualSvg';
import { HARDWARE_CATALOG } from '../engine/hardwareCatalog';
import { useSimulationStore } from '../store/useSimulationStore';

export const HardwareLibraryScreen: React.FC = () => {
  const inspectComponentIn3D = useSimulationStore((s) => s.inspectComponentIn3D);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">
          AirWalk Hardware Components
        </h1>
        <p className="text-xs text-slate-400">
          Each module shows its real component image, what it is, and what it
          does in AirWalk (simulated in software until physical assembly).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {HARDWARE_CATALOG.map((comp) => (
          <article
            key={comp.id}
            className="flex flex-col justify-between overflow-hidden rounded-xl border border-gray-800 bg-[#111827] transition hover:border-cyan-500/40"
          >
            <div>
              {/* Real Hardware Component Photograph */}
              <div className="relative h-40 w-full overflow-hidden bg-[#E8EEF5]">
                <img
                  src={comp.imagePath}
                  alt={comp.name}
                  className="h-full w-full object-cover object-center"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const fallback = e.currentTarget.nextElementSibling;
                    if (fallback instanceof HTMLElement) {
                      fallback.style.display = 'flex';
                    }
                  }}
                />
                <div className="hidden h-full w-full items-center justify-center bg-[#070A0E] p-3">
                  <ComponentVisualSvg id={comp.id} />
                </div>
                <span className="absolute left-2.5 top-2 rounded bg-slate-900/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                  {comp.category}
                </span>
              </div>

              {/* Strictly 2 Crisp Lines */}
              <div className="space-y-1.5 p-4">
                <h2 className="text-sm font-bold text-white">{comp.name}</h2>
                <p className="text-xs leading-snug text-slate-300">
                  <span className="font-semibold text-cyan-300">What: </span>
                  {comp.whatItIs}
                </p>
                <p className="text-xs leading-snug text-slate-300">
                  <span className="font-semibold text-blue-300">In AirWalk: </span>
                  {comp.inAirWalk}
                </p>
              </div>
            </div>

            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => {
                  useSimulationStore.getState().setShowHotspots(true);
                  inspectComponentIn3D(comp.id);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <Box className="h-3.5 w-3.5" />
                Locate on 3D Model
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
