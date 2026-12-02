import type { MachineDefinition } from "@/types/machine"

export const SMART_HOME_MACHINES: MachineDefinition[] = [
  {
    id: "air-purifier",
    name: "3-Stage HEPA Air Purifier",
    shortName: "Air Purifier",
    category: "Home Appliances",
    tagline: "360° intake -> Pre-filter -> Pleated H13 HEPA -> Activated carbon core -> Laser PM2.5 feedback.",
    description:
      "A cylindrical room purifier that pulls dusty indoor air through a 360° pleated H13 HEPA cartridge capturing 99.97% of 0.3 µm particles, adsorbs VOC odors inside an activated carbon honeycomb core, and monitors air quality live with a laser PM2.5 optical scattering sensor.",
    dimensions: { length: "0.52 m", diameter: "0.24 m", weight: "4.6 kg", scale: "1:1 Product" },
    operatingPoint: "CADR 380 m³/h, 99.97% H13 HEPA Capture, 4.8 ACH in 30 m² Room",
    breakScenario: {
      title: "Saturated HEPA Clog & Blower Motor Overheat",
      consequence: "Blocked filter pleats starve airflow, raising motor winding heat until smoke vents from the upper fan bay.",
      solverImpact: "CADR drops to 0 m³/h, impeller stalls, PM2.5 AQI spikes into red alert.",
    },
    failureModes: [
      {
        id: "hepa-clog",
        title: "Clogged HEPA Cartridge",
        shortName: "Filter Clog",
        cause: "Dust cake seals the pleated H13 fibers, creating extreme static pressure drop.",
        consequence: "Blower rotor struggles and tilts; purified exhaust airflow collapses.",
        solverImpact: "CADR falls to 0 m³/h; motor bay emits heat & smoke.",
        affectedPartId: "hepa-filter",
        effect: "smoke",
        origin: [0, -0.45, 0.32],
      },
      {
        id: "blower-burnout",
        title: "Blower Motor Burnout",
        shortName: "Motor Fire",
        cause: "Sustained high-load stall overheats the upper brushless centrifugal motor.",
        consequence: "Electrical fire & smoke erupt from the upper impeller chamber.",
        solverImpact: "Fan RPM drops to 0; thermal cutout disconnects power.",
        affectedPartId: "purifier-fan",
        effect: "fire",
        origin: [0, 0.58, 0.15],
      },
    ],
    heroMetric: {
      label: "Clean Air Delivery (CADR)",
      unit: "m³/h",
      max: 500,
      initial: 380,
      compute: (inputs, isBroken) => {
        const fanPct = inputs["fanSpeed"] ?? 75
        const roomM2 = inputs["roomArea"] ?? 30
        const dustLoad = inputs["filterLoad"] ?? 15
        const initPm = inputs["initialPm25"] ?? 85
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Clogged · Motor Fault", subText: `ACH: 0.0 • Efficiency: 0% • PM2.5: ${initPm} µg/m³`, isWarning: true }
        }
        const loadFactor = 1 - (dustLoad / 100) * 0.45
        const qAir = (fanPct / 100) * 480 * loadFactor
        const cadr = Math.round(qAir * 0.9997)
        const ach = cadr / (roomM2 * 2.6)
        const pm30 = Math.max(1, Math.round(initPm * Math.exp(-ach * 0.5)))
        return {
          value: cadr,
          formatted: String(cadr),
          state: `${ach.toFixed(1)} ACH · PM2.5 ${pm30} µg/m³`,
          subText: `Dust Load: ${dustLoad}% • Room Vol: ${Math.round(roomM2 * 2.6)} m³ • Noise: ${Math.round(22 + fanPct * 0.34 + dustLoad * 0.08)} dBA`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Clean Air Delivery Rate (CADR)",
        formula: "\\text{CADR} = Q_{\\text{air}}(1 - \\alpha_{\\text{load}}) \\cdot \\eta_{\\text{HEPA}}",
        description: "Volume of particle-free air delivered per hour, derated as dust cake accumulates in the HEPA pleats.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0 \\times 0.9997 = \\mathbf{0\\text{ m}^3/\\text{h}}}"
          const fanPct = inputs["fanSpeed"] ?? 75
          const dustLoad = inputs["filterLoad"] ?? 15
          const loadFactor = 1 - (dustLoad / 100) * 0.45
          const q = Math.round((fanPct / 100) * 480 * loadFactor)
          return `= {\\color{#D96D36}${q}\\text{ m}^3/\\text{h}} \\;(\\text{load } {\\color{#D96D36}${dustLoad}\\%}) \\times 0.9997 = \\mathbf{${Math.round(q * 0.9997)}\\text{ m}^3/\\text{h}}`
        },
      },
      {
        name: "Air Changes Per Hour (ACH)",
        formula: "\\text{ACH} = \\frac{\\text{CADR}}{A_{\\text{room}} \\cdot h_{\\text{ceil}}}",
        description: "Number of times the entire room air volume is scrubbed clean each hour.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= \\frac{{\\color{#DF6347}0}}{78} = {\\color{#DF6347}\\mathbf{0.0\\text{ ACH}}}"
          const dustLoad = inputs["filterLoad"] ?? 15
          const cadr = Math.round(((inputs["fanSpeed"] ?? 75) / 100) * 480 * (1 - (dustLoad / 100) * 0.45) * 0.9997)
          const vol = Math.round((inputs["roomArea"] ?? 30) * 2.6)
          return `= \\frac{{\\color{#D96D36}${cadr}}}{{\\color{#D96D36}${vol}\\text{ m}^3}} = \\mathbf{${(cadr / vol).toFixed(1)}\\text{ ACH}}`
        },
      },
      {
        name: "30-Minute PM2.5 Exponential Scrubbing",
        formula: "C(t) = C_0 \\cdot e^{-\\text{ACH} \\cdot t}",
        description: "First-order well-mixed room decay of airborne PM2.5 concentration after 30 minutes (t = 0.5 h).",
        evaluateLatex: (inputs, isBroken) => {
          const c0 = inputs["initialPm25"] ?? 85
          if (isBroken) return `= ${c0} \\cdot e^{0} = {\\color{#DF6347}\\mathbf{${c0}\\;\\mu\\text{g/m}^3\\;(\\text{No Decay})}}`
          const dustLoad = inputs["filterLoad"] ?? 15
          const cadr = Math.round(((inputs["fanSpeed"] ?? 75) / 100) * 480 * (1 - (dustLoad / 100) * 0.45) * 0.9997)
          const ach = cadr / ((inputs["roomArea"] ?? 30) * 2.6)
          const c30 = Math.max(1, Math.round(c0 * Math.exp(-ach * 0.5)))
          return `= {\\color{#D96D36}${c0}} \\cdot e^{-{\\color{#D96D36}${ach.toFixed(1)}}(0.5)} = \\mathbf{${c30}\\;\\mu\\text{g/m}^3}`
        },
      },
    ],
    parts: [
      { id: "purifier-base-psu", name: "Weighted Base, Twist-Lock Bayonet & AC-DC PSU PCB", material: "ABS Plinth / FR-4 PSU / Copper Toroid / Silicone Feet", count: 1, role: "Filter Compression Lock & 24 V DC Power Conversion", massKg: 0.9 },
      { id: "purifier-housing", name: "360° Perforated Outer Intake Shell & Conduit Spine", material: "Matte ABS Enclosure / Internal Power Harness", count: 2, role: "Omni-Directional Room Air Induction & Structural Shell", massKg: 1.1 },
      { id: "pre-filter-mesh", name: "Washable 360° Fine Nylon Pre-Filter Mesh Screen", material: "Fine Polypropylene Mesh / Structural Ribs", count: 1, role: "Captures Pet Hair, Lint & Coarse >10 µm Dust", massKg: 0.2 },
      { id: "hepa-filter", name: "18-Pleat H13 HEPA Drum, EPDM Gaskets & RFID Tag", material: "Borosilicate Microfiber / EPDM Seal / Steel Cage", count: 1, role: "99.97% Sub-Micron (0.3 µm) Particle Capture", massKg: 0.8 },
      { id: "carbon-core", name: "Activated Carbon Pellet Honeycomb Core", material: "Granular Coconut-Shell Carbon / Copper Bands", count: 1, role: "VOC, Smoke & Formaldehyde Molecular Adsorption", massKg: 0.7 },
      { id: "uvc-ionizer", name: "Central 275 nm UV-C Germicidal & Bipolar Ionizer Column", material: "Quartz Glass Sleeve / Aluminum Spine / Tungsten Emitter", count: 1, role: "Microbial Sterilization & Charge Neutralization", massKg: 0.2 },
      { id: "motor-control-pcb", name: "Acoustic Venturi Bulkhead & BLDC Inverter PCB", material: "Sealed ABS Venturi / 6-MOSFET Driver / Aluminum Sink", count: 1, role: "Airflow Sealing & Variable-Frequency BLDC Drive", massKg: 0.35 },
      { id: "purifier-fan", name: "12-Pole Brushless Stator & Curved Centrifugal Impeller", material: "Copper Stator Windings / Glass-Filled Impeller", count: 1, role: "High-Static Low-Noise Clean Air Pumping", massKg: 0.75 },
      { id: "pm25-sensor", name: "Laser PM2.5 + TVOC Optical Labyrinth Sensor", material: "650 nm Laser Diode / Photodiode / Micro-Intake Fan", count: 1, role: "Real-Time Mie-Scattering Dust & Gas Telemetry", massKg: 0.15 },
      { id: "top-exhaust-ui", name: "Top Spiral Exhaust Grille, Touch UI & AQI LED Ring", material: "Brushed Trim / 12 Spiral Vanes / Capacitive Touch Puck", count: 1, role: "Laminar Clean Air Projection & Live AQI Display", massKg: 0.35 },
    ],
    inputs: [
      { id: "fanSpeed", label: "Fan Speed", min: 20, max: 100, defaultVal: 75, unit: "%", step: 5 },
      { id: "roomArea", label: "Room Area", min: 12, max: 60, defaultVal: 30, unit: "m²", step: 2 },
      { id: "filterLoad", label: "Filter Dust Load", min: 0, max: 80, defaultVal: 15, unit: "%", step: 5 },
      { id: "initialPm25", label: "Initial PM2.5", min: 20, max: 250, defaultVal: 85, unit: "µg/m³", step: 5 },
    ],
    colorAccent: "text-sky-500",
  },
  {
    id: "ultrasonic-diffuser",
    name: "Ultrasonic Humidifier & Oil Diffuser",
    shortName: "Oil Diffuser",
    category: "Home Appliances",
    tagline: "1.7 MHz piezoelectric ceramic transducer atomizing water & essential oils into cool micro-mist.",
    description:
      "A heat-free ultrasonic diffuser whose ceramic piezo disc vibrates 1.7 million times per second beneath a water-and-oil reservoir. Capillary standing waves shear off 3–5 µm micro-droplets that a quiet internal blower lifts smoothly up the mist chimney into the room.",
    dimensions: { length: "0.21 m", diameter: "0.15 m", weight: "0.62 kg", scale: "2:1 Magnified" },
    operatingPoint: "1.7 MHz Piezo Resonance, 35 mL/h Mist Rate, 3.8 µm Droplets, 24 dBA",
    breakScenario: {
      title: "Dry-Tank Piezo Overheat & Scale Fouling",
      consequence: "Running dry without water overheats the 1.7 MHz ceramic piezo disc and oscillator driver.",
      solverImpact: "Mist output drops to 0 mL/h; float switch trips dry-run thermal protection.",
    },
    failureModes: [
      {
        id: "dry-run-overheat",
        title: "Dry-Tank Piezo Overheat",
        shortName: "Dry-Run Heat",
        cause: "Stuck float sensor allows the 1.7 MHz piezo disc to oscillate without water cooling.",
        consequence: "Transducer disc overheats rapidly, emitting smoke from the base well.",
        solverImpact: "Atomization halts (0 mL/h); thermal cutoff trips.",
        affectedPartId: "piezo-disc",
        effect: "fire",
        origin: [0, -0.65, 0.14],
      },
      {
        id: "mineral-scale",
        title: "Hard-Water Scale Mist Stall",
        shortName: "Scale Stall",
        cause: "Calcium mineral deposits coat the ceramic disc, damping ultrasonic vibration.",
        consequence: "Cold vapor condenses heavily inside the chimney without projecting upward.",
        solverImpact: "Mist rate collapses; pale damp mist lingers around the reservoir.",
        affectedPartId: "water-reservoir",
        effect: "mist",
        origin: [0, 0.25, 0.12],
      },
    ],
    heroMetric: {
      label: "Mist Output Rate",
      unit: "mL/h",
      max: 60,
      initial: 35,
      compute: (inputs, isBroken) => {
        const freqMhz = inputs["freqMhz"] ?? 1.7
        const duty = inputs["mistLevel"] ?? 75
        const waterT = inputs["waterTemp"] ?? 22
        const blower = inputs["blowerPct"] ?? 70
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Dry-Run Cutoff · 0 Mist", subText: "Piezo: 0 MHz • Droplet: — • Tank: Empty/Fault", isWarning: true }
        }
        const sigma = Math.max(0.068, 0.0756 - 0.00015 * waterT)
        const liftEff = 0.65 + (blower / 100) * 0.35
        const rate = Math.round((duty / 100) * 48 * liftEff)
        const dropUm = (5.4 * Math.pow(sigma / 0.0723, 1 / 3) / Math.pow(freqMhz, 2 / 3)).toFixed(1)
        const plumeCm = Math.round(14 + (blower / 100) * 32)
        return {
          value: rate,
          formatted: String(rate),
          state: `${dropUm} µm Cool Mist · ${plumeCm} cm Plume`,
          subText: `Surface Tension σ: ${(sigma * 1000).toFixed(1)} mN/m @ ${waterT}°C • Power: ${(4 + duty * 0.08 + blower * 0.02).toFixed(1)} W`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Lang Ultrasonic Droplet Diameter",
        formula: "d_p = 0.34 \\left(\\frac{8 \\pi \\sigma(T)}{\\rho f^2}\\right)^{1/3}",
        description: "Higher ultrasonic frequency f and warmer water (lower surface tension σ) produce finer floating droplets.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0\\text{ MHz} \\implies \\mathbf{\\text{No Atomization}}}"
          const f = inputs["freqMhz"] ?? 1.7
          const t = inputs["waterTemp"] ?? 22
          const sigma = Math.max(0.068, 0.0756 - 0.00015 * t)
          const dp = (5.4 * Math.pow(sigma / 0.0723, 1 / 3) / Math.pow(f, 2 / 3)).toFixed(1)
          return `f={\\color{#D96D36}${f.toFixed(1)}\\text{ MHz}},\\; \\sigma={\\color{#D96D36}${(sigma * 1000).toFixed(1)}\\text{ mN/m}} \\implies d_p = \\mathbf{${dp}\\;\\mu\\text{m}}`
        },
      },
      {
        name: "Evaporative Humidification Rate",
        formula: "\\dot{m}_{\\text{mist}} = \\dot{m}_{\\max} \\cdot D_{\\text{PWM}} \\cdot \\eta_{\\text{blower}}",
        description: "Mist delivery scales with oscillator PWM duty cycle and the internal lift blower's chimney sweep efficiency.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= 48 \\times {\\color{#DF6347}0\\%} = {\\color{#DF6347}\\mathbf{0\\text{ mL/h}}}"
          const d = inputs["mistLevel"] ?? 75
          const b = inputs["blowerPct"] ?? 70
          const liftEff = 0.65 + (b / 100) * 0.35
          return `= 48 \\times {\\color{#D96D36}${d}\\%} \\times {\\color{#D96D36}${liftEff.toFixed(2)}} = \\mathbf{${Math.round(48 * (d / 100) * liftEff)}\\text{ mL/h}}`
        },
      },
      {
        name: "Chimney Plume Rise Height",
        formula: "H_{\\text{plume}} = H_0 + k_v \\cdot u_{\\text{blower}}",
        description: "Vertical mist projection above the ceramic nozzle rises linearly with mini-blower exit velocity.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0\\text{ cm}\\;(\\text{Stalled})}}"
          const b = inputs["blowerPct"] ?? 70
          const uMs = (0.35 + (b / 100) * 0.95).toFixed(2)
          const hCm = Math.round(14 + (b / 100) * 32)
          return `u_{\\text{exit}} = {\\color{#D96D36}${uMs}\\text{ m/s}} \\;({\\color{#D96D36}${b}\\%}) \\implies H_{\\text{plume}} = \\mathbf{${hCm}\\text{ cm}}`
        },
      },
    ],
    parts: [
      { id: "oscillator-base", name: "Wood-Grain Acoustic Base Bowl, Feet & Tactile Buttons", material: "ABS Wood-Grain / Acoustic Foam Liner / 24 V DC Jack", count: 1, role: "Vibration Damping Base & User Controls", massKg: 0.14 },
      { id: "oscillator-pcb", name: "1.7 MHz Colpitts Oscillator PCB, MOSFET Sink & RGB Ring", material: "FR-4 PCB / Copper Toroid / Finned Heatsink / 6 RGB LEDs", count: 1, role: "1.7 MHz Resonant Drive & Ambient Lighting", massKg: 0.08 },
      { id: "micro-blower", name: "5V Centrifugal Micro-Blower & Scroll Air Duct", material: "Snail Scroll Polymer / 8-Blade Rotor / Silicone Boot", count: 1, role: "Quiet Positive-Pressure Mist Lift Airflow", massKg: 0.06 },
      { id: "piezo-disc", name: "1.7 MHz PZT Ceramic Transducer, Clamp & NTC Probe", material: "PZT Ceramic / Brass Cup / Dual EPDM O-Rings / NTC", count: 1, role: "Ultrasonic Capillary Atomization & Dry-Run Protection", massKg: 0.05 },
      { id: "water-reservoir", name: "Polypropylene Water Reservoir, Fill Line & Oil Film", material: "Oil-Resistant PP / Molded Air-Duct Snorkel", count: 1, role: "Liquid Supply & Essential Oil Surface Dispersion", massKg: 0.11 },
      { id: "float-sensor", name: "Magnetic Reed Float Switch & Dry-Run Cutoff Post", material: "Buoyant Magnet Ring / Sealed Glass Reed Capsule", count: 1, role: "Automatic Low-Water Power Interlock", massKg: 0.03 },
      { id: "splash-baffle", name: "Inner Anti-Splash Cone, Drip Deck & Silicone Gasket", material: "Molded PP / Silicone Seal / Copper Drip Rim", count: 1, role: "Coarse Droplet Recirculation & Chamber Sealing", massKg: 0.05 },
      { id: "mist-chimney", name: "Venturi Mist Chimney, 4 Swirl Vanes & Exhaust Nozzle", material: "Tapered Acoustic Polymer / Helical Return Vanes", count: 1, role: "Laminar Plume Focusing & Condensation Return", massKg: 0.06 },
      { id: "ceramic-dome", name: "Kiln-Fired Matte Porcelain Teardrop Dome (Split Shell)", material: "Glazed Matte Porcelain", count: 2, role: "Acoustic Damping & Aesthetic Outer Enclosure", massKg: 0.14 },
    ],
    inputs: [
      { id: "mistLevel", label: "Mist Intensity", min: 20, max: 100, defaultVal: 75, unit: "%", step: 5 },
      { id: "freqMhz", label: "Piezo Frequency", min: 1.2, max: 2.4, defaultVal: 1.7, unit: "MHz", step: 0.1 },
      { id: "waterTemp", label: "Water Temp", min: 10, max: 40, defaultVal: 22, unit: "°C", step: 2 },
      { id: "blowerPct", label: "Lift Blower", min: 30, max: 100, defaultVal: 70, unit: "%", step: 5 },
    ],
    colorAccent: "text-sky-500",
  },
  {
    id: "magsafe-charger",
    name: "MagSafe Qi2 Wireless Charging Stand",
    shortName: "MagSafe Charger",
    category: "Consumer Electronics",
    tagline: "18 neodymium alignment magnets + 360 kHz Qi2 copper Tx/Rx coils transferring 15 W across air.",
    description:
      "A magnetic inductive power stand that snaps a smartphone's receiver coil dead-center over its flat copper transmitter coil. High-frequency alternating current (360 kHz) generates an oscillating magnetic field that induces charging current inside the phone without any metal plug.",
    dimensions: { length: "0.14 m", diameter: "0.09 m", weight: "0.34 kg", scale: "2.5:1 Magnified" },
    operatingPoint: "15 W Qi2 Fast Charge, 360 kHz Carrier, 84% Inductive Efficiency",
    breakScenario: {
      title: "Foreign Metal Object Eddy-Current Overheat",
      consequence: "A coin or metal key wedged between the coils absorbs magnetic flux, generating fierce eddy-current heat.",
      solverImpact: "Foreign Object Detection (FOD) cuts power to 0 W to prevent thermal damage.",
    },
    failureModes: [
      {
        id: "fod-overheat",
        title: "Foreign Metal Object Heating",
        shortName: "Metal FOD",
        cause: "Conductive metal trapped between the Tx and Rx coils heats rapidly via eddy currents.",
        consequence: "Scorching heat & smoke erupt in the air gap; Qi2 FOD shuts down transfer.",
        solverImpact: "Delivered power drops to 0 W; efficiency collapses.",
        affectedPartId: "tx-coil",
        effect: "fire",
        origin: [0, 0.18, 0.22],
      },
      {
        id: "coil-misalign",
        title: "Magnetic Misalignment Loss",
        shortName: "Coil Offset",
        cause: "Thick non-magnetic case prevents the 18-magnet ring from centering the coils.",
        consequence: "Weak coupling coefficient k drops charge rate and heats the rectifier.",
        solverImpact: "Power throttles to 0 W thermal safety; smoke warns of excess coil heat.",
        affectedPartId: "rx-coil",
        effect: "smoke",
        origin: [0, 0.18, 0.42],
      },
    ],
    heroMetric: {
      label: "Delivered Power",
      unit: "W",
      max: 20,
      initial: 15,
      compute: (inputs, isBroken) => {
        const pIn = inputs["inputPower"] ?? 18
        const gapMm = inputs["coilGap"] ?? 2.5
        const offsetMm = inputs["coilOffset"] ?? 0
        const ambT = inputs["ambientTemp"] ?? 24
        if (isBroken) {
          return { value: 0, formatted: "0.0", state: "FOD Thermal Cutoff", subText: "Efficiency: 0% • Coil Temp: 78°C • Charging Halted", isWarning: true }
        }
        const k = Math.max(0.25, 0.78 - gapMm * 0.04 - Math.pow(offsetMm / 10, 2) * 0.26)
        const eff = Math.max(0.38, Math.min(0.89, 0.89 - (gapMm - 1.5) * 0.055 - Math.pow(offsetMm / 10, 2) * 0.30))
        const rawOut = pIn * eff
        const rawLoss = pIn - rawOut
        const coilTemp = ambT + rawLoss * 4.2
        const thermalDerate = coilTemp > 44 ? Math.max(0.65, 1 - (coilTemp - 44) * 0.025) : 1
        const pOut = rawOut * thermalDerate
        const lossW = pIn - pOut
        return {
          value: pOut,
          formatted: pOut.toFixed(1),
          state: `${Math.round((pOut / pIn) * 100)}% Eff · Coil ${coilTemp.toFixed(0)}°C`,
          subText: `Loss Heat: ${lossW.toFixed(1)} W • Coupling k: ${k.toFixed(2)} • Offset: ${offsetMm.toFixed(1)} mm`,
          isWarning: coilTemp > 46,
        }
      },
    },
    equations: [
      {
        name: "Faraday Mutual Induction",
        formula: "V_{\\text{rx}} = -M \\frac{dI_{\\text{tx}}}{dt}, \\quad M = k(z, \\Delta r)\\sqrt{L_1 L_2}",
        description: "Air gap z and lateral offset Δr reduce magnetic coupling k, lowering induced voltage across the phone's Rx coil.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0.0\\text{ V}\\;(\\text{FOD Shutdown})}"
          const gap = inputs["coilGap"] ?? 2.5
          const off = inputs["coilOffset"] ?? 0
          const k = Math.max(0.25, 0.78 - gap * 0.04 - Math.pow(off / 10, 2) * 0.26)
          return `k = {\\color{#D96D36}${k.toFixed(2)}} \\;(z=${gap.toFixed(1)}\\text{ mm},\\; \\Delta r=${off.toFixed(1)}\\text{ mm}) \\implies V_{\\text{rx}} = \\mathbf{${(9.0 * (k / 0.68)).toFixed(1)}\\text{ V}}`
        },
      },
      {
        name: "Wireless Transfer Efficiency",
        formula: "\\eta = \\frac{P_{\\text{batt}}}{P_{\\text{in}}} \\times 100\\%",
        description: "Tight magnetic alignment minimizes air-gap flux leakage and wasted heat.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= \\frac{{\\color{#DF6347}0.0}}{18.0} = {\\color{#DF6347}\\mathbf{0\\%}}"
          const pIn = inputs["inputPower"] ?? 18
          const gap = inputs["coilGap"] ?? 2.5
          const off = inputs["coilOffset"] ?? 0
          const amb = inputs["ambientTemp"] ?? 24
          const eff = Math.max(0.38, Math.min(0.89, 0.89 - (gap - 1.5) * 0.055 - Math.pow(off / 10, 2) * 0.30))
          const rawOut = pIn * eff
          const coilTemp = amb + (pIn - rawOut) * 4.2
          const derate = coilTemp > 44 ? Math.max(0.65, 1 - (coilTemp - 44) * 0.025) : 1
          const pOut = rawOut * derate
          return `= \\frac{{\\color{#D96D36}${pOut.toFixed(1)}\\text{ W}}}{{\\color{#D96D36}${pIn.toFixed(1)}\\text{ W}}} = \\mathbf{${Math.round((pOut / pIn) * 100)}\\%}`
        },
      },
      {
        name: "Coil Thermal Rise & Protection",
        formula: "T_{\\text{coil}} = T_{\\text{amb}} + (P_{\\text{in}} - P_{\\text{batt}}) \\cdot R_{\\theta}",
        description: "Unconverted power heats the copper windings; above 44°C the Qi2 controller throttles current to protect the Li-ion cell.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{78.0^\\circ\\text{C}\\;(\\text{FOD Thermal Trip})}}"
          const pIn = inputs["inputPower"] ?? 18
          const gap = inputs["coilGap"] ?? 2.5
          const off = inputs["coilOffset"] ?? 0
          const amb = inputs["ambientTemp"] ?? 24
          const eff = Math.max(0.38, Math.min(0.89, 0.89 - (gap - 1.5) * 0.055 - Math.pow(off / 10, 2) * 0.30))
          const pLoss = pIn * (1 - eff)
          const tCoil = amb + pLoss * 4.2
          return `= {\\color{#D96D36}${amb}^\\circ\\text{C}} + {\\color{#D96D36}${pLoss.toFixed(1)}\\text{ W}}(4.2\\;^\\circ\\text{C/W}) = \\mathbf{${tCoil.toFixed(1)}^\\circ\\text{C}}`
        },
      },
    ],
    parts: [
      { id: "stand-base", name: "Aluminum Stand & GaN Power PCB", material: "Anodized Aluminum / GaN FETs", count: 1, role: "USB-C PD Input & 360 kHz Inverter", massKg: 0.22 },
      { id: "tx-coil", name: "Flat Spiral Copper Tx Coil", material: "Litz Copper Wire / Ferrite Shield", count: 1, role: "Alternating Magnetic Field Generation", massKg: 0.05 },
      { id: "magnet-ring", name: "18-Magnet Neodymium Ring", material: "N52 NdFeB Alignment Magnets", count: 19, role: "Zero-Offset Self-Centering Lock", massKg: 0.04 },
      { id: "rx-coil", name: "Smartphone Copper Rx Coil & Rectifier", material: "Copper Flex Coil / Synchronous IC", count: 1, role: "AC-to-DC Inductive Power Capture", massKg: 0.01 },
      { id: "phone-battery", name: "Smartphone Li-Ion Battery Pack", material: "Lithium-Polymer Cell", count: 1, role: "Regulated 4.4 V DC Energy Storage", massKg: 0.06 },
    ],
    inputs: [
      { id: "inputPower", label: "USB-C PD Input", min: 5, max: 20, defaultVal: 18, unit: "W", step: 1 },
      { id: "coilGap", label: "Case / Air Gap", min: 1.5, max: 6.0, defaultVal: 2.5, unit: "mm", step: 0.5 },
      { id: "coilOffset", label: "Coil Offset Δr", min: 0, max: 8, defaultVal: 0, unit: "mm", step: 0.5 },
      { id: "ambientTemp", label: "Ambient Temp", min: 15, max: 40, defaultVal: 24, unit: "°C", step: 1 },
    ],
    colorAccent: "text-orange-500",
  },
  {
    id: "wifi-router",
    name: "Wi-Fi 6E Router, Fiber Modem & Client Link",
    shortName: "Wi-Fi 6E Network",
    category: "Networking",
    tagline: "Fiber ONT Modem -> Cat6 Ethernet WAN -> Wi-Fi 6E 4×4 MIMO Router -> Beamformed RF Waves -> Laptop.",
    description:
      "A complete home wireless network chain: the Fiber ONT modem translates optical light pulses into Ethernet frames, the Wi-Fi 6E router's quad-core SoC routes packets into 5/6 GHz OFDMA radio waves via 4 beamforming dipole antennas, and the laptop's bezel antenna decodes high-speed data.",
    dimensions: { length: "1.80 m", diameter: "0.45 m", weight: "1.45 kg", scale: "1:1 Tabletop" },
    operatingPoint: "1,420 Mbps Link, 160 MHz Channel, 5/6 GHz MU-MIMO Beamforming, 4 ms Latency",
    breakScenario: {
      title: "SoC Thermal Throttle & RF Link Drop",
      consequence: "Overheated router SoC or unplugged WAN Ethernet drops wireless throughput to 0 Mbps.",
      solverImpact: "RF beamforming collapses, packet loss hits 100%, client laptop loses internet.",
    },
    failureModes: [
      {
        id: "soc-overheat",
        title: "Router SoC Thermal Overheat",
        shortName: "SoC Overheat",
        cause: "Blocked top vents cause the quad-core Network SoC and RF amplifiers to overheat.",
        consequence: "Router emits heat & smoke, throttling Wi-Fi radios offline.",
        solverImpact: "Throughput drops to 0 Mbps; RF wavefronts disappear.",
        affectedPartId: "router-soc",
        effect: "fire",
        origin: [-0.15, -0.32, 0.05],
      },
      {
        id: "wan-link-cut",
        title: "Modem WAN Ethernet Drop",
        shortName: "WAN Cut",
        cause: "Damaged Cat6 patch cable or ISP fiber ONT loss severs upstream internet.",
        consequence: "Modem alarm triggers; local Wi-Fi has zero upstream gateway.",
        solverImpact: "WAN throughput drops to 0 Mbps; smoke highlights modem fault.",
        affectedPartId: "isp-modem",
        effect: "smoke",
        origin: [-1.78, -0.20, 0.12],
      },
    ],
    heroMetric: {
      label: "Wi-Fi Throughput",
      unit: "Mbps",
      max: 2400,
      initial: 1420,
      compute: (inputs, isBroken) => {
        const bw = inputs["channelBw"] ?? 160
        const distM = inputs["distance"] ?? 4
        const walls = inputs["walls"] ?? 1
        const streams = inputs["mimoStreams"] ?? 4
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Link Down · 100% Loss", subText: "FSPL: ∞ dB • SNR: 0 dB • Gateway Offline", isWarning: true }
        }
        const fspl = 20 * Math.log10(distM) + 20 * Math.log10(5800) - 27.55 + walls * 6.5
        const snr = Math.max(4, 44 - distM * 1.4 - walls * 6.5)
        const mbps = Math.round(bw * Math.log2(1 + snr) * 1.65 * (streams / 4))
        return {
          value: mbps,
          formatted: mbps.toLocaleString(),
          state: `${bw} MHz · ${streams}×${streams} MIMO · SNR ${snr.toFixed(0)} dB`,
          subText: `Total Path Loss: ${fspl.toFixed(1)} dB (${walls} walls) @ ${distM} m • Latency: ${(2.5 + distM * 0.35 + walls * 0.8).toFixed(1)} ms`,
          isWarning: snr < 10,
        }
      },
    },
    equations: [
      {
        name: "MIMO Shannon-Hartley Wireless Capacity",
        formula: "C = N_{\\text{ss}} \\cdot B \\cdot \\log_2(1 + \\text{SNR})",
        description: "Maximum throughput scales with spatial MIMO streams N_ss, channel width B (MHz), and signal-to-noise ratio.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= 4 \\cdot 160 \\cdot \\log_2(1 + {\\color{#DF6347}0}) = {\\color{#DF6347}\\mathbf{0\\text{ Mbps}}}"
          const bw = inputs["channelBw"] ?? 160
          const distM = inputs["distance"] ?? 4
          const walls = inputs["walls"] ?? 1
          const streams = inputs["mimoStreams"] ?? 4
          const snr = Math.max(4, 44 - distM * 1.4 - walls * 6.5)
          const mbps = Math.round(bw * Math.log2(1 + snr) * 1.65 * (streams / 4))
          return `= {\\color{#D96D36}${streams}} \\times {\\color{#D96D36}${bw}\\text{ MHz}} \\cdot \\log_2(1 + {\\color{#D96D36}${snr.toFixed(0)}}) \\times 0.41 = \\mathbf{${mbps.toLocaleString()}\\text{ Mbps}}`
        },
      },
      {
        name: "Friis Path Loss & Wall Attenuation (5.8 GHz)",
        formula: "L_{\\text{total}} = 20\\log_{10}(d) + 20\\log_{10}(f_{\\text{MHz}}) - 27.55 + N_{\\text{walls}} \\cdot L_{\\text{wall}}",
        description: "Free-space spreading loses 6 dB per distance doubling, plus ~6.5 dB per drywall/masonry partition.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\infty\\text{ dB}\\;(\\text{No Carrier})}"
          const d = inputs["distance"] ?? 4
          const walls = inputs["walls"] ?? 1
          const fspl = 20 * Math.log10(d) + 20 * Math.log10(5800) - 27.55 + walls * 6.5
          return `= 20\\log_{10}({\\color{#D96D36}${d}\\text{ m}}) + 47.7 + {\\color{#D96D36}${walls}}(6.5) = \\mathbf{${fspl.toFixed(1)}\\text{ dB}}`
        },
      },
    ],
    parts: [
      { id: "isp-modem", name: "Fiber ONT Enclosure & Status LED Visor", material: "Matte ABS Tower / 6-LED Acrylic Visor", count: 1, role: "Passive Convection Shell & GPON Status Telemetry", massKg: 0.24 },
      { id: "ont-pcb", name: "GPON Gateway PCB, Finned SoC & Power Stage", material: "FR-4 PCB / Aluminum Fins / Electrolytic Caps", count: 1, role: "PON Framing, AES-128 Decryption & 2.5G Switching", massKg: 0.12 },
      { id: "ont-optical-bosa", name: "Optical BOSA Transceiver, SC/APC & Fiber Spool", material: "InGaAs Photodiode / 1310 nm Laser / Green SC/APC", count: 1, role: "Bidirectional 1490/1310 nm Optical-to-Electrical Conversion", massKg: 0.06 },
      { id: "ethernet-wan", name: "Cat6 Gigabit WAN Patch Cable & RJ45 Boots", material: "Twisted-Pair 24 AWG Copper / Gold-Plated Pins", count: 1, role: "Full-Duplex 2.5 Gbps Modem-to-Router Uplink", massKg: 0.08 },
      { id: "router-chassis", name: "Vented Lower Router Chassis & Front LED Bar", material: "Reinforced ABS / Silicone Feet / 5-LED Lightpipe", count: 1, role: "Cool-Air Intake Plenum & Front Link Indicators", massKg: 0.16 },
      { id: "router-soc", name: "6-Layer Router PCB, Quad-Core SoC, DDR4 & Tri-Band Dies", material: "6-Layer FR-4 / 2.2 GHz ARM SoC / 4-Phase VRM", count: 1, role: "NAT Routing, OFDMA Scheduling & 2.4/5/6 GHz Baseband", massKg: 0.22 },
      { id: "rf-shield-cans", name: "3× Perforated EMI RF Shield Cans & U.FL Pigtails", material: "Nickel-Silver Stamped Cans / Micro-Coax", count: 3, role: "Electromagnetic Isolation & 50 Ω RF Feed to Antennas", massKg: 0.09 },
      { id: "soc-heatsink", name: "CNC Aluminum Heatsink & Copper Heatpipe Spreader", material: "6063 Anodized Aluminum / Sintered Copper Pipe", count: 1, role: "Passive Thermal Dissipation Across SoC & 2.5G PHY", massKg: 0.18 },
      { id: "rear-io-switch", name: "Rear 5-Port Switch (2.5G WAN + 4× 1G LAN), USB 3.2 & DC", material: "EMI-Shielded RJ45 Cages / USB-A / 12 V Barrel", count: 7, role: "Wired Backhaul, Local LAN Switching & 12 V Power Input", massKg: 0.11 },
      { id: "router-top-lid", name: "Vented Clamshell Top Enclosure Shell", material: "Matte ABS / Chevron Exhaust Louvers", count: 1, role: "Convection Exhaust Chimney & Structural Protection", massKg: 0.14 },
      { id: "mimo-antennas", name: "4× High-Gain MIMO Dipole Antennas & RP-SMA Bar", material: "Copper PCB Dipole / Brass RP-SMA / Polymer Paddle", count: 4, role: "5/6 GHz 4×4 MU-MIMO Directional Beamforming", massKg: 0.18 },
      { id: "client-laptop", name: "Connected Wi-Fi 6E Client Laptop", material: "CNC Aluminum Unibody / Glass Trackpad", count: 1, role: "Client TCP/IP Stack & 1024-QAM Packet Decoding", massKg: 1.22 },
      { id: "laptop-antenna", name: "Dual-Band Bezel Copper Slot-Antenna Array", material: "Stamped Copper Foil / Coaxial Hinge Feed", count: 2, role: "Elevated 5/6 GHz RF Reception Above Aluminum Chassis", massKg: 0.03 },
    ],
    inputs: [
      { id: "channelBw", label: "Channel Width", min: 20, max: 160, defaultVal: 160, unit: "MHz", step: 20 },
      { id: "distance", label: "Laptop Distance", min: 1, max: 18, defaultVal: 4, unit: "m", step: 1 },
      { id: "walls", label: "Interior Walls", min: 0, max: 4, defaultVal: 1, unit: "walls", step: 1 },
      { id: "mimoStreams", label: "MIMO Streams", min: 1, max: 4, defaultVal: 4, unit: "×", step: 1 },
    ],
    colorAccent: "text-orange-500",
  },
]
