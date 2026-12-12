import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Hand,
  Scale,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export const ProposedSystemScreen: React.FC = () => {
  const setActiveScreen = useSimulationStore((s) => s.setActiveScreen);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-white">
            AirWalk — Proposed System
          </h1>
          <p className="text-xs text-slate-400">
            Visual comparison between a conventional backpack and the proposed
            AirWalk smart weight-aware system.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveScreen('model')}
          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-xs font-bold text-white shadow hover:from-cyan-400 hover:to-blue-500"
        >
          Open 3D Simulator
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Side-by-Side Photo Differentiation Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* LEFT: Existing Normal Bag */}
        <article className="overflow-hidden rounded-2xl border border-gray-800 bg-[#111827]">
          <div className="relative h-64 w-full overflow-hidden bg-[#E8EEF5]">
            <img
              src="/images/normal_bag.jpg"
              alt="Conventional normal backpack"
              className="h-full w-full object-contain object-center"
            />
            <span className="absolute left-3 top-3 rounded-md bg-slate-900/90 px-2.5 py-1 font-mono text-xs font-bold text-red-300">
              EXISTING NORMAL BAG
            </span>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <h2 className="text-base font-bold text-white">
                Conventional Backpack / Manual Trolley
              </h2>
              <p className="text-xs text-slate-400">
                Standard unpowered school, commuter, or travel bag
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>
                  <strong>Full Shoulder &amp; Spine Strain:</strong> Transfers
                  100% of 5–20 kg load directly onto shoulders and back.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>
                  <strong>100% Manual Push/Pull Effort:</strong> Even manual
                  trolley bags force the user to pull the full payload weight.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>
                  <strong>No Obstacle or Emergency Cutoff:</strong> No sensor to
                  stop collisions or cut power during hazards.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <span>
                  <strong>No Children Safety Alerts:</strong> Cannot detect
                  sudden falls or BLE safety tag separation.
                </span>
              </li>
            </ul>
          </div>
        </article>

        {/* RIGHT: AirWalk Proposed System */}
        <article className="overflow-hidden rounded-2xl border border-cyan-500/50 bg-gradient-to-b from-[#111827] to-[#0B0F14] shadow-[0_0_24px_rgba(6,182,212,0.12)]">
          <div className="relative h-64 w-full overflow-hidden bg-[#E8EEF5]">
            <img
              src="/images/airwalk_proposed.jpg"
              alt="AirWalk proposed smart motorized backpack-trolley"
              className="h-full w-full object-contain object-center"
            />
            <span className="absolute left-3 top-3 rounded-md bg-blue-600 px-2.5 py-1 font-mono text-xs font-bold text-white shadow">
              PROPOSED AIRWALK SYSTEM
            </span>
          </div>

          <div className="space-y-4 p-5">
            <div>
              <h2 className="text-base font-bold text-white">
                AirWalk Weight-Aware Smart Backpack-Trolley
              </h2>
              <p className="text-xs text-cyan-300">
                2-in-1 motorized assistance with integrated safety intelligence
              </p>
            </div>

            <ul className="space-y-2.5 text-xs text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong>Weight-Aware Motor Assist (0–20 kg):</strong> Load
                  cell + HX711 scale dual rear motor power automatically to match
                  bag weight.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                <span>
                  <strong>Light Finger-Touch Force Sensor:</strong> Just a
                  light touch on the handle moves the bag forward, backward, or
                  left/right — weight alone never moves it.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong>2-in-1 Backpack &amp; Trolley Modes:</strong> Retract
                  the silver handle for normal wearing, or extend it for
                  motor-assisted rolling.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong>Obstacle Stop &amp; Front E-Stop:</strong> ToF
                  obstacle detection stops forward collision; red E-Stop button
                  latches immediate cutoff.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  <strong>Children Safety &amp; Simulated Alerts:</strong>{' '}
                  MPU6050 sudden fall + BLE safety tag separation trigger
                  simulated SMS &amp; GPS alerts.
                </span>
              </li>
            </ul>
          </div>
        </article>
      </div>

      {/* Concise 4-Pillar Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
            <Scale className="h-4 w-4" />
            Weight Sensing
          </div>
          <p className="text-xs text-slate-400">
            Load cell + HX711 normalize 0–20 kg payload into proportional wheel
            boost.
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-blue-300">
            <Hand className="h-4 w-4" />
            Handle Force Control
          </div>
          <p className="text-xs text-slate-400">
            Light handle touch activates forward, reverse, or differential
            steering.
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            5-Tier Safety &amp; Fall
          </div>
          <p className="text-xs text-slate-400">
            E-Stop, obstacle detection, sensor fault cutoff, fall, and BLE tag
            separation alerts.
          </p>
        </div>

        <div className="rounded-xl border border-gray-800 bg-[#111827] p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Cpu className="h-4 w-4" />
            Software Simulation
          </div>
          <p className="text-xs text-slate-400">
            Interactive browser 3D simulation of proposed ESP32 hardware (no
            physical prototype attached).
          </p>
        </div>
      </div>
    </div>
  );
};
