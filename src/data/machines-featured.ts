import type { MachineDefinition } from "@/types/machine"

export const FEATURED_MACHINES: MachineDefinition[] = [
  {
    id: "pocket-lighter",
    name: "Windproof Flint & Butane Pocket Lighter",
    shortName: "Pocket Lighter",
    category: "Everyday Mechanics",
    tagline: "Pressurized liquid butane tank -> Brass jet valve -> 16-tooth flint striker -> Perforated windguard flame.",
    description:
      "A pocket-sized combustion device storing liquid butane at ~2.2 bar. Pressing the thumb lever lifts a precision brass jet valve so liquid flashes into flammable vapor, while spinning the knurled steel striker wheel shaves 1,600°C pyrophoric sparks off a spring-loaded ferrocerium flint rod to ignite a steady flame.",
    dimensions: { length: "0.08 m", diameter: "0.025 m", weight: "0.022 kg", scale: "4:1 Magnified" },
    operatingPoint: "2.2 bar Butane Vapor, 1,600°C Flint Spark, 1,100°C Diffusion Flame",
    breakScenario: {
      title: "Valve O-Ring Leak & Uncontrolled Flare-Up",
      consequence: "Damaged brass regulator seal floods excess butane vapor into the windguard chimney, causing a tall flare-up.",
      solverImpact: "Controlled laminar flame destabilizes; fuel depletes rapidly with heavy smoke.",
    },
    failureModes: [
      {
        id: "valve-flare",
        title: "Jet Valve Seal Flare-Up",
        shortName: "Valve Flare",
        cause: "Cracked O-ring lets raw liquid butane surge past the brass jet orifice.",
        consequence: "Excess vapor ignites violently above the windguard chimney.",
        solverImpact: "Flame height surges uncontrollably; fuel pressure drops rapidly.",
        affectedPartId: "gas-valve",
        effect: "fire",
        origin: [-0.22, 0.72, 0.10],
      },
      {
        id: "flint-jam",
        title: "Worn Flint Spring Jam",
        shortName: "Flint Jam",
        cause: "Depleted ferrocerium rod wedges between the brass guide tube and 16-tooth striker wheel.",
        consequence: "Striker wheel locks up; no pyrophoric spark reaches the butane jet.",
        solverImpact: "Ignition fails (0°C flame); unburned butane vents.",
        affectedPartId: "flint-striker",
        effect: "smoke",
        origin: [0.20, 0.65, 0.12],
      },
    ],
    heroMetric: {
      label: "Flame Temperature",
      unit: "°C",
      max: 1450,
      initial: 1120,
      compute: (inputs, isBroken) => {
        const flow = inputs["gasFlow"] ?? 65
        const amb = inputs["ambientTemp"] ?? 22
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Valve Flare / No Spark", subText: "Vapor Pressure: Unstable • Flame: Fault • Cutout", isWarning: true }
        }
        const pBar = (1.1 + amb * 0.052).toFixed(2)
        const flameMm = Math.round(14 + flow * 0.42)
        const tempC = Math.round(880 + flow * 3.8)
        return {
          value: tempC,
          formatted: tempC.toLocaleString(),
          state: `${flameMm} mm Flame · ${pBar} bar`,
          subText: `Fuel: Isobutane C₄H₁₀ • Spark: 1,600°C Ferrocerium • Air Mix: Venturi Hood`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Butane Combustion Reaction",
        formula: "2\\text{C}_4\\text{H}_{10} + 13\\text{O}_2 \\longrightarrow 8\\text{CO}_2 + 10\\text{H}_2\\text{O} + \\Delta H",
        description: "Complete oxidation of vaporized butane releases 49.5 MJ/kg of thermal energy.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "\\implies {\\color{#DF6347}\\mathbf{\\text{Incomplete Burn / Soot}}}"
          const flow = inputs["gasFlow"] ?? 65
          const watts = Math.round(18 + flow * 0.65)
          return `\\text{Flow } {\\color{#D96D36}${flow}\\%} \\implies \\dot{Q}_{\\text{flame}} = \\mathbf{${watts}\\text{ W}}`
        },
      },
      {
        name: "Antoine Vapor Pressure (Butane)",
        formula: "P_{\\text{vap}}(T) = 10^{A - \\frac{B}{C + T}}",
        description: "Warmth raises tank vapor pressure, forcing faster gas flow through the brass jet orifice.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.00\\text{ bar}\\;(\\text{Leak})}}"
          const t = inputs["ambientTemp"] ?? 22
          const p = (1.1 + t * 0.052).toFixed(2)
          return `T = {\\color{#D96D36}${t}^\\circ\\text{C}} \\implies P_{\\text{tank}} = \\mathbf{${p}\\text{ bar}}`
        },
      },
    ],
    parts: [
      { id: "butane-tank", name: "Dual-Chamber Butane Tank & Dip Tube", material: "High-Pressure Nylon / Cotton Wick", count: 1, role: "2.2 bar Liquid Fuel Storage", massKg: 0.01 },
      { id: "gas-valve", name: "Brass Jet Valve, Adjuster & Thumb Lever", material: "Machined Brass / Steel Spring", count: 1, role: "Pressure Reduction & Fuel Metering", massKg: 0.005 },
      { id: "flint-striker", name: "16-Tooth Striker Wheel & Flint Spring", material: "Hardened Steel / Ferrocerium Rod", count: 1, role: "1,600°C Pyrophoric Spark Generation", massKg: 0.004 },
      { id: "windguard-hood", name: "Perforated Stainless Windguard Chimney", material: "Stamped 304 Stainless Steel", count: 1, role: "Draft Shielding & Air Mixing", massKg: 0.003 },
    ],
    inputs: [
      { id: "gasFlow", label: "Valve Flow Adjust", min: 20, max: 100, defaultVal: 65, unit: "%", step: 5 },
      { id: "ambientTemp", label: "Ambient Temp", min: 0, max: 40, defaultVal: 22, unit: "°C", step: 2 },
    ],
    colorAccent: "text-orange-500",
  },
  {
    id: "desktop-monitor",
    name: "4K IPS / LED Desktop Monitor",
    shortName: "4K Desktop Monitor",
    category: "Consumer Electronics",
    tagline: "24-LED backlight -> LGP diffuser -> TFT liquid crystal -> 36 RGB sub-pixels -> T-CON 4K scaler.",
    description:
      "A 27-inch 4K UHD precision display built from 6 laminated optical layers. White light from 24 edge-lit LEDs spreads uniformly through a PMMA light guide plate, passes through voltage-twisted liquid crystals controlled by a 4K T-CON scaler PCB, and filters through 24.8 million RGB sub-pixels to paint razor-sharp images.",
    dimensions: { length: "0.61 m", diameter: "0.37 m", weight: "5.8 kg", scale: "1:1 Product" },
    operatingPoint: "3840×2160 (4K UHD), 144 Hz Refresh, 400 nits Peak Brightness, 10-bit Color",
    breakScenario: {
      title: "PSU Capacitor Blowout & Backlight Driver Failure",
      consequence: "Failed electrolytic capacitor on the PSU board drops the 24 V LED backlight rail to zero, blacking out the panel.",
      solverImpact: "Luminance drops to 0 nits, PSU emits smoke, DisplayPort sync lost.",
    },
    failureModes: [
      {
        id: "psu-cap-blow",
        title: "PSU Capacitor Overheat",
        shortName: "PSU Fault",
        cause: "Aging electrolytic capacitor shorts on the internal AC-to-DC power supply board.",
        consequence: "Smoke vents from the rear left PSU bay; 24 V LED rail collapses.",
        solverImpact: "Brightness drops to 0 nits; monitor powers off.",
        affectedPartId: "tcon-psu",
        effect: "fire",
        origin: [-0.76, 0.25, -0.22],
      },
      {
        id: "backlight-fail",
        title: "Edge-Lit LED Strip Open Circuit",
        shortName: "Backlight Out",
        cause: "Thermal fatigue breaks the series string of 24 edge-lit white LED emitters.",
        consequence: "LCD matrix still twists, but zero backlight penetrates the screen.",
        solverImpact: "Peak luminance drops to 0 nits; smoke marks lower LED driver.",
        affectedPartId: "led-backlight",
        effect: "smoke",
        origin: [0, -0.52, 0.02],
      },
    ],
    heroMetric: {
      label: "Display Luminance",
      unit: "nits",
      max: 600,
      initial: 380,
      compute: (inputs, isBroken) => {
        const bright = inputs["brightness"] ?? 75
        const hz = inputs["refreshHz"] ?? 144
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Backlight / PSU Fault", subText: "Bandwidth: 0 Gbps • Power: 0 W • No Signal", isWarning: true }
        }
        const nits = Math.round(60 + bright * 4.4)
        const gbps = ((3840 * 2160 * 30 * hz) / 1e9).toFixed(1)
        return {
          value: nits,
          formatted: String(nits),
          state: `${hz} Hz · ${gbps} Gbps 4K`,
          subText: `Sub-Pixels: 24.9M RGB • Power: ${Math.round(14 + bright * 0.34)} W • Response: 1.0 ms GtG`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "DisplayPort 4K Pixel Bandwidth",
        formula: "R_{\\text{bit}} = W \\cdot H \\cdot b_{\\text{color}} \\cdot f_{\\text{refresh}}",
        description: "Raw video data rate streamed from GPU into the T-CON timing controller every second.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.0\\text{ Gbps}\\;(\\text{Link Lost})}}"
          const hz = inputs["refreshHz"] ?? 144
          const gbps = ((3840 * 2160 * 30 * hz) / 1e9).toFixed(1)
          return `= 3840 \\times 2160 \\times 30\\text{ bit} \\times {\\color{#D96D36}${hz}\\text{ Hz}} = \\mathbf{${gbps}\\text{ Gbps}}`
        },
      },
      {
        name: "Malus Polarizer Light Transmission",
        formula: "I_{\\text{out}} = I_{\\text{LED}} \\cdot \\cos^2(\\theta_{\\text{LC}})",
        description: "TFT pixel voltage rotates liquid crystal angle θ to dim or open each RGB sub-pixel.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0\\text{ nits}}"
          const b = inputs["brightness"] ?? 75
          const nits = Math.round(60 + b * 4.4)
          return `\\text{PWM } {\\color{#D96D36}${b}\\%} \\implies I_{\\text{out}} = \\mathbf{${nits}\\text{ cd/m}^2\\;(\\text{nits})}`
        },
      },
    ],
    parts: [
      { id: "vesa-stand", name: "Articulated VESA 100×100 Stand", material: "Cast Aluminum / Steel Spring", count: 1, role: "Ergonomic Height, Tilt & Counterbalance", massKg: 1.9 },
      { id: "tcon-psu", name: "PSU Power Board & 4K T-CON Scaler PCB", material: "FR-4 PCB / Copper Toroid / FPC", count: 2, role: "Power Conversion & 4K Timing Control", massKg: 0.7 },
      { id: "led-backlight", name: "24-Emitter Edge-Lit LED Backlight Array", material: "InGaN Blue LEDs + Phosphor", count: 24, role: "Uniform White Illumination Source", massKg: 0.5 },
      { id: "lgp-diffuser", name: "PMMA Light Guide Plate & BEF Prism", material: "Optical Acrylic / Micro-Prism Film", count: 2, role: "Edge-to-Plane Light Spreading", massKg: 0.9 },
      { id: "rgb-liquid-crystal", name: "TFT Liquid Crystal & RGB Color Matrix", material: "Aluminosilicate Glass / RGB Dyes", count: 1, role: "24.9M Sub-Pixel Light Modulation", massKg: 1.1 },
      { id: "front-polarizer", name: "Anti-Glare Polarizer & Ultra-Thin Bezel", material: "PVA Polarizer / Matte Polymer", count: 1, role: "Final Polarization & Glare Reduction", massKg: 0.7 },
    ],
    inputs: [
      { id: "brightness", label: "LED Backlight", min: 15, max: 100, defaultVal: 75, unit: "%", step: 5 },
      { id: "refreshHz", label: "Refresh Rate", min: 60, max: 240, defaultVal: 144, unit: "Hz", step: 12 },
    ],
    colorAccent: "text-sky-500",
  },
  {
    id: "tesla-ev",
    name: "Tesla Dual-Motor AWD Electric Car",
    shortName: "Tesla Dual-Motor EV",
    category: "Automotive",
    tagline: "Structural 4680 battery skateboard -> 400 V SiC inverters -> Dual AWD motors -> Cd 0.219 fastback.",
    description:
      "A ground-up electric vehicle built around a floor-mounted structural 4680 Lithium-Ion battery pack. Silicon-Carbide (SiC) inverters convert 400 V DC into 3-phase AC driving front induction and rear permanent-magnet motors with instant torque and regenerative braking.",
    dimensions: { length: "4.72 m", diameter: "1.85 m", weight: "1,830 kg", scale: "1:18 Architectural" },
    operatingPoint: "366 kW (491 HP) Dual-Motor AWD, 82 kWh Pack, 0–100 km/h in 3.3 s, Cd 0.219",
    breakScenario: {
      title: "4680 Battery Cell Thermal Runaway & Pyro-Fuse Trip",
      consequence: "Internal cell short triggers exothermic venting; BMS fires the pyro-fuse to isolate the 400 V HV busbars.",
      solverImpact: "Traction power drops to 0 kW, HV contactors open, thermal smoke vents under floor.",
    },
    failureModes: [
      {
        id: "battery-runaway",
        title: "4680 Battery Thermal Runaway",
        shortName: "Cell Runaway",
        cause: "Separator puncture in a 4680 module triggers rapid exothermic heat propagation.",
        consequence: "Flames & dense smoke erupt from the underfloor skateboard pack; pyro-fuse disconnects HV.",
        solverImpact: "Traction output drops to 0 kW; BMS opens 400 V contactors.",
        affectedPartId: "battery-4680",
        effect: "fire",
        origin: [-0.35, -0.35, 0.20],
      },
      {
        id: "inverter-fault",
        title: "Rear SiC Inverter Overheat",
        shortName: "Inverter Fault",
        cause: "Coolant loop restriction overheats the rear silicon-carbide MOSFET power stage.",
        consequence: "Smoke vents from the rear drive unit; vehicle enters 0 kW safety limp shutdown.",
        solverImpact: "Rear torque drops to 0 N·m; Octovalve pumps max coolant.",
        affectedPartId: "rear-drive-unit",
        effect: "smoke",
        origin: [-1.42, -0.05, 0.05],
      },
    ],
    heroMetric: {
      label: "Traction Power",
      unit: "kW",
      max: 420,
      initial: 245,
      compute: (inputs, isBroken) => {
        const pedal = inputs["accelerator"] ?? 65
        const speedKmh = inputs["speedKmh"] ?? 110
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Pyro-Fuse Open · 0 V HV", subText: "Torque: 0 N·m • Drag: — • HV Bus Isolated", isWarning: true }
        }
        const powerKw = Math.round((pedal / 100) * 366)
        const vMs = speedKmh / 3.6
        const dragKw = (0.5 * 1.225 * 0.219 * 2.22 * vMs * vMs * vMs) / 1000
        const rangeKm = Math.round(82 / Math.max(0.11, (dragKw + 4.5) / Math.max(20, speedKmh)))
        return {
          value: powerKw,
          formatted: String(powerKw),
          state: `${Math.round(powerKw * 1.34)} HP · ${rangeKm} km Range`,
          subText: `Aero Drag: ${dragKw.toFixed(1)} kW @ ${speedKmh} km/h • 400 V DC • Dual AWD`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "3-Phase Electric Traction Power",
        formula: "P_{\\text{elec}} = V_{\\text{HV}} \\cdot I_{\\text{pack}} \\cdot \\eta_{\\text{SiC}}",
        description: "SiC inverter converts 400 V battery DC into 3-phase AC at ~96% efficiency.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= 400 \\cdot {\\color{#DF6347}0\\text{ A}} = {\\color{#DF6347}\\mathbf{0\\text{ kW}\\;(\\text{Pyro-Fuse})}}"
          const p = Math.round(((inputs["accelerator"] ?? 65) / 100) * 366)
          const amps = Math.round((p * 1000) / (400 * 0.96))
          return `= 400\\text{ V} \\cdot {\\color{#D96D36}${amps}\\text{ A}} \\cdot 0.96 = \\mathbf{${p}\\text{ kW}}`
        },
      },
      {
        name: "Aerodynamic Drag Power (Cd 0.219)",
        formula: "P_{\\text{drag}} = \\frac{1}{2} \\rho C_d A v^3",
        description: "Slippery fastback aerodynamics cut cubic highway wind drag to maximize EV range.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.0\\text{ kW}\\;(\\text{Stopped})}}"
          const kmh = inputs["speedKmh"] ?? 110
          const v = kmh / 3.6
          const pDrag = (0.5 * 1.225 * 0.219 * 2.22 * v * v * v) / 1000
          return `= 0.5(1.225)(0.219)(2.22)({\\color{#D96D36}${v.toFixed(1)}\\text{ m/s}})^3 = \\mathbf{${pDrag.toFixed(1)}\\text{ kW}}`
        },
      },
    ],
    parts: [
      { id: "battery-4680", name: "Structural 4680 Battery Pack & BMS", material: "48× 4680 Li-Ion Cells / Aluminum Tray", count: 48, role: "82 kWh Structural Energy Storage", massKg: 480 },
      { id: "rear-drive-unit", name: "Rear Permanent-Magnet Motor & SiC Inverter", material: "Copper Stator / NdFeB Rotor / SiC", count: 1, role: "Primary High-Efficiency Propulsion", massKg: 84 },
      { id: "front-drive-unit", name: "Front AC Induction Drive Unit", material: "Aluminum Rotor Cage / Copper Stator", count: 1, role: "On-Demand AWD Boost & Regen", massKg: 68 },
      { id: "wheels-suspension", name: "Coilover Suspension, Brakes & Aero Wheels", material: "Forged Alloy / Steel Springs / Discs", count: 4, role: "Traction, Handling & Braking", massKg: 145 },
      { id: "cabin-interior", name: "Minimalist Cabin & 15\" Touchscreen", material: "Vegan Leather / Aluminum / Glass", count: 1, role: "Driver Interface & Occupant Safety", massKg: 210 },
      { id: "aero-body", name: "Fastback Body & Panoramic Glass Roof", material: "Aluminum-Steel Hybrid / Tinted Glass", count: 1, role: "Cd 0.219 Low-Drag Enclosure", massKg: 340 },
    ],
    inputs: [
      { id: "accelerator", label: "Accelerator Pedal", min: 10, max: 100, defaultVal: 65, unit: "%", step: 5 },
      { id: "speedKmh", label: "Highway Speed", min: 40, max: 220, defaultVal: 110, unit: "km/h", step: 10 },
    ],
    colorAccent: "text-orange-500",
  },
]
