# AirWalk — Weight-Aware Motor-Assisted Smart Backpack (3D Engineering Simulation)

## Live Demo
- **Live Demo (Vercel):** [https://your-airwalk-app.vercel.app](https://airwalk-simulation.vercel.app) *(replace with your deployed Vercel URL)*

> **Simulation Notice:** AirWalk is an interactive, browser-based 3D hardware engineering simulation built with React, TypeScript, Three.js / React Three Fiber, and Tailwind CSS. No physical hardware prototype, ESP32 connection, live GPS tracking, or real GSM/SMS transmission occurs—all sensor readings, motor outputs, and alerts are software-simulated.

---
## How to Run the Project

### Prerequisites
- **Node.js** (v20 or newer; tested with `v22.17.1`)
- **npm** (tested with `10.9.2`)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
Or to lock it to port `5173`:
```bash
npx vite --port 5173 --strictPort
```
Open your browser to **`http://localhost:5173/`**.

### 3. Run Unit Tests
```bash
npm test
```
Executes the Vitest suite (`src/engine/simulationStep.test.ts`, 18 tests covering weight-only safety, differential steering, obstacle-escape pivoting, E-Stop latching, fall/BLE alerts, and all 14 verification scenarios).

### 4. Production Typecheck & Build
```bash
npm run build
```
Runs `tsc -b && vite build` and outputs the production bundle to `dist/`.

### 5. Deploying to Vercel
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:** None required (runs 100% client-side with zero API keys).

---

## What Makes AirWalk New & Different Compared to Other Bags?

| Feature | Normal Backpack | Manual Trolley / Generic Motorized Luggage | **AirWalk Smart System** |
| :--- | :--- | :--- | :--- |
| **Shoulder & Back Strain** | 100% load borne on shoulders (`5–20 kg`) | Transfers vertical load to wheels, but push/pull effort remains 100% manual | **Weight-aware motorized wheel assist** scales help automatically from `0–20 kg` |
| **Control Philosophy** | Unpowered | Manual force or rigid autonomous "follow-me" modes | **Human-in-the-loop Force Sensor:** responds to a light finger push/pull/turn; **weight alone never moves the bag** |
| **Convertible 2-in-1 Modes** | Backpack only | Usually rigid hardshell suitcase | **Backpack Mode** (handle retracted) & **Trolley Mode** (handle extended + dual motorized rear wheels) |
| **Collision & Escape Safety** | None | None | **ToF/Ultrasonic obstacle stop** blocks forward collision while safely allowing reverse or pivot turn around obstacles |
| **Emergency Cutoff** | None | Basic power switch (if any) | **Latching Emergency Stop (`Tier 1`)** cuts both motors to `0%` immediately until manual reset |
| **Children Safety & Anti-Snatching** | None | None | **MPU6050 sudden fall detection + BLE safety tag separation** triggers a live **Demo Phone SMS & simulated GPS alert** |
| **On-Bag Status Readout** | None | None | **Live OLED telemetry** showing weight, mode, direction, Left/Right motor %, and safety warnings |

### Key Innovations Highlighted in This Simulator
1. **Weight-Aware Proportional Assistance:** Computes assist magnitude using:
   $$\text{PWM}_{\text{base}} = K_f \times |F_{\text{eff}}| \times (1 + \alpha \times W_n)$$
   with independent Left/Right differential wheel speeds for smooth curved turning and slew-rate acceleration/deceleration ramping.
2. **Strict 5-Tier Safety Priority Hierarchy:**
   `1. Emergency Stop` > `2. Obstacle Detection` > `3. Sensor Fault` > `4. No User Input` > `5. Normal Motor Assistance`
3. **Children Safety — Sudden Fall & BLE Tag Separation:** Simulates sudden impact + tilt (`82°`), starts a confirmation countdown (`I'm OK` cancelable), and shows an incoming **Demo Phone SMS** alert with simulated GPS coordinates when a fall or BLE tag separation occurs.
4. **Complete Visual & Verification Suite:** Includes your uploaded 3D GLB model (`textured_articulated.glb`) in a bright showroom, an **Action Demo Video (`Watch Demo`)**, **14 hardware component cards**, **animated system data flows**, and an **automated 14-scenario Testing Laboratory**.

---


## Controls & Keyboard Shortcuts

| Control / Key | Action |
| :--- | :--- |
| **`W`** or **FWD (W)** | Push forward along current heading |
| **`S`** or **REV (S)** | Pull reverse (also backs away from front obstacles) |
| **`A`** / **`D`** or **LEFT / RIGHT** | Differential left / right turn (also pivots away safely when a front obstacle is active) |
| **`Hold: Light Finger Touch (25 N Force)`** | Demonstrates light touch activation on the glowing 3D handle force sensor |
| **`Space`** or **STOP** | Immediately release handle input to neutral (`0%`) |
| **`Shift + E`** or **Emergency Stop** | Latch Priority-1 Emergency Stop (`MOTORS: OFF`, requires manual reset) |
| **Mouse Drag / Scroll** | 360° camera orbit and zoom around the 3D showroom |

---

## Application Tabs

1. **3D Simulator:** Interactive bright 3D showroom with `textured_articulated.glb` (retractable handle in Backpack vs. Trolley mode), Left/Right motor outputs, Live OLED readout, Sudden Bag Fall trigger, and Demo Phone alert popup.
2. **Proposed System:** Side-by-side photo comparison of a normal backpack vs. the proposed AirWalk smart system.
3. **Fall & Safety:** Sudden Bag Fall (MPU6050 sim), BLE safety tag separation watchdog, Demo Phone SMS preview, alert history log, and 5-tier Safety Priority Arbiter.
4. **Components:** 14 hardware modules with real product images and concise 2-line explanations (*What* it is & *In AirWalk* role).
5. **System & Tests:** Animated 5-pipeline system data flow and live **Testing Laboratory** (`Run All 14 Tests`).

---

## Project Structure

- `public/models/textured_articulated.glb` — Articulated AirWalk GLB (`Backpack_Body` + `Telescopic_Handle`)
- `public/videos/airwalk_demo.mp4` — 70s AirWalk product action demo video (`Watch Demo`)
- `public/images/components/` — Hardware component photographs
- `src/engine/` — Pure TypeScript simulation engine (`simulationStep.ts`, `hardwareCatalog.ts`, `testSuite.ts`, `types.ts`)
- `src/store/useSimulationStore.ts` — Central Zustand state store & stationary world-obstacle tracking
- `src/components/` — 3D GLB viewer, Demo Phone SMS mockup, Movement Controls, Layout Shell
- `src/screens/` — All 5 application views
- `AirWalk_PRD.md` & `AirWalk_3D_Simulator_PRD.md` — Full Product Requirements Documents
