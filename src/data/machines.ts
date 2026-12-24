import type { MachineDefinition } from "@/types/machine"
import { DSA_MACHINES } from "@/data/algorithms"
import { CRYPTO_MACHINES } from "@/data/crypto"
import { CONSUMER_MACHINES } from "@/data/machines-consumer"
import { SMART_HOME_MACHINES } from "@/data/machines-smart-home"
import { FEATURED_MACHINES } from "@/data/machines-featured"
import { SHAZAM_MACHINES } from "@/data/machines-shazam"
import { LLM_MACHINES } from "@/data/machines-llm"
import { INTERNET_MACHINES } from "@/data/internet"
import { AGENT_MACHINES } from "@/data/agents"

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
      title: "Fan Blade Off (FBO) & Core Fire",
      consequence: "Sudden blade root fracture ejects debris into the Kevlar shroud, igniting compressor stall fire & dense exhaust smoke.",
      solverImpact: "Vibration spikes to 450 kN imbalance, containment ring absorbs impact, fuel cutoff & fire suppression engaged.",
    },
    failureModes: [
      { id: "fan-blade-off", title: "Fan blade release", shortName: "Fan blade", cause: "A blade root cracks under cyclic loading and separates from the fan disk.", consequence: "The released blade strikes the containment case and leaves the rotor badly unbalanced.", solverImpact: "Thrust is cut to zero; vibration and local smoke rise while the engine shuts down.", affectedPartId: "fan-rotor", effect: "fire", origin: [0, 0.12, -0.82] },
      { id: "combustor-overtemp", title: "Combustor over-temperature", shortName: "Combustor", cause: "Uneven fuel delivery creates a hot streak that exceeds the liner temperature limit.", consequence: "The combustor liner overheats and damages nearby turbine hardware.", solverImpact: "The model enters a hot-section shutdown with zero delivered thrust.", affectedPartId: "combustor", effect: "fire", origin: [0.62, 0.05, 0] },
      { id: "shaft-bearing-seizure", title: "Spool bearing seizure", shortName: "Bearing seizure", cause: "Loss of bearing lubrication increases friction until the spool can no longer rotate freely.", consequence: "The shaft slows sharply and heat builds around the bearing support.", solverImpact: "Rotor speed and thrust collapse; the local effect shows mechanical sparks.", affectedPartId: "lpt-shaft", effect: "mechanical", origin: [-0.38, 0, 0] },
    ],
    heroMetric: {
      label: "Thrust Output",
      unit: "kN",
      max: 400,
      initial: 338,
      compute: (inputs, isBroken) => {
        const throttle = (inputs["throttle"] ?? 85) / 100
        const altKm = inputs["altitudeKm"] ?? 0
        const oatC = inputs["oatC"] ?? 15
        if (isBroken) {
          return {
            value: 0,
            formatted: "0.0",
            state: "FBO Fire & Smoke",
            subText: "Blade detached • Core flameout fire • Imbalance 450 kN",
            isWarning: true,
          }
        }
        const rhoRatio = Math.exp(-altKm / 8.5) * (288.15 / (oatC + 273.15))
        const thrust = 338 * Math.pow(throttle, 2.2) * Math.min(1.15, rhoRatio)
        const n1 = Math.round(throttle * 2700)
        const t4 = Math.round(800 + throttle * 950 + (oatC - 15) * 2.2)
        const mFlow = throttle * 1250 * Math.min(1.15, rhoRatio)
        return {
          value: thrust,
          formatted: thrust.toFixed(1),
          state: altKm > 6 ? `Cruise FL${Math.round(altKm * 32.8)}` : throttle > 0.9 ? "Take-off Rating" : throttle > 0.5 ? "Climb Thrust" : "Ground Idle",
          subText: `N1: ${n1} RPM • TIT: ${t4} K • ρ/ρ₀: ${rhoRatio.toFixed(2)} • Mass Flow: ${mFlow.toFixed(0)} kg/s`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Brayton Thermal Efficiency",
        formula: "\\eta_{\\text{th}} = 1 - \\frac{1}{r_p^{\\,\\frac{\\gamma - 1}{\\gamma}}}",
        description: "Pressure ratio exponent determines baseline cycle thermodynamic boundary efficiency.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= 1 - \\frac{1}{{\\color{#DF6347}1.0}^{\\,0.286}} = {\\color{#DF6347}\\mathbf{0.0\\%\\;(\\text{Flameout})}}"
          const throttle = (inputs["throttle"] ?? 85) / 100
          const oatC = inputs["oatC"] ?? 15
          const rp = Number((12 + throttle * 30 * (288.15 / (oatC + 273.15))).toFixed(1))
          const eta = (1 - 1 / Math.pow(rp, 0.4 / 1.4)) * 100
          return `= 1 - \\frac{1}{{\\color{#D96D36}${rp}}^{\\,\\frac{1.4 - 1}{1.4}}} = \\mathbf{${eta.toFixed(1)}\\%}`
        },
      },
      {
        name: "Gross Momentum Thrust",
        formula: "F_{\\text{gross}} = \\dot{m}_{\\text{core}} v_{\\text{core}} + \\dot{m}_{\\text{bypass}} v_{\\text{bypass}} + (P_{\\text{exit}} - P_{\\text{amb}}) A_{\\text{exit}}",
        description: "Sum of cold bypass momentum and hot core expansion stream thrust scaled by atmospheric density ρ(h, T).",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0 \\cdot 0 + 0 \\cdot 0 + 0 = \\mathbf{0.0\\text{ kN}\\;(\\text{FBO Cutoff})}}"
          const throttle = (inputs["throttle"] ?? 85) / 100
          const bpr = inputs["bypass"] ?? 10
          const altKm = inputs["altitudeKm"] ?? 0
          const oatC = inputs["oatC"] ?? 15
          const rhoRatio = Math.min(1.15, Math.exp(-altKm / 8.5) * (288.15 / (oatC + 273.15)))
          const mTotal = throttle * 1250 * rhoRatio
          const mCore = mTotal / (1 + bpr)
          const mBypass = mTotal - mCore
          const vCore = Math.round(280 + throttle * 340)
          const vBypass = Math.round(140 + throttle * 145)
          const thrust = 338 * Math.pow(throttle, 2.2) * rhoRatio
          return `= {\\color{#D96D36}${mCore.toFixed(0)}}(${vCore}) + {\\color{#D96D36}${mBypass.toFixed(0)}}(${vBypass}) + \\Delta P A = \\mathbf{${thrust.toFixed(1)}\\text{ kN}}`
        },
      },
      {
        name: "Overall Pressure Ratio (OPR)",
        formula: "\\text{OPR} = \\Pi_{\\text{fan}} \\cdot \\Pi_{\\text{LPC}} \\cdot \\Pi_{\\text{HPC}}",
        description: "Total overall compression ratio across 16 stages of blisks and stators.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}1.0 \\times 1.0 \\times 1.0 = \\mathbf{1.0 : 1\\;(\\text{Surge})}}"
          const throttle = (inputs["throttle"] ?? 85) / 100
          const pFan = Number((1.2 + throttle * 0.45).toFixed(2))
          const pLpc = Number((1.8 + throttle * 0.9).toFixed(2))
          const pHpc = Number((5.5 + throttle * 4.0).toFixed(2))
          const opr = pFan * pLpc * pHpc
          return `= {\\color{#D96D36}${pFan}} \\times {\\color{#D96D36}${pLpc}} \\times {\\color{#D96D36}${pHpc}} = \\mathbf{${opr.toFixed(1)} : 1}`
        },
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
      { id: "altitudeKm", label: "Flight Altitude", min: 0, max: 12, defaultVal: 0, unit: "km", step: 1 },
      { id: "oatC", label: "Ambient OAT", min: -55, max: 45, defaultVal: 15, unit: "°C", step: 5 },
    ],
    colorAccent: "text-amber-500",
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
      title: "Master Rod Knuckle Pin Seizure & Cylinder Fire",
      consequence: "Lubrication starvation thermally welds the master bearing, fracturing Cylinder #4 rod and erupting oil fire & dark smoke.",
      solverImpact: "Oil pressure plunges to 0 psi, reciprocating torque locks up, exhaust manifold sparks and smokes heavily.",
    },
    failureModes: [
      { id: "master-rod-fracture", title: "Master connecting-rod fracture", shortName: "Rod fracture", cause: "Fatigue or oil starvation cracks the master rod at its crankpin bearing.", consequence: "The rod breaks the crankcase and the crankshaft loses its load path.", solverImpact: "Crankshaft speed and indicated power collapse; debris and sparks mark the crankcase.", affectedPartId: "master-rod", effect: "mechanical", origin: [0, 0.12, 0] },
      { id: "cylinder-overheat", title: "Cylinder head over-temperature", shortName: "Cylinder overheat", cause: "Restricted cooling airflow drives one finned cylinder beyond its thermal limit.", consequence: "The head distorts and combustion becomes unstable in that cylinder.", solverImpact: "Power falls and localized smoke appears at the overheated head.", affectedPartId: "cylinders", effect: "smoke", origin: [0, 1.65, 0] },
      { id: "ignition-misfire", title: "Ignition misfire", shortName: "Ignition misfire", cause: "A fouled plug or failed lead prevents the scheduled spark near top dead center.", consequence: "The affected cylinder misses a firing event and sends unburned mixture into the exhaust.", solverImpact: "Power becomes uneven and a brief exhaust puff marks the affected cylinder.", affectedPartId: "cylinders", effect: "smoke", origin: [1.3, 0.9, 0] },
    ],
    heroMetric: {
      label: "Brake Horsepower",
      unit: "BHP",
      max: 1500,
      initial: 1200,
      compute: (inputs, isBroken) => {
        const rpm = inputs["rpm"] ?? 2100
        const manifold = inputs["manifold"] ?? 38
        const spark = inputs["sparkAdv"] ?? 24
        const airspeed = inputs["airspeedKt"] ?? 110
        if (isBroken) {
          return {
            value: 0,
            formatted: "0",
            state: "Rod Fracture & Oil Fire",
            subText: "Knuckle pin welded • Cylinder #4 smoke/fire • Oil 0 psi",
            isWarning: true,
          }
        }
        const sparkEff = Math.max(0.84, 1 - Math.pow((spark - 25) / 28, 2))
        const bhp = Math.round((rpm / 2300) * (manifold / 40) * 1250 * sparkEff)
        const bmep = Math.round((135 + (manifold - 29.9) * 5.8) * sparkEff)
        const chtC = Math.round(145 + (bhp / 1200) * 95 - (airspeed - 80) * 0.48)
        return {
          value: bhp,
          formatted: bhp.toLocaleString(),
          state: chtC > 235 ? `CHT Hot (${chtC}°C)` : rpm > 2000 ? `Takeoff · CHT ${chtC}°C` : `Cruise · CHT ${chtC}°C`,
          subText: `BMEP: ${bmep} psi • Spark: ${spark}° BTDC • Cooling: ${airspeed} kt`,
          isWarning: chtC > 235,
        }
      },
    },
    equations: [
      {
        name: "Four-Stroke Power Equation",
        formula: "\\text{BHP} = \\frac{\\text{BMEP} \\cdot L \\cdot A \\cdot N \\cdot k}{33{,}000 \\times 2}",
        description: "Brake mean effective pressure across 9 cylinders scaled by ignition timing efficiency.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= \\frac{{\\color{#DF6347}0} \\cdot 0.50 \\cdot 24.85 \\cdot {\\color{#DF6347}0} \\cdot 9}{66{,}000} = {\\color{#DF6347}\\mathbf{0\\text{ BHP}\\;(\\text{Seized})}}"
          const rpm = inputs["rpm"] ?? 2100
          const manifold = inputs["manifold"] ?? 38
          const spark = inputs["sparkAdv"] ?? 24
          const sparkEff = Math.max(0.84, 1 - Math.pow((spark - 25) / 28, 2))
          const bmep = Math.round((135 + (manifold - 29.9) * 5.8) * sparkEff)
          const bhp = Math.round((rpm / 2300) * (manifold / 40) * 1250 * sparkEff)
          return `= \\frac{{\\color{#D96D36}${bmep}} \\cdot 0.50 \\cdot 24.85 \\cdot {\\color{#D96D36}${rpm}} \\cdot 9}{66{,}000} = \\mathbf{${bhp.toLocaleString()}\\text{ BHP}}`
        },
      },
      {
        name: "Air-Cooled Cylinder Head Temperature (CHT)",
        formula: "T_{\\text{CHT}} = T_{\\text{amb}} + \\frac{\\dot{Q}_{\\text{comb}}}{h_{\\text{fin}}(V_{\\text{IAS}}) \\cdot A_{\\text{fins}}}",
        description: "Ram airspeed across the 9 finned cylinder barrels governs steady-state cylinder head temperature.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}\\mathbf{340^\\circ\\text{C}\\;(\\text{Overheat / Fire})}}"
          const rpm = inputs["rpm"] ?? 2100
          const manifold = inputs["manifold"] ?? 38
          const spark = inputs["sparkAdv"] ?? 24
          const airspeed = inputs["airspeedKt"] ?? 110
          const sparkEff = Math.max(0.84, 1 - Math.pow((spark - 25) / 28, 2))
          const bhp = Math.round((rpm / 2300) * (manifold / 40) * 1250 * sparkEff)
          const chtC = Math.round(145 + (bhp / 1200) * 95 - (airspeed - 80) * 0.48)
          return `V_{\\text{IAS}}={\\color{#D96D36}${airspeed}\\text{ kt}},\\; \\theta_{\\text{ign}}={\\color{#D96D36}${spark}^\\circ} \\implies T_{\\text{CHT}} = \\mathbf{${chtC}^\\circ\\text{C}}`
        },
      },
      {
        name: "4-Lobe Planetary Cam Ring Ratio",
        formula: "N_{\\text{cam}} = -\\frac{N_{\\text{crank}}}{2 \\cdot L_{\\text{lobes}}}",
        description: "Reverse-rotating coaxial cam ring actuates all 9 cylinder valves once every 720°.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= -\\frac{{\\color{#DF6347}0}}{8} = {\\color{#DF6347}\\mathbf{0\\text{ RPM}}}"
          const rpm = inputs["rpm"] ?? 2100
          const nCam = (rpm / 8).toFixed(1)
          return `= -\\frac{{\\color{#D96D36}${rpm}}}{2 \\times 4} = \\mathbf{-${nCam}\\text{ RPM}\\;(\\text{Reverse})}`
        },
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
      { id: "sparkAdv", label: "Spark Advance", min: 12, max: 32, defaultVal: 24, unit: "°BTDC", step: 2 },
      { id: "airspeedKt", label: "Cooling Airspeed", min: 40, max: 180, defaultVal: 110, unit: "kt", step: 10 },
    ],
    colorAccent: "text-orange-500",
  },
  {
    id: "split-air-conditioner",
    name: "Split-System Air Conditioner & Heat Pump",
    shortName: "Split Air Conditioner",
    category: "HVAC / Thermal",
    tagline: "Multi-unit vapor-compression heat pump: Outdoor Condenser ↔ Copper Refrigerant Loop ↔ Indoor Evaporator.",
    description:
      "A two-unit thermodynamic heat pump moving thermal energy from indoors to outdoors via R-32 refrigerant phase transitions. The outdoor rotary compressor pressurizes hot vapor into the condenser coil where ambient wind rejects heat (Q_H), while the indoor expansion valve flashes cold liquid across the evaporator fins to chill and dehumidify room air (Q_C).",
    dimensions: {
      length: "3.2 m",
      diameter: "0.85 m",
      weight: "64 kg",
      scale: "1:1 Architectural",
    },
    operatingPoint: "Cooling Capacity 3.5 kW (12,000 BTU/h), COP 4.1, Outdoor 35°C → Supply Air 14°C",
    breakScenario: {
      title: "Compressor Winding Burnout & Evaporator Freeze-Up",
      consequence: "Locked outdoor rotor overheats compressor coils into electrical fire & dense smoke while starved indoor evaporator freezes solid in ice.",
      solverImpact: "COP drops to 0.0, outdoor fan stalls & wobbles, indoor coil frost blocks airflow, thermal breaker trips.",
    },
    failureModes: [
      { id: "compressor-burnout", title: "Compressor winding burnout", shortName: "Compressor burnout", cause: "A locked rotor or sustained over-current overheats the compressor motor winding.", consequence: "The compressor stops circulating refrigerant and heat transfer ceases.", solverImpact: "Cooling output and COP fall to zero; a localized smoke plume marks the compressor.", affectedPartId: "outdoor-compressor", effect: "smoke", origin: [-0.83, -0.12, -0.02] },
      { id: "refrigerant-leak", title: "Refrigerant line leak", shortName: "Line leak", cause: "A vibration crack opens at a flare or copper line bend.", consequence: "Refrigerant charge and suction pressure fall, reducing mass flow through both coils.", solverImpact: "Cooling capacity falls sharply; a pale mist marks the leaking service-line joint.", affectedPartId: "refrigerant-lines", effect: "mist", origin: [-0.66, -0.28, 0.45] },
      { id: "evaporator-ice", title: "Evaporator coil icing", shortName: "Coil icing", cause: "Low airflow or a low refrigerant charge keeps the evaporator surface below freezing.", consequence: "Frost bridges the fins and blocks room-air flow across the coil.", solverImpact: "Cooling airflow and condensate drainage fall; frost gathers at the indoor coil.", affectedPartId: "indoor-evaporator", effect: "mist", origin: [0.9, 0.78, -0.15] },
    ],
    heroMetric: {
      label: "Cooling Power (Q_C)",
      unit: "kW",
      max: 6.0,
      initial: 3.5,
      compute: (inputs, isBroken) => {
        const outdoorTemp = inputs["outdoorTemp"] ?? 35
        const targetTemp = inputs["targetTemp"] ?? 22
        const fanSpeed = (inputs["fanSpeed"] ?? 80) / 100
        const roomRh = inputs["roomRh"] ?? 60
        if (isBroken) {
          return {
            value: 0,
            formatted: "0.00",
            state: "Compressor Fire & Coil Freeze",
            subText: "Motor burnout smoke • Evaporator frosted solid • COP: 0.0",
            isWarning: true,
          }
        }
        const deltaT = Math.max(4, outdoorTemp - targetTemp)
        const cop = Math.max(1.8, 5.4 - deltaT * 0.095)
        const qCool = Math.max(0.8, (1.2 + fanSpeed * 2.8) * (1 - (outdoorTemp - 30) * 0.012))
        const wComp = qCool / cop
        const qReject = qCool + wComp
        const supplyTemp = Math.max(9, targetTemp - 8.5 * fanSpeed)
        const drainLh = Math.max(0.1, fanSpeed * 1.4 * (roomRh / 60))
        return {
          value: qCool,
          formatted: qCool.toFixed(2),
          state: `COP ${cop.toFixed(2)} · Supply ${supplyTemp.toFixed(1)}°C`,
          subText: `Q_H Rejected: ${qReject.toFixed(2)} kW • Comp: ${wComp.toFixed(2)} kW • Dew Drain: ${drainLh.toFixed(1)} L/h (${roomRh}% RH)`,
          isWarning: false,
        }
      },
    },
    equations: [
      {
        name: "Coefficient of Performance (Cooling)",
        formula: "\\text{COP}_{\\text{cool}} = \\frac{\\dot{Q}_C}{\\dot{W}_{\\text{comp}}} = \\frac{h_1 - h_4}{h_2 - h_1}",
        description: "Ratio of indoor heat absorbed in the evaporator to electrical shaft work consumed by the compressor.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= \\frac{{\\color{#DF6347}0.00\\text{ kW}}}{{\\color{#DF6347}2.40\\text{ kW}}} = {\\color{#DF6347}\\mathbf{0.00\\;(\\text{Burnout})}}"
          const outT = inputs["outdoorTemp"] ?? 35
          const setT = inputs["targetTemp"] ?? 22
          const fan = (inputs["fanSpeed"] ?? 80) / 100
          const deltaT = Math.max(4, outT - setT)
          const cop = Math.max(1.8, 5.4 - deltaT * 0.095)
          const qCool = Math.max(0.8, (1.2 + fan * 2.8) * (1 - (outT - 30) * 0.012))
          const wComp = qCool / cop
          return `= \\frac{{\\color{#D96D36}${qCool.toFixed(2)}\\text{ kW}}}{{\\color{#D96D36}${wComp.toFixed(2)}\\text{ kW}}} = \\mathbf{${cop.toFixed(2)}}`
        },
      },
      {
        name: "First Law Condenser Heat Rejection",
        formula: "\\dot{Q}_H = \\dot{Q}_C + \\dot{W}_{\\text{comp}} = \\dot{m}_{\\text{air}} c_p (T_{\\text{exhaust}} - T_{\\text{amb}})",
        description: "Total outdoor thermal plume equals indoor heat removed plus compressor electrical heat.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0.00 + 2.40 = \\mathbf{2.40\\text{ kW}\\;(\\text{Overheat})}}"
          const outT = inputs["outdoorTemp"] ?? 35
          const setT = inputs["targetTemp"] ?? 22
          const fan = (inputs["fanSpeed"] ?? 80) / 100
          const deltaT = Math.max(4, outT - setT)
          const cop = Math.max(1.8, 5.4 - deltaT * 0.095)
          const qCool = Math.max(0.8, (1.2 + fan * 2.8) * (1 - (outT - 30) * 0.012))
          const wComp = qCool / cop
          const qReject = qCool + wComp
          const tExhaust = outT + 8.5 + fan * 4.5
          return `= {\\color{#D96D36}${qCool.toFixed(2)}} + {\\color{#D96D36}${wComp.toFixed(2)}} = \\mathbf{${qReject.toFixed(2)}\\text{ kW}} \\;\\; (T_{\\text{exh}} = {\\color{#D96D36}${tExhaust.toFixed(1)}^\\circ\\text{C}})`
        },
      },
      {
        name: "Psychrometric Dehumidification Rate",
        formula: "\\dot{m}_{\\text{water}} = \\dot{m}_{\\text{air}} (W_{\\text{room}} - W_{\\text{supply}})",
        description: "Water vapor condensed into droplets as humid indoor air drops below dew point across cold fins.",
        evaluateLatex: (inputs, isBroken) => {
          if (isBroken) return "= {\\color{#DF6347}0.00 \\times (12.8 - 12.8) = \\mathbf{0.00\\text{ L/h}\\;(\\text{Coil Frozen})}}"
          const fan = (inputs["fanSpeed"] ?? 80) / 100
          const rh = inputs["roomRh"] ?? 60
          const mAir = (0.14 + fan * 0.16).toFixed(2)
          const wRoom = (0.0085 + (rh / 100) * 0.0072).toFixed(4)
          const drainLh = Math.max(0.1, fan * 1.4 * (rh / 60)).toFixed(2)
          return `= {\\color{#D96D36}${mAir}\\text{ kg/s}} \\cdot ({\\color{#D96D36}${wRoom}} - 0.0096) = \\mathbf{${drainLh}\\text{ L/h}}`
        },
      },
    ],
    parts: [
      { id: "outdoor-compressor", name: "Hermetic Rotary Compressor", material: "Cast Iron Shell / Copper Stator", count: 1, role: "Isentropic Vapor Compression", massKg: 14.5 },
      { id: "outdoor-condenser", name: "Outdoor Condenser Fin Coil & Fan", material: "Copper U-Tubes / Hydrophilic Aluminum", count: 1, role: "Ambient Heat Rejection (Q_H)", massKg: 19.0 },
      { id: "refrigerant-lines", name: "Insulated Refrigerant Line Set", material: "Seamless ACR Copper + Elastomeric Foam", count: 2, role: "Liquid & Suction Phase Transport", massKg: 4.2 },
      { id: "expansion-valve", name: "Electronic Expansion Valve (EEV)", material: "Machined Brass Needle Orifice", count: 1, role: "Isenthalpic Pressure Drop", massKg: 0.6 },
      { id: "indoor-evaporator", name: "Indoor Slanted Evaporator & Blower", material: "Aluminum Fin Matrix + Cross-Flow Wheel", count: 1, role: "Room Cooling & Dehumidification", massKg: 11.4 },
      { id: "condensate-pan", name: "Condensate Drain Pan & Louvers", material: "Antimicrobial ABS Polymer", count: 1, role: "Dew-Point Water Extraction & Coandă Jet", massKg: 2.8 },
    ],
    inputs: [
      { id: "outdoorTemp", label: "Outdoor Ambient", min: 22, max: 46, defaultVal: 35, unit: "°C", step: 1 },
      { id: "targetTemp", label: "Room Setpoint", min: 16, max: 28, defaultVal: 22, unit: "°C", step: 1 },
      { id: "fanSpeed", label: "Blower & Inverter", min: 25, max: 100, defaultVal: 80, unit: "%", step: 5 },
      { id: "roomRh", label: "Room Humidity", min: 30, max: 90, defaultVal: 60, unit: "%RH", step: 5 },
    ],
    colorAccent: "text-sky-500",
  },
  ...CONSUMER_MACHINES,
  ...SMART_HOME_MACHINES,
  ...FEATURED_MACHINES,
  ...SHAZAM_MACHINES,
  ...LLM_MACHINES,
  ...INTERNET_MACHINES,
  ...AGENT_MACHINES,
  ...DSA_MACHINES,
  ...CRYPTO_MACHINES,
]
