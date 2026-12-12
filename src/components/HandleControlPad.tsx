import React, { useRef, useState } from 'react';
import { Hand, RotateCcw } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

interface HandleControlPadProps {
  compact?: boolean;
}

export const HandleControlPad: React.FC<HandleControlPadProps> = ({
  compact = false,
}) => {
  const inputs = useSimulationStore((s) => s.inputs);
  const motors = useSimulationStore((s) => s.motors);
  const updateInputs = useSimulationStore((s) => s.updateInputs);
  const releaseHandle = useSimulationStore((s) => s.releaseHandle);

  const padRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((clientX - rect.left) / rect.width) * 2 - 1; // -1 left .. +1 right
    const ny = 1 - ((clientY - rect.top) / rect.height) * 2; // +1 top (push) .. -1 bottom (pull)
    const clampedS = Math.max(-1, Math.min(1, Number(nx.toFixed(2))));
    const clampedF = Math.max(-100, Math.min(100, Math.round(ny * 100)));
    updateInputs({ handleForceN: clampedF, steeringInput: clampedS });
  };

  const knobLeftPct = ((inputs.steeringInput + 1) / 2) * 100;
  const knobTopPct = ((1 - inputs.handleForceN / 100) / 2) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Hand className="h-4 w-4 text-cyan-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Handle Force & Steering
          </span>
        </div>
        <button
          type="button"
          onClick={releaseHandle}
          className="inline-flex items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/20"
        >
          <RotateCcw className="h-3 w-3" />
          Release Handle (Neutral)
        </button>
      </div>

      {/* 2D Interactive Handle Joystick Pad */}
      <div
        ref={padRef}
        role="slider"
        aria-label="2D Handle Force and Steering Pad"
        aria-valuetext={`Force ${inputs.handleForceN} N, Steering ${inputs.steeringInput}`}
        tabIndex={0}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDragging(true);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className={`relative w-full cursor-crosshair select-none overflow-hidden rounded-lg border border-gray-700 bg-[#070A0E] ${
          compact ? 'h-36' : 'h-44'
        }`}
      >
        {/* Crosshair axes */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-gray-800" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gray-800" />
        {/* Neutral deadband box */}
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded border border-dashed border-amber-500/40 bg-amber-500/5"
          style={{ width: '10%', height: '10%' }}
        />
        {/* Labels */}
        <span className="pointer-events-none absolute left-1/2 top-1.5 -translate-x-1/2 font-mono text-[10px] text-cyan-400">
          PUSH (+100)
        </span>
        <span className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 font-mono text-[10px] text-blue-400">
          PULL (-100)
        </span>
        <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-400">
          LEFT
        </span>
        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono text-[10px] text-slate-400">
          RIGHT
        </span>

        {/* Active Knob */}
        <div
          className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-cyan-300 bg-cyan-500/60 shadow-[0_0_12px_rgba(6,182,212,0.8)]"
          style={{ left: `${knobLeftPct}%`, top: `${knobTopPct}%` }}
        />
      </div>

      {/* Precision Sliders */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-400">Force (F)</span>
            <span className="font-mono tabular-nums text-cyan-300">
              {inputs.handleForceN > 0
                ? `+${inputs.handleForceN}`
                : inputs.handleForceN}{' '}
              N
            </span>
          </div>
          <input
            type="range"
            min={-100}
            max={100}
            step={1}
            value={inputs.handleForceN}
            onChange={(e) =>
              updateInputs({ handleForceN: Number(e.target.value) })
            }
            aria-label="Handle push pull force"
            className="w-full"
          />
        </div>
        <div>
          <div className="mb-1 flex justify-between text-xs">
            <span className="text-slate-400">Steering (S)</span>
            <span className="font-mono tabular-nums text-blue-300">
              {inputs.steeringInput > 0
                ? `+${inputs.steeringInput.toFixed(2)}`
                : inputs.steeringInput.toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={-1}
            max={1}
            step={0.05}
            value={inputs.steeringInput}
            onChange={(e) =>
              updateInputs({ steeringInput: Number(e.target.value) })
            }
            aria-label="Handle steering input"
            className="w-full"
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-md border border-gray-800 bg-[#0B0F14] px-2.5 py-1.5 text-xs">
        <span className="text-slate-400">Classified Intent:</span>
        <span className="font-mono font-semibold text-cyan-300">
          {motors.intentLabel}
        </span>
      </div>
    </div>
  );
};
