---
name: isometric-ligne-claire-ui
description: Design and engineer complete interactive websites and web apps in the "Isometric Ligne Claire Technical Workbench" aesthetic: warm drafting-paper surfaces, uniform dark-ink outlines, flat cel-shaded & diagonally hatched isometric illustrations, tactile hard-shadow UI controls, floating pill annotations, live SVG/3D kinetic animations, and an original Left-Folio / Right-Stage layout architecture.
---

# Isometric Ligne Claire — Complete Web Design, Illustration & Animation Skill

## 1. Visual DNA & Design Philosophy

This system blends Franco-Belgian Ligne Claire illustration (crisp, uniform dark-ink borders + flat, lively color fills) with tactile neo-editorial engineering manuals, interactive animated diagrams, and authentic physical textbooks.

### Core Visual Pillars

- **Warm Drafting Paper, Never Sterile White or Blender Black**: Every canvas uses warm cream or ivory parchment (`#F7F3EA` / `#FAF7F0`) with subtle structural hairline borders—never clinical `#FFFFFF` or dark-mode glassmorphism.
- **Uniform Ink Outlines (1.5px–2px)**: Every isometric object, floating pill badge, active button, and diagram connector is outlined in deep charcoal-navy ink (`#1A202C`). This creates the signature "inky, lively" technical manual punch.
- **Flat Fills + Tactile Diagonal Hatching**: Instead of photorealistic gradients or blurry shadows, surfaces use 3-tone flat shading (lit top, midtone side, deep charcoal or hatched shadow face) plus 45° diagonal hatch stripes on technical cross-sections, growth blocks, and highlighted faces.
- **Hard-Offset Tactile Shadows (2px 2px 0)**: Interactive pills, primary buttons, and floating diagram callouts use crisp, zero-blur ink offset shadows—making the UI feel like physical index cards, stamped labels, and mechanical switches.
- **Kinetic Clarity (Mandatory Animation)**: Static diagrams are forbidden for core concepts. Every interactive stage must feature live, purposeful motion—traveling data packets, reciprocating linkages, pulsing current dashes, isometric Z-axis assembly reveals, or live indicator sweeps—paired with explicit Play / Pause / Scrubber controls.

---

## 2. Color System & Domain Accent Themes

```css
:root {
  /* --- 1. Paper & Surface Hierarchy (Rich Warm Drafting Sand) --- */
  --bg-canvas: #EFE4CF;             /* Primary warm sandy drafting paper */
  --bg-stage: #EAE0CA;              /* Inner isometric stage canvas & sidebar */
  --bg-surface: #F7EFE0;            /* Warm ivory-sand elevated cards & panels */
  --bg-surface-warm: #E3D4B9;       /* Deeper sandstone rails, inactive pills, footers */
  --bg-code-well: #1F242D;          /* Dark charcoal-slate well for code/pseudocode */

  /* --- 2. Ink & Typography --- */
  --ink-primary: #1A202C;           /* Deep charcoal-navy ink (strokes, headings, icons) */
  --ink-secondary: #4A5260;         /* Body copy & explanations */
  --ink-muted: #7C776B;             /* Breadcrumbs, timestamps, grid labels */
  --ink-inverse: #FAF7F0;           /* Text on dark ink or saturated accent buttons */

  /* --- 3. Borders, Grids & Traces --- */
  --border-hairline: #E2DACB;       /* Subtle card & divider lines (1px) */
  --border-medium: #C8BDA9;         /* Hover borders & structured boxes */
  --border-ink: #1A202C;            /* Crisp Ligne Claire outline (1.5px–2px) */
  --grid-isometric: rgba(182, 170, 148, 0.28);
  --trace-line: rgba(164, 152, 128, 0.42);

  /* --- 4. Ligne Claire Isometric Object Palette (Flat & Pastel-Punchy) --- */
  --iso-claude-orange: #EC8B53;     /* MANDATORY Active State: bright warm sandy Claude orange */
  --iso-claude-orange-hover: #E27A3F;/* Hover state for active sandy orange buttons */
  --iso-sky: #A6C8F0;               /* App nodes, compute blocks, cool airflow */
  --iso-lavender: #D6C4EE;          /* Databases, storage cylinders, compressor stages */
  --iso-sage: #B8DFB0;              /* Healthy status / verified pass badges ONLY (never active nav!) */
  --iso-amber: #F5C378;             /* Services, hubs, thermal/warning blocks */
  --iso-coral: #F2A8A8;             /* Hotspots, overloaded nodes, fault alerts */
  --iso-terracotta: #DF6347;        /* Diagonal hatch stripes, high-contrast heat/combustion */
  --iso-cobalt: #2358C7;            /* Electric wires, active links, neutral cables */
  --iso-copper: #BC6929;            /* Live conduits, wooden bases, warm hardware */
  --iso-teal: #0F827D;              /* Telemetry accents, verified status */

  /* --- 5. Semantic Status & Tint Wells --- */
  --tint-sand-orange: #FDF0E6;      /* Active sandy orange callout tint & selected plate card */
  --tint-sage: #EBF5E8;             /* Success / "Correct Answer" / Safe callout */
  --tint-coral: #FDECEC;            /* Hotspot / Fault / "Make Something Go Wrong" */
  --tint-amber: #FEF5E0;            /* Caution / Thermal / Rate-limit badge */
  --tint-sky: #EBF2FA;              /* Info / Selected state / Neutral note */
  --tint-mint: #E8F4F1;             /* Interactive experiment container */

  /* --- 6. Tactile Shadows (Zero-Blur Ink + Soft Paper Lift) --- */
  --shadow-ink-sm: 1.5px 1.5px 0 var(--ink-primary);
  --shadow-ink-md: 2.5px 2.5px 0 var(--ink-primary);
  --shadow-card: 0 1px 0 rgba(26, 32, 44, 0.06), 0 6px 18px rgba(107, 94, 70, 0.06);
  --shadow-iso-floor: rgba(92, 82, 66, 0.18);

  /* --- 7. Radii --- */
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-pill: 9999px;

  /* --- 8. Typography --- */
  --font-display: 'Space Grotesk', 'Plus Jakarta Sans', sans-serif;
  --font-mono: 'JetBrains Mono', 'IBM Plex Mono', monospace;
  --font-sans: 'Inter', 'IBM Plex Sans', sans-serif;
}
```

---

## 3. CAD-Grade Craftsmanship & Minute Structural Details (Anti-"Random Blender Model" Mandate)

A model is **strictly unacceptable** if it looks like a crude "random Blender primitive mashup" (stacked raw cylinders, unchamfered sharp cubes, floating disconnected boxes, flat rectangular planks pretending to be fan blades, or garish uncurated colors). Every generated 3D model must look like a **museum-grade industrial design object and published CAD cutaway plate**:

### 3.1 Industrial-Design Geometry Craftsmanship (Zero Raw Primitives)
- **Contoured Silhouettes (`LatheGeometry` & Beveled `ExtrudeGeometry`)**:
  - Build aerodynamic nacelles, intake lips, contoured piston crowns, spun compressor cones, valve heads, and casings using **multi-point closed `LatheGeometry` profiles** with subtle fillets and wall thickness—never raw primitive cones or open paper-thin cylinders.
  - Build H-beam/I-beam connecting rods, mounting flanges, structural ribs, rocker levers, gussets, and housing frames using **`ExtrudeGeometry` with bevels (`bevelEnabled: true`)** so every machined edge catches crisp light and Ligne Claire ink outlines.
  - Route hoses, refrigerant copper lines (with flared brass nuts), exhaust headers, fuel rails, and braided cable harnesses along smooth **`CatmullRomCurve3` / `CubicBezierCurve3` `TubeGeometry`** paths with realistic bend radii and clamp brackets.
- **Authentic Complex Sub-Geometries**:
  - **True Twisted Airfoils**: Fan, compressor, and turbine blades must be tapered, twisted, cambered NACA airfoil profiles—NEVER flat rectangular boxes!
  - **True Helical Coil Springs**: Valve and suspension springs must be genuine parametric helical `TubeGeometry` coils that physically compress—NEVER smooth cylinders!
  - **True Involute Gears**: Gears must have contoured tooth profiles, recessed webs, lightening holes, keyway hubs, and meshing pitch circles.
  - **True Heat Exchangers & Fin Packs**: Condenser/evaporator coils and cylinder cooling fins must feature dense parallel fin stacks with copper U-bend hairpin returns, collector headers, and thermal expansion joints.
- **Micro-Surface Credibility & Physical Grounding**:
  - Add hexagonal bolt circles with washers on every mating flange, gasket seams, recessed louver grilles, engraved aluminum spec plates, knurled adjustment knobs, cotter pins, oil sight glasses, and a solid **base plinth, cradle, wall bracket, or mounting pylon** so nothing floats arbitrarily in space.
- **Curated 60-30-10 Editorial Art Direction**:
  - **60% Neutral Architectural Base**: Warm machined cream alloy (`#EAE3D4`), satin titanium (`#CAC4B8`), and slate steel (`#6B7485`) so the silhouette reads cleanly and expensively.
  - **30% Functional Subsystem Pastels**: Sky blue (`#A6C8F0`) for cold/intake/compute, lavender (`#D6C4EE`) for storage/compression, warm bronze/amber (`#F5C378`) for bearings/brass fittings.
  - **10% Focal Mechanical Accents**: Bright sandy Claude orange (`#EC8B53`) for primary active mechanisms and selection highlights, terracotta (`#DF6347`) for combustion/thermal peaks—unified by crisp dark charcoal-navy ink edges (`#1A202C`).

### 3.2 Mechanical & Structural Micro-Details Checklist
- **Fasteners & Hardware**: Flange bolt circles with hex heads, perimeter stud patterns, locking cotter pins, retaining snap rings, knuckle pin bronze bushing caps.
- **Linkages & Kinematics**: Master rods with contoured H-beam cross sections; articulated rods with knuckle pin eyes; counterweights with precision-milled chamfers and balancing tungsten plugs.
- **Valvetrain & Actuation**: Dual overhead rocker boxes; dogleg rocker levers with tappet adjuster screws; dual concentric helical coil valve springs that dynamically compress; pushrod tubes with spherical ball-socket ends.
- **Fluid & Aspiration Paths**: Curved induction manifold runners; fuel injector nozzles; stepped air-cooling fin arrays; oil scavenger return pipes; insulated copper refrigerant lines with brass service valves.
- **Ignition & Electrical**: Dual aviation spark plugs with ribbed ceramic insulators, brass hex drive collars, shielded braided leads, and visible electrical discharge spark arcs.
- **Digital, Network & Computing Details**: Solder bumps, copper trace heat spreaders, via arrays, SFP+ transceiver cages with gold fingers, ribbon cable strain relief brackets, hot-swap drive latches, and status LED bars.

### 3.3 Strict Spatial Collision Handling, Clearance Budgets & Zero-Interpenetration Math
Interpenetrating meshes (rods stabbing through cam rings, rotating cages slicing into base plinths, pushrods clipping through cooling fins) immediately destroy visual credibility. Enforce these mathematical collision rules on EVERY 3D assembly:

1. **Mandatory Axial Layer & Clearance Table (Before Writing Geometry)**:
   - Document a disjoint coordinate-band map at the top of the geometry builder assigning every stationary, rotating, and reciprocating plane its own non-overlapping axial band with explicit clearance $\delta \ge 0.02\text{ units}$:
     - *Example (Radial Engine)*: Rear Induction Collector `z ∈ [-0.55, -0.32]` | Crankcase & Master/Slave Rod Plane `z ∈ [-0.18, +0.18]` | Front Cam Ring Plane `z ∈ [+0.28, +0.40]` | Front Pushrod Tubes `z = +0.46`, routed radially outside cylinder fin diameter ($R_{\text{pushrod}} > R_{\text{fin}} + \delta$).
2. **Unrotated Pivot Group Rule (Eliminate Axis-Swap Clipping Bugs)**:
   - **NEVER** attach radial child rods, levers, or gears as children of a `CylinderGeometry` mesh rotated by `rotation.x = Math.PI / 2`—doing so swaps local `Y` and `Z`, causing radial links to jab straight out the front face into adjacent assemblies!
   - **ALWAYS** mount rotating sub-assemblies onto an **unrotated `THREE.Group` pivot** and isolate the `rotation.x = Math.PI / 2` strictly on the leaf cylinder mesh itself.
3. **360° Dynamic Swept-Volume & Plinth Clearance Audit**:
   - Every rotating cage, ring, blade, counterweight, or orbiting block MUST satisfy full 360° clearance against its base plinth, floor, and housings:
     - Vertical base clearance: $y_{\text{center}} - R_{\text{swept\_max}} \ge y_{\text{plinth\_top}} + 0.08$. (NO rotating ring or node may EVER slice through its own pedestal or base plate!)
     - Concentric radial clearance: $R_{\text{inner\_max}} + \delta < R_{\text{outer\_min}}$ across all concentric shafts, rings, and cowlings.
     - Gear pitch contact: Meshing gears must sit at exact center distance $d = \frac{(Z_1 + Z_2) m}{2}$ with half-tooth angular phase offset, never burying teeth inside neighboring hubs.
     - Non-colliding Explode paths: Explode vectors expand sequentially along strictly outward, non-crossing axes.
4. **Projected 3D-to-2D Callout Anchors & Live Calibrated Scale Bar**:
   - **No Orphan Floating Labels**: Project callout anchors from actual 3D world coordinates (`worldPos.project(camera)`) with crisp ink leader lines connecting the exact 3D component to the pill—never leave unattached pills floating in empty viewport space.
   - **Live Dynamic Engineering Scale Bar**: Every viewport MUST display an alternating graduated CAD bar scale (`0` → midpoint → real metric length like `1.0 m`, `200 mm`, `5 mm`) + zoom multiplier (`1.0×`), mathematically recomputed from `camera.fov`, `camera.dist`, `viewportHeight`, and physical machine length so the bar stretches and snaps cleanly to `1-2-5` metric intervals whenever the user zooms!

---

## 4. Kinematic Precision, Micro-Animations & Direct 3D Interaction

Static models fail to teach how systems work, and button-only UIs feel disconnected. Models must combine mathematically coupled motion with **direct hands-on 3D manipulation**:

### 4.1 Kinematic Coupling
- **Reciprocating Piston Kinematics**: Harmonic displacement with angular offsets ($x(\theta) = r \cos\theta + \sqrt{l^2 - r^2 \sin^2\theta}$).
- **Elliptical Knuckle Pin Trajectories**: Articulated rods orbit an eccentric moving axis, creating distinct stroke variations for each slave cylinder.
- **Planetary Cam Gear Reductions**: Coaxial cam rings rotating in reverse at exact gear ratios ($N_{\text{cam}} = -N_{\text{crank}} / [2 \times L_{\text{lobes}}]$), actuating pushrods once per 720° cycle.
- **Synchronous Valvetrain Micro-Motion**: Rocker arms pivot dynamically as cam lobes engage; helical valve springs compress visibly when valves open.

### 4.2 Fluid Aerodynamics, Wind, Atmosphere & Sensory Micro-Effects
- **STRICTLY BAN Stiff Pellets / Rigid Capsules for Wind & Air**: Never depict wind, aerodynamics, or atmospheric currents as chunky floating spheres or rigid disconnected pills!
- **Continuous Curved Streamline Ribbons & UV-Scrolled Wind-Tunnel Trails**:
  - Construct airflow as **silky, continuous aerodynamic streamline ribbons** (`TubeGeometry` or camera-aligned tapered ribbon strips built along smooth multi-point `CatmullRomCurve3` / Bézier splines) that conform organically to aerodynamic surfaces: converging gently into intake lips/louvers, accelerating and narrowing through nozzles/venturis, and diffusing smoothly downstream.
  - Animate them using **UV-scrolled translucent alpha-tapered gradient shaders** (soft fade-in leading edge, glowing mid-streak, wispy fading tail, staggered organic phase offsets) so air reads as genuinely liquid and fluid!
- **Vorticity, Swirl, Boundary Layers & Atmospheric Gusts**:
  - Downstream of rotating fans, propellers, and compressor stages, impart smooth **helical swirl vorticity** ($\theta(s) = \theta_0 + k_{\text{swirl}} \cdot s$) plus delicate blade-tip vortex curls.
  - In exterior atmosphere (outdoor AC condenser, wind turbine, aircraft wing), add gentle sine/Perlin ambient wind drift and turbulent wake entrainment so the surrounding air feels alive.
- **Thermal Buoyancy & Convection Plumes**:
  - Heated exhaust air (jet exhaust, AC condenser rejection, hot cylinder fins) must **rise organically via thermal buoyancy** ($y(s) \propto \Delta T \cdot s^2$), expand gently as it mixes with cooler ambient air, and transition smoothly across a continuous thermal gradient (`#7BB8F0` cool ambient $\to$ `#F5C378` warm compressed $\to$ `#EC8B53` sandy orange $\to$ `#DF6347` hot exhaust) with soft shimmering opacity.
- **Atmospheric Moisture & Micro-Condensation**:
  - Render humid air using delicate wispy translucent mist ribbons; on cold surfaces below dew point (e.g. AC evaporator coils), nucleate realistically scaled glistening micro-droplets running downward under gravity into the condensate pan.
- **Electrical Spark & Combustion Micro-Effects**:
  - Brilliant spark arc flash at Top Dead Center ($0^\circ \pm 12^\circ$) and expanding incandescent flame kernels / pulsing annular combustor rings synchronized live to throttle, RPM, and ambient temperature sliders!

### 4.3 Direct 3D Model Interactivity (Beyond Clicking Buttons!)
Users MUST be able to touch, click, peel, and drag the 3D model directly via Three.js `Raycaster` and pointer gestures—never force users to control everything solely via sidebar buttons:
1. **Hover-to-Inspect (`pointermove` Raycast)**:
   - Hovering the cursor directly over any 3D sub-assembly highlights it with a bright sandy Claude orange rim/emissive tint (`#EC8B53`), switches cursor to `pointer`, and displays a floating live micro-tooltip beside the cursor (Part Name, Material Alloy, Live RPM / Temp / Stress).
2. **Click-to-Focus & Textbook Cross-Sync (`click` Raycast)**:
   - Clicking directly on any 3D component (e.g., clicking the AC compressor, turbofan combustor, master rod, or server blade) selects it, smoothly tweens the camera to inspect it, and **automatically scrolls to & opens that exact component's section / figure plate in the right-hand textbook manual**!
3. **Click-to-Peel / Unbolt Outer Housings**:
   - Clicking an outer cover, engine cowling, or AC faceplate smoothly unbolts and slides/fades that panel open along its assembly vector to reveal the live internal machinery beneath—clicking again snaps it back into place.
4. **Direct 3D Mechanical Drag Handles**:
   - Provide grab-and-drag tactile handles directly on the 3D object so users can physically manipulate the machine: dragging a throttle lever or swashplate angle arm, spinning a crankshaft flywheel directly to scrub the $0^\circ \to 720^\circ$ cycle, tilting AC discharge louvers, or pulling a draggable 3D cutaway slice-plane ring across the model at any depth!
5. **Localized Click-to-Fault Injection**:
   - When Stress / Fault mode is active, clicking a specific component injects a localized fault at that exact part (e.g. clicking Cylinder #4 misfires Cylinder #4; clicking Server Node #2 partitions Node #2; clicking the outdoor AC fan stalls ambient heat rejection).

---

## 5. Pedagogical Technical Textbook Standard

Every educational explainer must be architected as a visual, interactive engineering manual:

### 5.1 Three-Zone Workbench Layout (Collapsible Left Nav + 3D Stage + Right Textbook Folio)
- **Collapsible Left Navigation Bar (`w-60` expanded / `w-13` compact icon rail)**:
  - Replaces lonely top-left `← Index` back buttons with an integrated collapsible warm-paper navigation rail (`#FAF7F0`, `border-r-[1.5px] border-[#1A202C]`).
  - Contains a top **Home & Catalog** entry, the full scrollable list of mechanisms/modules (active item highlighted in bright sandy Claude orange `#EC8B53` with hard ink shadow), and a crisp `[PanelLeftClose / PanelLeftOpen]` toggle button so users can collapse it to a 52px numbered icon rail for maximum 3D canvas room.
- **Center-Left Interactive 3D Stage (Flex-1, ~56–60%)**: Full-height Isometric Ligne Claire stage with raycast direct-manipulation, unified non-overlapping HUD rows, KPI chips, and view modes (`Solid`, `Section`, `Exploded`, `X-Ray`).
- **Right Scrollable Textbook Manual Folio (~40–44%)**: Continuous, densely illustrated editorial textbook with quick-jump section rail (`§1 Principle`, `§2 Flow Plate`, `§3 Derivations`, `§4 Live Lab`, `§5 Failure Mode`), embedded 2D SVG schematics, derivation wells, figure plates, and comprehension quizzes.

### 5.2 Mandatory Textbook Features
1. **Interactive Thermodynamic & State Diagrams**:
   - Authentic SVG $P-V$ (Pressure-Volume) indicator loops with isentropic compression, constant-volume spark spike, isentropic expansion, and exhaust blowdown.
   - Synchronized live tracking bead that travels the curve in real time with the 3D model.
2. **Interactive Figure Plates & Part Highlighting**:
   - Numbered callout badges (① Master Rod, ② Knuckle Pins, ③ Cam Ring, ④ Counterweights, ⑤ Rocker Arms).
   - Clicking any plate badge highlights that exact part in the 3D scene and opens a detailed metallurgy, tolerance, and formula specification.
3. **Publication-Grade Typeset Mathematical Equations with Live Substitution (KaTeX Mandatory — NEVER Raw ASCII!)**:
   - **STRICTLY FORBIDDEN**: Rendering raw ASCII/code strings like `eta_th = 1 - (1 / (r_p)^((gamma - 1) / gamma))` or `F_gross = m_core * v_core` in textbook equation boxes!
   - **MANDATORY**: Render every governing equation with **KaTeX** (`katex.renderToString(latex, { displayMode: true })` + `katex/dist/katex.min.css`) inside crisp textbook derivation plates AND append a **live parameter-substituted KaTeX line** right below (`= <substituted slider values in #D96D36> = \mathbf{<solved output>}`) that updates in real time as sliders move or failure mode triggers!
4. **Interactive Comprehension Quizzes**:
   - Technical examination testing kinematics, thermodynamics, complexity bounds, and failure modes with instant grading and derivations.
5. **Catastrophic Multi-Effect Failure VFX (NEVER Shake-Only!)**:
   - Shaking the camera alone is forbidden. Failure mode MUST trigger physical, domain-authentic multi-effect VFX via reusable modules (`failure-vfx.ts`): billowing rising dark smoke plumes, flickering orange/crimson fire flames, ballistic electrical/metallic sparks, physically fractured/tilted/detached broken parts, and thermal/frost runaway (e.g. jagged ice crystals on a frozen AC evaporator).
6. **Strict Modularity & <300-Line File Budget**:
   - Every 3D model lives in its own dedicated file (`models/<id>.ts`), every engine page in its own route/page (`pages/machines/<Name>Page.tsx`), and shared components (`fan.ts`, `wire-pipe.ts`, `wind-waves.ts`, `failure-vfx.ts`, `math-formula.tsx`, `scale-utils.ts`, per-machine SVG schematics with ZERO arrow/label overlap) in separate files—no file may exceed **300 lines**.

---

## 6. Multi-Part & Multi-Unit Hierarchical Model Architecture (Outer vs. Inner Inspection)

Many engineering systems are not single monolithic lumps, but **multi-part distributed machines** composed of distinct physical units interacting across space (for example, a split-system Air Conditioner composed of an **Outdoor Condenser Unit**, **Interconnecting Refrigerant Piping**, and an **Indoor Evaporator Unit**).

Every multi-part system must be architected with dual-level spatial hierarchy and independent outer/inner inspection capabilities:

### 6.1 Macro-Level System Assembly (The Whole Machine)
- **Spatial Relationship**: Position all connected sub-units at their real architectural distances and orientations (e.g. outdoor condenser on an exterior concrete pad, copper tubing penetrating a wall partition, indoor air handler mounted high on an interior wall).
- **Inter-Unit Conduits**: Model connecting conduits (refrigerant pipes, high-voltage bus bars, hydraulic hoses, optical trunks) with realistic bend radiuses, insulation foam wraps, and brass service valves.
- **Continuous Inter-Unit Fluid / Energy Flow**: Animated particles or dashes must flow continuously through the interconnects, with color and velocity visually reflecting physical state transitions:
  - *Refrigeration example*: High-pressure hot liquid (Terracotta `#DF6347`) exiting condenser $\to$ Throttling expansion (Amber `#F5C378`) $\to$ Low-pressure cold vapor (Sky Blue `#A6C8F0`) through evaporator $\to$ Superheated gas (Cobalt `#2358C7`) returning to compressor suction.

### 6.2 Micro-Level Unit Inspection (Outer Casing vs. Inner Machinery)
Each sub-unit in the multi-part assembly must provide independent outer-shell and inner-machinery states:
- **Outer Model (Enclosure & Weathering)**: Displays the manufactured sheet metal casing, intake louvers, stamped brand badges, fan safety grilles, service access plates, and wall mounting brackets.
- **Inner Model (Internal Machinery Revealed)**: When the user enters Section/Cutaway mode or clicks to inspect that unit, the outer casing slides away or cuts open to expose the internal functional mechanisms:
  - *Outdoor Unit*: Rotary/scroll compressor eccentric shaft, motor windings, accumulator cylinder, capillary tube, axial condenser fan blades, and capacitor box.
  - *Indoor Unit*: Evaporator coil fin matrix, thermostatic expansion valve (TXV) bulb, squirrel-cage cross-flow blower wheel, condensate drain pan, and stepper motor louvers.
- **Independent Cutaway Per Unit**: Cutting open the Outdoor Unit must not destroy the view of the Indoor Unit; each unit maintains its own clipping plane and explode vectors.

### 6.3 Sub-Model Unit Navigator & Camera Focus
The workbench header or stage overlay must feature a **Sub-Model Selector**:
- `[System Overview]` · `[Outdoor Unit (Condenser)]` · `[Indoor Unit (Evaporator)]` · `[Refrigeration Loop]`
- Clicking a unit triggers a smooth camera tween (`camera.lookAt` & distance interpolation) focusing directly on that station, dims unrelated units with a soft X-ray tint (`opacity: 0.35`), and synchronizes the right-hand textbook manual folio to that unit's dedicated chapter.

### 6.4 Hierarchical Textbook Chapter Alignment
The right-hand manual folio organizes pedagogical content to match the multi-unit hierarchy:
- **System Chapter**: Global thermodynamic cycle ($P-h$ Pressure-Enthalpy or Mollier chart with live state bead), COP (Coefficient of Performance) formula ($\text{COP} = Q_C / W_{\text{comp}}$).
- **Outdoor Unit Chapter**: Compressor isentropic compression work, condenser sensible and latent heat rejection ($Q_H$).
- **Indoor Unit Chapter**: Expansion valve isenthalpic throttling, evaporator cooling capacity ($Q_C$), psychrometric dehumidification.
- **Unit-Specific Figure Plates**: Interactive numbered callout badges (① Compressor, ② Condenser Coil, ③ Expansion Orifice, ④ Cross-Flow Blower) linking directly to the active unit's 3D meshes.

### 6.5 Atmospheric & Environmental Airflow Interaction (Psychrometrics & Heat Exchange)
A thermal, fluid, or aerodynamic system is incomplete without simulating its active physical interaction with the surrounding ambient atmosphere and conditioned space:

- **Outdoor Heat Rejection & Thermal Plume Dynamics ($Q_H$)**:
  - **Ambient Inflow Streamlines**: Ambient outside air (e.g. $35^\circ\text{C} / 95^\circ\text{F}$, Sage/Neutral streamlines) pulled through louvered sheet-metal side panels across the dense condenser fin array by the high-velocity axial fan.
  - **Forced Convective Heat Dissipation**: Heat transfer solver computes $Q_H = \dot{m}_{\text{air}} C_p (T_{\text{exhaust}} - T_{\text{ambient}})$.
  - **Buoyant Hot Exhaust Plume**: Discharged hot air plume (kinetic Terracotta `#DF6347` / Amber `#F5C378` streamlines and rising particle heat waves) venting upward from the top protective fan cowl.
- **Indoor Room Air Circulation & Psychrometric Dehumidification ($Q_C$)**:
  - **Return Air Induction**: Warm, humid room air ($26^\circ\text{C} / 78^\circ\text{F}, 60\% \text{ RH}$) sucked into the top intake grille and filter mesh by the spinning cylindrical cross-flow blower drum.
  - **Dew-Point Condensation & Water Droplet Drainage**: As humid air contacts the $5^\circ\text{C}$ evaporator fin pack, moisture drops below its dew point. Animated water droplets form on the aluminum fins, coalesce, trickle into the sloped condensate collector pan, and drain outward through the gravity drain tube ($\dot{m}_{\text{water}} = \dot{m}_{\text{air}} [W_{\text{in}} - W_{\text{out}}]$).
  - **Chilled Air Supply Throw & Coandă Effect**: Cold, dry supply air ($14^\circ\text{C} / 57^\circ\text{F}$, crisp Cyan/Sky streamlines) discharged across motorized oscillating horizontal and vertical louvers, illustrating the Coandă ceiling attachment draft.
- **Reversible Heat Pump Cycle (Cooling vs. Heating Mode via 4-Way Valve)**:
  - Provide an interactive **[Mode: Cool / Heat]** toggle that actuates the brass 4-way reversing valve:
    - *Cooling Mode*: Outdoor dumps heat ($Q_H$); indoor provides chilled comfort ($Q_C$).
    - *Heating Mode*: Refrigerant flow inverts. The outdoor unit extracts heat from freezing sub-zero winter air; the outdoor coil accumulates visible frost/ice accretion; triggers automatic hot-gas bypass defrost cycle; indoor unit delivers warm supply air ($40^\circ\text{C}$).
- **Psychrometric Companion Chart**:
  - Interactive 2D psychrometric chart plotting Dry-Bulb Temperature vs. Humidity Ratio ($W$), displaying the cooling/dehumidification vector with live sensible heat ratio ($\text{SHR} = Q_s / Q_t$).

---

## 7. Anti-Emptiness Density & Zero-Overlap HUD Layout Mandate

Every generated workbench MUST pass two strict visual quality gates before being considered complete: **Zero Blank Voids** and **Zero Colliding Overlays**.

### 7.1 Zero-Blank-Void Policy (Dense Textbook & Dense 3D Stage)
- **Never Ship Paginated 1-Paragraph Stubs or Collapsed `<details>` Voids**: Locking a textbook chapter behind tiny single-paragraph steps or hiding Preconditions, Invariants, Caveats, and Origin/Uses inside collapsed `<details>` accordions leaves 60–75% of the viewport as empty beige space. Always render dense, open-by-default engineering/algorithm cards, align left/right column heights cleanly (never force oversized `min-h` on short code blocks), and anchor the lower canvas with an interactive **Live KaTeX Complexity / Parameter Lab** equipped with a compact Quick-Jump Rail (`§1 Principle`, `§2 Flow Plate`, `§3 Derivations`, `§4 Live Lab`, `§5 Failure Mode`):
  - **§1 Architectural Principle + 4-Cell Physical Dimension Grid + Operating Point Callout**.
  - **§2 Embedded Interactive 2D SVG Technical Schematic** (e.g. Turbofan Station-by-Station Gas Path, Refrigeration P-h Loop, Radial 720° Matrix) with clickable cross-reference chips that highlight 3D parts.
  - **§3 Full Governing Equations Stack** in dark-slate math wells (`#1F242D`) with live solved outputs.
  - **§4 Inline Interactive Parameter Lab** (sliders right inside the manual prose so readers experiment without leaving the chapter).
  - **§5 Engineering Margin Caution & Failure Analysis** with a 1-click failure trigger button.
- **Full-Frame Multi-Stage 3D Models (60–75% Frame Fill)**: Never render a bare hollow cylinder, a single cone, or 3 disconnected primitive boxes. Every 3D assembly must pack all major external and internal sub-stages (e.g. for a turbofan: contoured inlet lip, cutaway bypass nacelle, Kevlar containment shroud, bolted flange studs, wing pylon + conduits, accessory gearbox, forward-facing pitched wide-chord fan blades + spinner, OGVs, multi-stage LPC + HPC blisks, cutaway annular combustor + fuel nozzles + pulsing flame ring, HPT/LPT turbine stages, exhaust cone plug, and live animated bypass + core airflow streamline capsules).
- **100% Machine-Aware Content**: Every KPI chip, 3D floating callout, textbook chapter title, inline SVG schematic, figure plate, slider, and quiz question MUST dynamically match the currently selected machine—never leave hardcoded radial engine text or RPM chips visible when a turbofan or AC unit is selected.

### 7.2 Zero-Overlap Unified HUD Grid Architecture
Buttons, KPI chips, and inspection banners MUST NEVER overlap or stack behind each other at any viewport width:
- **Single HUD Owner**: The parent Stage component owns ALL top and bottom HUD bars inside a unified Flexbox column (`flex flex-col gap-2`). Child 3D Canvas components are **strictly forbidden** from rendering independent `absolute top-6 left-6` corner badges that collide with parent KPI bars!
- **Dedicated Non-Overlapping HUD Zones**:
  - **Top Row 1 (`flex-wrap justify-between gap-2`)**: Left dynamic KPI chip strip + Right View Mode segmented control (`Solid / Section / Exploded / X-Ray`).
  - **Top Row 2 (normal flex flow below Row 1)**: Active `INSPECTING: <PART>` pill with a `[×]` clear button—guaranteed 0px overlap with KPI chips!
  - **Safe-Margin 3D Callouts**: Floating diagram callout pills are strictly constrained to the middle safe band (`top-[24%]` to `bottom-[22%]`) and hidden on narrow viewports so they never collide with top/bottom HUD rows.
  - **Bottom Row (`flex-wrap justify-between gap-2`)**: Left Playback & Speed controls + Center live telemetry strip + Right Chaos / Stress switch.

---

## 8. Signature UI Components (Claude Sandy Orange Active System)

### 8.1 Active State Rule — Bright Warm Sandy Orange (Never Green!)
- **Active Buttons, Active Tabs, Active View Modes, Active Speed Chips, Active Quiz Selections, and Range Sliders** MUST use bright warm sandy Claude orange (`--iso-claude-orange: #EC8B53`, hover `#E27A3F`, soft tint `#FDF0E6`, dark ink text `#1A202C`)!
- Reserve `--iso-sage` (`#B8DFB0`) strictly for passive semantic success states (such as a graded "Correct Answer" quiz card), NEVER for active navigation or selected controls.

### 8.2 Tactile Hard-Shadow Buttons
```css
.btn-tactile {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--ink-primary);
  background: var(--bg-surface);
  border: 1.5px solid var(--border-ink);
  border-radius: var(--radius-sm);
  padding: 8px 14px;
  box-shadow: var(--shadow-ink-sm);
  transition: transform 110ms cubic-bezier(0.2, 0.9, 0.25, 1),
              box-shadow 110ms cubic-bezier(0.2, 0.9, 0.25, 1),
              background-color 140ms ease;
  cursor: pointer;
}
.btn-tactile:hover {
  transform: translate(-1px, -1px);
  box-shadow: var(--shadow-ink-md);
}
.btn-tactile:active {
  transform: translate(1.5px, 1.5px);
  box-shadow: 0 0 0 var(--ink-primary);
}
.btn-tactile-primary {
  background: var(--iso-claude-orange); /* #EC8B53 — Bright Sandy Claude Orange */
  color: var(--ink-primary);
}
.btn-tactile-primary:hover {
  background: var(--iso-claude-orange-hover); /* #E27A3F */
}
.btn-tactile-coral {
  background: var(--iso-coral);
  color: #1A202C;
}
```

### 8.3 Floating Diagram Pills & Dark Leader Callouts
- **Light Ink-Outlined Pill**: `background: #FFFFFF`, `border: 1.5px solid #1A202C`, `box-shadow: 1.5px 1.5px 0 #1A202C`, `border-radius: 9999px`.
- **Dark Ink Leader Callout**: `background: #1A202C`, `color: #FAF7F0`, `padding: 4px 10px`, `font-family: var(--font-mono)`.
- **Leader Trace Lines**: SVG lines (`stroke="#1A202C" stroke-width="1.5"`) with start and end anchor circles (`r="2.5"`).

### 8.4 Cel-Shading & Edges
- Mesh materials: 3-tone cel shading using light pastel fills (`--iso-sky`, `--iso-claude-orange`, `--iso-copper`, `--iso-amber`, `--iso-lavender`).
- Outlines: `EdgesGeometry` with dark charcoal ink line (`#1A202C`) for textbook clarity.
- Ground shadow: Soft flat taupe shadow on warm paper (`rgba(92, 82, 66, 0.18)`), eliminating dark Blender grids.

---

## 9. 1-Click Normal/Fault Operating Bar & Sub-Assembly Modularity

### 9.1 1-Click Segmented Operating Mode Bar (Never Dropdown + Trigger!)
- **Forbidden UX**: Never put failure scenarios behind a `<select>` dropdown plus a separate "Fire / Trigger" button. Two-step fault activation adds unnecessary clicks and HUD clutter.
- **Required UX**: Render a single compact **1-click Segmented Operating Mode Bar** in both the bottom-right Stage HUD and § 1.5 of the manual:
  `[● Normal] [⚠ Fault 1] [⚠ Fault 2]`
- **Explicit Normal Mode (Zero Highlight)**: Clicking `Normal` immediately restores nominal physics, stops all fire/smoke/frost/spark VFX, and sets `highlightedPartId = null` so **no part is highlighted** in Normal mode.
- **Direct Fault Activation**: Clicking any fault pill immediately activates that specific failure mode, highlights its `affectedPartId` in pulsing Claude orange, and moves the multi-effect VFX epicenter (`smoke`, `fire`, `sparks`, `frost/mist`, `brokenTiltParts`) directly to that fault's 3D `origin`.

### 9.2 Ultra-Granular Sub-Assembly Decomposition (`<300 Lines/File` Without Compromising Detail)
- **Turbofan-Grade CAD Density (Minimum 80–150+ Discrete Sub-Meshes)**: Never ship a 20-primitive placeholder box/cylinder! Every model must match the mechanical richness of a cutaway jet engine: individual SMD capacitors, inductors, finned heatsinks, port jacks, coiled springs, serrated gear teeth, fasteners/bolts, RGB sub-pixel matrices, individual 4680 battery cells, brake calipers, suspension coils, cooling fins, and braided harnesses.
- **Never Sacrifice Detail for Line Count**: Keep every source file cleanly under `300` lines by decomposing rich machines into **2–3 dedicated sub-assembly files** (`src/models/<machine-id>/index.ts`, `<sub-assembly-a>.ts`, `<sub-assembly-b>.ts`, `<sub-assembly-c>.ts`) with reusable 3D components (`fan.ts`, `wire-pipe.ts`, `wind-waves.ts`, `sound-waves.ts`, `failure-vfx.ts`). Every sub-assembly file stays `<260` lines while total scene granularity scales effortlessly.

### 9.3 3D Rendering, Exploded View & Plain-English Manual Guardrails (Lessons Learned)
- **Zero Backface Disappearance on Spin/Orbit**: Set `side: THREE.DoubleSide` on **every** `MeshLambertMaterial` / shell material, and set `depthWrite = viewMode !== "xray"` in X-Ray mode so spinning fan blades, open shells, cones, and 360° orbits never cull or vanish.
- **Complete Closed `Solid` Casings (`cutawayShells`)**: `Solid` view must render a 100% closed external casing (AC front fascia & outdoor fan bezel, Turbofan 360° nacelle, Speaker front grille, Fan pedestal & airfoil shroud). Register removable front panels in `parts.cutawayShells` so `Section` hides them cleanly without clipping artifacts.
- **Generous Per-Sub-Assembly Exploded Separation**: Register **every** internal sub-assembly (coils, fans, compressors, blowers, PCBs, batteries, drivers, radiators) in `parts.explodables` with wide, strictly disjoint vectors (`0.5–1.6+` units) so nothing collides or stays trapped inside its outer box.
- **True Eccentric Linkage Kinematics**: For radial/crankpin mechanisms, counter-rotate the rod hub (`orbitingUprightZ`) against the crankshaft (`hub.rotation.z = -crank.rotation.z`) so connecting rods stay aimed into their cylinders instead of spinning off-center.
- **Domain-Appropriate Physics & VFX Only (Never Force Every Effect!)**:
  - Only attach visual effects that belong to the machine's real physics: **wind wisps** (`wind-waves.ts`) ONLY for aerodynamic/HVAC/fan/jet airflow; **expanding concentric acoustic wavefront rings** (`sound-waves.ts`) for speakers, microphones, and sonar; **condensation droplets/frost** ONLY for refrigeration/thermal phase change. Never put wind ribbons on an acoustic speaker or algorithmic workbench.
  - When wind IS relevant, use needle-tapered vertex width (`sin(u · π)^1.15`), a solid `#000000`-backed grayscale `alphaMap` with scrolling UV gusts, and dual-axis 3D swirl.
  - Fire, smoke, and sparks must use soft radial-gradient `THREE.Sprite` CanvasTextures (`AdditiveBlending` for fire/sparks, soft multi-puff clouds for smoke) — never faceted cones or icosahedrons.
- **360° Orbit, Hover Leader Callouts & Zero-Overlap HUD**:
  - Unlock full spherical orbit (`el` in `[-82°, +82°]`), dock the Quick-Rotate Camera Bar (`Iso / Front / Side / Back / Top / 360°`) at `top-[56px] right-4` (clearing active preset when `360°` is enabled), and place live telemetry in the top flex stack so `StageScaleBar` (`bottom-[68px] right-4`) never overlaps bottom controls.
  - On 3D part hover, immediately highlight the part AND show a Ligne Claire SVG angled leader-line callout plate (not a plain tooltip).
- **Bite-Sized Paginated "How It Works" Walkthrough With Inline Technical Sketches**: Keep each step card concise (1 punchy bold takeaway + 1 short sentence), split complex processes into 5–7 steps paginated 3 per page with flush card-to-card SVG arrows, AND pair every step card with a unique **inline Ligne Claire mini technical SVG diagram (`FIG 01..N`)** illustrating that exact physical mechanism (e.g. HEPA pleats, 1.7 MHz piezo mist, Tx→Rx EM flux, 4×4 MIMO radio beam, passive bass flex — never repeating the same generic icon across consecutive steps).

---

## 10. True-3D Orthographic Isometric Network & Concept Dioramas (Ligne Claire 3D Standard)

For software architectures, network protocols, payment rails, cryptography, and distributed systems, **NEVER settle for flat 2D SVG polygon diagrams** when true volumetric 3D depth is expected. Render every scene as a **True 3D Three.js Orthographic Isometric Diorama** (`Iso3DStage.tsx` + `meshes.ts`):

### 10.1 True Orthographic Isometric Camera, Drafting Grid & Soft Shadows
- **Exact Isometric Orthographic Projection**: Use `THREE.OrthographicCamera` at classic isometric azimuth `45°` (`Math.PI / 4`) and elevation `35.264°` (`Math.atan(1 / Math.sqrt(2))`), with interactive **pointer drag-to-orbit** and a 1-click `Reset` button so users can verify real 3D volume from any angle.
- **Warm Parchment Stage & 3D Ground Grid**: Set `scene.background = new THREE.Color(0xf2e8d5)`, place a crisp 3D `THREE.GridHelper` (`0xd8c9ad`) flush on `y = 0.002`, and catch real soft shadows via `THREE.ShadowMaterial` (`opacity: 0.16`) + `PCFSoftShadowMap`.
- **3-Tone Cel Shading + Dual Ink Outlines**: Shade every mesh with `THREE.MeshToonMaterial` using a 3-step nearest-filtered `DataTexture` gradient map. Pair hard-edge architectural meshes with `THREE.EdgesGeometry` dark ink lines (`0x1e1b18`), and wrap smooth organic/curved meshes (characters, coins, pedestals, bank columns) in a slightly scaled `THREE.BackSide` inverted-hull ink mesh (`hull: 0.07–0.14`) for authentic uniform Franco-Belgian Ligne Claire silhouettes.

### 10.2 Reusable True-3D Entity Cast (`iso3d/meshes.ts`)
1. **`buildIsoPerson3D`**: 3D beveled circular pedestal + 3D `CapsuleGeometry` legs, tunic torso, angled arms holding a 3D smartphone, 3D spherical head with sculpted hair cap and dot eyes, with subtle idle breathing bob.
2. **`buildIsoCellTower3D`**: 3D beveled stone plinth + 4-legged tapering 3D steel truss lattice with X-bracing across all 4 faces + top antenna pods + 3D expanding translucent `TorusGeometry` radio wave rings.
3. **`buildIsoHubTile3D`**: 3D beveled rounded-square `ExtrudeGeometry` platform (`Carrier`, `Mempool`, `TX Signer`, `Lightning Hub`) with a raised 3D emblem on top.
4. **`buildIsoServerCluster3D`**: 3 staggered 3D dark-slate server towers (`0x2b3442`) with recessed drive slats and 15 animated blinking 3D LED spheres (`0x42e3a4` / `0xf87171`).
5. **`buildIsoBankBuilding3D`**: 3D neoclassical temple with 2-tier stepped plinth, recessed interior vault, 3D fluted cylindrical colonnade, triangular pitched roof, and embossed 3D gold pediment coin seal.
6. **`buildIsoBlockCube3D`, `buildIsoVault3D`, `buildIsoPacket3D`, `buildIsoArrow3D`**: 3D beveled blocks, armored multi-sig vault with rotating dial, 3D spinning coins / gliding envelopes / lightning crystals, and 3D floor directional arrows.

### 10.3 3D-Projected Tactile `IsoPill` Labels (`Iso3DStage.tsx`)
- Project every 3D entity's world anchor (`worldPos.project(camera)`) into crisp overlaid rounded pill capsules (`border-[1.7px] border-[#1E1B18]`, `shadow-[0_2.5px_0_#1E1B18]`, warm `#FFFDF9` fill, micro-icon + monospace bold label) that stay locked to their 3D meshes at 60fps even while orbiting.
