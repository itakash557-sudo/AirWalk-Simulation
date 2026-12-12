# Product Requirements Document (PRD): AirWalk – Realistic 3D Engineering Simulator

**Product Name:** AirWalk – Weight-Aware Intelligent Motor-Assisted Smart Backpack with Integrated Safety Detection  
**Document Type:** Master Engineering & 3D Simulation PRD (22-Section Specification)  
**Project Context:** National Hackathon Engineering Prototype & Interactive Browser Simulation  
**Version:** 2.0.0  

---

> [!IMPORTANT]
> **Simulation & Hardware Honesty Statement**
> - **No Physical Hardware Currently Exists:** This deliverable is a 100% browser-based interactive engineering simulation.
> - **Explicit Simulation Labeling:** All sensor values (Load Cell/HX711, Handle Force, MPU6050, Ultrasonic/ToF), motor PWM/RPM animations, OLED screen readouts, battery states, BLE proximities, GPS coordinates, and SMS alerts are **software-simulated** and must be explicitly labeled as such across the UI.
> - **Configurable Simulation Assumptions:** All numerical control gains ($K_f, \alpha, K_s$), deadbands, slew rates, and threshold distances are explicitly identified as configurable simulation assumptions—not physically benchmarked hardware measurements.

---

## 1. Executive Summary

**AirWalk** is an interactive, real-time 3D engineering simulator for a proposed convertible smart backpack-to-trolley system that pairs human-controlled push/pull force sensing with weight-aware motorized rear-wheel assistance and multi-layered safety monitoring.

Within 10 seconds of opening the web application, any hackathon judge, engineer, or student sees a large, realistic 3D AirWalk backpack standing in a clean engineering studio. Users can smoothly transform the product between **Mode A (Backpack Mode)** and **Mode B (Motor-Assisted Trolley Mode)**, trigger an **Exploded View** to inspect 14 internal/external electronic and mechanical components, read a **live updating 3D OLED screen** mounted on the backpack, and test how payload weight, push/pull/turning handle forces, front obstacles, sensor faults, fall impacts, and BLE owner separation govern motor behavior.

The application runs completely offline in any modern browser using **React, TypeScript, Tailwind CSS, Three.js, React Three Fiber, Drei, Recharts, and Lucide icons**, with zero physical ESP32 hardware, zero paid APIs, and zero external credentials.

---

## 2. Problem Statement

1. **Musculoskeletal Strain from Heavy Backpacks:** Students, commuters, and travelers routinely carry 5–20 kg of laptops, books, and gear on their shoulders over long corridors, campuses, and transit hubs.
2. **Unassisted Effort in Standard Trolleys:** Convertible trolley backpacks offload vertical shoulder weight onto casters, yet still require 100% manual horizontal effort to push, pull, and steer heavy loads—especially on inclines or rough surfaces.
3. **Cost & Usability Gaps in Existing Smart Luggage:** Commercial motorized suitcases are expensive, rigid-shelled, non-wearable, or rely on autonomous "follow-me" tracking that removes direct human tactile control.
4. **Safety & Abandonment Risks:** Conventional bags lack integrated safety cutoffs for forward obstacles, sensor faults, user fall events, or accidental separation/abandonment.
5. **Hackathon Visualization Challenge:** Without fabricated PCBs and chassis prototypes, teams need a realistic, interactive 3D engineering model—not flat icons or static slides—to prove mechanical packaging, component roles, and control/safety algorithms clearly.

---

## 3. Product Vision

To make AirWalk's electromechanical concept, human-in-the-loop weight-aware assistance, and safety-first architecture immediately tangible in the browser—uniting a studio-grade 3D convertible backpack-trolley assembly, a 14-component Hardware Visual Library, animated system data flows, and a deterministic simulation engine.

---

## 4. Objectives and Measurable Success Criteria

| ID | Objective | Measurable Success Criterion |
| :--- | :--- | :--- |
| **OBJ-01** | **10-Second Comprehension** | First-time viewers understand the backpack-to-trolley conversion, motorized wheels, and live OLED readout within 10 seconds on Screen 1 without external explanation. |
| **OBJ-02** | **Realistic Interactive 3D Product** | True real-time Three.js / R3F 3D geometry (fabric texture, pockets, zippers, shoulder straps, extendable handle, dual motors/wheels, live OLED, E-Stop button) supporting orbit, zoom, front/rear/left/right presets, Mode A↔B animation, exploded view, and guided demo. |
| **OBJ-03** | **Complete 14-Component Visual Library** | Every specified component (ESP32, Load Cell, HX711, Force Sensor, MPU6050, DC Geared Motors, Motor Driver, Battery, Ultrasonic/ToF, OLED, BLE, GSM, GPS, E-Stop) has an accurate component visual, purpose, I/O, ESP32 interface, physical position, and 3D highlight-and-focus action. |
| **OBJ-04** | **Modular Simulation & Safety Fidelity** | Pure TypeScript engine enforcing $PWM = K_f \times |F_{\text{eff}}| \times (1 + \alpha \times W_n)$, zero motion from weight alone, differential wheel speeds, and strict 5-tier safety overrides (`E-Stop > Obstacle > Sensor Fault > No Input > Normal`). |
| **OBJ-05** | **Unfabricated Test Verification** | Testing Laboratory executes predefined scenarios against the live engine and records actual computed outputs and `PASS`/`FAIL` status only upon execution. |

---

## 5. Target Users

1. **National Hackathon Judges:** Technical and product evaluators assessing originality, engineering rigor, 3D clarity, and safety completeness.
2. **Hardware & Embedded Systems Engineers:** Reviewers inspecting component selection, ESP32 bus assignments, physical placement, and fault fail-safes.
3. **Engineering Students & Educators:** Learners exploring sensor-to-actuator loops, load-cell scaling, differential drive, and state machines.
4. **Full-Stack / Robotics Evaluators:** Engineers auditing modular separation between sensor simulation, control math, safety overrides, and 3D rendering.

---

## 6. User Personas

- **Persona A — Dr. Vikram Rao (National Hackathon Chief Judge):** Wants to see a realistic 3D product within seconds, verify why each of the 14 components exists, test weight-only safety, trigger E-Stop and obstacle stops, and inspect live test results.
- **Persona B — Ananya Patel (Robotics & Embedded Mentor):** Focuses on ESP32 interfaces (I2C, 2-wire HX711, PWM/DIR, UART), exploded internal packaging, and verifying that sensor disconnects halt motors immediately.
- **Persona C — Karthik Nair (Undergraduate Mechatronics Student):** Uses the Guided Demo and 3D Explorer to learn how Load Cell + Force Sensor inputs combine into Left/Right PWM outputs.

---

## 7. Functional Requirements

- **FR-01 (Weight Measurement — Simulated Load Cell + HX711):** Adjustable payload `0–20 kg`, Tare offset, calibration factor simulation, simulated 24-bit ADC counts, normalized weight $W_n \in [0, 1]$, overload detection.
- **FR-02 (Handle Force & Steering — Simulated Force Sensor):** Push (`+F`), pull (`-F`), left/right steering (`S`), deadband-based neutral position detection, one-click handle release.
- **FR-03 (Dual Motor Assistance & Differential Drive):** Independent Left/Right simulated DC geared motors, weight-aware proportional PWM, differential turning, smooth acceleration/deceleration ramping, strict prohibition of weight-only motion.
- **FR-04 (Obstacle Detection — Simulated Ultrasonic/ToF):** Adjustable obstacle distance (`0–400 cm`) and safety threshold; immediate Priority-2 stop when obstructed.
- **FR-05 (Emergency Stop):** Prominent physical-style 3D E-Stop button + persistent header E-Stop; immediate Priority-1 hard zero cutoff, latched state requiring explicit manual reset.
- **FR-06 (Sensor Fault Management):** Independent fault toggles (`OK`, `DISCONNECTED`, `OUT_OF_RANGE`, `INVALID_NAN`) per critical sensor triggering Priority-3 safe shutdown.
- **FR-07 (Fall Detection — Simulated MPU6050):** Impact acceleration + chassis tilt triggers `FALL_SUSPECTED` with configurable confirmation countdown and user cancellation.
- **FR-08 (Abandonment Detection — Simulated BLE):** Owner separation distance and link status triggers sustained separation timer; auto-cancels when owner returns within range.
- **FR-09 (Simulated GSM/GPS Alerting):** Simulated SMS status, simulated GPS coordinates, alert history log, and unmistakable non-transmission disclaimers.
- **FR-10 (Simulated Battery Monitoring):** Configurable simulated SoC (`0–100%`), estimated voltage readout, low/critical warnings, optional drain during motion.
- **FR-11 (Realistic 3D Product & Live OLED):** Interactive Three.js/R3F backpack-trolley model with Mode A/B animated conversion, exploded view, component hotspots, camera presets, guided demo, and real-time 3D OLED screen.
- **FR-12 (Hardware Component Visual Library & Animated Workflows):** Dedicated 14-component catalog with product visuals, engineering specs, 3D camera-focus highlighting, and animated data-flow diagrams.

---

## 8. Non-Functional Requirements

| Category | Requirement |
| :--- | :--- |
| **Visual Focus** | Screen 1 & Screen 2 prioritize the large, unobstructed 3D AirWalk model; controls sit in clean collapsible/side panels without cluttering the viewport. |
| **Performance** | Control loop runs at deterministic `20 Hz` (`50 ms` ticks); 3D canvas renders smoothly with bounded telemetry ring buffers (`≤ 150` chart samples). |
| **Offline Operation** | Zero external hardware, zero API keys, zero required external image CDNs (all hardware component visuals and fabric textures bundled locally/procedurally). |
| **Modularity** | Strict separation between: (1) sensor input simulation, (2) control logic, (3) motor output calculation, (4) safety overrides, (5) dashboard UI, and (6) 3D model animation. |
| **Resilience** | React Error Boundary around WebGL `<Canvas>` with clean 2D engineering schematic fallback. |
| **Accessibility** | High-contrast dark charcoal surfaces, tabular monospace readouts, keyboard-accessible controls, icon+text status badges. |

---

## 9. Detailed 3D Visualization Requirements

### 9.1 Realistic 3D Backpack Appearance (Three.js / React Three Fiber)
- **No Primitive-Box Placeholders:** The main backpack body uses sculpted multi-part geometry (beveled/rounded upper crown, contoured padded back panel, stitched fabric procedural `CanvasTexture` with weave grain and seam lines, zippered front organizer pocket with metallic zipper pull, dual side elastic/zipper mesh pockets, top grab loop, and reinforced polymer/aluminum lower chassis tub).
- **Shoulder Straps & Harness:** Ergonomic S-curved padded shoulder straps with chest strap buckle on the rear face; subtly tucked/secured when transitioning into Trolley Mode.
- **Trolley Frame & Telescopic Handle:** Twin anodized aluminum telescopic rails emerging from the rear spine with an ergonomic grip housing the force sensor and glowing intent ring.
- **Motorized Rear Wheel Assemblies:** Dual left/right hub-geared DC motor housings, axle brackets, and treaded rubber wheels whose rotation angle integrates live from simulated wheel velocity (`FWD` / `REV` / differential turning).
- **Visible Chassis Safety Hardware:** Red latching **Emergency Stop** mushroom button on the upper shoulder/frame deck, front **Ultrasonic/ToF** dual-transducer sensor bezel with live detection cone, and a crisp **mounted 3D OLED Display** on the upper control pod.

### 9.2 3D Mode A ↔ Mode B Conversion Animation
- **Mode A – Backpack Mode:** Backpack upright (`0°` tilt), telescopic handle fully retracted inside spine, shoulder straps prominent, wheels tucked at base.
- **Mode B – Trolley Mode:** Smooth interpolated animation (`useFrame` damping): telescopic handle extends upward (`+0.55 m`), lower wheel carriage & support kickstand deploy/engage, backpack tilts back into rolling trolley posture (`~12°` ergonomic pull angle) or upright rolling stance, and OLED displays `Mode: TROLLEY`.

### 9.3 Live 3D OLED Display Output
Rendered onto a real-time HTML5 `CanvasTexture` mapped to the 3D OLED screen bezel on the backpack:
- **Normal Operation:** Displays `AIRWALK SYSTEM`, `Weight: X.X kg`, `Mode: BACKPACK | TROLLEY`, `Direction: FORWARD | REVERSE | LEFT | RIGHT | NEUTRAL`, `Left Motor: XX%`, `Right Motor: XX%`, `Safety: NORMAL` (+ subtle `[SIM]` indicator).
- **Obstacle Override:** Switches to high-contrast warning: `AIRWALK SYSTEM / WARNING: OBSTACLE / MOTOR STATUS: STOPPED`.
- **Emergency Stop:** Switches to critical alert: `EMERGENCY STOP / MOTORS: OFF / MANUAL RESET REQ`.
- **Sensor Fault:** Switches to fault notice: `SENSOR FAULT / SAFE SHUTDOWN / MOTORS: OFF`.

### 9.4 3D Component Hotspots, Exploded View & Guided Demo
- **14 Interactive Component Positions:** Clicking a component in 3D or in the Hardware Visual Library smoothly animates the camera to the optimal viewing angle (Front, Rear, Left, Right, Top, or Interior), pulses a cyan/amber highlight halo around that component, shows an interactive callout card (name, purpose, ESP32 bus, live I/O), and displays animated data-flow linkage to the ESP32.
- **Exploded View Toggle:** Smoothly offsets outer shell, front pocket, internal ESP32/HX711/Driver/Battery tray, load-cell baseplate, and motor wheel assemblies outward along local axes so judges can inspect internal packaging.
- **Camera View Presets:** One-click buttons for `Isometric`, `Front`, `Rear`, `Left`, `Right`, and `Reset View`.
- **Guided Product Demonstration:** Automated multi-step tour (`Step 1: Backpack Mode` → `Step 2: Convert to Trolley` → `Step 3: Exploded Internals` → `Step 4: Weight-Aware Assist` → `Step 5: Obstacle & E-Stop Safety`) with Play/Next/Stop controls.

---

## 10. Screen-by-Screen Specifications

1. **Landing / Product Introduction:** Full-bleed hero layout centered on the large interactive 3D AirWalk model, concise 10-second problem & solution summary, Mode A/B quick toggle, key capability badges, and **Start Simulation** CTA.
2. **3D Product Explorer:** Studio 3D viewport with Mode A↔B conversion, Exploded View toggle, Front/Rear/Left/Right camera presets, Guided Demo controller, clickable 3D hotspots, **14-Component Hardware Visual Library** drawer/grid, and compact live test controls (Weight, Push/Pull/Steer, Obstacle, E-Stop).
3. **Live Simulation Dashboard:** Real-time telemetry KPIs (Net Weight, Handle Force, Left/Right PWM, Obstacle Distance, BLE/Fall Status, Simulated Battery), Recharts time-series stream, 5-tier safety priority ladder, and quick scenario presets.
4. **Motor Control Center:** Dedicated Left & Right motor cards (direction, PWM %, RPM, active/stopped state), interactive formula inspector, gain/ramp tuning sliders, and Target vs. Actual step-response chart.
5. **Safety Monitoring Center:** 5-tier priority arbiter, E-Stop latch/reset console, MPU6050 Fall trigger & countdown cancellation, BLE Abandonment separation timer & return cancellation, and simulated GSM/GPS alert console + history table.
6. **Testing Laboratory:** Deterministic test matrix executing all scenarios live against the engine; displays initial conditions, inputs, expected behavior, actual computed result, and `PASS`/`FAIL` status (`NOT RUN` before execution).
7. **System Architecture:** Animated System Workflow Visualization (`Load Cell → HX711 → ESP32 → Motor Driver → L/R Motors`, `Force → ESP32 → Assist`, `Obstacle → ESP32 → Override`, `MPU6050 + BLE → ESP32 → Fall/Abandonment → Sim Alert`, `ESP32 → OLED`) + Software vs. Proposed Hardware reference diagram.
8. **Project Information:** Problem statement, proposed solution, complete 14-component hardware visual library view, explicit scope limitations, simulation disclaimers, and future physical roadmap.

---

## 11. User Stories

- **US-01 (Judge — 10s Grasp):** As a hackathon judge, I want to rotate the 3D AirWalk backpack and switch between Backpack and Trolley mode immediately on landing so I grasp the product mechanics in under 10 seconds.
- **US-02 (Judge — Component Purpose):** As an evaluator, I want to click any of the 14 hardware components in a visual library to see its image, purpose, ESP32 connection, and highlighted location inside the 3D backpack.
- **US-03 (Engineer — Live OLED & Motor Response):** As an engineer, I want to adjust weight and push/pull/turn inputs and see both the 3D wheels spin differentially and the 3D OLED screen update in real time.
- **US-04 (Safety Reviewer — Priority Overrides):** As a safety reviewer, I want E-Stop, obstacle intrusion, and sensor disconnects to override handle force immediately and update the 3D OLED warning state.
- **US-05 (QA — Automated Lab):** As a technical reviewer, I want to run all test scenarios in the Testing Laboratory and audit genuine engine-produced `PASS`/`FAIL` outcomes.

---

## 12. Acceptance Criteria

1. **AC-01 (3D Realism & Conversion):** Screen 1 & Screen 2 render a genuine interactive Three.js/R3F backpack-trolley model (fabric texture, pockets, straps, handle, dual motors/wheels, live OLED, E-Stop button) with smooth Mode A ↔ Mode B animation and Exploded View.
2. **AC-02 (14-Component Highlighting):** Selecting any of the 14 components in the Hardware Visual Library focuses the 3D camera on its physical zone, highlights its mesh, and displays its purpose, I/O, and ESP32 connection.
3. **AC-03 (Live 3D OLED Accuracy):** The 3D OLED texture updates instantaneously to match simulated weight, Mode (`BACKPACK`/`TROLLEY`), direction, Left/Right motor PWM %, and Tier 1–3 warning states (`WARNING: OBSTACLE`, `EMERGENCY STOP`).
4. **AC-04 (Zero Weight-Only Motion):** At `0–20 kg` load with neutral handle (`|F| ≤ deadband`), Left and Right motor outputs remain `0%` and 3D wheels remain stationary.
5. **AC-05 (Safety Priority Dominance):** Tier 1 (`E-Stop`) > Tier 2 (`Obstacle`) > Tier 3 (`Sensor Fault`) > Tier 4 (`No User Input`) > Tier 5 (`Normal Assistance`) holds deterministically on every tick.
6. **AC-06 (Honest Simulation Attribution):** Zero external API calls; all sensor, battery, GPS, SMS, and test outputs are explicitly labeled simulated; Testing Laboratory tests begin as `NOT RUN`.

---

## 13. Sensor Simulation Specifications & 14-Component Hardware Visual Library

> **Note:** Every parameter below is a **configurable simulation model assumption** representing proposed physical hardware—no physical hardware measurements are claimed.

### 13.1 Complete 14-Component Hardware Library Specification

| # | Component | Main Purpose | Why AirWalk Needs It | How It Works in AirWalk | Input Received | Output Produced | ESP32 Connection | Physical Position in Backpack | 3D Highlight Target |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **ESP32** | Main microcontroller & BLE host | Central brain coordinating sensors, safety priorities, and dual motor PWM | Runs `20 Hz` control & safety loop, reads sensors, computes assist PWM | Digital/analog sensor frames & BLE RSSI | PWM/DIR signals, OLED frame, alert triggers | Core MCU | Internal waterproof electronics bay (upper-rear spine) | `comp-esp32` (Rear-interior bay) |
| **2** | **Load Cell** | Measures backpack payload weight (`0–20 kg`) | Enables weight-aware assistance scaling without manual weight entry | Strain-gauge Wheatstone bridge flexes under base load | Mechanical vertical load (`0–20 kg`) | Differential micro-volt bridge signal (`mV/V`) | Via HX711 amplifier | Bottom load-bearing chassis plate | `comp-loadcell` (Baseplate) |
| **3** | **HX711** | 24-bit ADC & load-cell amplifier | Raw load-cell voltage is too small for ESP32 ADC directly | Amplifies bridge output (`128x` gain) and digitizes to 24-bit counts | Load cell differential `mV` | 24-bit serial weight counts | 2-Wire (`DOUT`, `SCK` GPIOs) | Adjacent to load cell on lower PCB mount | `comp-hx711` (Lower chassis bay) |
| **4** | **Force Sensor** | Detects user push, pull & steering input | Keeps human in 100% control; prevents autonomous runaway | Translates handle push/pull force & steering torque into signed intent | Hand push (`+F`), pull (`-F`), steer (`S`) | Analog/bridge force & steering signals | ESP32 ADC GPIOs | Integrated inside telescopic trolley handle grip | `comp-force` (Handle grip) |
| **5** | **MPU6050** | 6-axis accelerometer & gyroscope | Detects sudden impact + sustained tilt for fall events | Samples 3-axis acceleration ($g$) & tilt angle continuously | Linear acceleration & angular tilt | 16-bit accel/gyro vectors | `I2C` (`SDA`, `SCL`) | Central rigid spine frame near center of mass | `comp-mpu6050` (Center spine PCB) |
| **6** | **DC Geared Motors** | Provide proportional wheel assistance | Reduces horizontal push/pull effort on heavy loads | Left & right rear geared motors drive wheels independently | Driver PWM voltage & polarity | Rotational wheel torque & speed | Via H-Bridge Driver | Left & right lower rear axle housings | `comp-motors` (L/R wheel hubs) |
| **7** | **Motor Driver** | Controls motor speed & direction | ESP32 GPIOs cannot supply high motor current directly | Dual-channel H-bridge modulates battery power via PWM & DIR pins | ESP32 `PWM_L/R`, `DIR_L/R`, `EN` | High-current motor drive outputs | `PWM` + `DIR` + `EN` GPIOs | Lower ventilated power compartment | `comp-driver` (Lower-rear bay) |
| **8** | **Battery** | Supplies system power | Powers motors, ESP32, sensors, OLED, and radios portably | Rechargeable pack feeds buck regulator (logic) & motor driver | Charge port (future) / SoC sim | Regulated DC bus (`24V` sim curve / `5V` logic) | Power bus + voltage sense ADC | Lower-center heavy compartment for low CoG | `comp-battery` (Base compartment) |
| **9** | **Ultrasonic / ToF Sensor** | Detects forward obstacles | Prevents motorized collisions with curbs, walls, or people | Emits acoustic/IR pulse and measures time-of-flight distance | Reflected echo / IR photon return | Distance reading (`0–400 cm`) | `GPIO` Trig/Echo or `I2C` | Front lower bumper bezel above caster | `comp-tof` (Front lower bezel) |
| **10** | **OLED Display** | Shows live weight, motor & safety status | Gives instant visual feedback on bag state without phone | Renders crisp telemetry & safety warnings on upper deck | `I2C` frame buffer commands | Real-time monochrome/cyan pixel UI | `I2C` (`SDA`, `SCL`) | Upper-front / top-shoulder status pod | `comp-oled` (Upper shoulder pod) |
| **11** | **BLE Capability** | Monitors paired phone proximity | Detects sustained owner separation for abandonment alerts | Tracks RSSI / link heartbeat with paired smartphone | Smartphone BLE advertisement / link | Link state + estimated distance (`m`) | Built-in ESP32 BLE radio | Integrated on ESP32 module (antenna top) | `comp-ble` (ESP32 RF zone) |
| **12** | **GSM Module** | Intended for emergency SMS alerts | Enables off-Wi-Fi cellular alert dispatch on confirmed fall/abandonment | Receives AT commands from ESP32 to send SMS (simulated only here) | UART AT command + SMS text | Simulated cellular SMS status | `UART` (`TX`, `RX`) | Upper-side radio bay | `comp-gsm` (Upper-right bay) |
| **13** | **GPS Module** | Intended for emergency location | Attaches coordinates to simulated emergency SMS alerts | Parses NMEA satellite fixes (simulated presets in browser) | Simulated satellite fix | Latitude / Longitude coordinates | `UART` (`TX`, `RX`) | Upper-top crown pocket (sky-facing) | `comp-gps` (Top crown bay) |
| **14** | **Emergency Stop Button** | Immediate manual motor cutoff | Guarantees fail-safe human override in any hazard | Latching mushroom/tactile switch cuts motor enable & latches Tier 1 | Physical press / UI click | Latched `eStop = true` interrupt | Interrupt GPIO + Driver `EN` | Prominent upper-right shoulder deck | `comp-estop` (Top-right deck) |

---

## 14. Motor-Control Logic

All parameters below are **configurable simulation assumptions**:
- Net Weight: $W_{\text{net}} = \max(0,\; W_{\text{gross}} - W_{\text{tare}})$, Normalized Weight: $W_n = \text{clamp}(W_{\text{net}} / 20.0,\; 0,\; 1)$.
- Deadband Conditioning: If $|F| \le F_{\text{deadband}}$ (default `5`), $F_{\text{eff}} = 0$ and $\text{dir} = 0$. Otherwise $\text{dir} = \text{sign}(F)$ and $F_{\text{eff}} = |F| - F_{\text{deadband}}$.
- Weight-Aware Assistance Magnitude:
  $$PWM_{\text{base}} = K_f \times |F_{\text{eff}}| \times (1 + \alpha \times W_n)$$
  *(Default assumptions: $K_f = 1.5$, $\alpha = 0.8$, $PWM_{\max} = 255$)*
- Differential Steering Mixing (with $K_s = 0.6$, $S_{\text{eff}} \in [-1, +1]$):
  $$L_{\text{raw}} = \text{dir} \times PWM_{\text{base}} \times (1 + K_s \times S_{\text{eff}})$$
  $$R_{\text{raw}} = \text{dir} \times PWM_{\text{base}} \times (1 - K_s \times S_{\text{eff}})$$
- Clamping & Slew-Rate Ramping: Targets are clamped to $[-PWM_{\max}, +PWM_{\max}]$ and ramped smoothly toward target during Tier 4–5 (`300 PWM/s` default), while Tier 1–3 enforce immediate zero cutoff.

---

## 15. Safety-Control Logic

Strict descending priority evaluated every `50 ms` tick:
1. **Tier 1 — Emergency Stop (`eStopLatched === true`):** Immediate zero PWM, bypasses ramp, latches until explicit manual Reset E-Stop.
2. **Tier 2 — Obstacle Detection (`obstacleDistanceCm <= obstacleThresholdCm`):** Immediate zero PWM, bypasses ramp; clears with `+5 cm` hysteresis.
3. **Tier 3 — Sensor Fault (any critical sensor `!== 'OK'`):** Immediate zero PWM, bypasses ramp; clears only when all critical sensors return `OK`.
4. **Tier 4 — No User Input (neutral handle or `0%` simulated battery):** Target PWM `= 0`, smooth ramp to stop. Weight alone never starts motors.
5. **Tier 5 — Normal Motor Assistance:** Active proportional differential PWM drive.

**Fall & Abandonment Logic:**
- **Fall:** Simulated impact $\ge 2.5 g$ AND tilt $\ge 60^\circ$ starts configurable countdown (`10 s` default); user can cancel (`I'm OK`), else `FALL_CONFIRMED` logs simulated SMS + simulated GPS tagged `BLE_NEARBY` or `BLE_ABSENT`.
- **Abandonment:** BLE disconnected or distance $> 5.0\text{ m}$ starts countdown (`10 s` default); returning within `5.0 m` auto-cancels alert.

---

## 16. System Architecture

### 16.1 Animated System Workflow Pipelines (Screen 7)
1. **Load & Propulsion Pipeline:** `Load Cell → HX711 → ESP32 → Motor Driver → Left & Right Motors`
2. **Human Intent Pipeline:** `Force Sensor → ESP32 → Motor Assistance`
3. **Collision Protection Pipeline:** `Obstacle Sensor → ESP32 → Safety Override`
4. **Fall & Abandonment Pipeline:** `MPU6050 + BLE → ESP32 → Fall/Abandonment Logic → Simulated Alert (GSM/GPS)`
5. **Telemetry Display Pipeline:** `ESP32 → OLED Display → Live System Status`

### 16.2 Modular Software Separation
- `src/engine/simulationStep.ts`: Pure sensor validation, 5-tier safety arbiter, motor law, fall/BLE state machines.
- `src/engine/hardwareCatalog.ts`: Structured metadata & 3D focus coordinates for all 14 components.
- `src/engine/testSuite.ts`: Deterministic verification scenarios.
- `src/store/useSimulationStore.ts`: Central `20 Hz` Zustand store.
- `src/components/AirWalk3DModel.tsx`: Three.js / R3F realistic backpack-trolley, Mode A/B animation, Exploded View, Live OLED `CanvasTexture`, and hotspots.
- `src/screens/*`: All 8 dedicated screens.

---

## 17. Data and State Model

Core state slices:
- `productMode`: `'backpack' | 'trolley'`
- `explodedView`: `boolean`
- `selectedComponentId`: `HardwareComponentId | null`
- `cameraPreset`: `'iso' | 'front' | 'rear' | 'left' | 'right' | 'component'`
- `guidedDemo`: `{ active: boolean; stepIndex: number }`
- `inputs`, `faults`, `config`, `motors`, `safety`, `pose`, `telemetry[]`, `alerts[]`, `testResults`.

---

## 18. Testing Scenarios

All 14 deterministic scenarios (`TC-01`, `TC-02`, `TC-03A`, `TC-03B`, `TC-04` through `TC-13`) run directly against `stepSimulation()` in the **Testing Laboratory**. Before execution, every scenario shows `NOT RUN` and `[Pending Execution]`—never pre-fabricated pass marks.

---

## 19. Risks and Limitations

- **Simulation vs. Reality Gap:** Real DC motor torque curves, terrain friction, strain-gauge creep, and BLE multipath noise are simplified into linear/bounded simulation assumptions.
- **WebGL Availability:** Mitigated via React Error Boundary + automatic 2D engineering schematic fallback.
- **Scope Boundary:** No physical hardware, no live cellular/GPS transmission, not a medical-grade fall detector.

---

## 20. Hackathon Demonstration Workflow

1. **0:00–0:20 (`Landing`):** Present the rotating realistic 3D AirWalk backpack; explain the heavy-load problem and click **Convert to Trolley Mode** + **Start Simulation**.
2. **0:20–1:00 (`3D Product Explorer` & `Hardware Library`):** Toggle **Exploded View**, click ESP32, Load Cell, Force Sensor, and Live OLED in the 14-component catalog to auto-rotate 3D camera and inspect connections.
3. **1:00–1:50 (`Live Simulation` & `3D Model`):** Increase Weight `0 → 20 kg` with neutral handle (wheels stay stopped), then push handle forward to watch wheels spin and 3D OLED show `Mode: TROLLEY / Direction: FORWARD`. Steer left/right.
4. **1:50–2:30 (`Safety & OLED Warnings`):** Drag obstacle `< 50 cm` (3D OLED flips to `WARNING: OBSTACLE / STOPPED`), press **Emergency Stop** (`EMERGENCY STOP / MOTORS: OFF`), then trigger Fall/BLE abandonment.
5. **2:30–3:00 (`Animated Workflow` & `Testing Lab`):** Show animated 5-pipeline data flow and click **Run All Tests** to verify live `PASS/FAIL` outputs.

---

## 21. Development Roadmap

- **Milestone 1:** Complete realistic 3D Backpack/Trolley mesh, Mode A/B animation, Exploded View, and Live 3D OLED texture.
- **Milestone 2:** Integrate 14-Component Hardware Visual Library with custom technical illustrations and 3D camera-focus highlighting.
- **Milestone 3:** Deliver Animated System Workflow visualization and Landing Hero experience.
- **Milestone 4:** Validate all unit tests, Vite build, and live browser walkthrough.

---

## 22. Future Enhancements

1. Physical CNC/3D-printed convertible frame + ESP32 PCB + real HX711/VL53L0X/MPU6050/BLDC hardware build.
2. WebSerial / WebBLE hardware-in-the-loop bridge to stream real ESP32 telemetry into the same 3D dashboard.
3. Slope/incline regenerative braking assist via MPU6050 pitch fusion.
4. Companion mobile app for encrypted BLE proximity and real carrier emergency SMS.
