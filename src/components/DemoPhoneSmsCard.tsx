import React from 'react';
import { BellRing, MapPin, ShieldAlert, Smartphone, Wifi } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export const DemoPhoneSmsCard: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const inputs = useSimulationStore((s) => s.inputs);
  const safety = useSimulationStore((s) => s.safety);

  const isFallConfirmed = safety.fallState === 'FALL_CONFIRMED';
  const isFallSuspected = safety.fallState === 'FALL_SUSPECTED';
  const isAbandoned = safety.abandonmentState === 'ABANDONED_CONFIRMED';
  const isSeparating = safety.abandonmentState === 'SEPARATION_WARNING';

  const hasDispatched =
    isFallConfirmed ||
    isAbandoned ||
    safety.smsStatus === 'DISPATCHED_SIMULATED';
  const isPending = isFallSuspected || isSeparating;

  const bleAbsent = !inputs.bleConnected || inputs.bleDistanceM > 5;

  const alertHeadline = isAbandoned
    ? '🚨 POSSIBLE SNATCHING / BLE TAG SEPARATED'
    : isFallConfirmed && bleAbsent
      ? '🚨 EMERGENCY: FALL + BLE TAG SEPARATION'
      : isFallConfirmed
        ? '🚨 EMERGENCY: SUDDEN BAG FALL CONFIRMED'
        : isFallSuspected
          ? '⚠️ SUDDEN FALL TRIGGERED — PREPARING SMS'
          : isSeparating
            ? '⚠️ BLE TAG SEPARATED FROM BAG — PREPARING SMS'
            : 'AirWalk Companion Phone (Standby)';

  const smsBody =
    isAbandoned || (isFallConfirmed && bleAbsent)
      ? 'ALERT: Your AirWalk bag triggered a sudden fall and the BLE tag separated from the bag — possible snatching, kidnapping, or emergency! Check location immediately.'
      : isFallConfirmed
        ? 'ALERT: Your AirWalk bag triggered a sudden high-impact fall! Please check children safety immediately.'
        : isFallSuspected
          ? `Sudden impact (${inputs.imuTiltDeg.toFixed(0)}° tilt) detected! Sending in ${safety.fallCountdownRemainingSec.toFixed(1)}s: "ALERT: Your AirWalk bag triggered a sudden fall — possible snatching, kidnapping, or emergency!"`
          : isSeparating
            ? `BLE tag separated from bag (${inputs.bleDistanceM.toFixed(1)}m). Sending snatching/kidnapping alert SMS in ${safety.abandonmentCountdownRemainingSec.toFixed(1)}s.`
            : 'Paired with AirWalk BLE Tag. Ready to receive simulated emergency SMS alerts for children safety if a sudden fall or tag separation occurs.';

  return (
    <div
      className={`mx-auto w-full ${
        compact ? 'max-w-full' : 'max-w-[300px]'
      } rounded-[26px] border-2 ${
        hasDispatched
          ? 'border-red-500/80 shadow-[0_0_25px_rgba(239,68,68,0.28)]'
          : isPending
            ? 'border-amber-500/70 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
            : 'border-gray-700'
      } bg-[#070A0E] p-3`}
    >
      {/* Phone Speaker Notch & Status Bar */}
      <div className="mb-2.5 flex items-center justify-between px-1 text-[10px] font-mono text-slate-400">
        <span className="inline-flex items-center gap-1">
          <Smartphone className="h-3 w-3 text-cyan-400" />
          DEMO PHONE
        </span>
        <div className="h-1.5 w-10 rounded-full bg-gray-800" />
        <span className="inline-flex items-center gap-1 text-emerald-400">
          <Wifi className="h-3 w-3" />
          SIM
        </span>
      </div>

      {/* Phone Screen */}
      <div className="space-y-2.5 rounded-2xl border border-gray-800 bg-[#0F172A] p-3">
        <div className="flex items-center justify-between border-b border-gray-800 pb-1.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
            <BellRing className="h-3.5 w-3.5" />
            Messages (SMS)
          </span>
          <span
            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold ${
              hasDispatched
                ? 'bg-red-500/25 text-red-300'
                : isPending
                  ? 'bg-amber-500/25 text-amber-300'
                  : 'bg-gray-800 text-slate-400'
            }`}
          >
            {hasDispatched
              ? 'SMS RECEIVED'
              : isPending
                ? 'SENDING...'
                : 'STANDBY'}
          </span>
        </div>

        {/* Incoming SMS Notification Bubble */}
        <div
          className={`rounded-xl border p-2.5 text-xs ${
            hasDispatched
              ? 'border-red-500/50 bg-red-950/50 text-red-100'
              : isPending
                ? 'border-amber-500/40 bg-amber-950/40 text-amber-100'
                : 'border-gray-700/70 bg-[#111827] text-slate-300'
          }`}
        >
          <div className="mb-1 flex items-center gap-1.5 font-bold text-[11px]">
            {(hasDispatched || isPending) && (
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-red-400" />
            )}
            <span>{alertHeadline}</span>
          </div>
          <p className="text-[11px] leading-relaxed">{smsBody}</p>

          {(hasDispatched || isPending) && (
            <div className="mt-2 flex items-start gap-1 border-t border-white/10 pt-1.5 font-mono text-[10px] text-cyan-200">
              <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-cyan-400" />
              <span>
                GPS (Sim): {inputs.simulatedGps.lat.toFixed(4)},{' '}
                {inputs.simulatedGps.lng.toFixed(4)}
                <br />
                {inputs.simulatedGps.locationLabel}
              </span>
            </div>
          )}
        </div>

        {/* Clear Simulation Disclaimer Inside Phone */}
        <div className="rounded bg-black/40 px-2 py-1 text-center font-mono text-[9px] text-amber-300/90">
          SIMULATED DEMO SMS — NO REAL MESSAGE SENT
        </div>
      </div>
    </div>
  );
};
