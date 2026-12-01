import type { MachineDefinition } from "@/types/machine"

export const CONSUMER_MACHINES: MachineDefinition[] = [
  {
    id: "bladeless-fan",
    name: "Bladeless Air Multiplier Fan",
    shortName: "Bladeless Fan",
    category: "Home Appliances",
    tagline: "Hidden mixed-flow turbo impeller + 1.3 mm Coandă airfoil slit multiplying room airflow 15×.",
    description:
      "A wingless tower fan that conceals a high-speed 9-blade mixed-flow impeller inside its acoustic base. Pressurized air shoots through a 1.3 mm annular slit hugging a 16° airfoil ramp (Coandă effect), creating a low-pressure core that entrains 15× surrounding room air with zero choppy blade buffeting.",
    dimensions: {
      length: "1.02 m",
      diameter: "0.23 m",
      weight: "2.85 kg",
      scale: "1:1 Product",
    },
    operatingPoint: "Impeller 6,200 RPM, 15× Air Entrainment, 315 L/s Projected Breeze, 42 dBA",
    breakScenario: {
      title: "Impeller Bearing Seizure & Motor Overheat",
      consequence: "Debris locks the mixed-flow rotor inside the pedestal base, overheating the brushless stator windings into smoke and fire.",
      solverImpact: "Airflow drops to 0 L/s, Coandă entrainment collapses, thermal fuse trips.",
    },
    failureModes: [
      {
        id: "impeller-jam",
        title: "Impeller Bearing Jam",
        shortName: "Impeller Jam",
        cause: "Dust buildup or foreign debris wedges the 9-blade mixed-flow impeller inside the base.",
        consequence: "Rotor tilts and stalls; airflow through the airfoil loop stops abruptly.",
        solverImpact: "Projected airflow drops to 0 L/s; localized sparks & smoke rise from the base.",
        affectedPartId: "turbo-impeller",
        effect: "mechanical",
        origin: [0, -1.12, 0.14],
      },
      {
        id: "motor-overheat",
        title: "Stator Winding Fire",
        shortName: "Motor Fire",
        cause: "Sustained locked-rotor current overheats the copper brushless stator coils.",
        consequence: "Motor insulation burns, emitting dense charcoal smoke from the base perforations.",
        solverImpact: "Thermal cutout trips; motor power drops to 0 W.",
        affectedPartId: "motor-pcb",
        effect: "fire",
        origin: [0, -1.38, 0.16],
      },
    ],
    heroMetric: {
      label: "Projected Airflow",
      unit: "L/s",
      max: 500,
      initial: 315,
      compute: (inputs, isBroken) => {
        const rpm = inputs["rpm"] ?? 6200
        const slitMm = inputs["slitWidth"] ?? 1.3
        const ambT = inputs["ambientTemp"] ?? 24
        const sweepDeg = inputs["sweepAngle"] ?? 60
        if (isBroken) {
          return {
            value: 0,
            formatted: "0",
            state: "Impeller Stalled · Overheat",
            subText: "Base Motor: 0 RPM • Jet Vel: 0 m/s • Entrainment: 0×",
            isWarning: true,
          }
        }
        const rho = 101325 / (287.05 * (ambT + 273.15))
        const qIn = (rpm / 6200) * 21.0
        const mult = Math.max(8, 15.0 * (1.3 / slitMm))
        const qOut = Math.round(qIn * mult)
        const vJet = (rpm / 6200) * 18.2 * (1.3 / slitMm)
        const deltaP = 0.5 * rho * vJet * vJet
        const reachM = (1.6 + vJet * 0.18).toFixed(1)
        return {
          value: qOut,
          formatted: String(qOut),
          state: `${mult.toFixed(1)}× Entrainment · ${vJet.toFixed(1)} m/s`,
          subText: `Air ρ: ${rho.toFixed(2)} kg/m³ • Slit ΔP: ${deltaP.toFixed(0)} Pa • Reach: ${reachM} m (${sweepDeg}° sweep)`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Air Multiplier Continuity & Entrainment",
        formula: "Q_{\\text{out}} = Q_{\\text{base}} \\cdot M_{\\text{entrainment}}",
        description: "Total projected room breeze equals base impeller intake multiplied by Coandă & Bernoulli entrainment.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0.0 \\times 0.0 = \\mathbf{0\\text{ L/s}\\;(\\text{Stalled})}}"
          const rpm = inputs["rpm"] ?? 6200
          const slitMm = inputs["slitWidth"] ?? 1.3
          const qIn = (rpm / 6200) * 21.0
          const mult = Math.max(8, 15.0 * (1.3 / slitMm))
          return `= {\\color{#D96D36}${qIn.toFixed(1)}\\text{ L/s}} \\times {\\color{#D96D36}${mult.toFixed(1)}\\times} = \\mathbf{${Math.round(qIn * mult)}\\text{ L/s}}`
        },
      },
      {
        name: "Bernoulli Low-Pressure Induction",
        formula: "\\Delta P = \\frac{1}{2} \\rho(T) \\left(v_{\\text{jet}}^2 - v_{\\text{amb}}^2\\right)",
        description: "High-speed air hugging the 16° airfoil drops local static pressure, pulling rear room air through the hoop.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= \\frac{1}{2}(1.19)({\\color{#DF6347}0^2}) = {\\color{#DF6347}\\mathbf{0\\text{ Pa}}}"
          const rpm = inputs["rpm"] ?? 6200
          const slitMm = inputs["slitWidth"] ?? 1.3
          const ambT = inputs["ambientTemp"] ?? 24
          const rho = 101325 / (287.05 * (ambT + 273.15))
          const vJet = (rpm / 6200) * 18.2 * (1.3 / slitMm)
          const dp = 0.5 * rho * vJet * vJet
          return `= 0.5 \\cdot {\\color{#D96D36}${rho.toFixed(2)}} \\cdot ({\\color{#D96D36}${vJet.toFixed(1)}})^2 = \\mathbf{${dp.toFixed(0)}\\text{ Pa}}`
        },
      },
      {
        name: "Swept Room Coverage Area",
        formula: "A_{\\text{sweep}} = \\frac{\\theta_{\\text{osc}}}{360^\\circ} \\cdot \\pi R_{\\text{jet}}^2",
        description: "Oscillating pedestal sweeps the laminar Coandă jet across an arc of radius R_jet.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.0\\text{ m}^2\\;(\\text{No Jet})}}"
          const rpm = inputs["rpm"] ?? 6200
          const slitMm = inputs["slitWidth"] ?? 1.3
          const sweep = Math.max(15, inputs["sweepAngle"] ?? 60)
          const vJet = (rpm / 6200) * 18.2 * (1.3 / slitMm)
          const rJet = 1.6 + vJet * 0.18
          const area = (sweep / 360) * Math.PI * rJet * rJet
          return `= \\frac{{\\color{#D96D36}${sweep}^\\circ}}{360^\\circ} \\pi ({\\color{#D96D36}${rJet.toFixed(1)}\\text{ m}})^2 = \\mathbf{${area.toFixed(1)}\\text{ m}^2}`
        },
      },
    ],
    parts: [
      { id: "intake-base", name: "360° Micro-Perforated Pedestal", material: "ABS Polymer + Acoustic Foam", count: 1, role: "Quiet Ambient Air Induction", massKg: 0.9 },
      { id: "turbo-impeller", name: "9-Blade Mixed-Flow Impeller", material: "Glass-Filled Polycarbonate", count: 1, role: "High-Pressure Quiet Pumping", massKg: 0.25 },
      { id: "motor-pcb", name: "Brushless DC Motor & Inverter PCB", material: "Copper Stator / FR-4 PCB", count: 1, role: "Variable-Speed Drive & Control", massKg: 0.65 },
      { id: "airfoil-loop", name: "Hollow Oval Airfoil Multiplier Loop", material: "ABS Shell + Aluminum Ramp", count: 1, role: "Pressurized Plenum & 15× Entrainment", massKg: 0.85 },
      { id: "coanda-slit", name: "1.3 mm Annular Coandă Exit Slit", material: "Precision-Molded Nozzle Lip", count: 1, role: "High-Velocity Jet Sheet Projection", massKg: 0.2 },
    ],
    inputs: [
      { id: "rpm", label: "Impeller Speed", min: 2000, max: 8000, defaultVal: 6200, unit: "RPM", step: 200 },
      { id: "slitWidth", label: "Coandă Slit Gap", min: 1.0, max: 2.0, defaultVal: 1.3, unit: "mm", step: 0.1 },
      { id: "ambientTemp", label: "Room Air Temp", min: 15, max: 38, defaultVal: 24, unit: "°C", step: 1 },
      { id: "sweepAngle", label: "Oscillation Sweep", min: 15, max: 90, defaultVal: 60, unit: "°", step: 15 },
    ],
    colorAccent: "text-sky-500",
  },
  {
    id: "bluetooth-speaker",
    name: "Portable Bluetooth Acoustic Speaker",
    shortName: "Bluetooth Speaker",
    category: "Audio",
    tagline: "Bluetooth 5.3 DSP + Class-D amp driving dual neodymium voice coils & twin passive bass radiators.",
    description:
      "A sealed acoustic cylinder converting wireless 2.4 GHz digital packets into rich stereo sound. A Class-D amplifier powered by dual 18650 Li-ion cells drives copper voice coils inside neodymium magnetic gaps, while trapped cabinet pressure pumps two weighted side passive radiators for deep low-frequency bass.",
    dimensions: {
      length: "0.22 m",
      diameter: "0.095 m",
      weight: "0.96 kg",
      scale: "3:1 Magnified",
    },
    operatingPoint: "2×15 W Class-D Output, 88 dB SPL @ 1 m, 55 Hz – 20 kHz, 14 h Battery",
    breakScenario: {
      title: "Voice Coil Thermal Burnout & Cone Clipping",
      consequence: "Severe Class-D DC clipping overheats the copper voice coil adhesive, seizing the driver and emitting acrid smoke.",
      solverImpact: "SPL collapses to 0 dB, voice coil impedance opens (∞ Ω), thermal protection engages.",
    },
    failureModes: [
      {
        id: "coil-burnout",
        title: "Voice Coil Thermal Burnout",
        shortName: "Coil Burnout",
        cause: "Sustained clipped square-wave power overheats the wound copper voice coil bobbin.",
        consequence: "Enamel insulation melts, emitting fire & smoke from the left neodymium driver.",
        solverImpact: "Acoustic output collapses to 0 dB SPL; amplifier enters thermal shutdown.",
        affectedPartId: "acoustic-drivers",
        effect: "fire",
        origin: [-0.64, 0.05, 0.34],
      },
      {
        id: "battery-overheat",
        title: "Li-Ion Cell Thermal Runaway",
        shortName: "Battery Fault",
        cause: "Internal separator short inside the 18650 Li-ion pack triggers rapid cell heating.",
        consequence: "Venting smoke erupts from the rear sealed battery compartment.",
        solverImpact: "BMS disconnects main rail; Bluetooth SoC powers off immediately.",
        affectedPartId: "battery-pack",
        effect: "smoke",
        origin: [0, -0.30, -0.24],
      },
    ],
    heroMetric: {
      label: "Acoustic Output",
      unit: "dB SPL",
      max: 105,
      initial: 88,
      compute: (inputs, isBroken) => {
        const gain = inputs["volume"] ?? 75
        const freq = inputs["freq"] ?? 120
        const distM = inputs["listenDist"] ?? 1.0
        const bassDb = inputs["bassBoost"] ?? 2
        if (isBroken) {
          return {
            value: 0,
            formatted: "0.0",
            state: "Voice Coil Burnout · Mute",
            subText: "Amp Power: 0 W • Lorentz Force: 0 N • Battery: Fault",
            isWarning: true,
          }
        }
        const bassWeight = freq <= 180 ? bassDb : bassDb * 0.15
        const powerW = Math.max(0.5, (gain / 100) * (gain / 100) * 30 * Math.pow(10, bassWeight / 20))
        const spl = Math.max(40, 76 + 10 * Math.log10(powerW) - 20 * Math.log10(distM))
        const currentA = Math.sqrt(powerW / 4)
        const forceN = 3.2 * currentA
        const battH = Math.max(2.5, (28 / (2.0 + powerW * 0.45))).toFixed(1)
        return {
          value: spl,
          formatted: spl.toFixed(1),
          state: `${powerW.toFixed(1)} W · ${freq} Hz @ ${distM.toFixed(1)} m`,
          subText: `Force: ${forceN.toFixed(1)} N • Bass EQ: ${bassDb >= 0 ? "+" : ""}${bassDb} dB • Est. Battery: ${battH} h`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Lorentz Voice-Coil Force",
        formula: "F = B \\cdot L \\cdot I(t)",
        description: "Electromagnetic force driving the speaker cone equals magnet flux density × wire length × audio current.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= 3.2 \\cdot {\\color{#DF6347}0.00\\text{ A}} = {\\color{#DF6347}\\mathbf{0.0\\text{ N}\\;(\\text{Open Coil})}}"
          const gain = inputs["volume"] ?? 75
          const freq = inputs["freq"] ?? 120
          const bassDb = inputs["bassBoost"] ?? 2
          const bassWeight = freq <= 180 ? bassDb : bassDb * 0.15
          const powerW = Math.max(0.5, (gain / 100) * (gain / 100) * 30 * Math.pow(10, bassWeight / 20))
          const currentA = Math.sqrt(powerW / 4)
          return `= 3.2\\text{ T}\\cdot\\text{m} \\times {\\color{#D96D36}${currentA.toFixed(2)}\\text{ A}} = \\mathbf{${(3.2 * currentA).toFixed(1)}\\text{ N}}`
        },
      },
      {
        name: "Inverse-Square Acoustic SPL at Distance r",
        formula: "\\text{SPL}(r) = S_0 + 10 \\log_{10}(P_e) - 20 \\log_{10}(r)",
        description: "Sound pressure level rises with Class-D power (and Bass EQ) and drops 6 dB for every doubling of distance r.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= 76 + 10\\log_{10}({\\color{#DF6347}0}) = {\\color{#DF6347}\\mathbf{0.0\\text{ dB}}}"
          const gain = inputs["volume"] ?? 75
          const freq = inputs["freq"] ?? 120
          const distM = inputs["listenDist"] ?? 1.0
          const bassDb = inputs["bassBoost"] ?? 2
          const bassWeight = freq <= 180 ? bassDb : bassDb * 0.15
          const powerW = Math.max(0.5, (gain / 100) * (gain / 100) * 30 * Math.pow(10, bassWeight / 20))
          const spl = Math.max(40, 76 + 10 * Math.log10(powerW) - 20 * Math.log10(distM))
          return `= 76 + 10 \\log_{10}({\\color{#D96D36}${powerW.toFixed(1)}\\text{ W}}) - 20\\log_{10}({\\color{#D96D36}${distM.toFixed(1)}\\text{ m}}) = \\mathbf{${spl.toFixed(1)}\\text{ dB}}`
        },
      },
      {
        name: "Cone & Passive Radiator Excursion",
        formula: "x_{\\text{peak}} \\propto \\frac{\\sqrt{P_e}}{f^2}",
        description: "Low bass frequencies require quadratically larger cone travel (excursion) to move the same acoustic air volume.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.0\\text{ mm}\\;(\\text{Seized})}}"
          const gain = inputs["volume"] ?? 75
          const freq = inputs["freq"] ?? 120
          const bassDb = inputs["bassBoost"] ?? 2
          const bassWeight = freq <= 180 ? bassDb : bassDb * 0.15
          const powerW = Math.max(0.5, (gain / 100) * (gain / 100) * 30 * Math.pow(10, bassWeight / 20))
          const xMm = Math.min(12.5, (Math.sqrt(powerW) * 16000) / (freq * freq))
          return `f = {\\color{#D96D36}${freq}\\text{ Hz}},\\; \\text{EQ } {\\color{#D96D36}${bassDb >= 0 ? "+" : ""}${bassDb}\\text{ dB}} \\implies x_{\\text{peak}} = \\mathbf{${xMm.toFixed(2)}\\text{ mm}}`
        },
      },
    ],
    parts: [
      { id: "speaker-enclosure", name: "Sealed Acoustic Chassis & Grille", material: "ABS Core / Woven Acoustic Fabric", count: 1, role: "Airtight Acoustic Resonance Cavity", massKg: 0.34 },
      { id: "acoustic-drivers", name: "Dual Neodymium Voice-Coil Drivers", material: "NdFeB Magnet / Copper Coil / Polymer Cone", count: 2, role: "Electromagnetic Air Vibration", massKg: 0.28 },
      { id: "passive-radiators", name: "Twin Side Passive Bass Radiators", material: "Butyl Rubber Surround / Aluminum Mass", count: 2, role: "Low-Frequency Pressure Amplification", massKg: 0.14 },
      { id: "bluetooth-pcb", name: "Bluetooth 5.3 SoC & Class-D Amp PCB", material: "FR-4 PCB / Gold RF Antenna / Heatsink", count: 1, role: "Wireless Decoding & Power Amplification", massKg: 0.08 },
      { id: "battery-pack", name: "Dual 18650 Li-Ion Battery Pack", material: "Lithium-Ion Cells / Nickel Busbars", count: 2, role: "7.4 V High-Current Portable Power", massKg: 0.12 },
    ],
    inputs: [
      { id: "volume", label: "Amplifier Volume", min: 15, max: 100, defaultVal: 75, unit: "%", step: 5 },
      { id: "freq", label: "Tone Frequency", min: 40, max: 1200, defaultVal: 120, unit: "Hz", step: 20 },
      { id: "listenDist", label: "Listener Distance", min: 0.5, max: 6.0, defaultVal: 1.0, unit: "m", step: 0.5 },
      { id: "bassBoost", label: "DSP Bass EQ", min: -6, max: 6, defaultVal: 2, unit: "dB", step: 1 },
    ],
    colorAccent: "text-orange-500",
  },
]
