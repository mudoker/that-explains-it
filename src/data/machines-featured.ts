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
        const wind = inputs["crosswind"] ?? 2
        const fuelPct = inputs["fuelLevel"] ?? 75
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Valve Flare / No Spark", subText: "Vapor Pressure: Unstable • Flame: Fault • Cutout", isWarning: true }
        }
        const pBar = (1.1 + amb * 0.052).toFixed(2)
        const windCool = wind * 14
        const flameMm = Math.max(8, Math.round(14 + flow * 0.42 - wind * 1.1))
        const tempC = Math.max(650, Math.round(880 + flow * 3.8 + (amb - 20) * 1.5 - windCool))
        const burnMin = Math.round((fuelPct / 100) * (1800 / Math.max(25, flow)))
        return {
          value: tempC,
          formatted: tempC.toLocaleString(),
          state: `${flameMm} mm Flame · ${pBar} bar · ${wind} m/s Wind`,
          subText: `Burn Time: ~${burnMin} min (${fuelPct}% tank) • Spark: 1,600°C Ferrocerium • Venturi Hood`,
          isWarning: wind >= 10,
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
      {
        name: "Windguard Stability & Tank Autonomy",
        formula: "t_{\\text{burn}} = \\frac{m_{\\text{fuel}} \\cdot f_{\\text{fill}}}{\\dot{m}_{\\text{jet}}}, \\quad \\theta_{\\text{tilt}} = \\arctan\\!\\left(\\frac{u_{\\text{wind}}}{u_{\\text{jet}}}\\right)",
        description: "Perforated windguard chimney damps crosswind tilt while fuel autonomy scales inversely with valve flow.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0\\text{ min}\\;(\\text{Venting})}}"
          const flow = inputs["gasFlow"] ?? 65
          const wind = inputs["crosswind"] ?? 2
          const fuelPct = inputs["fuelLevel"] ?? 75
          const burnMin = Math.round((fuelPct / 100) * (1800 / Math.max(25, flow)))
          const tiltDeg = Math.round((Math.atan((wind * 0.45) / (1.5 + flow * 0.04)) * 180) / Math.PI)
          return `f={\\color{#D96D36}${fuelPct}\\%} \\implies t_{\\text{burn}} = \\mathbf{${burnMin}\\text{ min}},\\;\\; u_w={\\color{#D96D36}${wind}\\text{ m/s}} \\implies \\theta = \\mathbf{${tiltDeg}^\\circ}`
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
      { id: "crosswind", label: "Crosswind Speed", min: 0, max: 12, defaultVal: 2, unit: "m/s", step: 1 },
      { id: "fuelLevel", label: "Tank Fill Level", min: 10, max: 100, defaultVal: 75, unit: "%", step: 5 },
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
        const bpc = inputs["colorDepth"] ?? 10
        const od = inputs["overdrive"] ?? 2
        if (isBroken) {
          return { value: 0, formatted: "0", state: "Backlight / PSU Fault", subText: "Bandwidth: 0 Gbps • Power: 0 W • No Signal", isWarning: true }
        }
        const nits = Math.round(60 + bright * 4.4)
        const gbps = ((3840 * 2160 * (bpc * 3) * hz) / 1e9).toFixed(1)
        const gtgMs = Math.max(0.8, 4.2 - od * 1.1).toFixed(1)
        const frameMs = (1000 / hz).toFixed(1)
        return {
          value: nits,
          formatted: String(nits),
          state: `${hz} Hz · ${bpc}-bit · ${gbps} Gbps`,
          subText: `Frame: ${frameMs} ms • GtG: ${gtgMs} ms (OD Lv.${od}) • Power: ${Math.round(14 + bright * 0.34 + (hz - 60) * 0.04)} W`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "DisplayPort 4K Pixel Bandwidth",
        formula: "R_{\\text{bit}} = W \\cdot H \\cdot (3 b_{\\text{ch}}) \\cdot f_{\\text{refresh}}",
        description: "Raw video data rate streamed from GPU into the T-CON timing controller every second.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.0\\text{ Gbps}\\;(\\text{Link Lost})}}"
          const hz = inputs["refreshHz"] ?? 144
          const bpc = inputs["colorDepth"] ?? 10
          const bits = bpc * 3
          const gbps = ((3840 * 2160 * bits * hz) / 1e9).toFixed(1)
          return `= 3840 \\times 2160 \\times {\\color{#D96D36}${bits}\\text{ bit}} \\times {\\color{#D96D36}${hz}\\text{ Hz}} = \\mathbf{${gbps}\\text{ Gbps}}`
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
      {
        name: "Frame Time & LCD Overdrive Response",
        formula: "t_{\\text{frame}} = \\frac{1000}{f_{\\text{refresh}}}, \\quad t_{\\text{GtG}} = t_0 - k_{\\text{OD}} \\cdot L_{\\text{OD}}",
        description: "Higher voltage overdrive accelerates nematic twist so pixel GtG finishes cleanly inside each refresh frame.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{\\infty\\text{ ms}\\;(\\text{No Scanout})}}"
          const hz = inputs["refreshHz"] ?? 144
          const od = inputs["overdrive"] ?? 2
          const frameMs = (1000 / hz).toFixed(2)
          const gtgMs = Math.max(0.8, 4.2 - od * 1.1).toFixed(1)
          return `t_{\\text{frame}} = \\frac{1000}{{\\color{#D96D36}${hz}}} = \\mathbf{${frameMs}\\text{ ms}},\\;\\; \\text{OD Lv.}{\\color{#D96D36}${od}} \\implies t_{\\text{GtG}} = \\mathbf{${gtgMs}\\text{ ms}}`
        },
      },
    ],
    parts: [
      { id: "vesa-stand", name: "Articulated VESA 100×100 Stand", material: "Cast Aluminum / Steel Spring", count: 1, role: "Ergonomic Height, Tilt & Counterbalance", massKg: 1.9 },
      { id: "rear-chassis", name: "Rear Thermal Chassis & OSD Joystick", material: "Matte ABS / Louvered Vents / Steel Frame", count: 1, role: "Rear Structural Enclosure, Exhaust Vents & 5-Way OSD Control", massKg: 0.9 },
      { id: "tcon-psu", name: "PSU Power Board & 4K T-CON Scaler PCB", material: "FR-4 PCB / Copper Toroid / FPC", count: 2, role: "Power Conversion & 4K Timing Control", massKg: 0.7 },
      { id: "led-backlight", name: "24-Emitter Edge-Lit LED Backlight Array", material: "InGaN Blue LEDs + Phosphor", count: 24, role: "Uniform White Illumination Source", massKg: 0.5 },
      { id: "lgp-diffuser", name: "PMMA Light Guide Plate & BEF Prism", material: "Optical Acrylic / Micro-Prism Film", count: 2, role: "Edge-to-Plane Light Spreading", massKg: 0.9 },
      { id: "rgb-liquid-crystal", name: "TFT Liquid Crystal & RGB Color Matrix", material: "Aluminosilicate Glass / RGB Dyes", count: 1, role: "24.9M Sub-Pixel Light Modulation", massKg: 1.1 },
      { id: "front-polarizer", name: "Anti-Glare Polarizer & Ultra-Thin Bezel", material: "PVA Polarizer / Matte Polymer", count: 1, role: "Final Polarization & Glare Reduction", massKg: 0.7 },
    ],
    inputs: [
      { id: "brightness", label: "LED Backlight", min: 15, max: 100, defaultVal: 75, unit: "%", step: 5 },
      { id: "refreshHz", label: "Refresh Rate", min: 60, max: 240, defaultVal: 144, unit: "Hz", step: 12 },
      { id: "colorDepth", label: "Color Depth", min: 8, max: 12, defaultVal: 10, unit: "bit", step: 2 },
      { id: "overdrive", label: "LCD Overdrive", min: 0, max: 3, defaultVal: 2, unit: "lvl", step: 1 },
    ],
    colorAccent: "text-sky-500",
  },
  {
    id: "tesla-ev",
    name: "V12 Gasoline Performance SUV",
    shortName: "V12 Gasoline SUV",
    category: "Automotive",
    tagline: "Front-mid 65° V12 (725 CV) -> Carbon torque tube -> Rear 8-speed DCT + Front PTU all-wheel drive.",
    description:
      "A four-door, four-seat performance SUV powered by a naturally aspirated 6.5-liter 65° V12 mounted behind the front axle. A carbon torque tube drives the rear 8-speed dual-clutch transaxle, while a front power-transfer unit adds all-wheel drive and 48V active suspension helps control body roll.",
    dimensions: { length: "4.97 m", diameter: "2.03 m", weight: "2,180 kg", scale: "1:18 Architectural" },
    operatingPoint: "725 CV (533 kW) @ 7,750 RPM, 716 N·m @ 6,250 RPM, 0–100 km/h in 3.3 s, >310 km/h",
    breakScenario: {
      title: "V12 Exhaust Header Overheat & PTU Thermal Cutoff",
      consequence: "Sustained redline load with restricted oil cooling overheats the 65° V12 headers and triggers limp mode.",
      solverImpact: "Engine ECU cuts fuel at 3,000 RPM; front PTU clutches decouple AWD.",
    },
    failureModes: [
      {
        id: "battery-runaway",
        title: "6.5L V12 Exhaust Header Overheat",
        shortName: "V12 Overheat",
        cause: "Oil cooler restriction under sustained 8,250 RPM load superheats the 12 Inconel headers.",
        consequence: "Flames and dense smoke vent from the front-mid V12 bay; ECU cuts fuel injectors.",
        solverImpact: "Engine power drops to 0 kW; cooling fans run at 100%.",
        affectedPartId: "v12-engine",
        effect: "fire",
        origin: [0.96, 0.05, 0.15],
      },
      {
        id: "inverter-fault",
        title: "Rear 8-Speed DCT Clutch Slip",
        shortName: "DCT Overheat",
        cause: "Repeated launch-control starts overheat the wet dual-clutch pack inside the rear transaxle.",
        consequence: "Smoke vents from the rear transaxle; transmission locks into safe neutral.",
        solverImpact: "Rear wheel torque drops to 0 N·m; transaxle pump circulates max fluid.",
        affectedPartId: "rear-drive-unit",
        effect: "smoke",
        origin: [-1.42, -0.05, 0.05],
      },
    ],
    heroMetric: {
      label: "V12 Output Power",
      unit: "kW",
      max: 550,
      initial: 360,
      compute: (inputs, isBroken) => {
        const pedal = inputs["accelerator"] ?? 65
        const speedKmh = inputs["speedKmh"] ?? 140
        const gear = Math.round(inputs["gear"] ?? 4)
        const damperPct = inputs["damperStiff"] ?? 65
        if (isBroken) {
          return { value: 0, formatted: "0", state: "ECU Fuel Cut · Limp Mode", subText: "Torque: 0 N·m • 8-Speed DCT Disengaged", isWarning: true }
        }
        const gearRatios = [3.9, 2.75, 2.02, 1.54, 1.21, 0.98, 0.81, 0.67]
        const ratio = gearRatios[Math.max(0, Math.min(7, gear - 1))]
        const rpm = Math.round(1800 + (pedal / 100) * 6200)
        const torqueNm = Math.round(570 + 146 * Math.sin(Math.min(1, rpm / 6250) * (Math.PI / 2)))
        const powerKw = Math.min(533, Math.round((torqueNm * ((rpm * 2 * Math.PI) / 60)) / 1000))
        const cv = Math.round(powerKw * 1.3596)
        const vMs = speedKmh / 3.6
        const dragKw = (0.5 * 1.225 * 0.315 * 2.58 * vMs * vMs * vMs) / 1000
        const wheelForceKn = ((torqueNm * ratio * 3.55 * 0.92) / 0.365) / 1000
        const rollDeg = Math.max(0.2, 2.1 * (1 - damperPct / 130)).toFixed(1)
        return {
          value: powerKw,
          formatted: String(powerKw),
          state: `${cv} CV · Gear ${gear} · ${rpm.toLocaleString()} RPM`,
          subText: `Wheel Thrust: ${wheelForceKn.toFixed(1)} kN • Aero Drag: ${dragKw.toFixed(1)} kW • 48V Roll: ${rollDeg}°`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Naturally Aspirated 65° V12 Shaft Power",
        formula: "P_{\\text{V12}} = \\tau \\cdot \\omega = \\frac{\\tau \\cdot 2\\pi \\cdot \\text{RPM}}{60\\,000}",
        description: "The 6,496 cc F140IA V12 delivers 80% of its 716 N·m peak torque from just 2,100 RPM up to 8,250 RPM.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0\\text{ kW}\\;(\\text{ECU Fuel Cut})}}"
          const pedal = inputs["accelerator"] ?? 65
          const rpm = Math.round(1800 + (pedal / 100) * 6200)
          const tau = Math.round(570 + 146 * Math.sin(Math.min(1, rpm / 6250) * (Math.PI / 2)))
          const p = Math.min(533, Math.round((tau * ((rpm * 2 * Math.PI) / 60)) / 1000))
          return `= \\frac{{\\color{#D96D36}${tau}\\text{ N}\\cdot\\text{m}} \\cdot 2\\pi({\\color{#D96D36}${rpm}})}{60\\,000} = \\mathbf{${p}\\text{ kW}}`
        },
      },
      {
        name: "High-Speed Aerodynamic Drag Power",
        formula: "P_{\\text{drag}} = \\frac{1}{2} \\rho C_d A v^3",
        description: "Aerobridge hood ducts and a carbon underbody diffuser manage airflow past 310 km/h.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.0\\text{ kW}\\;(\\text{Stopped})}}"
          const kmh = inputs["speedKmh"] ?? 140
          const v = kmh / 3.6
          const pDrag = (0.5 * 1.225 * 0.315 * 2.58 * v * v * v) / 1000
          return `= 0.5(1.225)(0.315)(2.58)({\\color{#D96D36}${v.toFixed(1)}\\text{ m/s}})^3 = \\mathbf{${pDrag.toFixed(1)}\\text{ kW}}`
        },
      },
      {
        name: "8-Speed DCT Wheel Tractive Force & 48V Roll Control",
        formula: "F_{\\text{wheel}} = \\frac{\\tau_{\\text{V12}} \\cdot i_{\\text{gear}} \\cdot i_{\\text{diff}} \\cdot \\eta_{\\text{DCT}}}{r_{\\text{tire}}}",
        description: "Rear 8-speed dual-clutch gearing multiplies V12 torque while 48V active actuators counter lateral body roll.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{0.0\\text{ kN}\\;(\\text{Neutral Lock})}}"
          const pedal = inputs["accelerator"] ?? 65
          const gear = Math.round(inputs["gear"] ?? 4)
          const damperPct = inputs["damperStiff"] ?? 65
          const gearRatios = [3.9, 2.75, 2.02, 1.54, 1.21, 0.98, 0.81, 0.67]
          const ratio = gearRatios[Math.max(0, Math.min(7, gear - 1))]
          const rpm = Math.round(1800 + (pedal / 100) * 6200)
          const tau = Math.round(570 + 146 * Math.sin(Math.min(1, rpm / 6250) * (Math.PI / 2)))
          const fKn = ((tau * ratio * 3.55 * 0.92) / 0.365) / 1000
          const rollDeg = Math.max(0.2, 2.1 * (1 - damperPct / 130)).toFixed(1)
          return `\\text{G}{\\color{#D96D36}${gear}}\\; (i=${ratio.toFixed(2)}) \\implies F_{\\text{wheel}} = \\mathbf{${fKn.toFixed(1)}\\text{ kN}},\\;\\; \\phi_{\\text{roll}} = \\mathbf{${rollDeg}^\\circ}`
        },
      },
    ],
    parts: [
      { id: "v12-engine", name: "6.5L 65° V12 (F140IA) & Radiator", material: "Aluminum Block / Rosso Plenums / Inconel", count: 12, role: "725 CV Naturally Aspirated Propulsion", massKg: 265 },
      { id: "fuel-tank", name: "Saddle Fuel Tank, Pump & Feed Lines", material: "Coated Steel / In-Tank Pump / High-Pressure Lines", count: 1, role: "Stores and meters gasoline to both cylinder banks", massKg: 68 },
      { id: "aux-battery-48v", name: "48V Active-Suspension Lithium Battery", material: "48V Li-Ion Module / Finned Lid / HV Harness", count: 1, role: "Powers 48V active suspension dampers and fuel pump", massKg: 14 },
      { id: "aero-undertray", name: "Carbon Aero Undertray & Spaceframe Rails", material: "Carbon Composite Pans / Extruded Aluminum Sills / Venturi Fins", count: 2, role: "Ground-effect downforce, sump cooling and chassis stiffness", massKg: 74 },
      { id: "exhaust-system", name: "Dual Stainless Exhaust, Catalysts & Silencer", material: "Inconel Headers / Twin Cats / Dual-Chamber Silencer", count: 2, role: "Routes and tunes V12 exhaust gas to quad rear tips", massKg: 38 },
      { id: "drive-shaft", name: "Carbon-Fiber Torque Tube & Steel Prop Shaft", material: "Carbon Composite / Splined Steel / CV Joints", count: 1, role: "Carries crankshaft torque to the rear transaxle", massKg: 24 },
      { id: "rear-drive-unit", name: "Rear 8-Speed F1 DCT Transaxle & E-Diff3", material: "Cast Aluminum / Carbon Torque Tube", count: 1, role: "49:51 Balance & Lightning Shifts", massKg: 118 },
      { id: "front-drive-unit", name: "Front 2-Speed PTU (4RM-S AWD)", material: "Forged Steel Gears / Twin Wet Clutches", count: 1, role: "On-Demand Front-Axle Torque Vectoring", massKg: 42 },
      { id: "wheels-suspension", name: "48V Active Suspension, Performance Brakes & Wheels", material: "Active Dampers / Carbon-Ceramic / 22\"–23\"", count: 4, role: "Body-Roll Control and High-Speed Braking", massKg: 162 },
      { id: "cabin-interior", name: "Dual-Cockpit 4-Seat GT Cabin", material: "Semi-Aniline Leather / Carbon / Manettino", count: 4, role: "Driver & Co-Driver Ergonomics", massKg: 230 },
      { id: "aero-body", name: "Sculpted Crimson Body & Carbon Roof", material: "Aluminum Panels / Carbon-Fiber Roof", count: 1, role: "Aerodynamic Body and Low Center of Gravity", massKg: 350 },
    ],
    inputs: [
      { id: "accelerator", label: "Throttle Pedal", min: 10, max: 100, defaultVal: 65, unit: "%", step: 5 },
      { id: "speedKmh", label: "Autobahn Speed", min: 40, max: 310, defaultVal: 140, unit: "km/h", step: 10 },
      { id: "gear", label: "8-Speed DCT Gear", min: 1, max: 8, defaultVal: 4, unit: "G", step: 1 },
      { id: "damperStiff", label: "48V Active Damper", min: 20, max: 100, defaultVal: 65, unit: "%", step: 5 },
    ],
    colorAccent: "text-orange-500",
  },
]
