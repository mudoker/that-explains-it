import type { MachineDefinition } from "@/types/machine"

export const MACHINES: MachineDefinition[] = [
  {
    id: "turbofan",
    name: "GE9X High-Bypass Turbofan",
    shortName: "Turbofan Engine",
    category: "Aerospace",
    tagline: "Commercial aviation twin-spool axial-flow turbofan with 10:1 bypass ratio.",
    description:
      "The world's largest commercial aircraft engine. Driven by the Brayton thermodynamic cycle, featuring 16 carbon-fiber fan blades, an 11-stage high-pressure compressor, and ceramic matrix composite (CMC) combustor liners operating at 1,750 K.",
    dimensions: {
      length: "4.9 m",
      diameter: "3.44 m",
      weight: "18,200 kg",
      scale: "1:1 Real Scale",
    },
    operatingPoint: "Take-off rating at N1 100%, OPR 42, TIT 1,750 K, 338 kN static thrust",
    breakScenario: {
      title: "Fan Blade Off (FBO) Imbalance",
      consequence: "Sudden release of titanium blade root produces 450 kN rotor eccentricity force.",
      solverImpact: "Vibration telemetry spikes, containment ring absorbs ballistic debris, fuel cutoff engaged.",
    },
    heroMetric: {
      label: "Thrust Output",
      unit: "kN",
      max: 400,
      initial: 338,
      compute: (inputs, isBroken) => {
        const throttle = (inputs["throttle"] ?? 85) / 100
        if (isBroken) {
          return {
            value: 0,
            formatted: "0.0",
            state: "Containment Engaged",
            subText: "Rotor decoupled • Fire loop triggered • Imbalance 450 kN",
            isWarning: true,
          }
        }
        const thrust = 338 * Math.pow(throttle, 2.2)
        const n1 = Math.round(throttle * 2700)
        const t4 = Math.round(800 + throttle * 950)
        return {
          value: thrust,
          formatted: thrust.toFixed(1),
          state: throttle > 0.9 ? "Take-off Rating" : throttle > 0.5 ? "Climb Thrust" : "Ground Idle",
          subText: `N1: ${n1} RPM • Turbine TIT: ${t4} K • Mass Flow: ${(throttle * 1250).toFixed(0)} kg/s`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Brayton Thermal Efficiency",
        formula: "eta_th = 1 - (1 / (r_p)^((gamma - 1) / gamma))",
        description: "Pressure ratio exponent determines baseline cycle thermodynamic boundary efficiency.",
      },
      {
        name: "Gross Momentum Thrust",
        formula: "F_gross = m_core * v_core + m_bypass * v_bypass + (P_exit - P_amb) * A_exit",
        description: "Sum of cold bypass momentum and hot core expansion stream thrust.",
      },
      {
        name: "High Pressure Compressor Pressure Ratio",
        formula: "OPR = Pi_fan * Pi_LPC * Pi_HPC = 42:1",
        description: "Total overall compression ratio across 16 stages of blisks and stators.",
      },
    ],
    parts: [
      { id: "fan-rotor", name: "Composite Fan Blades (16x)", material: "Carbon Fiber / Titanium Leading Edge", count: 16, role: "Bypass Compression", massKg: 320 },
      { id: "hpc-spool", name: "High-Pressure Compressor", material: "Titanium Alloy Ti-6Al-4V", count: 11, role: "Core Compression", massKg: 1250 },
      { id: "combustor", name: "TAPS III Lean Combustor", material: "Ceramic Matrix Composite (CMC)", count: 1, role: "Fuel-Air Deflagration", massKg: 410 },
      { id: "hpt-nozzle", name: "Single-Crystal High Pressure Turbine", material: "Nickel Inconel 718 Single Crystal", count: 2, role: "High-Spool Expansion", massKg: 680 },
      { id: "lpt-shaft", name: "Low-Pressure Concentric Shaft", material: "Vacuum Arc Remelt Maraging Steel", count: 1, role: "Fan Drive Torque Transmission", massKg: 890 },
      { id: "containment", name: "Fan Casing Containment Ring", material: "Kevlar Wrapped Aramid Composite", count: 1, role: "Ballistic Shroud", massKg: 1640 },
    ],
    inputs: [
      { id: "throttle", label: "Engine Throttle", min: 5, max: 100, defaultVal: 85, unit: "%", step: 1 },
      { id: "bypass", label: "Bypass Ratio", min: 8, max: 14, defaultVal: 10, unit: ":1", step: 0.5 },
    ],
    colorAccent: "text-amber-500",
  },
  {
    id: "tourbillon",
    name: "Flying Tourbillon Chronometer",
    shortName: "Tourbillon Escapement",
    category: "Horology",
    tagline: "Single-axis gravitational compensation carriage revolving at 1 revolution per minute.",
    description:
      "An horological complication invented by Abraham-Louis Breguet. The balance wheel, hairspring, and escapement cage rotate continuously through 360 degrees, nullifying gravitational positional errors across horizontal and vertical orientations.",
    dimensions: {
      length: "14.2 mm",
      diameter: "13.6 mm",
      height: "4.8 mm",
      weight: "0.45 g",
      scale: "10:1 Magnified",
    },
    operatingPoint: "Frequency 3.0 Hz (21,600 vph), Amplitude 285 deg, 1 RPM carriage period",
    breakScenario: {
      title: "Hairspring Magnetization & Shaking Shock",
      consequence: "Coils stick under electromagnetic stray fields; effective active spring length drops 30%.",
      solverImpact: "Frequency leaps to 32,000 vph, rate gains +25 minutes/day, balance amplitude dampens.",
    },
    heroMetric: {
      label: "Oscillator Rate",
      unit: "vph",
      max: 36000,
      initial: 21600,
      compute: (inputs, isBroken) => {
        const drive = (inputs["drive"] ?? 100) / 100
        if (isBroken) {
          return {
            value: 31200,
            formatted: "31,200",
            state: "Isochronism Failure",
            subText: "Magnetized coils • Amplitude 145 deg • Positional delta +1,480 s/d",
            isWarning: true,
          }
        }
        const rate = Math.round(21600 * Math.sqrt(drive))
        const amp = Math.round(220 + drive * 75)
        return {
          value: rate,
          formatted: rate.toLocaleString(),
          state: drive >= 0.9 ? "Chronometer Certified" : "Depleted Reserve",
          subText: `Carriage: 1.00 RPM • Balance Amplitude: ${amp}° • Lift Angle: 52°`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Oscillation Period (Euler-Bernoulli)",
        formula: "T = 2 * pi * sqrt(I_balance / K_hairspring)",
        description: "Rotational inertia of balance rim divided by spring angular restoring torque rate.",
      },
      {
        name: "Escapement Impulse Transfer",
        formula: "Delta_E = 0.5 * J_cage * (omega_max^2 - omega_min^2) + E_loss",
        description: "Kinetic energy injection per pallet stone disengagement cycle.",
      },
    ],
    parts: [
      { id: "cage", name: "Titanium Flying Cage", material: "Grade 5 Polished Titanium", count: 1, role: "1 RPM Revolving Carriage", massKg: 0.00018 },
      { id: "balance", name: "Glucydur Variable Inertia Wheel", material: "Beryllium Bronze Alloy", count: 1, role: "Resonant Oscillator", massKg: 0.00012 },
      { id: "hairspring", name: "Breguet Terminal Curve Spring", material: "Silinvar (Monocrystalline Silicon)", count: 1, role: "Elastic Restoring Torque", massKg: 0.00001 },
      { id: "escape-wheel", name: "Swiss Lever Escape Wheel", material: "Hardened Carbon Steel", count: 1, role: "Impulse Metering", massKg: 0.00004 },
      { id: "pallet-stones", name: "Synthetic Corundum Jewels", material: "Single-Crystal Ruby", count: 2, role: "Frictionless Locking", massKg: 0.00001 },
    ],
    inputs: [
      { id: "drive", label: "Mainspring Tension", min: 30, max: 100, defaultVal: 100, unit: "%", step: 1 },
      { id: "temp", label: "Ambient Temp", min: 0, max: 50, defaultVal: 22, unit: "°C", step: 1 },
    ],
    colorAccent: "text-rose-500",
  },
  {
    id: "lvad-pump",
    name: "HeartMate 3 Axial Blood Pump",
    shortName: "LVAD Blood Pump",
    category: "Biomedical",
    tagline: "Full magnetically levitated (Full MagLev) centrifugal-axial left ventricular assist device.",
    description:
      "A life-sustaining mechanical circulatory support pump implanted in congestive heart failure patients. Its rotor is levitated magnetically with wide blood flow paths to eliminate mechanical friction, prevent platelet shearing, and minimize hemolytic thrombosis.",
    dimensions: {
      length: "68 mm",
      diameter: "50 mm",
      weight: "200 g",
      scale: "3:1 Magnified",
    },
    operatingPoint: "Nominal speed 5,400 RPM, flow rate 5.2 L/min against 85 mmHg mean arterial pressure",
    breakScenario: {
      title: "Pump Inflow Cannula Suction Collapse",
      consequence: "Ventricular suction event occurs if patient preload drops suddenly below threshold.",
      solverImpact: "Artificial pulse sequence drops speed to 4,000 RPM automatically to release ventricular septum.",
    },
    heroMetric: {
      label: "Volumetric Perfusion",
      unit: "L/min",
      max: 10,
      initial: 5.2,
      compute: (inputs, isBroken) => {
        const rpm = inputs["rpm"] ?? 5400
        if (isBroken) {
          return {
            value: 1.4,
            formatted: "1.4",
            state: "Suction Event Warning",
            subText: "Septal contact detected • Low preload • Speed reduced to prevent cavitation",
            isWarning: true,
          }
        }
        const flow = 0.5 + (rpm / 6000) * 5.1
        const powerWatts = (flow * 0.95).toFixed(1)
        return {
          value: flow,
          formatted: flow.toFixed(2),
          state: flow > 4.5 ? "Physiologic Perfusion" : "Rest Mode",
          subText: `Power: ${powerWatts} W • Levitation Gap: 0.50 mm • Hemolysis Index: 0.002 g/100L`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Navier-Stokes Centrifugal Pressure Head",
        formula: "Delta_P = rho * (u_2 * c_u2 - u_1 * c_u1) - Delta_P_losses",
        description: "Euler turbomachinery equation for dynamic pressure rise through spinning rotor channels.",
      },
      {
        name: "Normalized Index of Hemolysis (NIH)",
        formula: "NIH = Delta_Hb * V * (100 - Hct) / (Q * T)",
        description: "Biochemical measure of red blood cell shear membrane rupture per 100 liters pumped.",
      },
    ],
    parts: [
      { id: "rotor", name: "MagLev Impeller Disc", material: "Titanium Ti-6Al-4V Medical Grade", count: 1, role: "Rotary Fluid Acceleration", massKg: 0.045 },
      { id: "bearingless-stator", name: "Active Electromagnet Stator", material: "Polyimide Insulated Copper Coils", count: 6, role: "Non-Contact Magnetic Suspension", massKg: 0.082 },
      { id: "housing", name: "Hermetic Inflow Conduit", material: "Bio-Inert Pure Titanium", count: 1, role: "Blood Boundary Housing", massKg: 0.065 },
      { id: "outflow-graft", name: "Ascending Aorta Dacron Conduit", material: "Woven Gelatin Sealed Polyester", count: 1, role: "Systemic Arterial Coupling", massKg: 0.012 },
    ],
    inputs: [
      { id: "rpm", label: "Pump Rotor Speed", min: 4000, max: 7000, defaultVal: 5400, unit: "RPM", step: 50 },
      { id: "map", label: "Mean Arterial Pressure", min: 60, max: 120, defaultVal: 85, unit: "mmHg", step: 5 },
    ],
    colorAccent: "text-emerald-500",
  },
  {
    id: "planetary-gearbox",
    name: "Epicyclic Planetary Gearbox",
    shortName: "Planetary Gearbox",
    category: "Robotics",
    tagline: "High-torque compact coaxial reduction drivetrain with zero-backlash carrier architecture.",
    description:
      "A planetary transmission mechanism consisting of a central sun gear, three revolving planet gears held in a precision rigid carrier, and an outer internal ring gear. Provides massive torque density in surgical robotics and high-performance electric powertrains.",
    dimensions: {
      length: "140 mm",
      diameter: "180 mm",
      weight: "4.8 kg",
      scale: "1:1 Real Scale",
    },
    operatingPoint: "Reduction ratio 4.0:1, Input 3,000 RPM, Output 750 RPM, 98.4% transmission efficiency",
    breakScenario: {
      title: "Involute Tooth Root Bending Fatigue",
      consequence: "Shock torque overloading causes micro-spalling on sun gear tooth flank.",
      solverImpact: "Vibration resonance escalates, tooth shearing disconnects stage, efficiency drops to 65%.",
    },
    heroMetric: {
      label: "Output Torque",
      unit: "Nm",
      max: 600,
      initial: 380,
      compute: (inputs, isBroken) => {
        const inputTorque = inputs["inputTorque"] ?? 95
        const ratio = 4.0
        if (isBroken) {
          return {
            value: 40,
            formatted: "40.0",
            state: "Tooth Shear Fatigue",
            subText: "Stage slipped • Backlash 42 arcmin • Acoustic emission 98 dB",
            isWarning: true,
          }
        }
        const outTorque = inputTorque * ratio * 0.984
        return {
          value: outTorque,
          formatted: outTorque.toFixed(1),
          state: "Synchronized Mesh",
          subText: `Gear Ratio: 4.0:1 • Input Speed: 3,000 RPM • Mesh Efficiency: 98.4%`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Willis Kinematic Kinematic Ratio",
        formula: "i = 1 + (Z_ring / Z_sun)",
        description: "Planetary transmission speed reduction ratio with stationary internal ring gear.",
      },
      {
        name: "Lewis Bending Tooth Stress",
        formula: "sigma_bending = (F_tangential) / (b * m * Y)",
        description: "Root bending stress of spur gear teeth based on module and face width.",
      },
    ],
    parts: [
      { id: "sun-gear", name: "Precision Sun Gear (Z=18)", material: "Case-Hardened 20MnCr5 Alloy Steel", count: 1, role: "High-Speed Central Drive", massKg: 0.42 },
      { id: "planet-gears", name: "Triple Planet Gears (Z=27, 3x)", material: "Nitrided Nitralloy 135M", count: 3, role: "Load Sharing Epicyclic Elements", massKg: 0.94 },
      { id: "ring-gear", name: "Internal Ring Gear (Z=72)", material: "Quenched & Tempered 42CrMo4", count: 1, role: "Stationary Annulus Reaction", massKg: 1.85 },
      { id: "planet-carrier", name: "Symmetric Cage Carrier", material: "Billet 7075-T6 Aerospace Aluminum", count: 1, role: "Output Shaft Torque Collector", massKg: 0.78 },
    ],
    inputs: [
      { id: "inputTorque", label: "Input Motor Torque", min: 10, max: 150, defaultVal: 95, unit: "Nm", step: 5 },
      { id: "inputRpm", label: "Input Motor Speed", min: 500, max: 6000, defaultVal: 3000, unit: "RPM", step: 100 },
    ],
    colorAccent: "text-blue-500",
  },
  {
    id: "radial-engine",
    name: "9-Cylinder Aircraft Radial Engine",
    shortName: "Radial Engine",
    category: "Aerospace",
    tagline: "Single-throw crankshaft four-stroke piston engine with master and articulated connecting rods.",
    description:
      "A classic aviation radial internal combustion powerplant. All nine cylinders radiate outward from a central aluminum crankcase in a circular star pattern, driving a single common crankpin via one master connecting rod and eight articulated slave links.",
    dimensions: {
      length: "1.12 m",
      diameter: "1.38 m",
      weight: "485 kg",
      scale: "1:1 Real Scale",
    },
    operatingPoint: "Displacement 1,820 cu in (29.8 L), 2,300 RPM redline, 1,200 BHP power output",
    breakScenario: {
      title: "Master Rod Knuckle Pin Seizure",
      consequence: "Lubrication starvation at cylinder 1 master bearing creates thermal welding.",
      solverImpact: "Connecting rod snaps, piston punches through combustion wall, severe catastrophic lockup.",
    },
    heroMetric: {
      label: "Brake Horsepower",
      unit: "BHP",
      max: 1500,
      initial: 1200,
      compute: (inputs, isBroken) => {
        const rpm = inputs["rpm"] ?? 2100
        const manifold = inputs["manifold"] ?? 38
        if (isBroken) {
          return {
            value: 0,
            formatted: "0",
            state: "Crankpin Lockup",
            subText: "Connecting rod severed • Loss of oil pressure • Crankshaft seized",
            isWarning: true,
          }
        }
        const bhp = Math.round((rpm / 2300) * (manifold / 40) * 1250)
        return {
          value: bhp,
          formatted: bhp.toLocaleString(),
          state: rpm > 2000 ? "Takeoff Manifold Pressure" : "Cruise Power",
          subText: `Firing Order: 1-3-5-7-9-2-4-6-8 • BMEP: 195 psi • Fuel Flow: 82 gal/h`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Four-Stroke Power Equation",
        formula: "BHP = (BMEP * L * A * N * k) / (33,000 * 2)",
        description: "Brake mean effective pressure across cylinder displacement at angular speed.",
      },
      {
        name: "Radial Kinematic Rod Angle",
        formula: "theta_n = theta_master + (n - 1) * (2 * pi / 9)",
        description: "Even angular spatial offset for four-stroke odd cylinder firing cadence.",
      },
    ],
    parts: [
      { id: "master-rod", name: "Cylinder #1 Master Rod", material: "Forged Nickel-Chrome Steel 4340", count: 1, role: "Main Crankpin Bearing & Hub", massKg: 5.8 },
      { id: "articulated-rods", name: "Articulated Slave Rods (8x)", material: "Drop-Forged H-Beam Alloy", count: 8, role: "Secondary Cylinder Kinematics", massKg: 14.2 },
      { id: "cylinders", name: "Finned Air-Cooled Cylinders (9x)", material: "Cast Aluminum Head / Steel Barrel", count: 9, role: "Combustion Chambers", massKg: 135.0 },
      { id: "cam-ring", name: "Planetary Dual-Track Cam Ring", material: "Hardened Tool Steel", count: 1, role: "Overhead Pushrod Valve Timing", massKg: 8.5 },
    ],
    inputs: [
      { id: "rpm", label: "Crankshaft RPM", min: 600, max: 2400, defaultVal: 2100, unit: "RPM", step: 50 },
      { id: "manifold", label: "Manifold Pressure", min: 15, max: 45, defaultVal: 38, unit: "inHg", step: 1 },
    ],
    colorAccent: "text-orange-500",
  },
  {
    id: "piston-pump",
    name: "Axial Swashplate Hydraulic Pump",
    shortName: "Swashplate Pump",
    category: "Hydraulics",
    tagline: "Variable displacement axial piston pump with electro-proportional swashplate inclination.",
    description:
      "The workhorse of aerospace flight controls and heavy construction machinery. Nine reciprocating pistons slide inside a rotating cylinder barrel against an inclined swashplate; varying the swashplate tilt angle dynamically meters fluid displacement from zero to 350 bar.",
    dimensions: {
      length: "280 mm",
      diameter: "190 mm",
      weight: "22 kg",
      scale: "1:1 Real Scale",
    },
    operatingPoint: "Displacement 75 cc/rev, 2,200 RPM, 350 bar (5,075 psi) rated continuous pressure",
    breakScenario: {
      title: "Slipper Retainer Separation & Cavitation",
      consequence: "Sudden aeration creates micro-implosion jets eroding bronze slipper hydrostatic pads.",
      solverImpact: "Pressure pulsation surges 400 bar, bronze wash fills return filter, volumetric leak 35%.",
    },
    heroMetric: {
      label: "Hydraulic Power",
      unit: "kW",
      max: 120,
      initial: 85,
      compute: (inputs, isBroken) => {
        const angle = inputs["angle"] ?? 15
        const pressure = inputs["pressure"] ?? 280
        if (isBroken) {
          return {
            value: 12,
            formatted: "12.0",
            state: "Cavitation Surge",
            subText: "Slipper plate unseated • High pressure pulsation • Case drain spiked",
            isWarning: true,
          }
        }
        const displacementCc = (angle / 18) * 75
        const flowLpm = (displacementCc * 2000) / 1000
        const kw = (flowLpm * pressure) / 600
        return {
          value: kw,
          formatted: kw.toFixed(1),
          state: angle > 12 ? "Full Stroke Displacement" : "Destroked Standby",
          subText: `Swash Angle: ${angle.toFixed(1)}° • Delivery: ${flowLpm.toFixed(0)} L/min @ ${pressure} bar`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Axial Stroke Length",
        formula: "Stroke = D_pitch * tan(alpha_swashplate)",
        description: "Piston linear stroke as a function of pitch circle diameter and swashplate inclination.",
      },
      {
        name: "Hydraulic Power Delivery",
        formula: "P_hydraulic = (Q_flow * Delta_P) / 600",
        description: "Effective continuous fluid power output in kilowatts from flow rate and bar differential.",
      },
    ],
    parts: [
      { id: "swashplate", name: "Hardened Swashplate Cradle", material: "Forged Alloy Steel with PTFE Coating", count: 1, role: "Variable Stroke Angle Cam", massKg: 4.2 },
      { id: "cylinder-barrel", name: "Rotary Cylinder Block", material: "Nodular Cast Iron with Sintered Bronze", count: 1, role: "Piston Bore Carrier", massKg: 6.8 },
      { id: "pistons", name: "Hydrostatic Slipper Pistons (9x)", material: "Case-Hardened Steel + Lead Bronze Shoe", count: 9, role: "Reciprocating Fluid Compression", massKg: 3.1 },
      { id: "valve-plate", name: "Bimetallic Port Valve Plate", material: "Steel Backed Phosphor Bronze", count: 1, role: "Suction / Discharge Separation", massKg: 1.4 },
    ],
    inputs: [
      { id: "angle", label: "Swashplate Angle", min: 0, max: 18, defaultVal: 15, unit: "deg", step: 0.5 },
      { id: "pressure", label: "System Pressure", min: 50, max: 350, defaultVal: 280, unit: "bar", step: 10 },
    ],
    colorAccent: "text-purple-500",
  },
  {
    id: "transformer-attention",
    name: "Transformer Multi-Head Self-Attention",
    shortName: "Transformer Attention",
    category: "Deep Learning",
    tagline: "QKV dot-product projection matrices, causal attention mask, and KV Cache memory footprint.",
    description:
      "The architectural core of modern foundation models. Token embeddings are linearly projected into Query, Key, and Value vector spaces, generating volumetric attention weights that allow every token to dynamically contextualize against the full sequence.",
    dimensions: {
      length: "8,192 Tokens Context",
      diameter: "4,096 Hidden Dim",
      weight: "32 Attention Heads",
      scale: "Tensor Matrix Space",
    },
    operatingPoint: "32 Heads • d_k=128 • GQA Ratio 4:1 • bfloat16 Precision",
    breakScenario: {
      title: "KV Cache Context Window OOM Saturation",
      consequence: "Context length exceeds available HBM SRAM footprint, triggering latency spikes and memory eviction.",
      solverImpact: "Active KV cache memory jumps to 100% capacity; memory bandwidth throttles compute pipeline.",
    },
    heroMetric: {
      label: "Attention Compute",
      unit: "TFLOPs",
      max: 120,
      initial: 48,
      compute: (inputs, isBroken) => {
        const seqLen = inputs["seqLen"] ?? 4096
        const heads = inputs["heads"] ?? 32
        if (isBroken) {
          return {
            value: 4.2,
            formatted: "4.2",
            state: "KV Cache OOM Saturation",
            subText: "Context overflow • Memory bandwidth choked • Token latency degraded",
            isWarning: true,
          }
        }
        const tflops = (2 * heads * Math.pow(seqLen / 1000, 2) * 0.45)
        return {
          value: tflops,
          formatted: tflops.toFixed(1),
          state: seqLen > 6000 ? "Long-Context Quadratic Scaling" : "Optimal Matrix Multiply Throughput",
          subText: `Context: ${seqLen} Tokens • 32 Heads @ d_k=128 • Rotary Embeddings (RoPE)`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Scaled Dot-Product Attention",
        formula: "Attention(Q, K, V) = softmax(Q * K^T / sqrt(d_k)) * V",
        description: "Quadratic token compatibility score normalized across sequence length by the square root of projection head dimension.",
      },
      {
        name: "KV Cache Memory Footprint",
        formula: "Memory_KV = 2 * n_layers * n_heads * d_head * n_tokens * bytes_per_elem",
        description: "Cumulative memory footprint required to retain Key and Value states during autoregressive decoding generation.",
      },
    ],
    parts: [
      { id: "query-matrix", name: "Query Linear Projection Tensor (W_q)", material: "FP8 Matmul Systolic Tensor Array", count: 1, role: "Token Intent Representation", massKg: 0.1 },
      { id: "key-matrix", name: "Key Linear Projection Tensor (W_k)", material: "FP8 Matmul Systolic Tensor Array", count: 1, role: "Context Index Vector Space", massKg: 0.1 },
      { id: "value-matrix", name: "Value Vector Tensor (W_v)", material: "FP8 Matmul Systolic Tensor Array", count: 1, role: "Content Information Vector", massKg: 0.1 },
      { id: "softmax-mask", name: "Causal Softmax Upper-Triangular Mask", material: "SRAM Attention Buffer", count: 1, role: "Autoregressive Time Causality", massKg: 0.05 },
    ],
    inputs: [
      { id: "seqLen", label: "Context Sequence Length", min: 512, max: 8192, defaultVal: 4096, unit: "tokens", step: 512 },
      { id: "heads", label: "Multi-Head Count", min: 8, max: 64, defaultVal: 32, unit: "heads", step: 8 },
    ],
    colorAccent: "text-emerald-500",
  },
  {
    id: "raft-consensus",
    name: "Raft Distributed Consensus Engine",
    shortName: "Raft Consensus",
    category: "Distributed Systems",
    tagline: "Leader election, term heartbeat quorums, and replicated log state machine consistency.",
    description:
      "The distributed coordination protocol powering modern cloud infrastructure. Nodes elect a single stable leader through randomized election timers, establishing majority quorums before committing transitions to local replicated state machines.",
    dimensions: {
      length: "5 Node Cluster",
      diameter: "Quorum = 3 Nodes",
      weight: "Replicated WAL",
      scale: "Distributed Network Graph",
    },
    operatingPoint: "Term 4 • Leader Node-1 • Heartbeat 50ms • Quorum 3/5 Majority",
    breakScenario: {
      title: "Split-Brain Network Partition",
      consequence: "Network splits 3 nodes from 2 nodes; minority partition rejected while majority continues commit quorum.",
      solverImpact: "Minority nodes enter term election loop; commit latency surges as heartbeats drop across partition boundary.",
    },
    heroMetric: {
      label: "Quorum Commit Latency",
      unit: "ms",
      max: 100,
      initial: 4.8,
      compute: (inputs, isBroken) => {
        const clusterNodes = inputs["nodes"] ?? 5
        const networkJitter = inputs["jitter"] ?? 5
        if (isBroken) {
          return {
            value: 84.5,
            formatted: "84.5",
            state: "Split-Brain Partition Active",
            subText: "Minority nodes unreachable • Term election loop in sub-cluster • Quorum degraded",
            isWarning: true,
          }
        }
        const latency = networkJitter * 0.95 + (clusterNodes - 3) * 0.6
        return {
          value: latency,
          formatted: latency.toFixed(1),
          state: "Quorum Majority Established",
          subText: `${clusterNodes} Active Nodes • Quorum = ${Math.floor(clusterNodes / 2) + 1} • AppendEntries Heartbeat Synchronized`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Majority Quorum Condition",
        formula: "Quorum = floor(N_nodes / 2) + 1",
        description: "Minimum count of node acknowledgments required before an entry is marked committed in the replicated log.",
      },
      {
        name: "Election Timeout Randomization",
        formula: "Timeout_election in [T_min, 2 * T_min]",
        description: "Randomized timer spread ensuring single leader election without recurring split-vote deadlocks.",
      },
    ],
    parts: [
      { id: "leader-node", name: "Cluster Leader Node (Term 4)", material: "Active State Machine Processor", count: 1, role: "Log Sequence Orchestrator", massKg: 1.0 },
      { id: "follower-nodes", name: "Follower Replica Nodes", material: "Passive Replicated State Machine", count: 4, role: "Log Append Acknowledgment", massKg: 4.0 },
      { id: "wal-log", name: "Write-Ahead Replicated Log (WAL)", material: "Crash-Resilient Append-Only File", count: 5, role: "Deterministic State Transition History", massKg: 0.5 },
    ],
    inputs: [
      { id: "nodes", label: "Cluster Node Count", min: 3, max: 9, defaultVal: 5, unit: "nodes", step: 2 },
      { id: "jitter", label: "Network Round-Trip Ping", min: 2, max: 40, defaultVal: 5, unit: "ms", step: 1 },
    ],
    colorAccent: "text-amber-500",
  },
]
