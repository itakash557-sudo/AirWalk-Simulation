import React from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Hand,
  ShieldAlert,
} from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';
import type { SafetyPriorityTier } from '../engine/types';

interface TierItem {
  tier: SafetyPriorityTier;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}

const TIERS: TierItem[] = [
  {
    tier: 1,
    title: 'Emergency Stop',
    subtitle: 'Latched immediate hard zero cutoff',
    icon: <AlertOctagon className="h-4 w-4" />,
  },
  {
    tier: 2,
    title: 'Obstacle Detection',
    subtitle: 'Immediate stop inside safety threshold',
    icon: <ShieldAlert className="h-4 w-4" />,
  },
  {
    tier: 3,
    title: 'Sensor Fault',
    subtitle: 'Safe shutdown on invalid/disconnected sensor',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  {
    tier: 4,
    title: 'No User Input',
    subtitle: 'Neutral handle / zero force (or 0% battery)',
    icon: <Hand className="h-4 w-4" />,
  },
  {
    tier: 5,
    title: 'Normal Motor Assistance',
    subtitle: 'Weight-aware proportional differential drive',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
];

export const PriorityLadder: React.FC = () => {
  const safety = useSimulationStore((s) => s.safety);
  const config = useSimulationStore((s) => s.config);
  const inputs = useSimulationStore((s) => s.inputs);

  const isConditionTriggered = (tier: SafetyPriorityTier): boolean => {
    switch (tier) {
      case 1:
        return safety.eStopLatched;
      case 2:
        return safety.obstacleStopActive;
      case 3:
        return safety.activeSensorFaults.length > 0;
      case 4:
        return safety.handleNeutral || safety.batteryStatus === 'DEPLETED';
      case 5:
        return safety.activePriorityTier === 5;
    }
  };

  return (
    <div className="rounded-xl border border-gray-800 bg-[#111827] p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            5-Tier Safety Priority Arbiter
          </h3>
          <p className="text-xs text-slate-400">
            Higher priority tiers deterministically override lower tiers
          </p>
        </div>
        <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-xs text-cyan-300">
          ACTIVE: TIER {safety.activePriorityTier}
        </span>
      </div>

      <div className="space-y-2">
        {TIERS.map((item) => {
          const isActiveOwner = safety.activePriorityTier === item.tier;
          const isTriggered = isConditionTriggered(item.tier);

          let badgeStyle = 'border-gray-800 bg-[#0B0F14]/70 text-slate-400';
          let pillText = 'STANDBY';
          let pillColor = 'text-slate-500 bg-gray-800/80';

          if (isActiveOwner) {
            if (item.tier <= 3) {
              badgeStyle =
                'border-red-500/50 bg-red-500/10 text-red-200 shadow-[0_0_15px_rgba(239,68,68,0.12)]';
              pillText = 'OVERRIDING (PWM = 0)';
              pillColor = 'text-red-200 bg-red-500/30 border border-red-500/40';
            } else if (item.tier === 4) {
              badgeStyle =
                'border-amber-500/40 bg-amber-500/10 text-amber-200';
              pillText = 'NEUTRAL HOLD';
              pillColor =
                'text-amber-200 bg-amber-500/20 border border-amber-500/40';
            } else {
              badgeStyle =
                'border-emerald-500/40 bg-emerald-500/10 text-emerald-200';
              pillText = 'ASSIST ACTIVE';
              pillColor =
                'text-emerald-200 bg-emerald-500/20 border border-emerald-500/40';
            }
          } else if (isTriggered) {
            badgeStyle = 'border-amber-500/30 bg-[#0B0F14] text-amber-300';
            pillText = 'SUPPRESSED BY HIGHER TIER';
            pillColor = 'text-amber-300 bg-amber-500/10';
          }

          return (
            <div
              key={item.tier}
              className={`flex items-center justify-between rounded-lg border px-3 py-2 transition-colors ${badgeStyle}`}
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 items-center justify-center rounded bg-black/30 font-mono text-xs font-bold">
                  {item.tier}
                </span>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    {item.icon}
                    <span>{item.title}</span>
                  </div>
                  <p className="text-[11px] opacity-80">
                    {item.tier === 2
                      ? `Obstacle: ${inputs.obstacleDistanceCm.toFixed(0)} cm (Threshold ≤ ${config.obstacleThresholdCm} cm)`
                      : item.tier === 3 && safety.activeSensorFaults.length > 0
                        ? safety.activeSensorFaults.join(', ')
                        : item.subtitle}
                  </p>
                </div>
              </div>
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${pillColor}`}
              >
                {pillText}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
