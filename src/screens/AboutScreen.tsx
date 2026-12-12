import React from 'react';
import { AlertCircle, CheckSquare, Info, ShieldAlert, XOctagon } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export const AboutScreen: React.FC = () => {
  const setActiveScreen = useSimulationStore((s) => s.setActiveScreen);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">About AirWalk</h1>
        <p className="text-xs text-slate-400">
          Weight-Aware Push/Pull Assisted Smart Backpack with Integrated Fall &
          Abandonment Safety Detection
        </p>
      </div>

      {/* Simulation Integrity Card */}
      <div className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-5 space-y-2">
        <div className="flex items-center gap-2 text-sm font-bold text-cyan-200">
          <Info className="h-5 w-5 text-cyan-400" />
          Interactive Software Simulation Notice
        </div>
        <p className="text-xs leading-relaxed text-slate-200">
          AirWalk v1.0 is an interactive browser-based engineering simulation
          designed for hackathon judges, engineering students, and technical
          evaluators. <strong>There is currently no physical hardware prototype</strong>
          —all load-cell weights, handle forces, motor PWM values, ultrasonic/ToF
          distances, MPU6050 fall events, BLE proximities, battery levels, GPS
          coordinates, and SMS notifications are software-simulated.
        </p>
      </div>

      {/* Scope Comparison */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckSquare className="h-4 w-4" />
            Implemented in This Simulation
          </div>
          <ul className="space-y-2 text-xs text-slate-300 list-disc pl-5">
            <li>
              Weight-aware motor assistance formula{' '}
              <code className="text-cyan-300">
                PWM = Kf × |F| × (1 + α × Wn)
              </code>{' '}
              with separate direction and weight-only zero-motion safety.
            </li>
            <li>
              Differential steering for left/right arcs plus smooth slew-rate
              acceleration & deceleration ramping.
            </li>
            <li>
              Strict 5-tier Safety Priority Arbiter (Emergency Stop → Obstacle →
              Sensor Fault → Neutral Input → Normal Assistance).
            </li>
            <li>
              Interactive 3D Three.js & 2D SVG trolley kinematic model.
            </li>
            <li>
              Fall detection countdown, BLE abandonment watchdog with proximity
              return cancellation, and simulated GSM/GPS alert logging.
            </li>
            <li>
              Live Testing Laboratory executing all 13+ scenarios deterministically
              without fabricated pass statuses.
            </li>
          </ul>
        </section>

        <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-300">
            <XOctagon className="h-4 w-4" />
            Explicitly Out of Scope (Future Hardware Roadmap)
          </div>
          <ul className="space-y-2 text-xs text-slate-300 list-disc pl-5">
            <li>Actual physical DC motor movement or hardware PWM generation.</li>
            <li>Real ESP32 serial, USB, Wi-Fi, or physical BLE GATT pairing.</li>
            <li>Physical HX711, MPU6050, or ToF sensor measurements.</li>
            <li>Real GPS satellite tracking or live cellular GSM/SMS sending.</li>
            <li>Medical-grade fall diagnostics or commercial CE/FCC/UL certification.</li>
          </ul>
        </section>
      </div>

      {/* Judge Quick-Start Demo Script */}
      <section className="rounded-xl border border-gray-800 bg-[#111827] p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <AlertCircle className="h-4 w-4 text-blue-400" />
          Recommended 3-Minute Evaluation Walkthrough
        </div>
        <ol className="space-y-2 text-xs text-slate-300 list-decimal pl-5">
          <li>
            Open{' '}
            <button
              type="button"
              onClick={() => setActiveScreen('model')}
              className="font-semibold text-cyan-400 hover:underline"
            >
              3D / 2D AirWalk Model
            </button>{' '}
            and drag the handle pad upward while sweeping Backpack Weight from 0
            to 20 kg to watch wheel speeds rise proportionally, then click{' '}
            <em>Release Handle</em> to verify zero-force stop.
          </li>
          <li>
            Drag Obstacle Distance below 50 cm (Tier 2 stop), then click{' '}
            <strong>Emergency Stop</strong> in the top bar (Tier 1 latched cutoff)
            and manually reset it.
          </li>
          <li>
            Open{' '}
            <button
              type="button"
              onClick={() => setActiveScreen('safety')}
              className="font-semibold text-cyan-400 hover:underline"
            >
              Safety Monitoring
            </button>{' '}
            to trigger a simulated Fall event and test BLE separation return
            cancellation.
          </li>
          <li>
            Open{' '}
            <button
              type="button"
              onClick={() => setActiveScreen('testing')}
              className="font-semibold text-cyan-400 hover:underline"
            >
              Testing Laboratory
            </button>{' '}
            and click <strong>Run All Tests</strong> to execute and audit every
            requirement live.
          </li>
        </ol>
      </section>

      <div className="flex items-center gap-2 rounded-lg border border-gray-800 bg-[#0F151E] px-4 py-3 text-[11px] text-slate-400">
        <ShieldAlert className="h-4 w-4 text-amber-400 shrink-0" />
        <span>
          Disclaimer: AirWalk is an educational and engineering simulation tool.
          It is not a certified medical fall-detection device or commercial
          mobility product.
        </span>
      </div>
    </div>
  );
};
