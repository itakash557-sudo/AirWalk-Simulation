import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Hand,
  Navigation,
  RotateCcw,
  Square,
} from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

type MoveCmd = 'forward' | 'reverse' | 'left' | 'right';

export const MovementControls: React.FC = () => {
  const motors = useSimulationStore((s) => s.motors);
  const safety = useSimulationStore((s) => s.safety);
  const pose = useSimulationStore((s) => s.pose);
  const updateInputs = useSimulationStore((s) => s.updateInputs);
  const releaseHandle = useSimulationStore((s) => s.releaseHandle);
  const resetPose = useSimulationStore((s) => s.resetPose);
  const setProductMode = useSimulationStore((s) => s.setProductMode);

  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const pressedSetRef = useRef<Set<string>>(new Set());

  const applyFromKeys = useCallback(
    (keys: Set<string>) => {
      const fwd = keys.has('w') || keys.has('forward');
      const rev = keys.has('s') || keys.has('reverse');
      const left = keys.has('a') || keys.has('left');
      const right = keys.has('d') || keys.has('right');

      if (!fwd && !rev && !left && !right) {
        releaseHandle();
        return;
      }

      setProductMode('trolley');

      let force = 0;
      let steer = 0;

      if (fwd && !rev) force = 65;
      else if (rev && !fwd) force = -65;

      if (left && !right) {
        steer = -0.75;
        if (force === 0) force = 50; // Curved left path on Left press
      } else if (right && !left) {
        steer = 0.75;
        if (force === 0) force = 50; // Curved right path on Right press
      }

      updateInputs({ handleForceN: force, steeringInput: steer });
    },
    [releaseHandle, setProductMode, updateInputs]
  );

  const pressCmd = (cmd: MoveCmd) => {
    pressedSetRef.current.add(cmd);
    setActiveKeys(Array.from(pressedSetRef.current));
    applyFromKeys(pressedSetRef.current);
  };

  const releaseCmd = (cmd: MoveCmd) => {
    if (!pressedSetRef.current.has(cmd)) return;
    pressedSetRef.current.delete(cmd);
    setActiveKeys(Array.from(pressedSetRef.current));
    applyFromKeys(pressedSetRef.current);
  };

  const stopAll = useCallback(() => {
    pressedSetRef.current.clear();
    setActiveKeys([]);
    releaseHandle();
  }, [releaseHandle]);

  // Keyboard W/A/S/D + Space controls (ignored while typing inside form fields)
  useEffect(() => {
    const isInputFocused = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      return tag === 'input' || tag === 'select' || tag === 'textarea';
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isInputFocused(e.target)) return;
      const k = e.key.toLowerCase();
      if (k === ' ' || e.code === 'Space') {
        e.preventDefault();
        stopAll();
        return;
      }
      if (k === 'w' || k === 'a' || k === 's' || k === 'd') {
        if (!pressedSetRef.current.has(k)) {
          pressedSetRef.current.add(k);
          setActiveKeys(Array.from(pressedSetRef.current));
          applyFromKeys(pressedSetRef.current);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || k === 'a' || k === 's' || k === 'd') {
        if (pressedSetRef.current.has(k)) {
          pressedSetRef.current.delete(k);
          setActiveKeys(Array.from(pressedSetRef.current));
          applyFromKeys(pressedSetRef.current);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', stopAll);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', stopAll);
    };
  }, [applyFromKeys, stopAll]);

  const movementStatus = safety.eStopLatched
    ? 'STOPPED (EMERGENCY STOP)'
    : safety.obstacleStopActive
      ? 'STOPPED (OBSTACLE)'
      : safety.activeSensorFaults.length > 0
        ? 'STOPPED (SENSOR FAULT)'
        : motors.actualPwmLeft !== 0 || motors.actualPwmRight !== 0
          ? safety.handleNeutral
            ? 'DECELERATING TO STOP'
            : 'MOVING'
          : 'STOPPED (NEUTRAL)';

  const headingDeg = Math.round(((pose.headingRad * 180) / Math.PI) % 360);

  return (
    <div className="space-y-3 rounded-xl border border-cyan-500/30 bg-[#0B0F14] p-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
          <Navigation className="h-3.5 w-3.5" />
          3D Drive Controls (Hold / WASD)
        </span>
        <span className="font-mono text-[10px] text-slate-400">
          Space = Stop
        </span>
      </div>

      {/* D-Pad Press-and-Hold Buttons */}
      <div className="grid grid-cols-3 gap-1.5">
        <div />
        <button
          type="button"
          onPointerDown={() => pressCmd('forward')}
          onPointerUp={() => releaseCmd('forward')}
          onPointerLeave={() => releaseCmd('forward')}
          onPointerCancel={() => releaseCmd('forward')}
          className={`flex flex-col items-center justify-center rounded-lg border py-2 text-[11px] font-bold select-none transition ${
            activeKeys.includes('forward') || activeKeys.includes('w')
              ? 'border-cyan-400 bg-cyan-500/30 text-white'
              : 'border-gray-700 bg-[#111827] text-slate-200 hover:border-cyan-500/50'
          }`}
        >
          <ArrowUp className="h-4 w-4" />
          <span>FWD (W)</span>
        </button>
        <div />

        <button
          type="button"
          onPointerDown={() => pressCmd('left')}
          onPointerUp={() => releaseCmd('left')}
          onPointerLeave={() => releaseCmd('left')}
          onPointerCancel={() => releaseCmd('left')}
          className={`flex flex-col items-center justify-center rounded-lg border py-2 text-[11px] font-bold select-none transition ${
            activeKeys.includes('left') || activeKeys.includes('a')
              ? 'border-cyan-400 bg-cyan-500/30 text-white'
              : 'border-gray-700 bg-[#111827] text-slate-200 hover:border-cyan-500/50'
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>LEFT (A)</span>
        </button>

        <button
          type="button"
          onClick={stopAll}
          className="flex flex-col items-center justify-center rounded-lg border border-amber-500/50 bg-amber-500/15 py-2 text-[11px] font-bold text-amber-200 hover:bg-amber-500/25"
        >
          <Square className="h-3.5 w-3.5" />
          <span>STOP</span>
        </button>

        <button
          type="button"
          onPointerDown={() => pressCmd('right')}
          onPointerUp={() => releaseCmd('right')}
          onPointerLeave={() => releaseCmd('right')}
          onPointerCancel={() => releaseCmd('right')}
          className={`flex flex-col items-center justify-center rounded-lg border py-2 text-[11px] font-bold select-none transition ${
            activeKeys.includes('right') || activeKeys.includes('d')
              ? 'border-cyan-400 bg-cyan-500/30 text-white'
              : 'border-gray-700 bg-[#111827] text-slate-200 hover:border-cyan-500/50'
          }`}
        >
          <ArrowRight className="h-4 w-4" />
          <span>RIGHT (D)</span>
        </button>

        <div />
        <button
          type="button"
          onPointerDown={() => pressCmd('reverse')}
          onPointerUp={() => releaseCmd('reverse')}
          onPointerLeave={() => releaseCmd('reverse')}
          onPointerCancel={() => releaseCmd('reverse')}
          className={`flex flex-col items-center justify-center rounded-lg border py-2 text-[11px] font-bold select-none transition ${
            activeKeys.includes('reverse') || activeKeys.includes('s')
              ? 'border-blue-400 bg-blue-500/30 text-white'
              : 'border-gray-700 bg-[#111827] text-slate-200 hover:border-blue-500/50'
          }`}
        >
          <ArrowDown className="h-4 w-4" />
          <span>REV (S)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopAll();
            resetPose();
          }}
          title="Return backpack to showroom origin (0, 0)"
          className="flex flex-col items-center justify-center rounded-lg border border-gray-700 bg-[#111827] py-2 text-[10px] font-semibold text-slate-300 hover:border-cyan-500/40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Pos</span>
        </button>
      </div>

      {/* Light Finger Touch on Handle Force Sensor */}
      <button
        type="button"
        onPointerDown={() => {
          setProductMode('trolley');
          updateInputs({ handleForceN: 25, steeringInput: 0 });
        }}
        onPointerUp={() => releaseHandle()}
        onPointerLeave={() => releaseHandle()}
        onPointerCancel={() => releaseHandle()}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 py-1.5 text-[11px] font-semibold text-cyan-200 transition select-none hover:bg-cyan-500/20 active:bg-cyan-500/35"
      >
        <Hand className="h-3.5 w-3.5 text-cyan-300" />
        Hold: Light Finger Touch (25 N Force)
      </button>

      {/* Live Movement Telemetry Readout */}
      <div className="space-y-1 rounded-lg border border-gray-800 bg-[#111827] p-2.5 font-mono text-[10px]">
        <div className="flex justify-between">
          <span className="text-slate-400">Status:</span>
          <span
            className={
              safety.activePriorityTier <= 3
                ? 'font-bold text-red-400'
                : movementStatus === 'MOVING'
                  ? 'font-bold text-emerald-400'
                  : 'text-amber-300'
            }
          >
            {movementStatus}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Sim Speed:</span>
          <span className="text-cyan-300">
            {motors.simulatedLinearVelMps.toFixed(2)} m/s | {headingDeg}°
          </span>
        </div>
      </div>
    </div>
  );
};
