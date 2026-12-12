import React from 'react';
import type { HardwareComponentId } from '../engine/types';

export const ComponentVisualSvg: React.FC<{ id: HardwareComponentId }> = ({
  id,
}) => {
  switch (id) {
    case 'esp32':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="ESP32 DevKit Illustration">
          <rect x="25" y="16" width="130" height="78" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
          {/* PCB Antenna */}
          <rect x="25" y="28" width="22" height="54" fill="#1E293B" />
          <path d="M30 36 H43 V44 H32 V52 H43 V60 H32 V68 H43" fill="none" stroke="#F59E0B" strokeWidth="2" />
          {/* Metallic RF Shield */}
          <rect x="52" y="24" width="60" height="62" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
          <text x="82" y="57" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="bold" fontFamily="monospace">ESP-WROOM</text>
          {/* USB Port */}
          <rect x="142" y="42" width="16" height="26" rx="2" fill="#94A3B8" stroke="#475569" />
          {/* Header Pins */}
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i}>
              <circle cx={36 + i * 10} cy="20" r="2" fill="#FACC15" />
              <circle cx={36 + i * 10} cy="90" r="2" fill="#FACC15" />
            </g>
          ))}
        </svg>
      );
    case 'loadcell':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="Strain Gauge Load Cell Illustration">
          <rect x="24" y="38" width="132" height="34" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
          <circle cx="42" cy="55" r="5" fill="#1E293B" />
          <circle cx="138" cy="55" r="5" fill="#1E293B" />
          {/* Strain-gauge cutout */}
          <rect x="74" y="44" width="32" height="22" rx="8" fill="#0B0F14" />
          {/* Epoxy gauge pad */}
          <rect x="78" y="34" width="24" height="8" rx="2" fill="#E2E8F0" stroke="#94A3B8" />
          {/* 4-Wire Wheatstone leads */}
          <path d="M102 38 C122 20, 140 20, 160 22" fill="none" stroke="#EF4444" strokeWidth="2" />
          <path d="M102 38 C122 25, 140 26, 160 28" fill="none" stroke="#10B981" strokeWidth="2" />
          <path d="M102 38 C122 30, 140 32, 160 34" fill="none" stroke="#F8FAFC" strokeWidth="1.8" />
        </svg>
      );
    case 'hx711':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="HX711 24-bit ADC Module">
          <rect x="40" y="18" width="100" height="74" rx="5" fill="#15803D" stroke="#4ADE80" strokeWidth="1.5" />
          <rect x="72" y="38" width="36" height="32" rx="2" fill="#0F172A" />
          <text x="90" y="57" textAnchor="middle" fill="#E2E8F0" fontSize="9" fontFamily="monospace">HX711</text>
          {[28, 42, 56, 70, 82].map((y, idx) => (
            <circle key={idx} cx="49" cy={y} r="3" fill="#FACC15" />
          ))}
          {[32, 48, 64, 80].map((y, idx) => (
            <circle key={idx} cx="131" cy={y} r="3" fill="#FACC15" />
          ))}
          <text x="58" y="32" fill="#DCFCE7" fontSize="7" fontFamily="monospace">E+ E- A+ A-</text>
          <text x="108" y="84" fill="#DCFCE7" fontSize="7" fontFamily="monospace">DT SCK</text>
        </svg>
      );
    case 'force':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="Handle Force Sensor Illustration">
          <rect x="26" y="42" width="128" height="24" rx="12" fill="#1E293B" stroke="#06B6D4" strokeWidth="2" />
          <rect x="55" y="45" width="70" height="18" rx="6" fill="#0891B2" opacity="0.7" />
          <path d="M52 24 L90 24 L84 18 M90 24 L84 30" fill="none" stroke="#22D3EE" strokeWidth="2.2" />
          <path d="M128 86 L90 86 L96 80 M90 86 L96 92" fill="none" stroke="#3B82F6" strokeWidth="2.2" />
          <text x="90" y="58" textAnchor="middle" fill="#ECFEFF" fontSize="9" fontFamily="monospace">FORCE + STEER</text>
        </svg>
      );
    case 'mpu6050':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="MPU6050 IMU Breakout">
          <rect x="44" y="20" width="92" height="70" rx="5" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.5" />
          <rect x="76" y="42" width="28" height="26" rx="2" fill="#0F172A" />
          <text x="90" y="83" textAnchor="middle" fill="#DBEAFE" fontSize="9" fontFamily="monospace">MPU-6050</text>
          {/* Axis Arrows */}
          <path d="M90 55 H116 M112 51 L116 55 L112 59" fill="none" stroke="#FACC15" strokeWidth="1.6" />
          <path d="M90 55 V30 M86 34 L90 30 L94 34" fill="none" stroke="#4ADE80" strokeWidth="1.6" />
          {Array.from({ length: 8 }).map((_, i) => (
            <circle key={i} cx={52} cy={27 + i * 8} r="2.2" fill="#FACC15" />
          ))}
        </svg>
      );
    case 'motors':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="Dual DC Geared Motors">
          <rect x="26" y="34" width="66" height="42" rx="6" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          <rect x="92" y="38" width="46" height="34" rx="4" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
          <rect x="138" y="50" width="20" height="10" rx="2" fill="#94A3B8" />
          <circle cx="52" cy="55" r="10" fill="#0F172A" stroke="#06B6D4" strokeWidth="2" />
          <text x="115" y="58" textAnchor="middle" fill="#0F172A" fontSize="9" fontWeight="bold" fontFamily="monospace">DC GEAR</text>
        </svg>
      );
    case 'driver':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="Dual H-Bridge Motor Driver">
          <rect x="38" y="16" width="104" height="78" rx="5" fill="#B91C1C" stroke="#F87171" strokeWidth="1.5" />
          {/* Aluminum Heatsink Fins */}
          <rect x="64" y="24" width="52" height="32" rx="2" fill="#CBD5E1" />
          {[72, 82, 92, 102].map((x) => (
            <line key={x} x1={x} y1="24" x2={x} y2="56" stroke="#475569" strokeWidth="2" />
          ))}
          {/* Screw Terminals */}
          <rect x="44" y="64" width="24" height="18" fill="#16A34A" />
          <rect x="112" y="64" width="24" height="18" fill="#16A34A" />
          <text x="90" y="84" textAnchor="middle" fill="#FEE2E2" fontSize="8" fontFamily="monospace">H-BRIDGE</text>
        </svg>
      );
    case 'battery':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="Li-Ion Battery Pack">
          <rect x="30" y="24" width="108" height="62" rx="6" fill="#0284C7" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="84" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold" fontFamily="monospace">Li-Ion Pack</text>
          <text x="84" y="70" textAnchor="middle" fill="#BAE6FD" fontSize="9" fontFamily="monospace">SIMULATED BMS</text>
          <path d="M138 44 H158" stroke="#EF4444" strokeWidth="4" />
          <path d="M138 64 H158" stroke="#1E293B" strokeWidth="4" />
          <rect x="154" y="40" width="10" height="28" rx="2" fill="#FACC15" />
        </svg>
      );
    case 'tof':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="Ultrasonic ToF Sensor">
          <rect x="26" y="26" width="128" height="58" rx="6" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.5" />
          <circle cx="62" cy="55" r="20" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="62" cy="55" r="12" fill="#0F172A" />
          <circle cx="118" cy="55" r="20" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="118" cy="55" r="12" fill="#0F172A" />
          <text x="90" y="96" textAnchor="middle" fill="#93C5FD" fontSize="8" fontFamily="monospace">TRIG / ECHO / ToF</text>
        </svg>
      );
    case 'oled':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="0.96 inch OLED Display">
          <rect x="34" y="16" width="112" height="78" rx="5" fill="#0F172A" stroke="#3B82F6" strokeWidth="1.5" />
          <rect x="44" y="30" width="92" height="50" rx="2" fill="#020617" stroke="#06B6D4" strokeWidth="1.2" />
          <text x="50" y="46" fill="#22D3EE" fontSize="9" fontFamily="monospace">AIRWALK [SIM]</text>
          <text x="50" y="59" fill="#E2E8F0" fontSize="8" fontFamily="monospace">Wt: 10.0 kg</text>
          <text x="50" y="71" fill="#34D399" fontSize="8" fontFamily="monospace">Safety: NORMAL</text>
          {[68, 82, 96, 110].map((x) => (
            <circle key={x} cx={x} cy="22" r="2.2" fill="#FACC15" />
          ))}
        </svg>
      );
    case 'ble':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="BLE Proximity Radio">
          <circle cx="90" cy="55" r="38" fill="none" stroke="#3B82F6" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="90" cy="55" r="24" fill="#1E3A8A" opacity="0.45" stroke="#60A5FA" strokeWidth="1.5" />
          <path d="M84 37 L98 48 L84 58 L98 68 L84 76 V37 Z" fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      );
    case 'gsm':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="GSM Cellular Module">
          <rect x="40" y="22" width="88" height="66" rx="5" fill="#991B1B" stroke="#F87171" strokeWidth="1.5" />
          <rect x="58" y="34" width="44" height="40" rx="2" fill="#CBD5E1" />
          <text x="80" y="57" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="bold" fontFamily="monospace">SIM800</text>
          <path d="M128 35 C140 35, 142 22, 146 22 C150 22, 146 42, 152 42" fill="none" stroke="#FACC15" strokeWidth="2.5" />
        </svg>
      );
    case 'gps':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="GPS Patch Antenna Module">
          <rect x="44" y="20" width="92" height="70" rx="5" fill="#166534" stroke="#4ADE80" strokeWidth="1.5" />
          <rect x="64" y="28" width="52" height="52" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx="90" cy="54" r="7" fill="#CA8A04" />
          <text x="90" y="75" textAnchor="middle" fill="#334155" fontSize="7" fontFamily="monospace">GPS PATCH</text>
        </svg>
      );
    case 'estop':
      return (
        <svg viewBox="0 0 180 110" className="h-28 w-full" aria-label="Emergency Stop Button">
          <rect x="52" y="24" width="76" height="66" rx="8" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" />
          <circle cx="90" cy="57" r="24" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
          <circle cx="90" cy="54" r="18" fill="#EF4444" />
          <text x="90" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="bold" fontFamily="monospace">E-STOP</text>
        </svg>
      );
  }
};
