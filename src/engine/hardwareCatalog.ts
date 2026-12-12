import type { HardwareComponentId } from './types';

export interface HardwareComponentSpec {
  id: HardwareComponentId;
  name: string;
  shortName: string;
  category: 'Controller' | 'Sensor' | 'Actuator & Power' | 'Safety & Comms';
  imagePath: string;
  whatItIs: string;
  inAirWalk: string;
  mainPurpose: string;
  whyAirWalkNeedsIt: string;
  howItWorks: string;
  inputReceived: string;
  outputProduced: string;
  esp32Connection: string;
  physicalPosition: string;
  requiresExplodedView: boolean;
  /** Local 3D position [x, y, z] matching the AirWalk reference model */
  position3D: [number, number, number];
  /** Offset added when Exploded View is enabled */
  explodeOffset3D: [number, number, number];
  /** Ideal camera position [x, y, z] when focusing on this component */
  focusCameraPos: [number, number, number];
  dataFlowLabel: string;
}

export const HARDWARE_CATALOG: HardwareComponentSpec[] = [
  {
    id: 'esp32',
    name: 'ESP32 Microcontroller',
    shortName: 'ESP32',
    category: 'Controller',
    imagePath: '/images/components/esp32.jpg',
    whatItIs: 'Dual-core Wi-Fi and Bluetooth microcontroller board.',
    inAirWalk: 'Reads all sensors and computes motor PWM and safety cutoffs in real time.',
    mainPurpose:
      'Main dual-core controller that processes all sensor inputs and governs motor assistance and safety overrides.',
    whyAirWalkNeedsIt:
      'Coordinates real-time load compensation, differential motor PWM, BLE proximity, and safety arbitration in one low-cost MCU.',
    howItWorks:
      'Executes a deterministic 20 Hz control loop reading weight, force, IMU, and obstacle sensors while enforcing the 5-tier safety hierarchy.',
    inputReceived:
      'Digital HX711 weight counts, ADC handle force, I2C MPU6050 vectors, ToF distance, BLE RSSI, E-Stop interrupt.',
    outputProduced:
      'Left/Right PWM + DIR signals, I2C OLED display frames, simulated GSM/GPS alert triggers.',
    esp32Connection: 'Central Hub (GPIO, I2C, ADC, PWM, UART, Built-in BLE)',
    physicalPosition: 'Upper-rear internal electronics bay behind OLED & spine.',
    requiresExplodedView: true,
    position3D: [0, 0.64, -0.02],
    explodeOffset3D: [0, 0.22, -0.35],
    focusCameraPos: [1.0, 1.0, 1.4],
    dataFlowLabel: 'Sensors → ESP32 Arbitrator → Motors & OLED',
  },
  {
    id: 'loadcell',
    name: 'Strain-Gauge Load Cell',
    shortName: 'Load Cell',
    category: 'Sensor',
    imagePath: '/images/components/loadcell.jpg',
    whatItIs: 'Precision metal bar transducer that measures vertical weight force.',
    inAirWalk: 'Measures backpack payload (0–20 kg) so heavy loads receive stronger motor assist.',
    mainPurpose: 'Measures the physical payload weight inside the backpack (0–20 kg).',
    whyAirWalkNeedsIt:
      'Enables weight-aware motor assistance so heavy loads feel just as light to push as empty loads.',
    howItWorks:
      'Internal strain gauges deform under vertical backpack load, changing resistance in a Wheatstone bridge circuit.',
    inputReceived: 'Vertical gravitational load (0–20 kg) on chassis baseplate.',
    outputProduced: 'Differential millivolt bridge voltage proportional to mass.',
    esp32Connection: 'Wired to HX711 Amplifier (E+, E-, A+, A-)',
    physicalPosition: 'Integrated inside the molded bottom chassis baseplate.',
    requiresExplodedView: true,
    position3D: [0, 0.11, 0.02],
    explodeOffset3D: [0, -0.22, 0.2],
    focusCameraPos: [1.1, 0.35, 1.3],
    dataFlowLabel: 'Load Cell (mV) → HX711 → ESP32 Weight Wn',
  },
  {
    id: 'hx711',
    name: 'HX711 24-Bit ADC Amplifier',
    shortName: 'HX711',
    category: 'Sensor',
    imagePath: '/images/components/hx711.jpg',
    whatItIs: '24-bit analog-to-digital signal amplifier designed for load cells.',
    inAirWalk: 'Amplifies tiny load-cell signals into clean digital weight values for the ESP32.',
    mainPurpose:
      'Amplifies micro-volt load-cell signals and converts them into 24-bit digital counts for the ESP32.',
    whyAirWalkNeedsIt:
      'Raw strain-gauge signals are too small for standard microcontroller ADCs to read accurately.',
    howItWorks:
      'Applies 128x programmable gain amplification and sigma-delta ADC conversion clocked out serially.',
    inputReceived: 'Differential mV analog signal from Load Cell bridge.',
    outputProduced: '24-bit signed digital weight word.',
    esp32Connection: '2-Wire Serial GPIOs (DOUT, SCK)',
    physicalPosition: 'Lower electronics shelf directly above the base load cell.',
    requiresExplodedView: true,
    position3D: [-0.14, 0.18, 0.03],
    explodeOffset3D: [-0.38, -0.1, 0.25],
    focusCameraPos: [-1.1, 0.45, 1.2],
    dataFlowLabel: 'Load Cell → HX711 (DOUT/SCK) → ESP32',
  },
  {
    id: 'force',
    name: 'Handle Force & Steering Sensor',
    shortName: 'Force Sensor',
    category: 'Sensor',
    imagePath: '/images/components/force.jpg',
    whatItIs: 'Force-sensitive resistor and strain pad mounted inside the handle grip.',
    inAirWalk: 'Detects user push, pull, and turn intent so motors only run when you move the handle.',
    mainPurpose:
      'Detects the user’s forward push, backward pull, left/right steering intent, and neutral release.',
    whyAirWalkNeedsIt:
      'Guarantees human-in-the-loop control—weight alone must never move the backpack without handle force.',
    howItWorks:
      'Bidirectional force/strain elements inside the silver telescopic handle grip measure push/pull and lateral steering torque.',
    inputReceived: 'Manual hand push (+F), pull (-F), and steering torque (S).',
    outputProduced: 'Signed analog force and steering signals.',
    esp32Connection: 'ESP32 Analog ADC Channels + Deadband Filter',
    physicalPosition: 'Integrated inside the upper silver retractable trolley handle grip.',
    requiresExplodedView: false,
    position3D: [0, 1.25, -0.13],
    explodeOffset3D: [0, 0.3, -0.18],
    focusCameraPos: [0.95, 1.45, 1.15],
    dataFlowLabel: 'Handle Force (F, S) → ESP32 → Differential PWM',
  },
  {
    id: 'mpu6050',
    name: 'MPU6050 6-Axis IMU',
    shortName: 'MPU6050',
    category: 'Sensor',
    imagePath: '/images/components/mpu6050.jpg',
    whatItIs: '6-axis accelerometer and gyroscope motion-tracking chip.',
    inAirWalk: 'Detects sudden impact and sharp tilt angles to trigger sudden bag fall alerts.',
    mainPurpose:
      'Detects 3-axis acceleration, chassis tilt angle, and sudden fall/impact events.',
    whyAirWalkNeedsIt:
      'Identifies possible user or backpack falls so an emergency confirmation countdown can start.',
    howItWorks:
      'MEMS accelerometer and gyroscope sample linear g-forces and orientation continuously over I2C.',
    inputReceived: '3-axis physical acceleration (g) and angular velocity.',
    outputProduced: 'Digital 16-bit accel/gyro telemetry vectors.',
    esp32Connection: 'I2C Bus (SDA, SCL)',
    physicalPosition: 'Mounted rigidly on central spine frame near center of mass.',
    requiresExplodedView: true,
    position3D: [0.14, 0.52, 0.0],
    explodeOffset3D: [0.38, 0.08, -0.2],
    focusCameraPos: [1.1, 0.75, -1.2],
    dataFlowLabel: 'MPU6050 (I2C) → ESP32 Fall Classifier',
  },
  {
    id: 'motors',
    name: 'Dual DC Geared Motors',
    shortName: 'DC Motors',
    category: 'Actuator & Power',
    imagePath: '/images/components/motors.jpg',
    whatItIs: 'High-torque geared electric motors attached to the rear wheel axles.',
    inAirWalk: 'Drive the left and right wheels independently for forward assist and curved turns.',
    mainPurpose:
      'Provide left and right rear-wheel assistive propulsion and differential steering.',
    whyAirWalkNeedsIt:
      'Supplies physical tractive torque so carrying up to 20 kg feels effortless on ramps and walkways.',
    howItWorks:
      'High-torque geared DC motors receive independent PWM duty cycles and direction polarity from the driver.',
    inputReceived: 'Modulated DC drive voltage & polarity from Motor Driver.',
    outputProduced: 'Independent Left & Right wheel rotation (simulated RPM/velocity).',
    esp32Connection: 'Driven via Dual H-Bridge Motor Driver',
    physicalPosition: 'Inboard of the left and right recessed rear wheel housings.',
    requiresExplodedView: false,
    position3D: [0.23, 0.14, -0.09],
    explodeOffset3D: [0.35, -0.04, 0],
    focusCameraPos: [1.45, 0.35, 0.8],
    dataFlowLabel: 'Motor Driver → Left & Right DC Motors → Wheels',
  },
  {
    id: 'driver',
    name: 'Dual H-Bridge Motor Driver',
    shortName: 'Motor Driver',
    category: 'Actuator & Power',
    imagePath: '/images/components/driver.png',
    whatItIs: 'High-current power switching module (H-bridge) for DC motors.',
    inAirWalk: 'Safely converts ESP32 PWM and direction signals into variable wheel power.',
    mainPurpose:
      'Controls speed (PWM) and direction (FWD/REV) of both DC geared motors safely.',
    whyAirWalkNeedsIt:
      'ESP32 logic pins output 3.3V at milliamps and cannot power high-current geared motors directly.',
    howItWorks:
      'Switches high-current battery rails through MOSFET H-bridges and drops output to zero when EN is disabled.',
    inputReceived: 'ESP32 PWM_L, PWM_R, DIR_L, DIR_R, Enable (EN), Battery Power.',
    outputProduced: 'Dual high-current variable-duty motor drive channels.',
    esp32Connection: 'PWM + DIR + Hardware EN GPIOs',
    physicalPosition: 'Lower ventilated rear power compartment above axle.',
    requiresExplodedView: true,
    position3D: [0, 0.24, -0.08],
    explodeOffset3D: [0, -0.1, -0.4],
    focusCameraPos: [-1.1, 0.5, -1.2],
    dataFlowLabel: 'ESP32 PWM/DIR → Motor Driver → L/R Motors',
  },
  {
    id: 'battery',
    name: 'Rechargeable Li-Ion Battery Pack',
    shortName: 'Battery',
    category: 'Actuator & Power',
    imagePath: '/images/components/battery.jpg',
    whatItIs: 'Portable rechargeable Lithium-ion battery pack with power protection.',
    inAirWalk: 'Supplies mobile power for the dual motors, ESP32 controller, and onboard sensors.',
    mainPurpose: 'Supplies portable electrical power to motors, ESP32, and all sensors.',
    whyAirWalkNeedsIt:
      'Untethers the smart backpack-trolley for daily campus and transit use.',
    howItWorks:
      'Feeds high-current bus to the Motor Driver and stepped-down regulated 5V/3.3V power to logic modules.',
    inputReceived: 'Charging input (future hardware); simulated SoC in current app.',
    outputProduced: 'Simulated DC bus voltage (~21.0–25.2V est.) & SoC telemetry.',
    esp32Connection: 'Power Bus + Voltage Divider ADC Sense',
    physicalPosition: 'Protected lower-center pocket for low center of gravity.',
    requiresExplodedView: true,
    position3D: [0, 0.24, 0.06],
    explodeOffset3D: [0, -0.12, 0.4],
    focusCameraPos: [1.0, 0.45, 1.2],
    dataFlowLabel: 'Battery → Driver & Regulator → ESP32 SoC Sense',
  },
  {
    id: 'tof',
    name: 'Ultrasonic / ToF Obstacle Sensor',
    shortName: 'Obstacle Sensor',
    category: 'Sensor',
    imagePath: '/images/components/tof.jpg',
    whatItIs: 'Non-contact distance sensor using ultrasonic waves or infrared light.',
    inAirWalk: 'Measures clearance ahead of the bag and halts motors before hitting obstacles.',
    mainPurpose:
      'Measures distance to obstacles directly ahead of the rolling trolley.',
    whyAirWalkNeedsIt:
      'Prevents assisted wheels from pushing the bag into curbs, stairs, walls, or pedestrians.',
    howItWorks:
      'Transmits acoustic/IR pulses from the front baseplate sensor window and calculates clearance range.',
    inputReceived: 'Reflected ultrasonic wave or infrared Time-of-Flight return.',
    outputProduced: 'Forward clearance distance (0–400 cm).',
    esp32Connection: 'GPIO Trig/Echo or I2C Bus',
    physicalPosition: 'Recessed center-front bezel on the molded bottom chassis baseplate.',
    requiresExplodedView: false,
    position3D: [0, 0.065, 0.2],
    explodeOffset3D: [0, -0.05, 0.35],
    focusCameraPos: [0.65, 0.3, 1.35],
    dataFlowLabel: 'Obstacle Sensor → ESP32 → Tier-2 Safety Stop',
  },
  {
    id: 'oled',
    name: 'OLED Status Display',
    shortName: 'OLED Display',
    category: 'Safety & Comms',
    imagePath: '/images/components/oled.jpg',
    whatItIs: 'High-contrast 0.96-inch I2C graphic OLED screen module.',
    inAirWalk: 'Displays live weight, mode, direction, motor %, and safety warnings on the front panel.',
    mainPurpose:
      'Displays live backpack weight, mode, direction, motor %, and safety warnings directly on the front panel.',
    whyAirWalkNeedsIt:
      'Gives the user immediate at-a-glance system status without opening a smartphone app.',
    howItWorks:
      'ESP32 pushes live telemetry text buffers over I2C to render crisp high-contrast readouts.',
    inputReceived: 'I2C display buffer from ESP32.',
    outputProduced: 'Live visual readout (Weight, Mode, Direction, L/R %, Status).',
    esp32Connection: 'I2C Bus (SDA, SCL)',
    physicalPosition: 'Centered in the upper-front molded bezel panel.',
    requiresExplodedView: false,
    position3D: [0, 0.69, 0.195],
    explodeOffset3D: [0, 0.18, 0.45],
    focusCameraPos: [0, 0.72, 1.35],
    dataFlowLabel: 'ESP32 → I2C → Live Front OLED Screen',
  },
  {
    id: 'ble',
    name: 'BLE Proximity Capability',
    shortName: 'BLE Module',
    category: 'Safety & Comms',
    imagePath: '/images/components/ble.jpg',
    whatItIs: 'Bluetooth Low Energy wireless transceiver integrated with the controller.',
    inAirWalk: 'Monitors distance to the BLE safety tag to detect bag separation, kidnapping, or unattended falls.',
    mainPurpose:
      'Monitors wireless proximity to the paired BLE safety tag.',
    whyAirWalkNeedsIt:
      'Detects sustained unattended separation (abandonment) and contextualizes fall alerts.',
    howItWorks:
      'Tracks BLE connection heartbeat and RSSI signal attenuation to estimate BLE tag distance.',
    inputReceived: 'Paired BLE safety tag beacon / RSSI packets.',
    outputProduced: 'Connected flag & estimated separation distance (m).',
    esp32Connection: 'Integrated ESP32 2.4 GHz BLE Radio',
    physicalPosition: 'Upper ESP32 PCB antenna zone (unshielded top spine).',
    requiresExplodedView: true,
    position3D: [0.12, 0.76, -0.01],
    explodeOffset3D: [0.3, 0.25, -0.35],
    focusCameraPos: [1.0, 1.1, -1.2],
    dataFlowLabel: 'Phone BLE → ESP32 → Abandonment Watchdog',
  },
  {
    id: 'gsm',
    name: 'GSM Cellular Module (Simulated)',
    shortName: 'GSM Module',
    category: 'Safety & Comms',
    imagePath: '/images/components/gsm.jpg',
    whatItIs: 'Cellular modem module used for sending SMS alerts over mobile networks.',
    inAirWalk: 'Intended to send emergency SMS alerts on confirmed falls or abandonment (simulated here).',
    mainPurpose:
      'Intended for dispatching emergency SMS alerts when fall or abandonment is confirmed.',
    whyAirWalkNeedsIt:
      'Ensures emergency alerts can reach contacts even without local Wi-Fi (simulated only in browser).',
    howItWorks:
      'ESP32 sends AT SMS commands over UART; browser app simulates status and clearly marks no real SMS is sent.',
    inputReceived: 'UART AT command + alert payload + GPS coordinates.',
    outputProduced: 'Simulated SMS status (IDLE / COUNTDOWN / DISPATCHED_SIMULATED).',
    esp32Connection: 'UART (TX, RX)',
    physicalPosition: 'Upper-right internal communications bay.',
    requiresExplodedView: true,
    position3D: [0.18, 0.62, 0.02],
    explodeOffset3D: [0.42, 0.12, 0.22],
    focusCameraPos: [1.2, 0.9, 1.0],
    dataFlowLabel: 'ESP32 Alert → UART → Simulated GSM SMS Log',
  },
  {
    id: 'gps',
    name: 'GPS Receiver Module (Simulated)',
    shortName: 'GPS Module',
    category: 'Safety & Comms',
    imagePath: '/images/components/gps.jpg',
    whatItIs: 'Satellite positioning module that outputs latitude and longitude coordinates.',
    inAirWalk: 'Intended to attach location coordinates to emergency alerts (simulated here).',
    mainPurpose:
      'Intended to provide location coordinates during confirmed emergency alerts.',
    whyAirWalkNeedsIt:
      'Allows fall or abandonment alerts to include actionable location context (simulated presets in browser).',
    howItWorks:
      'Ceramic patch antenna receives satellite timing; ESP32 parses NMEA coordinates over UART.',
    inputReceived: 'Simulated satellite coordinate presets in software engine.',
    outputProduced: 'Latitude / Longitude coordinates attached to simulated alerts.',
    esp32Connection: 'UART (TX, RX)',
    physicalPosition: 'Top crown pocket facing skyward for signal reception.',
    requiresExplodedView: true,
    position3D: [0, 0.87, -0.02],
    explodeOffset3D: [0, 0.35, 0.1],
    focusCameraPos: [0.85, 1.35, 1.05],
    dataFlowLabel: 'Simulated GPS → ESP32 → Alert Coordinate Tag',
  },
  {
    id: 'estop',
    name: 'Emergency Stop Button',
    shortName: 'E-Stop Button',
    category: 'Safety & Comms',
    imagePath: '/images/components/estop.jpg',
    whatItIs: 'Latching red mushroom push-button switch for instant hardware cutoff.',
    inAirWalk: 'Immediately cuts both motors to 0% above all software controls until manually reset.',
    mainPurpose:
      'Immediately cuts off all motor power and latches a safe stopped state.',
    whyAirWalkNeedsIt:
      'Provides an unmistakable Priority-1 human safety override directly on the front panel.',
    howItWorks:
      'Pressing the red mushroom button with yellow safety collar drives PWM to 0 instantly until manual reset.',
    inputReceived: 'Direct operator press (3D front button, UI bar, or Shift+E).',
    outputProduced: 'Latched Tier-1 EMERGENCY_STOP cutoff state.',
    esp32Connection: 'Interrupt GPIO + Motor Driver EN Cutoff',
    physicalPosition: 'Centered directly beneath the OLED display and above the lower AirWalk pocket.',
    requiresExplodedView: false,
    position3D: [0, 0.515, 0.21],
    explodeOffset3D: [0, 0.12, 0.45],
    focusCameraPos: [0, 0.56, 1.25],
    dataFlowLabel: 'E-Stop Press → Tier-1 Hard Cutoff → Motors OFF',
  },
];
