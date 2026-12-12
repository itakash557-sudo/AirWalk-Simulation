# Product Requirements Document (PRD): AirWalk

**Product Title:** Weight-Aware Push/Pull Assisted Smart Backpack with Integrated Fall & Abandonment Safety Detection  
**Product Category:** Smart Mobility, Assistive Technology, Embedded Systems, IoT, and Robotics  
**Product Type:** Interactive Software-Based Hardware Engineering Simulation  
**Document Version:** 1.0.0  
**Status:** Baseline Specification (Ready for Implementation)  
**Target Audience:** Hackathon Judges, Engineering Students, Hardware & Software Engineers, Technical Evaluators

---

> [!IMPORTANT]
> **Simulation Integrity & Hardware Boundary Notice**
> - **Current Deliverable:** A purely browser-based interactive software engineering simulation (React + TypeScript). **No physical hardware prototype currently exists.**
> - **Strict Distinction:** Throughout this document, every capability is explicitly categorized as **(A) Proposed Physical Hardware Functionality** (reference target), **(B) Software-Simulated Functionality** (current deliverable), or **(C) Future Physical Implementation** (post-simulation roadmap).
> - **No Fabricated Claims:** Simulated sensor values, PWM duty cycles, battery percentages, GPS coordinates, and SMS alert logs are deterministic or parameterized software outputs. They must never be presented in the UI, documentation, or demonstrations as real physical sensor measurements, physically actuated motors, or live network transmissions.

---

## 1. Executive Summary

**AirWalk** is an interactive, browser-based hardware engineering simulation of a proposed weight-aware, push/pull-assisted smart backpack-to-trolley system with integrated fall detection, BLE proximity abandonment monitoring, and simulated GSM/GPS emergency alerting.

Heavy backpacks carried by students, daily commuters, and travelers create sustained musculoskeletal strain on the shoulders and spine. While conventional rolling trolley bags offload vertical weight onto wheels, users must still manually overcome rolling resistance, incline drag, and inertia—an effort that scales directly with payload mass. Conversely, existing motorized smart luggage products are typically expensive, designed for rigid suitcase form factors, or rely on autonomous follow-me modes that surrender direct mechanical intent.

AirWalk proposes a **human-in-the-loop assistive architecture**: the user retains 100% control over movement direction and initiation via a force-sensing telescopic handle, while dual rear-wheel DC geared motors provide proportional, weight-compensated push/pull assistance and differential steering. Critically, **weight alone never actuates the motors**—zero handle input guarantees zero motor output.

Because no physical prototype has been built yet, the immediate deliverable is a high-fidelity **Industrial IoT Control & Engineering Simulation Dashboard** built with React, TypeScript, Tailwind CSS, Three.js / React Three Fiber, and Recharts. The application runs completely offline in a standard web browser with zero physical hardware or external API keys required, enabling hackathon judges, students, and engineers to inspect, stress-test, and validate the control equations, 5-tier safety priority hierarchy, sensor fault handling, and 3D/2D electromechanical kinematics in real time.

---

## 2. Product Vision

To establish a transparent, mathematically verifiable, and safety-first engineering blueprint for affordable assistive personal load transport—bridging conceptual embedded robotics (ESP32, load cells, IMU, ToF/ultrasonic sensing, dual motor drivers) and interactive software validation before physical PCB fabrication and mechanical assembly begin.

---

## 3. Problem Statement

1. **Physical Strain from Traditional Backpacks:** Students, travelers, and daily commuters frequently carry 5–20 kg loads (laptops, textbooks, tools, travel gear) over significant walking distances. Standard shoulder straps transfer 100% of gravitational load onto the user's trapezius, shoulders, and lumbar spine.
2. **Unassisted Effort in Conventional Trolleys:** Convertible trolley backpacks alleviate shoulder loading by transferring weight to casters, yet the user must still supply 100% of the horizontal tractive force required to accelerate, push, pull, and steer the payload across uneven surfaces or ramps.
3. **Barriers in Existing Motorized Luggage:** Commercial motorized suitcases are often cost-prohibitive for students, built around rigid hardshell carry-ons rather than convertible backpacks, or optimized for ride-on/autonomous-follow modes that introduce regulatory, safety, and cost complexity.
4. **Lack of Integrated Personal Safety & Anti-Abandonment:** Conventional bags and basic motorized trolleys lack context-aware safety loops—such as detecting whether the user has suffered a sudden fall, whether the bag has been separated from its owner (abandonment/theft risk), or how to fail safely when a sensor disconnects mid-motion.
5. **Pre-Hardware Validation Gap:** Hardware teams and hackathon projects often struggle to demonstrate embedded control laws, fault modes, and safety overrides convincingly without fragile, expensive physical rigs.

---

## 4. Target Users

| User Segment | Role in Current Deliverable (Simulation) | Role in Proposed Future Physical Product |
| :--- | :--- | :--- |
| **Hackathon Judges** | Primary evaluators inspecting innovation, safety rigor, control math, UI polish, and live test verification. | N/A (evaluators of concept feasibility). |
| **Engineering Students** | Learners studying closed-loop assistive control, HX711/MPU6050 interfacing concepts, and deterministic state machines. | Daily campus commuters carrying heavy laptops and textbooks. |
| **Hardware & Embedded Engineers** | Technical reviewers validating ESP32 pin/bus architecture, sensor fault modes, motor ramping, and safety priority logic. | Builders implementing PCB, firmware, and chassis integration. |
| **Full-Stack / Robotics Software Engineers** | Developers implementing, extending, or auditing the TypeScript physics/control simulation engine and automated test lab. | Firmware and companion-app developers. |
| **Technical Evaluators & Mentors** | Stakeholders assessing engineering completeness, scope discipline, and risk mitigation. | Advisors for prototyping and pilot testing. |

---

## 5. Existing Solution Limitations

| Existing Category | Key Limitations | How AirWalk Addresses the Gap (Proposed + Simulated) |
| :--- | :--- | :--- |
| **Standard Backpacks** | 100% load borne by shoulders/spine; zero mobility assistance; no obstacle or safety telemetry. | Convertible trolley frame + motorized wheel assistance scaled to measured load. |
| **Manual Trolley Backpacks** | Eliminates shoulder load when rolling, but user still supplies all push/pull/steering force; hard to maneuver when heavily loaded. | Handle force sensor detects user push/pull intent and scales dual-motor PWM proportionally to payload weight. |
| **Commercial Motorized / Ride-On Suitcases** | High cost; bulky rigid shell; non-convertible; often lacks fine weight-aware push/pull proportional assist or open safety-override telemetry. | Affordable ESP32-class reference architecture; hybrid backpack form factor; transparent weight-aware control law. |
| **Autonomous "Follow-Me" Luggage** | Complex vision/UWB tracking; failure risks in crowds; user loses direct tactile mechanical control. | Strict human-in-the-loop handle control; motors stop immediately on neutral handle release or obstacle detection. |
| **Static Hardware Slide Decks** | Cannot interactively demonstrate edge cases (sensor disconnect, E-stop latch, fall + BLE absence, differential steering). | Live browser-based simulation engine + interactive 3D/2D model + automated Testing Laboratory. |

---

## 6. Proposed Solution

AirWalk integrates mechanical load carriage, human-intent sensing, proportional electromechanical assistance, and layered safety monitoring into a unified system.

### 6.1 Implementation Layer Matrix

| Capability | (A) Proposed Physical Hardware Functionality | (B) Software-Simulated Functionality (Current Deliverable) | (C) Future Physical Implementation |
| :--- | :--- | :--- | :--- |
| **Weight Sensing** | Base-mounted strain-gauge load cells + HX711 24-bit ADC wired to ESP32. | Virtual slider (0–20 kg), simulated HX711 raw ADC counts, virtual Tare & Calibration controls, and fault toggle. | Physical load-cell bridge calibration with mechanical preload compensation. |
| **Handle Force & Steering** | Dual-axis handle force/strain sensor detecting forward push, backward pull, and left/right torque/steering. | Interactive Force ($F$) & Steering ($S$) controls (sliders + virtual 2D joystick/handle pad) with configurable deadband. | Mechanical handle assembly with strain gauges or Hall-effect displacement sensors. |
| **Proportional Motor Assist** | Dual rear DC geared motors driven by H-bridge motor driver via ESP32 PWM channels. | TypeScript control engine computing $PWM = K_f \times |F| \times (1 + \alpha \times W_n)$, differential steering, and slew-rate ramping; drives 3D/2D model wheel animation. | Closed-loop PID speed/current control with motor encoders and thermal sensing. |
| **Obstacle Detection** | Front-mounted Ultrasonic (HC-SR04) or Time-of-Flight (VL53L0X) sensor. | Adjustable obstacle distance slider (cm) + configurable safety threshold; immediately forces Priority-2 motor stop. | Multi-zone ToF array for wide-angle curb and obstacle avoidance. |
| **Emergency Stop** | Physical latching E-Stop mushroom/tactile switch wired to interrupt/enable line. | Persistent global E-Stop button in UI; latches `eStopActive = true`, sets PWM to 0 immediately, requires explicit manual reset. | Hardware-level motor driver `EN` pin cutoff independent of MCU firmware. |
| **Sensor Fault Handling** | Firmware health checks for SPI/I2C/GPIO timeouts, out-of-range values, and open-circuit load cells. | Per-sensor disconnect/corrupt injection switches; automatic detection triggers Priority-3 safe shutdown. | Watchdog timer + hardware fault lines on motor driver. |
| **Fall Detection** | MPU6050 6-axis IMU detecting free-fall, impact peak, and sustained tilt. | Simulated accelerometer/gyroscope vectors + "Trigger Impact/Fall Event" presets with configurable confirmation countdown. | Tuned field-tested fall classification algorithm with false-positive filtering. |
| **Abandonment Detection** | ESP32 BLE beacon/RSSI monitoring paired smartphone proximity. | Simulated BLE link state, owner distance slider (m), RSSI simulation, and sustained-separation timer with auto-cancel on return. | Encrypted BLE bonding with calibrated RSSI/AoA distance estimation. |
| **Emergency Alerting** | SIM800L/LTE GSM module + NEO-6M GPS module sending SMS with coordinates. | Simulated alert state machine, simulated GPS coordinates, alert history table, and explicit "SIMULATED — NO REAL SMS/GPS" disclaimers. | Carrier-activated SIM/eSIM cellular emergency dispatch. |
| **Battery Telemetry** | Voltage divider / INA219 current & voltage monitor on Li-ion pack. | Simulated SoC (%) slider/drain model, estimated pack voltage display, and warning thresholds (clearly marked simulated). | Smart BMS with Coulomb counting and cell-balancing telemetry. |

---

## 7. Product Objectives

1. **O-01 (Interactive Engineering Fidelity):** Deliver a deterministic, mathematically transparent browser simulation that models weight-aware proportional motor assistance, differential steering, and multi-tier safety overrides at ≥ 20 Hz simulation tick rate (60 FPS rendering target).
2. **O-02 (Zero-Hardware Accessibility):** Operate 100% client-side in modern desktop/tablet/mobile browsers with zero physical hardware, zero backend servers, and zero external API keys.
3. **O-03 (Safety-First Verification):** Enforce the 5-level safety priority hierarchy across every simulation frame and provide an interactive Testing Laboratory capable of running all 13+ required test scenarios and recording actual vs. expected outcomes without fabricating results.
4. **O-04 (Industrial UI Excellence):** Present telemetry, 3D/2D kinematics, controls, and fault injection inside a cohesive dark industrial engineering interface (charcoal surfaces, blue/cyan accents, crisp monospace readouts, accessible controls).
5. **O-05 (Technical Readiness for Evaluators):** Equip hackathon judges and engineering reviewers with clear hardware reference architecture documentation, live system diagrams, and reproducible demo flows.

---

## 8. Scope and Out-of-Scope

### 8.1 In-Scope (Current Software Simulation Deliverable)

- Purely client-side React + TypeScript + Tailwind CSS + Three.js/R3F + Recharts + Lucide web application.
- Real-time TypeScript simulation engine modeling all 10 functional requirements (`FR-01` to `FR-10`).
- Exact implementation of the motor control equation, differential steering, acceleration/deceleration ramping, and 5-tier safety priority arbiter.
- All 8 specified application screens, including an interactive 3D/2D AirWalk visual model synchronized to motor PWM, wheel spin, steering angle, load weight indicator, obstacle cone, and safety status beacons.
- Fault injection controls (sensor disconnect, invalid readings, fall trigger, BLE separation, low battery, obstacle intrusion).
- Interactive Testing Laboratory executing deterministic test scenarios and displaying live **Actual Simulation Result** and **PASS/FAIL** status generated solely from actual engine execution.
- Reference documentation for the proposed ESP32 hardware architecture.

### 8.2 Out-of-Scope (Explicitly Excluded from Current Deliverable)

- **Actual Physical Motor Movement:** No GPIO, PWM signal generation, or physical wheel actuation.
- **Real ESP32 Connectivity:** No WebSerial, Bluetooth GATT hardware pairing, Wi-Fi/MQTT link to a physical MCU, or firmware flashing.
- **Actual Sensor Measurements:** No real HX711, strain gauge, MPU6050, ToF/ultrasonic, or voltage divider readings.
- **Real GPS Tracking:** No browser Geolocation API hardware tracking requirements or real satellite NMEA parsing (coordinates are simulated).
- **Actual GSM/SMS Transmission:** No Twilio, cellular modem, or SMS gateway integration; no real messages are sent.
- **Medical-Grade Fall Detection:** Not a certified medical device or clinically validated fall diagnostic system.
- **Commercial Product Certification:** No FCC, CE, UL, UN38.3 battery transport, or IP ingress certification.

---

## 9. User Personas

### Persona 1: Maya Lin — Hackathon Judge & Embedded Systems Architect
- **Background:** Senior robotics lead judging university/open hardware-software hackathons.
- **Goals:** Quickly verify whether the team's control math makes physical sense, whether safety overrides actually beat user throttle inputs, and whether the team is honest about what is simulated vs. physically built.
- **Pain Points:** Projects that fake "live sensor data" with random numbers or lack fault-handling logic.
- **Key Screens Used:** Overview Dashboard, Motor Control Center, Safety Monitoring Center, Testing Laboratory, System Architecture.

### Persona 2: Aarav Sharma — Engineering Student & Project Developer
- **Background:** 3rd-year Mechatronics/ECE student studying embedded systems and control loops.
- **Goals:** Tune $K_f$ and $\alpha$, observe how backpack weight changes PWM at constant handle force, test differential steering ratios, and see how HX711 tare/calibration works conceptually.
- **Pain Points:** Abstract equations in PDFs without visual feedback on wheel speeds, ramping, and fault states.
- **Key Screens Used:** Interactive 3D/2D AirWalk Model, Virtual Sensor Control Center, Motor Control Center.

### Persona 3: Elena Vance — Software QA & Technical Evaluator
- **Background:** Robotics software architect reviewing system determinism and edge-case safety compliance.
- **Goals:** Trigger sensor disconnections mid-motion, verify E-stop latching and manual reset behavior, and run every test scenario in the Testing Laboratory to audit PASS/FAIL telemetry.
- **Pain Points:** Unstructured demos where test cases cannot be reproduced deterministically.
- **Key Screens Used:** Testing Laboratory, Safety Monitoring Center, Virtual Sensor Control Center.

---

## 10. Functional Requirements

> Note: Every requirement below describes **Software-Simulated Functionality** representing **Proposed Physical Hardware Behavior**.

### FR-01: Weight Measurement (Simulated Load Cell + HX711)
- **FR-01.1:** The simulation must model a base-mounted load cell paired with an HX711 24-bit ADC.
- **FR-01.2:** Users must be able to adjust gross backpack payload weight continuously from `0.0 kg` to `20.0 kg` (step `0.1 kg`), plus optional overload injection (`> 20.0 kg`) for boundary testing.
- **FR-01.3:** The system must display live gross weight, tare offset, net weight ($W_{\text{net}}$ in kg), normalized weight ($W_n = \text{clamp}(W_{\text{net}} / 20.0, 0, 1)$), and simulated HX711 raw ADC counts.
- **FR-01.4:** The user must be able to trigger **Tare** (captures current gross load as zero-offset) and **Calibration** simulation (adjusting simulated scale factor / reference mass) with visible confirmation state.
- **FR-01.5:** Weight changes alone must never generate non-zero motor PWM output.

### FR-02: Handle Force Detection (Push / Pull / Steering)
- **FR-02.1:** The simulation must model a handle-mounted force sensor supporting forward push ($F > 0$, up to $+F_{\max}$, e.g. $+100\text{ N}$ or normalized $+100\%$) and backward pull ($F < 0$, down to $-F_{\max}$).
- **FR-02.2:** The simulation must support independent or coupled left/right steering input ($S \in [-1.0, +1.0]$, where $-1.0$ is full left and $+1.0$ is full right).
- **FR-02.3:** Users must be able to adjust handle force magnitude smoothly via slider, numeric input, or interactive 2D handle control pad, plus a one-click **Release Handle (Neutral)** action.
- **FR-02.4:** The control engine must detect the **neutral handle position** using a configurable deadband ($|F| \le F_{\text{deadband}}$ and $|S| \le S_{\text{deadband}}$) and classify intent state as `NEUTRAL`, `FORWARD`, `REVERSE`, `STEER_LEFT`, or `STEER_RIGHT`.

### FR-03: Intelligent Motor Assistance (Dual DC Geared Motors)
- **FR-03.1:** The simulation must model two independent rear DC geared motors (Left Motor, Right Motor).
- **FR-03.2:** Base assistance magnitude must be calculated using the specified control equation: $PWM_{\text{base}} = K_f \times |F| \times (1 + \alpha \times W_n)$, with direction determined separately from handle force sign and steering differential.
- **FR-03.3:** The UI must display live Left and Right motor PWM (both percentage `0–100%` and 8-bit/10-bit integer equivalent, e.g., `0–255`), direction (`FWD`, `REV`, `STOP`), and simulated motor RPM/velocity.
- **FR-03.4:** The system must support forward, reverse, left turn, and right turn differential movement, visually reflected in real time on the 3D/2D model and telemetry charts.
- **FR-03.5:** Normal motor commands must pass through smooth acceleration and deceleration ramping (configurable slew rate $\Delta PWM / \text{s}$), except during Priority 1–3 safety stops which command immediate zero.
- **FR-03.6:** Motors must never activate from backpack weight alone when handle input is neutral.

### FR-04: Obstacle Detection (Simulated Ultrasonic / ToF)
- **FR-04.1:** The simulation must model a forward-facing Ultrasonic or Time-of-Flight (ToF) distance sensor (`0 cm` to `400 cm`).
- **FR-04.2:** Users must be able to adjust the simulated obstacle distance interactively and configure the safety stop threshold (default `50 cm`, configurable e.g. `20–150 cm`).
- **FR-04.3:** When simulated obstacle distance $\le$ safety threshold (and sensor is valid), the safety arbiter must immediately stop both motors (`PWM_L = 0`, `PWM_R = 0`) and surface an active `OBSTACLE_DETECTED` state.
- **FR-04.4:** Normal assistance may resume automatically once the obstacle distance clears above the threshold (plus optional hysteresis, e.g. `+5 cm`), provided no higher-priority stop is active and handle input is present (or after neutral re-engagement if configured).

### FR-05: Emergency Stop (E-Stop)
- **FR-05.1:** A high-visibility **EMERGENCY STOP** control must remain accessible across all primary views (persistent top command bar) and via keyboard shortcut (e.g., `Space` or `Shift+E` when not typing in inputs).
- **FR-05.2:** Activating E-Stop must immediately set both Left and Right motor outputs to `0` (bypassing deceleration ramping).
- **FR-05.3:** The E-Stop condition must **latch** (`eStopLatched = true`), keeping motors disabled even if handle force is applied or obstacle clears.
- **FR-05.4:** Clearing E-Stop must require an explicit manual **Reset E-Stop** confirmation action by the user; if handle input is non-neutral at reset, the system must either warn or require neutral handle first to prevent unintended lurching.

### FR-06: Sensor Fault Management
- **FR-06.1:** Users must be able to simulate disconnection or invalid/corrupted readings independently for key sensors: Load Cell (HX711), Handle Force Sensor, Obstacle Sensor (ToF/Ultrasonic), and IMU (MPU6050).
- **FR-06.2:** The simulation engine must continuously validate incoming virtual sensor frames for `DISCONNECTED`, `NAN`, `OUT_OF_RANGE`, or `TIMEOUT` states.
- **FR-06.3:** Any critical motion-path sensor fault (Load Cell, Handle Force, Obstacle Sensor) must immediately trigger a Priority-3 safe motor shutdown (`PWM = 0`), log a fault event, and require clearing the fault condition before normal motor drive resumes.

### FR-07: Fall Detection (Simulated MPU6050)
- **FR-07.1:** The simulation must model MPU6050 3-axis acceleration ($a_x, a_y, a_z$ in $g$) and chassis tilt angle (pitch/roll in degrees), plus one-click simulated impact/fall triggers.
- **FR-07.2:** The fall classifier must evaluate impact magnitude ($|a| > a_{\text{impact}}$, e.g. `2.5 g`) and sustained post-impact tilt angle ($|\theta| > \theta_{\text{fall}}$, e.g. `60°`) to transition into `FALL_SUSPECTED`.
- **FR-07.3:** Upon entering `FALL_SUSPECTED`, a configurable confirmation countdown timer (default `10 s`, configurable `5–30 s`) must start, allowing user cancellation ("I'm OK / False Alarm") before escalating to `FALL_CONFIRMED` and simulated alert dispatch.

### FR-08: Abandonment Detection (Simulated BLE Proximity)
- **FR-08.1:** The simulation must model a paired smartphone BLE connection with configurable connection toggle (`Connected` / `Disconnected`), simulated distance (`0–30 m`), and derived RSSI (`dBm`).
- **FR-08.2:** When separation distance exceeds the abandonment threshold (e.g., `5.0 m`, configurable) or BLE link drops for longer than the sustained separation timer (configurable, e.g., `10 s` in demo / `5–60 s`), the system must raise a pending abandonment warning and countdown.
- **FR-08.3:** If simulated BLE proximity returns within the safe zone (or reconnects) before countdown expiration, the pending abandonment alert must be automatically cancelled and logged as `CANCELLED_PROXIMITY_RETURNED`.

### FR-09: GSM/GPS Alert Simulation
- **FR-09.1:** The simulation must track and display simulated SMS dispatch status (`IDLE`, `COUNTDOWN_ACTIVE`, `DISPATCHED_SIMULATED`, `CANCELLED`).
- **FR-09.2:** The interface must display simulated GPS coordinates (Latitude, Longitude, simulated accuracy, and timestamp) selectable from preset campus/commuter demo locations or custom coordinates.
- **FR-09.3:** A persistent, filterable Alert History log must record every triggered, cancelled, and simulated-dispatched event (Fall, Abandonment, E-Stop, Sensor Fault).
- **FR-09.4:** Every alert card, SMS preview, and GPS coordinate display must carry an unmistakable **SIMULATED — NO REAL SMS OR LIVE GPS TRANSMISSION OCCURS** badge.

### FR-10: Battery Monitoring (Simulated)
- **FR-10.1:** The simulation must model a simulated battery State of Charge (`0%` to `100%`), estimated simulated pack voltage (e.g., mapped over a 24V or 12V nominal curve for display), and optional simulated discharge toggle while motors run.
- **FR-10.2:** Low-battery warnings must trigger at configurable thresholds (e.g., `≤ 20%` Warning, `≤ 10%` Critical), optionally restricting or warning on high-assist output at critical level if enabled.
- **FR-10.3:** All battery metrics must be clearly labeled as **Simulated / Estimated Status** without claiming measured physical battery runtime or cell performance.

---

## 11. Non-Functional Requirements

| Category | ID | Requirement |
| :--- | :--- | :--- |
| **Performance** | NFR-01 | Simulation control loop shall update deterministically at a fixed or bounded step (e.g., `50 ms` / `20 Hz` logic tick) with UI rendering targeting `60 FPS` and telemetry chart history capped via ring buffer (e.g., last 120–300 samples) to prevent memory growth. |
| **Responsiveness** | NFR-02 | Layout shall adapt cleanly across desktop (`≥ 1280px`), laptop (`1024px`), and tablet/mobile (`≥ 375px`) viewports without horizontal overflow or clipped telemetry cards. |
| **Reliability** | NFR-03 | Application shall run 100% offline/client-side after initial bundle load with zero dependency on external APIs, API keys, or physical hardware connections. |
| **Usability** | NFR-04 | Critical controls (E-Stop, Neutral Release, Simulation Play/Pause) must be reachable within 1 click from primary operational screens; technical acronyms (HX711, PWM, ToF, MPU6050) must include concise inline tooltips. |
| **Maintainability** | NFR-05 | Simulation physics, motor control math, and safety arbiter logic must reside in pure, framework-agnostic TypeScript modules decoupled from React UI components so unit tests and the Testing Laboratory share the exact same engine. |
| **Accessibility** | NFR-06 | Interactive controls must support keyboard navigation, visible focus rings, `aria-label` attributes, WCAG AA contrast against charcoal backgrounds, and status indicators pairing color with text + icons (never color alone). |
| **Error Handling** | NFR-07 | Invalid manual numeric entries (e.g., negative weight, non-numeric strings, extreme gains) must be clamped or rejected gracefully with inline validation without crashing the React render tree (React Error Boundary wrapping 3D Canvas). |
| **State Consistency** | NFR-08 | Single source of truth state store (e.g., Zustand or React Context + reducer) synchronized across all 8 screens; switching screens must preserve live simulation state, fault toggles, alert history, and test results. |
| **Model Accuracy** | NFR-09 | Within the defined mathematical model, displayed PWM values, priority override state, and differential left/right motor ratios must match the documented formulas within floating-point rounding tolerance (`≤ 0.5 PWM` integer step). |

---

## 12. Detailed Feature Specifications

### 12.1 Weight Measurement Subsystem (`FR-01`)
- **User Story:** As an engineering student, I want to adjust backpack weight and simulate HX711 tare/calibration so I can verify how payload mass scales motor assistance without moving the bag when untouched.
- **Inputs:**
  - `grossWeightKg`: number (`0.0` to `20.0`, or fault injection `> 20.0` / `NaN`).
  - `tareCommand`: trigger capturing `tareOffsetKg = grossWeightKg`.
  - `calibrationFactor`: number (simulated counts/kg, default e.g. `22800` counts/kg).
  - `weightSensorFault`: enum (`OK`, `DISCONNECTED`, `OUT_OF_RANGE`).
- **Outputs:**
  - `netWeightKg = max(0, grossWeightKg - tareOffsetKg)`.
  - `normalizedWeight (Wn) = clamp(netWeightKg / 20.0, 0, 1)`.
  - `hx711RawAdc`: integer calculated from `grossWeightKg * calibrationFactor + zeroOffset`.
  - `overloadWarning`: boolean (`netWeightKg > 20.0`).
- **Error Conditions:**
  - If `weightSensorFault !== 'OK'` or `!Number.isFinite(grossWeightKg)`: flag `LOAD_CELL_FAULT`, escalate to Priority-3 motor shutdown.
- **Acceptance Criteria:**
  - Setting `grossWeightKg = 10.0 kg` with `tareOffsetKg = 0` yields `Wn = 0.50`.
  - Clicking **Tare** with `2.0 kg` empty frame sets `netWeightKg = 0.0 kg`; adding `10.0 kg` (gross `12.0 kg`) yields `netWeightKg = 10.0 kg`, `Wn = 0.50`.
  - Changing weight from `0 kg` to `20 kg` while handle force is `0` results in `PWM_L = 0` and `PWM_R = 0`.
- **Linked Test Scenarios:** `TC-04`, `TC-06`, `TC-09`.

### 12.2 Handle Force & Steering Subsystem (`FR-02`)
- **User Story:** As a technical evaluator, I want to apply forward push, backward pull, and left/right steering forces—and release the handle to neutral—to confirm intent-driven control.
- **Inputs:**
  - `handleForceN`: number (`-100` to `+100`, representing pull to push).
  - `steeringInput`: number (`-1.0` full left to `+1.0` full right).
  - `forceDeadband`: number (default `5` units).
  - `steeringDeadband`: number (default `0.05`).
  - `handleSensorFault`: enum (`OK`, `DISCONNECTED`, `INVALID_SIGNAL`).
- **Outputs:**
  - `effectiveForce`: `0` if `|handleForceN| <= forceDeadband`, else signed magnitude beyond deadband (or raw magnitude per Section 19).
  - `isNeutral`: boolean (`|handleForceN| <= forceDeadband && |steeringInput| <= steeringDeadband`).
  - `intentDirection`: `'NEUTRAL' | 'FORWARD' | 'REVERSE' | 'TURN_IN_PLACE_LEFT' | 'TURN_IN_PLACE_RIGHT'`.
- **Error Conditions:**
  - `handleSensorFault !== 'OK'` triggers Priority-3 safe shutdown.
- **Acceptance Criteria:**
  - Force within `[-5, +5]` and steering within `[-0.05, +0.05]` classifies as `NEUTRAL` and commands target `PWM = 0`.
  - Clicking **Release Handle** snaps force and steering immediately to `0` (`NEUTRAL`).
- **Linked Test Scenarios:** `TC-01`, `TC-02`, `TC-03A`, `TC-03B`, `TC-05`, `TC-06`, `TC-09`.

### 12.3 Weight-Aware Motor Assistance & Differential Drive (`FR-03`)
- **User Story:** As a robotics engineer, I want to inspect target vs. ramped Left/Right PWM outputs and tune $K_f$, $\alpha$, and ramp rate to verify smooth, safe assistive propulsion.
- **Inputs:** `effectiveForce`, `steeringInput`, `Wn`, `Kf`, `alpha`, `pwmMax` (default `255`), `rampRatePwmPerSec` (default `300`), active Safety Priority state.
- **Outputs:** `targetPwmLeft`, `targetPwmRight`, `actualPwmLeft`, `actualPwmRight` (signed `[-pwmMax, +pwmMax]` or magnitude + direction), `simulatedSpeedMps`, `simulatedHeadingRateDegPerSec`, `activePriorityTier`.
- **Error Conditions:** Any active Priority 1–3 condition immediately clamps `actualPwmLeft = 0` and `actualPwmRight = 0` without ramp delay.
- **Acceptance Criteria:**
  - Increasing weight from `0 kg` to `20 kg` at constant push force increases `targetPwm` by factor $(1 + \alpha)$ (clamped at `pwmMax`).
  - Sudden step change in force causes `actualPwm` to ramp smoothly according to `rampRatePwmPerSec`.
- **Linked Test Scenarios:** `TC-01`, `TC-02`, `TC-03A`, `TC-03B`, `TC-04`, `TC-05`, `TC-06`.

### 12.4 Obstacle Detection & Emergency Stop (`FR-04`, `FR-05`)
- **User Story:** As a hackathon judge, I want to move an obstacle inside the safety zone and trigger Emergency Stop during active motion to verify immediate motor cutoff and latching behavior.
- **Inputs:** `obstacleDistanceCm` (`0–400`), `obstacleThresholdCm` (default `50`), `obstacleSensorFault`, `eStopTrigger`, `eStopReset`.
- **Outputs:** `obstacleDetected` (boolean), `eStopLatched` (boolean), `activeSafetyOverride`.
- **Error Conditions:** Obstacle sensor fault overrides obstacle check via Priority-3 Sensor Fault Shutdown (fail-safe).
- **Acceptance Criteria:**
  - Obstacle `<= 50 cm` immediately drops `actualPwmLeft` and `actualPwmRight` to `0` (`OBSTACLE_STOP`).
  - Pressing **E-Stop** latches `eStopLatched = true`, forces `PWM = 0`, and ignores all force inputs until **Reset E-Stop** is clicked.
- **Linked Test Scenarios:** `TC-07`, `TC-08`.

### 12.5 Fall, Abandonment & Simulated Alerting (`FR-07`, `FR-08`, `FR-09`)
- **User Story:** As a safety systems reviewer, I want to trigger a simulated fall both with the owner's BLE device nearby and absent, and simulate sustained owner separation, to verify escalation vs. automatic alert cancellation.
- **Inputs:** `accelG` (`ax, ay, az`), `tiltDeg`, `fallConfirmSeconds`, `bleConnected`, `bleDistanceM`, `abandonmentThresholdM`, `abandonmentDelaySeconds`, `simulatedGpsCoords`, `userAckOkButton`.
- **Outputs:** `fallState` (`NORMAL | SUSPECTED | CONFIRMED`), `abandonmentState` (`SECURE | SEPARATED_WARNING | ABANDONED_ALERT`), `alertCountdownRemainingSec`, `smsSimulationStatus`, `alertHistory[]`.
- **Error Conditions:** Attempting to trigger GPS/SMS without valid simulated coordinates falls back to default campus coordinates and logs a validation note; never attempts network calls.
- **Acceptance Criteria:**
  - Fall event with BLE nearby still triggers fall countdown (since user may be injured next to bag); user click cancels, or timeout triggers simulated fall alert.
  - Fall event with BLE absent triggers fall alert with high-severity `USER_ABSENT` context flag in simulated SMS payload.
  - Abandonment countdown automatically cancels if `bleDistanceM` returns below threshold before timer reaches `0`.
- **Linked Test Scenarios:** `TC-10`, `TC-11`, `TC-12`, `TC-13`.

### 12.6 Simulated Battery Monitoring (`FR-10`)
- **User Story:** As an evaluator, I want to observe simulated battery drain and low-battery warnings clearly labeled as simulation estimates.
- **Inputs:** `batteryPercent` (`0–100%`), `simulateDrainEnabled` (boolean), `lowBatteryThreshold` (`20%`), `criticalBatteryThreshold` (`10%`).
- **Outputs:** `batteryStatus` (`NOMINAL | LOW_WARNING | CRITICAL`), `simulatedVoltageV` (e.g., `21.0V–25.2V` 6S Li-ion model), `simulationDisclaimerLabel`.
- **Error Conditions:** At `0%` simulated battery, motor output is inhibited (`BATTERY_DEPLETED` simulated state) until recharged in UI.

---

## 13. User Stories

| ID | As a... | I want to... | So that... |
| :--- | :--- | :--- | :--- |
| **US-01** | Engineering Student | Adjust payload weight (`0–20 kg`) and push/pull force independently | I can verify that heavy loads receive higher assist while zero handle force yields zero motion. |
| **US-02** | Hackathon Judge | Trigger Emergency Stop mid-drive and verify it stays latched | I know a runaway motor condition cannot resume without explicit human reset. |
| **US-03** | Hardware Engineer | Disconnect virtual sensors (Load Cell, Handle, ToF, IMU) | I can confirm the system fails safely (`PWM = 0`) instead of acting on stale or `NaN` values. |
| **US-04** | Technical Evaluator | Inspect the 3D/2D AirWalk trolley reacting live to steering and obstacles | I can visually verify left/right wheel speed differentials and obstacle stop distance. |
| **US-05** | Safety Reviewer | Simulate a fall with BLE nearby vs. BLE absent and test abandonment return | I can validate alert escalation, cancellation logic, and simulated GPS/SMS logging. |
| **US-06** | Software Reviewer | Run all automated test scenarios in the Testing Laboratory | I can audit exact inputs, expected outputs, and live simulation PASS/FAIL results. |

---

## 14. Acceptance Criteria (System-Level)

1. **AC-01 (Zero-Weight-Motion Guarantee):** Given `netWeightKg = 20.0`, `eStopLatched = false`, `obstacleDistanceCm = 300`, and all sensors healthy, when `handleForceN = 0` and `steeringInput = 0`, then `actualPwmLeft === 0` and `actualPwmRight === 0` continuously.
2. **AC-02 (Proportional Weight Compensation):** Given `handleForceN = 50`, `steeringInput = 0`, `Kf = 1.5`, `alpha = 0.8`, when `netWeightKg` increases from `0 kg` ($W_n = 0$) to `20 kg` ($W_n = 1$), then steady-state `targetPwm` increases from `75` to `135` (`1.8x`).
3. **AC-03 (Priority Hierarchy Dominance):** Given active forward motion (`PWM > 0`), triggering **E-Stop** (Tier 1), **Obstacle** $\le$ threshold (Tier 2), or **Sensor Fault** (Tier 3) forces both motors to `0` within 1 simulation tick (`≤ 50 ms`).
4. **AC-04 (E-Stop Latch):** When E-Stop is active, setting `handleForceN = 100` and `obstacleDistanceCm = 400` keeps `PWM_L = 0, PWM_R = 0` until explicit manual reset.
5. **AC-05 (Honest Simulation Labeling):** Every screen displaying sensor, battery, GPS, or SMS outputs visibly states its simulated nature; zero external HTTP/SMS/GPS API calls are made.
6. **AC-06 (Unfabricated Test Lab):** On initial load before running tests, every test row in the Testing Laboratory displays `NOT RUN` / `[Pending Execution]`; `PASS` or `FAIL` is populated only after executing the simulation engine against that scenario.

---

## 15. User Journey and Workflows

### 15.1 Core Simulation Exploration Journey (Evaluator / Judge)
1. **Landing & System Context (`Overview Dashboard`):** Evaluator opens the app, sees the persistent **SIMULATION MODE — NO PHYSICAL HARDWARE CONNECTED** banner, global **EMERGENCY STOP** button, live telemetry cards (Weight, Handle Force, Left/Right PWM, Obstacle Distance, Battery [Simulated], Safety Tier), and real-time Recharts strip charts.
2. **Visual & Kinematic Inspection (`Interactive 3D/2D AirWalk Model`):** Evaluator drags the backpack payload weight to `15 kg`, applies `+60` forward push force, and observes the 3D/2D trolley wheels rotate proportionally, direction vectors illuminate, and simulated velocity climb smoothly.
3. **Safety Override Verification (`Safety Monitoring Center` / Top Bar):** Evaluator moves the virtual obstacle closer (`35 cm < 50 cm` threshold) -> Priority 2 halts motors immediately. Evaluator clears obstacle, resumes motion, and hits **EMERGENCY STOP** -> Priority 1 latches `PWM = 0` until manual reset.
4. **Fault & Safety Scenarios (`Virtual Sensor Control Center` & `Safety Monitoring Center`):** Evaluator disconnects the Load Cell (`HX711`) -> Priority 3 shuts down motors. Next, evaluator triggers a simulated MPU6050 Fall Event both with BLE nearby and BLE absent, watching countdown cancellation and simulated GSM/GPS alert logging.
5. **Automated Verification (`Testing Laboratory`):** Evaluator runs individual or batch test scenarios (`TC-01` to `TC-14`), inspecting exact input vectors, expected outcomes, and live engine-computed `PASS/FAIL` statuses.

### 15.2 Safety & Control Decision Flow

```mermaid
flowchart TD
    A["Simulation Tick (20 Hz)"] --> B{"Tier 1: E-Stop Latched?"}
    B -- Yes --> Z["Hard Cutoff: PWM_L = 0, PWM_R = 0 (Bypass Ramp)"]
    B -- No --> C{"Tier 3 Pre-Check: Obstacle Sensor Fault?"}
    C -- Yes --> Z3["Safe Shutdown: Priority 3 (Sensor Fault)"]
    C -- No --> D{"Tier 2: Obstacle <= Threshold?"}
    D -- Yes --> Z2["Immediate Stop: Priority 2 (Obstacle Detected)"]
    D -- No --> E{"Tier 3: Weight or Handle Sensor Fault?"}
    E -- Yes --> Z3
    E -- No --> F{"Tier 4: Handle Neutral (Deadband)?"}
    F -- Yes --> Z4["Target PWM = 0 (Decelerate / Zero Output)"]
    F -- No --> G["Tier 5: Compute Weight-Aware Differential PWM"]
    G --> H["Apply Slew-Rate Acceleration/Deceleration Ramp"]
    H --> I["Clamp Output [-PWM_max, +PWM_max] & Update 3D/2D Kinematics"]
```

### 15.3 Fall & Abandonment Escalation Workflow

```mermaid
flowchart LR
    MPU["Simulated MPU6050 Impact + Tilt"] --> FC["Fall Suspected: Start Confirmation Timer"]
    FC --> ACK{"User Cancels ('I am OK')?"}
    ACK -- Yes --> NORM["Return to Normal / Log False Alarm"]
    ACK -- No, Timer Expires --> FCONF["FALL CONFIRMED -> Check BLE Proximity"]
    FCONF --> SMS["Log Simulated SMS + Simulated GPS Coords (Tag BLE Nearby/Absent)"]

    BLE["Simulated BLE Distance > Threshold"] --> ABT["Sustained Separation Timer"]
    ABT --> RET{"BLE Returns Within Threshold?"}
    RET -- Yes --> ABC["Cancel Pending Alert (Proximity Returned)"]
    RET -- No, Timer Expires --> ABSMS["Log Simulated Abandonment Alert + Simulated GPS"]
```

---

## 16. Screen-by-Screen UI Requirements

### 16.1 Industrial UI Design System
- **Theme & Palette:**
  - Primary Canvas Background: Deep Charcoal (`#0B0F14`)
  - Elevated Surface / Cards: Slate Charcoal (`#111827`) with subtle `1px` borders (`#1F2937`)
  - Primary Accent: Engineering Blue (`#3B82F6`)
  - Secondary Telemetry Accent: Cyan (`#06B6D4`)
  - Semantic Safety Colors (always paired with icon + text label):
    - Nominal / Active Safe: Emerald (`#10B981`)
    - Warning / Countdown / Low Battery: Amber (`#F59E0B`)
    - Critical / E-Stop / Fault / Obstacle Stop: Crimson (`#EF4444`)
- **Typography:** Inter / system sans-serif for headings and labels; JetBrains Mono / tabular monospace (`tabular-nums`) for all live numeric telemetry (kg, N, PWM, cm, deg, GPS, timestamps) to prevent layout jitter.
- **Global Persistent Shell:**
  - Left Collapsible Navigation Rail (8 screen routes with Lucide icons; bottom drawer/menu on mobile).
  - Top Global Command & Safety Bar:
    - Product badge (`AirWalk Simulation v1.0`) + persistent pill (`SOFTWARE SIMULATION — NO PHYSICAL HARDWARE`).
    - Active Safety Priority Tier indicator (`Tier 1..5`).
    - Quick Simulation Play/Pause + Step Tick button.
    - Prominent **EMERGENCY STOP** button (and **RESET E-STOP** when latched).

### 16.2 Required Application Screens

#### Screen 1: Overview Dashboard
- **Purpose:** High-level industrial mission control displaying live system health, real-time telemetry, and quick-action simulation presets.
- **Layout & Components:**
  - Top KPI Telemetry Grid (6 cards): Net Weight (`kg` + $W_n$), Handle Force & Intent (`N` + direction badge), Left/Right Motor PWM (`0–255` + `%`), Obstacle Distance (`cm` + threshold bar), BLE & Fall Status, Simulated Battery (`%` + estimated `V`).
  - Live Recharts Dual-Axis Time-Series Chart: Handle Force, Left PWM, Right PWM, and Net Weight over the last 60 seconds.
  - Mini 2D Top-Down Kinematic Preview + Active Safety Priority Ladder (highlighting which of Tiers 1–5 currently owns motor control).
  - Quick Scenario Preset Strip (`Normal Cruise`, `Heavy Load 18 kg`, `Tight Turn`, `Obstacle Intrusion`, `Simulate Sensor Fault`).
- **Interactions:** Click presets to immediately populate simulation inputs; jump directly to detail screens; toggle Play/Pause.

#### Screen 2: Interactive 3D/2D AirWalk Model
- **Purpose:** Real-time electromechanical visualization of the smart backpack-trolley responding to payload, handle push/pull, steering, motor rotation, and front obstacles.
- **Layout & Components:**
  - Primary Viewport with **3D View (Three.js / React Three Fiber)** and **2D Top-Down Engineering Schematic View** toggle (plus fallback 2D mode if WebGL is unavailable).
  - 3D/2D Visual Elements:
    - Backpack body with dynamic payload fill/color indicator scaled to `netWeightKg` (`0–20 kg`).
    - Telescopic handle with animated push/pull force arrow and steering tilt.
    - Independent Left and Right rear wheels spinning proportionally to signed `actualPwmLeft` / `actualPwmRight` (forward/reverse spin + RPM callout).
    - Forward Ultrasonic/ToF detection cone changing color (Cyan = clear, Red = obstacle inside threshold) with a movable 3D/2D obstacle block synced to `obstacleDistanceCm`.
    - Chassis tilt animation when Fall state is triggered, plus top status beacon matching safety tier.
  - Floating Control Overlay: Compact Weight slider, Interactive 2D Push/Pull/Steer Pad, Release Handle button, Obstacle Distance slider.
- **Interactions:** Orbit/pan/zoom camera in 3D; drag obstacle distance or force pad directly to watch live mechanical response.

#### Screen 3: Virtual Sensor Control Center
- **Purpose:** Granular control and fault injection for every simulated hardware sensor.
- **Layout & Components:**
  - **Load Cell & HX711 Panel:** Gross weight slider (`0–20 kg` + overload test toggle `22 kg`), simulated HX711 raw 24-bit ADC readout, **Tare** button, Calibration Factor slider, Noise/Drift toggle, Disconnect/Out-of-Range fault switch.
  - **Handle Force & Steering Panel:** Force slider (`-100` to `+100`), Steering slider (`-1.0` to `+1.0`), Deadband configuration, **Release Handle** button, Fault toggle.
  - **Obstacle Sensor (Ultrasonic/ToF) Panel:** Distance slider (`0–400 cm`), Safety Threshold slider (`20–150 cm`), Hysteresis display, Fault toggle.
  - **MPU6050 IMU Panel:** 3-axis acceleration sliders/readouts ($a_x, a_y, a_z$), Pitch/Roll tilt sliders, one-click **"Simulate Free-Fall + Impact"** button, Fault toggle.
  - **BLE Proximity & Simulated Battery Panel:** BLE Connected toggle, Owner Distance slider (`0–30 m`), simulated RSSI (`dBm`), Battery SoC slider (`0–100%`), Auto-Drain toggle.
- **Interactions:** Modify any raw parameter or inject individual sensor faults and observe immediate propagation into the control engine.

#### Screen 4: Motor Control Center
- **Purpose:** Deep-dive control theory workbench for inspecting and tuning the weight-aware motor equation, differential steering, and acceleration ramping.
- **Layout & Components:**
  - Live Formula Inspector displaying real-time substituted values:  
    `PWM_mag = Kf × |F_eff| × (1 + α × Wn)`
  - Parameter Tuning Controls: Force Sensitivity ($K_f$), Weight Compensation Factor ($\alpha$), Max PWM Clamp ($PWM_{\max}$), Acceleration/Deceleration Ramp Rate ($\Delta PWM/\text{s}$), Steering Gain ($K_s$).
  - Dual Motor Telemetry Gauges: Left Motor (`Target PWM`, `Ramped PWM`, `Direction`, `Simulated RPM`) and Right Motor (`Target PWM`, `Ramped PWM`, `Direction`, `Simulated RPM`).
  - Recharts Step-Response Graph comparing `Target PWM` (dashed cyan) vs. `Actual Ramped PWM` (solid blue) for Left and Right channels.
  - Interactive Differential Steering Matrix explaining current turning mode (`Straight`, `Differential Forward Turn`, `Differential Reverse Turn`, `Zero-Force Pivot` if enabled, or `Neutral Stop`).
- **Interactions:** Adjust $K_f$, $\alpha$, and ramp rate; inject step inputs to visualize slew-rate smoothing vs. instantaneous Tier 1–3 safety cutoffs.

#### Screen 5: Safety Monitoring Center
- **Purpose:** Dedicated console for the 5-tier safety arbiter, Fall Detection, BLE Abandonment Detection, and Simulated GSM/GPS Emergency Alerting.
- **Layout & Components:**
  - **5-Tier Safety Priority Arbiter Panel:** Live ordered list (`1. Emergency Stop`, `2. Obstacle Detection`, `3. Sensor Fault`, `4. No User Input`, `5. Normal Motor Assistance`) showing active/inactive flags and exact override reason.
  - **Emergency Stop Latch Panel:** E-Stop status, timestamp, and **Reset E-Stop** workflow (checking neutral handle safety).
  - **Fall Detection Console:** Impact magnitude indicator, post-impact tilt gauge, configurable confirmation timer (`5–30 s`), active countdown progress bar with **"I'm OK — Cancel Alert"** button.
  - **BLE Abandonment Console:** Paired device status, separation distance vs. threshold bar, sustained separation timer (`5–60 s`), auto-cancel indicator when proximity returns.
  - **Simulated GSM/GPS Alert Panel:** Prominent **"SIMULATED ALERT SYSTEM — NO REAL SMS OR LIVE GPS SENT"** banner, simulated GPS Lat/Lng selector (Campus Gate, Library, Transit Hub, Custom), simulated SMS payload preview, and searchable/filterable **Alert History Log** table with Export JSON/CSV button.
- **Interactions:** Trigger/cancel fall and abandonment timers, reset E-Stop, inspect simulated SMS payloads, clear/export history.

#### Screen 6: Testing Laboratory
- **Purpose:** Structured engineering verification suite executing deterministic scenarios against the live simulation engine.
- **Layout & Components:**
  - Summary Toolbar: **Run All Tests** button, **Reset Results** button, counts of `Total`, `Passed`, `Failed`, `Not Run` (never pre-populated as Passed on page load).
  - Test Matrix Table displaying all scenarios (`TC-01` through `TC-14`) with columns:
    - `Test ID`
    - `Scenario Name`
    - `Initial Conditions`
    - `Input Values`
    - `Expected Result`
    - `Actual Simulation Result` (populated strictly by running the simulation engine)
    - `PASS / FAIL Status` (`NOT RUN` until executed)
    - `Action` (`Run Test` / `Load in Sandbox`)
  - Expandable Test Detail Drawer showing tick-by-tick assertion log for the selected test.
- **Interactions:** Run single test, run full suite, or click "Load in Sandbox" to inspect that exact state on the 3D/2D model.

#### Screen 7: System Architecture
- **Purpose:** Interactive technical documentation comparing the **Browser Software Simulation Architecture** against the **Proposed Physical ESP32 Hardware Reference Architecture**.
- **Layout & Components:**
  - Tabbed / Split View:
    1. **Software Simulation Architecture:** Visual block diagram of React UI -> Zustand/Context Store -> Pure TS Control & Safety Engine -> Three.js / Recharts renderers.
    2. **Proposed Physical Hardware Reference Architecture:** Interactive block diagram of ESP32 MCU connected to Load Cells + HX711, Handle Force Sensor, MPU6050 IMU, Ultrasonic/ToF Sensor, Dual Motor Driver + DC Geared Motors, OLED Display, BLE, GSM (SIM800L/LTE), and GPS (NEO-6M).
  - Clicking any hardware block opens a technical spec drawer (Signal Interface e.g. I2C/PWM/UART, Proposed Role, Software Equivalent, Failure Mode).
- **Interactions:** Click nodes in architecture diagram to inspect pin/protocol concepts and simulation mapping.

#### Screen 8: About AirWalk
- **Purpose:** Project overview, problem/solution framing, team/hackathon context, explicit scope & limitations transparency statement, and non-medical/non-commercial disclaimers.
- **Layout & Components:**
  - Executive overview cards (Problem, Weight-Aware Assist Principle, Safety-First Design).
  - **Simulation vs. Physical Hardware Transparency Matrix** (explicitly stating zero physical prototype exists today).
  - Out-of-Scope & Safety Disclaimers card (no real GSM/GPS, not medical-grade fall detection, no commercial certification).
  - Quick-Start Guide for Hackathon Judges (recommended 3-minute evaluation script).

---

## 17. System Architecture

### 17.1 Software Simulation Technology Stack (Current Deliverable)

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **UI Framework** | React 18+ with TypeScript (strict mode) | Component architecture, type-safe telemetry bindings. |
| **Styling** | Tailwind CSS | Dark industrial theme tokens, responsive grids, accessible focus states. |
| **3D Visualization** | Three.js + `@react-three/fiber` + `@react-three/drei` | Real-time 3D AirWalk trolley model, rotating wheels, obstacle cone, IMU tilt. |
| **2D Schematic & Charts** | SVG + Recharts | 2D top-down kinematic fallback/schematic + live multi-channel telemetry plots. |
| **Icons** | `lucide-react` | Consistent industrial control iconography. |
| **Simulation Engine** | Pure TypeScript (`src/engine/`) | Deterministic control law, differential drive, ramp limiter, 5-tier safety arbiter, fall/BLE state machines, automated test runner. |
| **State Management** | Zustand (or React Context + `useReducer`) | Single source of truth across all 8 screens with `50 ms` tick loop. |

> **Zero External Dependency Guarantee:** Runs 100% locally in the browser; no backend server, no cloud database, no API keys, and no physical hardware drivers required.

### 17.2 Software Architecture Diagram

```mermaid
flowchart TB
    UI["React UI Screens (8 Views + Global E-Stop Bar)"]
    Store["Central Simulation Store (20 Hz Tick Loop + Ring Buffer)"]
    Engine["Pure TS Simulation Engine (src/engine/)"]
    Sub1["sensorValidator.ts (Fault & Deadband Checks)"]
    Sub2["safetyArbiter.ts (5-Tier Priority Resolver)"]
    Sub3["motorController.ts (Weight-Aware Law, Diff Steer, Ramp)"]
    Sub4["safetyMonitors.ts (Fall, BLE Abandonment, Sim Alerts)"]
    TestRunner["testRunner.ts (Deterministic Scenario Executor)"]

    UI <--> Store
    Store --> Engine
    Engine --> Sub1 --> Sub2 --> Sub3
    Engine --> Sub4
    TestRunner --> Engine
    TestRunner --> UI
```

### 17.3 Proposed Physical Hardware Reference Architecture (Future Reference Only)

> [!NOTE]
> The hardware components below represent the **proposed physical system blueprint** for future prototyping. None of these components are physically connected or measured by the current software simulation.

| Proposed Hardware Component | Proposed Interface to ESP32 | Proposed Physical Role | Current Software Simulation Counterpart |
| :--- | :--- | :--- | :--- |
| **ESP32 DevKit / S3** | Central MCU | Runs RTOS control loop, safety checks, BLE stack, PWM output. | TypeScript Simulation Engine (`20 Hz` tick). |
| **Load Cells + HX711** | 2-Wire Serial (`DOUT`, `SCK`) | Measures backpack payload mass (`0–20 kg`). | Weight slider + virtual HX711 ADC/tare model (`FR-01`). |
| **Handle Force Sensor** | Analog ADC / Wheatstone Amp | Measures push/pull force and left/right steering input. | Interactive Force/Steer sliders & 2D pad (`FR-02`). |
| **MPU6050 (IMU)** | `I2C` (`SDA`, `SCL`) | Measures 3-axis acceleration & angular tilt for fall events. | Virtual 3-axis accel/tilt controls & impact presets (`FR-07`). |
| **Dual DC Geared Motors + Driver** | `PWM` + `DIR` + `EN` GPIOs | Drives left and right rear trolley wheels independently. | Left/Right PWM calculation + 3D/2D wheel kinematics (`FR-03`). |
| **Ultrasonic / ToF Sensor** | `GPIO` Trig/Echo or `I2C` | Detects forward obstacles inside safety stop zone. | Adjustable distance slider & virtual obstacle mesh (`FR-04`). |
| **0.96" / 1.3" OLED Display** | `I2C` | Displays local weight, battery, and status on handle/chassis. | Overview Dashboard telemetry cards. |
| **BLE Module** | ESP32 Built-in BLE | Tracks paired owner smartphone RSSI/connection. | Virtual BLE proximity & distance state machine (`FR-08`). |
| **GSM Module (SIM800L / LTE)** | `UART` (`TX`, `RX`) | Dispatches emergency SMS alerts when confirmed. | Simulated alert status & history log (`FR-09`, no real SMS). |
| **GPS Module (NEO-6M)** | `UART` (`TX`, `RX`) | Obtains NMEA coordinates for emergency alerts. | Simulated Lat/Lng coordinates (`FR-09`, no real GPS). |

---

## 18. Data Model and Simulation State

The software implementation must use strictly typed TypeScript interfaces as the single source of truth across the simulation engine, UI screens, and Testing Laboratory.

```typescript
export type SafetyPriorityTier = 1 | 2 | 3 | 4 | 5;

export type SafetyOverrideReason =
  | 'EMERGENCY_STOP'       // Tier 1
  | 'OBSTACLE_DETECTED'    // Tier 2
  | 'SENSOR_FAULT'         // Tier 3
  | 'NO_USER_INPUT'        // Tier 4
  | 'NORMAL_ASSISTANCE';   // Tier 5

export type SensorHealthStatus = 'OK' | 'DISCONNECTED' | 'OUT_OF_RANGE' | 'INVALID_NAN';

export type FallState = 'NORMAL' | 'FALL_SUSPECTED' | 'FALL_CONFIRMED';
export type AbandonmentState = 'SECURE' | 'SEPARATION_WARNING' | 'ABANDONED_CONFIRMED';
export type SmsSimStatus = 'IDLE' | 'PENDING_COUNTDOWN' | 'DISPATCHED_SIMULATED' | 'CANCELLED';

export interface SensorInputs {
  grossWeightKg: number;          // 0.0 - 20.0 (or >20 in overload fault test)
  tareOffsetKg: number;           // Captured by Tare action
  calibrationFactor: number;      // Simulated HX711 counts per kg (default 22800)
  handleForceN: number;           // -100 (full pull) to +100 (full push)
  steeringInput: number;          // -1.0 (full left) to +1.0 (full right)
  obstacleDistanceCm: number;     // 0 - 400 cm
  imuAccelG: { ax: number; ay: number; az: number };
  imuTiltDeg: number;             // 0 - 180 deg from upright
  bleConnected: boolean;
  bleDistanceM: number;           // 0 - 30 m
  batteryPercent: number;         // 0 - 100 % (simulated)
  simulatedGps: { lat: number; lng: number; locationLabel: string };
}

export interface SensorFaults {
  loadCell: SensorHealthStatus;
  handleForce: SensorHealthStatus;
  obstacleSensor: SensorHealthStatus;
  imu: SensorHealthStatus;
}

export interface ControlConfig {
  kf: number;                     // Force sensitivity (default e.g. 1.5)
  alpha: number;                  // Weight compensation factor (default e.g. 0.8)
  maxWeightKg: number;            // Normalization cap (20.0 kg)
  pwmMax: number;                 // Max PWM magnitude (255)
  forceDeadband: number;          // Neutral force threshold (default 5.0)
  steeringDeadband: number;       // Neutral steering threshold (default 0.05)
  steeringGain: number;           // Differential steering factor (default 0.5)
  rampRatePwmPerSec: number;      // Max slew rate (default 300 PWM/s)
  obstacleThresholdCm: number;    // Safety stop distance (default 50 cm)
  obstacleHysteresisCm: number;   // Clear hysteresis (default 5 cm)
  fallImpactThresholdG: number;   // Default 2.5 g
  fallTiltThresholdDeg: number;   // Default 60 deg
  fallConfirmSeconds: number;     // Default 10 s (configurable 5 - 30 s)
  abandonmentThresholdM: number;  // Default 5.0 m
  abandonmentDelaySeconds: number;// Default 10 s (configurable 5 - 60 s)
  simulateBatteryDrain: boolean;
}

export interface MotorOutputState {
  netWeightKg: number;
  normalizedWeightWn: number;
  hx711RawAdc: number;
  basePwmMagnitude: number;
  targetPwmLeft: number;          // Signed [-pwmMax, +pwmMax]
  targetPwmRight: number;         // Signed [-pwmMax, +pwmMax]
  actualPwmLeft: number;          // Ramped signed [-pwmMax, +pwmMax]
  actualPwmRight: number;         // Ramped signed [-pwmMax, +pwmMax]
  leftDirection: 'FWD' | 'REV' | 'STOP';
  rightDirection: 'FWD' | 'REV' | 'STOP';
  simulatedLinearVelMps: number;
  simulatedAngularVelRadS: number;
}

export interface SafetyMonitorState {
  eStopLatched: boolean;
  obstacleStopActive: boolean;
  activeSensorFaults: string[];
  handleNeutral: boolean;
  activePriorityTier: SafetyPriorityTier;
  activeReason: SafetyOverrideReason;
  fallState: FallState;
  fallCountdownRemainingSec: number;
  abandonmentState: AbandonmentState;
  abandonmentCountdownRemainingSec: number;
  smsStatus: SmsSimStatus;
  batteryStatus: 'NOMINAL' | 'LOW_WARNING' | 'CRITICAL' | 'DEPLETED';
  simulatedVoltageV: number;
}

export interface AlertRecord {
  id: string;
  timestampIso: string;
  category: 'FALL' | 'ABANDONMENT' | 'E_STOP' | 'SENSOR_FAULT' | 'OBSTACLE';
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  outcome: 'TRIGGERED' | 'CANCELLED' | 'DISPATCHED_SIMULATED' | 'RESOLVED';
  bleContext: 'BLE_NEARBY' | 'BLE_ABSENT';
  simulatedGps: { lat: number; lng: number; locationLabel: string };
  message: string;
  isSimulated: true; // Enforced invariant
}

export interface TelemetrySample {
  timestampMs: number;
  netWeightKg: number;
  handleForceN: number;
  actualPwmLeft: number;
  actualPwmRight: number;
  obstacleDistanceCm: number;
  activeTier: SafetyPriorityTier;
}
```

### 18.1 Key State Invariants
- `TelemetrySample[]` ring buffer is capped at `300` entries (15 seconds at 20 Hz, or `1 Hz` downsampled buffer for 5-minute trends).
- `AlertRecord.isSimulated` is strictly typed as literal `true` to prevent any UI component from rendering an alert without simulation attribution.
- Any transition into Priority Tier 1, 2, or 3 sets `actualPwmLeft = 0` and `actualPwmRight = 0` immediately on the current tick (zero ramp-down delay).

---

## 19. Motor Control and Safety Logic

### 19.1 Weight Normalization & Deadband Conditioning
1. **Net Weight:**
   $$W_{\text{net}} = \max(0,\; W_{\text{gross}} - W_{\text{tare}})$$
2. **Normalized Weight ($W_n$):**
   $$W_n = \text{clamp}\left(\frac{W_{\text{net}}}{W_{\max}},\; 0,\; 1\right), \quad W_{\max} = 20.0\text{ kg}$$
3. **Neutral Handle Detection:**
   $$\text{isNeutral} = \left(|F| \le F_{\text{deadband}}\right) \land \left(|S| \le S_{\text{deadband}}\right)$$
   If $|F| \le F_{\text{deadband}}$, effective force $F_{\text{eff}} = 0$. Otherwise, direction sign is extracted cleanly:
   $$\text{dir} = \begin{cases} +1 & F > F_{\text{deadband}} \text{ (Forward Push)} \\ -1 & F < -F_{\text{deadband}} \text{ (Backward Pull)} \\ 0 & |F| \le F_{\text{deadband}} \text{ (Neutral)} \end{cases}$$
   Effective magnitude: $|F_{\text{eff}}| = \max(0,\; |F| - F_{\text{deadband}})$ (or scaled linearly across active range $[0, F_{\max} - F_{\text{deadband}}]$; whichever convention is chosen must be documented in the UI formula inspector—recommended: subtract deadband so assist starts smoothly from `0` at deadband edge).

### 19.2 Weight-Aware Assistance Equation
Base PWM magnitude (always non-negative, independent of direction):
$$PWM_{\text{base}} = K_f \times |F_{\text{eff}}| \times (1 + \alpha \times W_n)$$

- **$F_{\text{eff}}$:** Effective handle force magnitude beyond deadband.
- **$W_n$:** Normalized backpack weight $\in [0, 1]$.
- **$K_f$:** Force sensitivity gain (default `1.5`, configurable `0.5–3.0`).
- **$\alpha$:** Weight compensation factor (default `0.8`, configurable `0.0–1.5`).

**Zero-Weight-Motion Guarantee:** When $F_{\text{eff}} = 0$ (handle neutral), $PWM_{\text{base}} = 0$ regardless of $W_n \in [0, 1]$.

### 19.3 Differential Steering Logic
Direction is applied separately from magnitude, and steering $S \in [-1.0, +1.0]$ modulates the left and right wheel commands:
- Let $S_{\text{eff}} = 0$ if $|S| \le S_{\text{deadband}}$, else $S$.
- **Case A — Forward or Reverse Motion ($\text{dir} \neq 0$):**
  - Left Turn ($S_{\text{eff}} < 0$): Left wheel slows relative to right wheel so trolley arcs left.
  - Right Turn ($S_{\text{eff}} > 0$): Right wheel slows relative to left wheel so trolley arcs right.
  - Differential mixing equations (with steering gain $K_s \in [0.2, 1.0]$, default `0.6`):
    $$L_{\text{raw}} = \text{dir} \times PWM_{\text{base}} \times \left(1 + K_s \times S_{\text{eff}}\right)$$
    $$R_{\text{raw}} = \text{dir} \times PWM_{\text{base}} \times \left(1 - K_s \times S_{\text{eff}}\right)$$
    *(Verification: When pushing forward $\text{dir} = +1$ and steering Right $S_{\text{eff}} = +0.5$ with $K_s = 0.6$: $L_{\text{raw}} = 1.3 \times PWM_{\text{base}}$, $R_{\text{raw}} = 0.7 \times PWM_{\text{base}}$ — left wheel spins faster than right wheel, turning the trolley right! When steering Left $S_{\text{eff}} = -0.5$: $L_{\text{raw}} = 0.7 \times PWM_{\text{base}}$, $R_{\text{raw}} = 1.3 \times PWM_{\text{base}}$ — right wheel spins faster, turning left!)*
- **Case B — Pure Steering Input with Zero Longitudinal Force ($\text{dir} = 0, |S_{\text{eff}}| > S_{\text{deadband}}$):**
  - Default safe behavior: Pivot assistance only if explicitly enabled, OR zero motion unless push/pull force is present. **Recommended Default:** Require non-zero push/pull OR use low-gain bounded pivot $PWM_{\text{pivot}} = K_f \times (|S_{\text{eff}}| \times 30) \times (1 + \alpha \times W_n)$ with opposite wheel signs ($L = +PWM_{\text{pivot}}, R = -PWM_{\text{pivot}}$ for right turn) only when explicitly toggled as `Allow In-Place Pivot`, otherwise $0$. Clearly document the chosen mode in the Motor Control Center.
- **Clamping:**
  $$PWM_{\text{target}, L} = \text{clamp}\left(L_{\text{raw}},\; -PWM_{\max},\; +PWM_{\max}\right)$$
  $$PWM_{\text{target}, R} = \text{clamp}\left(R_{\text{raw}},\; -PWM_{\max},\; +PWM_{\max}\right)$$

### 19.4 Acceleration & Deceleration Ramping (Slew-Rate Limiter)
During **Tier 4 (Decelerate to Neutral)** and **Tier 5 (Normal Assistance)**, actual motor commands approach target commands smoothly over timestep $\Delta t$:
$$\Delta_{\max} = R_{\text{slew}} \times \Delta t$$
$$PWM_{\text{actual}}(t) = PWM_{\text{actual}}(t - \Delta t) + \text{clamp}\left(PWM_{\text{target}} - PWM_{\text{actual}}(t - \Delta t),\; -\Delta_{\max},\; +\Delta_{\max}\right)$$

### 19.5 Mandatory 5-Tier Safety Priority Hierarchy

The Safety Arbiter evaluates conditions strictly in descending priority order every tick:

| Priority Tier | Condition | Motor Action | Ramping Behavior | Recovery Requirement |
| :--- | :--- | :--- | :--- | :--- |
| **1 (Highest)** | **Emergency Stop** (`eStopLatched === true`) | `PWM_L = 0, PWM_R = 0` | **Immediate hard zero** (bypass ramp) | Explicit manual **Reset E-Stop** click (and safe neutral check). |
| **2** | **Obstacle Detection** (`obstacleDistanceCm <= obstacleThresholdCm`) | `PWM_L = 0, PWM_R = 0` | **Immediate hard zero** (bypass ramp) | Obstacle clears above `threshold + hysteresis`. |
| **3** | **Sensor Fault** (Load Cell, Handle, or Obstacle sensor `!== 'OK'`) | `PWM_L = 0, PWM_R = 0` | **Immediate hard zero** (bypass ramp) | All critical sensors restored to `'OK'` health state. |
| **4** | **No User Input** (`handleNeutral === true` or simulated battery `0%`) | `targetPwm = 0` | Smooth ramp down to `0` | Valid non-neutral handle push/pull input. |
| **5 (Lowest)** | **Normal Motor Assistance** | `targetPwmLeft`, `targetPwmRight` per Section 19.2–19.3 | Smooth slew-rate ramp | Continuous safe conditions across Tiers 1–4. |

### 19.6 Differential Steering Numerical Verification Examples
*(Parameters: $K_f = 1.5$, $\alpha = 0.8$, $K_s = 0.6$, $F_{\text{deadband}} = 5$, $PWM_{\max} = 255$, $W_{\text{net}} = 10\text{ kg} \Rightarrow W_n = 0.5$)*

1. **Straight Forward Push ($F = +45$, $S = 0$):**
   - $F_{\text{eff}} = 40$, $PWM_{\text{base}} = 1.5 \times 40 \times (1 + 0.8 \times 0.5) = 60 \times 1.4 = 84.0$.
   - $PWM_{\text{target}, L} = +84$, $PWM_{\text{target}, R} = +84$.
2. **Forward Right Turn ($F = +45$, $S = +0.5$):**
   - $L_{\text{raw}} = +84 \times (1 + 0.6 \times 0.5) = +109.2 \rightarrow +109$.
   - $R_{\text{raw}} = +84 \times (1 - 0.6 \times 0.5) = +58.8 \rightarrow +59$.
   - Left wheel drives faster than right wheel; unit steers right.
3. **Reverse Left Turn ($F = -45$, $S = -0.5$):**
   - $\text{dir} = -1$, $L_{\text{raw}} = -84 \times (1 - 0.3) = -58.8 \rightarrow -59$.
   - $R_{\text{raw}} = -84 \times (1 + 0.3) = -109.2 \rightarrow -109$.
   - Both wheels reverse with right wheel reversing faster.

---

## 20. Testing and Validation Plan

> [!IMPORTANT]
> **Integrity Rule:** No test results are pre-filled as passing. Every test scenario below defines exact initial conditions, inputs, and expected mathematical/safety outcomes. The `Actual Simulation Result` and `PASS/FAIL Status` columns are intentionally marked as pending until executed inside the live Testing Laboratory of the implemented application.

### 20.1 Functional & Safety Test Matrix

| Test ID | Scenario | Initial Conditions | Input Values | Expected Result | Actual Simulation Result | PASS/FAIL Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Normal forward movement | E-Stop off; all sensors `OK`; obstacle `200 cm`; `W_net = 10 kg` (`Wn=0.5`); `Kf=1.5, alpha=0.8`; handle neutral (`PWM=0`). | Apply `handleForceN = +45`, `steeringInput = 0`; advance ticks to steady state. | Active tier = `5 (NORMAL_ASSISTANCE)`. `targetPwmLeft = +84`, `targetPwmRight = +84`; `actualPwm` ramps smoothly to `+84`; both wheels spin `FWD`. | `[Pending Execution]` | `NOT RUN` |
| **TC-02** | Reverse movement | E-Stop off; all sensors `OK`; obstacle `200 cm`; `W_net = 10 kg`; handle neutral. | Apply `handleForceN = -45`, `steeringInput = 0`; advance ticks to steady state. | Active tier = `5`. `targetPwmLeft = -84`, `targetPwmRight = -84`; `actualPwm` ramps smoothly to `-84`; both wheels spin `REV`. | `[Pending Execution]` | `NOT RUN` |
| **TC-03A** | Left steering (Forward arc) | E-Stop off; sensors `OK`; obstacle `200 cm`; `W_net = 10 kg`; `Ks = 0.6`. | Apply `handleForceN = +45`, `steeringInput = -0.5`; advance to steady state. | Left wheel slower than right wheel: `targetPwmLeft = +59`, `targetPwmRight = +109` (`PWM_R > PWM_L > 0`); trolley arcs left. | `[Pending Execution]` | `NOT RUN` |
| **TC-03B** | Right steering (Forward arc) | E-Stop off; sensors `OK`; obstacle `200 cm`; `W_net = 10 kg`; `Ks = 0.6`. | Apply `handleForceN = +45`, `steeringInput = +0.5`; advance to steady state. | Left wheel faster than right wheel: `targetPwmLeft = +109`, `targetPwmRight = +59` (`PWM_L > PWM_R > 0`); trolley arcs right. | `[Pending Execution]` | `NOT RUN` |
| **TC-04** | Different backpack weights | E-Stop off; sensors `OK`; obstacle `200 cm`; constant `handleForceN = +45`, `steering = 0`. | Step A: `W_net = 0 kg` (`Wn=0`). Step B: `W_net = 20 kg` (`Wn=1.0`). | Step A steady `PWM = +60`; Step B steady `PWM = +108` (`1.8x` increase matching `1 + 0.8 * 1.0`). | `[Pending Execution]` | `NOT RUN` |
| **TC-05** | Different handle-force levels | E-Stop off; sensors `OK`; obstacle `200 cm`; `W_net = 0 kg` (`Wn=0`), `Kf=1.5`. | Step A: `F = +25`. Step B: `F = +85`. Step C: `F = +100` with `Kf=3.5`. | Step A `PWM = +30`; Step B `PWM = +120`; Step C clamped strictly at `pwmMax = +255` (never exceeds max). | `[Pending Execution]` | `NOT RUN` |
| **TC-06** | Neutral handle release & Weight-only check | Part A: Active forward motion (`PWM = +84`). Part B: Neutral handle at `0 kg`. | Part A: Release handle (`F = 0, S = 0`). Part B: Increase `W_net` from `0 kg` to `20 kg` with `F = 0`. | Part A: Tier shifts to `4 (NO_USER_INPUT)`, `actualPwm` ramps down to `0`. Part B: `PWM` remains `0` throughout weight sweep. | `[Pending Execution]` | `NOT RUN` |
| **TC-07** | Obstacle detection | Active forward motion (`actualPwmLeft = +100`, `actualPwmRight = +100`), threshold `50 cm`. | Set `obstacleDistanceCm = 35 cm` (while `handleForceN` remains `+55`). | Immediate Tier `2 (OBSTACLE_DETECTED)` override within 1 tick; `actualPwmLeft = 0`, `actualPwmRight = 0` immediately without ramp delay. | `[Pending Execution]` | `NOT RUN` |
| **TC-08** | Emergency stop (trigger, latch, reset) | Active forward motion (`actualPwm = +100`). | 1. Trigger E-Stop. 2. Apply `F = +100`. 3. Trigger **Reset E-Stop** (handle neutral). | 1. Tier `1 (EMERGENCY_STOP)`, `PWM = 0` immediately. 2. Remains `0` while latched despite `F = +100`. 3. Resumes readiness only after manual reset. | `[Pending Execution]` | `NOT RUN` |
| **TC-09** | Sensor disconnection | Active forward motion (`actualPwm = +84`), all sensors `OK`. | Inject `loadCell = 'DISCONNECTED'` (repeat for `handleForce` and `obstacleSensor`). | Immediate Tier `3 (SENSOR_FAULT)` shutdown (`PWM_L = 0, PWM_R = 0`); fault logged in Alert History until sensor restored to `OK`. | `[Pending Execution]` | `NOT RUN` |
| **TC-10** | Fall event with BLE nearby | Normal upright state; `bleConnected = true`, `bleDistanceM = 1.2 m`. | Inject MPU6050 impact `3.2 g` + tilt `75°` (`fallConfirmSeconds = 10 s`); test (a) cancel at `5 s` and (b) let expire. | Enters `FALL_SUSPECTED`; (a) User cancel resets to `NORMAL`; (b) Timeout sets `FALL_CONFIRMED`, logs `DISPATCHED_SIMULATED` with `BLE_NEARBY` tag + simulated GPS. | `[Pending Execution]` | `NOT RUN` |
| **TC-11** | Fall event with BLE absent | Normal upright state; `bleConnected = false`, `bleDistanceM = 15 m`. | Inject MPU6050 impact `3.2 g` + tilt `75°`; allow confirmation timer to expire. | Enters `FALL_SUSPECTED` -> `FALL_CONFIRMED`; logs high-severity simulated SMS alert tagged `BLE_ABSENT` + simulated GPS coordinates. | `[Pending Execution]` | `NOT RUN` |
| **TC-12** | Abandonment detection & return cancel | `bleConnected = true`, `bleDistanceM = 1.0 m`, threshold `5.0 m`, delay `10 s`. | Step A: Set `bleDistanceM = 8.0 m` for `5 s`, then return to `2.0 m`. Step B: Set `8.0 m` for `11 s`. | Step A: Enters `SEPARATION_WARNING`, then auto-cancels to `SECURE` (`CANCELLED` logged). Step B: Escalates to `ABANDONED_CONFIRMED` + simulated alert. | `[Pending Execution]` | `NOT RUN` |
| **TC-13** | Emergency alert simulation & disclaimer | Alert history cleared; simulated GPS set to preset coordinates. | Trigger any confirmed Fall or Abandonment alert. | `smsStatus` transitions to `DISPATCHED_SIMULATED`; Alert History displays simulated SMS text, GPS coords, and explicit `NO REAL SMS/GPS` flag; zero network calls made. | `[Pending Execution]` | `NOT RUN` |

---

## 21. Risks and Mitigation

| Risk ID | Risk Description | Likelihood | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- | :--- |
| **R-01** | **Misinterpretation of Simulation as Real Hardware:** Evaluators or users mistake simulated telemetry/alerts for physical ESP32/GSM/GPS output. | Medium | High | Enforce persistent `SIMULATION MODE` badges, explicit `isSimulated` disclaimers on every alert/battery/sensor panel, and clear scope tables. |
| **R-02** | **WebGL / 3D Canvas Crashes on Low-End Laptops:** Three.js context loss could break the 3D Model screen during live judging. | Medium | Medium | Wrap `<Canvas>` in a React Error Boundary and provide a seamless **2D Top-Down Engineering Schematic** toggle that runs natively in SVG. |
| **R-03** | **UI-Engine Desynchronization:** Different screens displaying conflicting PWM or safety states. | Low | High | Keep all control/safety math in pure TS modules driven by a single central store; forbid component-local duplicate math. |
| **R-04** | **Oscillation Near Deadband / Obstacle Threshold:** Rapid toggling between moving and stopped near `50 cm` or `F_deadband`. | Medium | Medium | Implement explicit obstacle clear hysteresis (`+5 cm`) and force deadband (`±5` units). |
| **R-05** | **Uncontrolled Performance Degradation Over Long Sessions:** Unbounded telemetry arrays slowing browser charts. | Medium | Low | Cap telemetry history via fixed-size circular ring buffer (`300` points) and throttle Recharts re-renders appropriately. |

---

## 22. Development Roadmap

| Phase | Milestone | Key Deliverables |
| :--- | :--- | :--- |
| **Phase 1: Core Engine & State** | Pure TS Physics, Control & Safety Engine | `sensorValidator.ts`, `safetyArbiter.ts`, `motorController.ts`, `safetyMonitors.ts`, central store, unit tests for all math & 5-tier priorities. |
| **Phase 2: Shell & Primary Telemetry** | Industrial UI & Overview / Sensor / Motor Screens | Dark charcoal + blue/cyan design system, persistent E-Stop header, Screens 1, 3, and 4 with Recharts telemetry. |
| **Phase 3: 3D/2D Kinematics & Safety** | Visual Model & Safety Monitoring Center | Screen 2 (Three.js/R3F 3D trolley + 2D SVG schematic) and Screen 5 (Fall, BLE Abandonment, Simulated SMS/GPS Alert History). |
| **Phase 4: Test Lab & Architecture** | Automated Verification & Docs Screens | Screen 6 (`testRunner.ts` executing `TC-01`..`TC-13` live), Screen 7 (Interactive Architecture), Screen 8 (About AirWalk). |
| **Phase 5: QA, Accessibility & Demo Polish** | Audit & Judge Readiness | Responsive breakpoints, keyboard accessibility, WebGL fallback testing, full `Run All Tests` audit. |

---

## 23. Hackathon Demonstration Plan

A structured **3-Minute Live Evaluation Script** (using only the browser simulation—zero hardware setup required):

1. **0:00–0:35 — Problem & Transparency Framing (`About` / `Overview`):** Explain the heavy-backpack problem, state clearly that AirWalk is a software engineering simulation of a proposed hardware architecture, and highlight the persistent E-Stop bar.
2. **0:35–1:25 — Weight-Aware Control & Differential Steering (`3D/2D Model` + `Motor Control`):** Set handle force to `+45` at `0 kg`, observe baseline PWM (`+60`). Increase backpack weight to `20 kg`, show PWM automatically rising to `+108` without changing handle effort. Sweep steering left/right to show differential wheel speeds, then click **Release Handle** to prove zero-force stop and weight-only safety.
3. **1:25–2:15 — 5-Tier Safety Overrides (`3D/2D Model` + `Safety Center`):** Drive forward, drag obstacle inside `50 cm` (Tier 2 instant stop). Clear obstacle, resume motion, hit **EMERGENCY STOP** (Tier 1 latch + manual reset). Disconnect virtual HX711 load cell (Tier 3 fault shutdown).
4. **2:15–2:45 — Fall & Abandonment Safety (`Safety Center`):** Trigger MPU6050 Fall with BLE absent to show confirmation countdown and simulated SMS/GPS alert log (explicitly noting simulated status).
5. **2:45–3:00 — Automated Verification (`Testing Laboratory`):** Click **Run All Tests** to execute all 13+ scenarios live against the engine and show live `PASS/FAIL` telemetry.

---

## 24. Future Enhancements

*(Strictly post-simulation physical hardware and advanced software roadmap — out of scope for v1.0 deliverable)*

1. **Physical Hardware Prototyping:** Fabricate aluminum/carbon-fiber convertible backpack-trolley chassis with ESP32 PCB, dual brushed/BLDC hub motors with quadrature encoders, strain-gauge handle, HX711 base load cells, and VL53L0X ToF array.
2. **WebSerial / BLE Telemetry Bridge:** Optional future mode allowing the browser dashboard to switch from `Simulated Source` to `Live ESP32 Serial/BLE Stream` for hardware-in-the-loop (HIL) debugging.
3. **Incline / Slope Compensation:** Use MPU6050 pitch angle during normal motion to dynamically add hill-climb assist and regenerative/electronic braking on descents.
4. **Closed-Loop Velocity PID:** Upgrade open-loop PWM command mapping to encoder-feedback RPM control so target speed remains consistent across carpet, tile, and asphalt.
5. **Companion Mobile App:** Native iOS/Android BLE companion app for real proximity bonding, push notifications, and real cellular emergency escalation.

---

## 25. Final Success Criteria

The AirWalk Interactive Software Simulation PRD is considered successfully implemented when:

1. **Complete Screen Coverage:** All 8 required screens are implemented, navigable, responsive, and styled in a cohesive dark industrial charcoal/blue/cyan interface.
2. **Mathematical & Priority Fidelity:** The motor control equation $PWM = K_f \times |F| \times (1 + \alpha \times W_n)$, separate direction logic, differential steering, slew-rate ramping, and the exact 5-tier Safety Priority hierarchy operate deterministically in real time.
3. **Zero-Hardware & Zero-API Operation:** The application runs offline in a standard browser with no physical hardware, backend servers, or API keys.
4. **Strict Simulation Honesty:** Every simulated sensor, battery metric, GPS coordinate, SMS log, and test execution result is transparently labeled as simulated, and zero test outcomes are hardcoded or fabricated.
5. **End-to-End Verification:** Executing all scenarios (`TC-01` through `TC-13`) in the Testing Laboratory produces verifiable, reproducible engine outputs ready for inspection by hackathon judges and technical evaluators.
