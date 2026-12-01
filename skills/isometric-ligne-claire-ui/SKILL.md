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
  /* --- 1. Paper & Surface Hierarchy --- */
  --bg-canvas: #F7F3EA;             /* Primary warm drafting paper */
  --bg-stage: #FAF7F0;              /* Inner isometric stage canvas */
  --bg-surface: #FFFFFF;            /* Crisp elevated cards, pills, KPI chips */
  --bg-surface-warm: #F1ECE1;       /* Recessed rails, inactive pills, footers */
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
  --iso-sky: #A6C8F0;               /* App nodes, compute blocks, neutral highlight */
  --iso-lavender: #D6C4EE;          /* Databases, storage cylinders, auth stores */
  --iso-sage: #B8DFB0;              /* Healthy state, active nav, success badges */
  --iso-amber: #F5C378;             /* Services, hubs, thermal/warning blocks */
  --iso-coral: #F2A8A8;             /* Hotspots, overloaded nodes, fault alerts */
  --iso-terracotta: #DF6347;        /* Diagonal hatch stripes, high-contrast focus */
  --iso-cobalt: #2358C7;            /* Electric wires, active links, neutral cables */
  --iso-copper: #BC6929;            /* Live conduits, wooden bases, warm hardware */
  --iso-teal: #0F827D;              /* Active power pill, verified status */

  /* --- 5. Semantic Status & Tint Wells --- */
  --tint-sage: #EBF5E8;             /* Success / "What Happens" / Safe callout */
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

## 3. Minute Structural Details of Generated Models (The Anti-Generic Directive)

A model is **unacceptable** if it renders generic smooth blobs, blank boxes, or primitive cylinders. Every generated model must look like an authentic technical manual plate, packed with functional mechanical and structural micro-details:

### 3.1 Mechanical & Structural Details
- **Fasteners & Hardware**: Flange bolt circles with hex heads, perimeter stud patterns, locking cotter pins, retaining snap rings, knuckle pin bronze bushing caps.
- **Linkages & Kinematics**: Master rods with contoured H-beam or I-beam cross sections; articulated rods with knuckle pin eyes; counterweights with precision-milled chamfers and balancing lead/tungsten plugs.
- **Valvetrain & Actuation**: Dual overhead rocker boxes; dogleg rocker levers with tappet adjuster screws; dual concentric coiled valve springs that dynamically compress; pushrod tubes with spherical ball-socket ends.
- **Fluid & Aspiration Paths**: Curved induction manifold runners; fuel injector lines; stepped air-cooling fin arrays with sharp edges and varying thermal depths; oil scavenger return pipes.
- **Ignition & Electrical**: Dual aviation spark plugs with ribbed ceramic insulators, brass hex drive collars, high-tension shielded braided leads, and visible electrical discharge spark arcs.

### 3.2 Digital, Network & Computing Details
- **Silicon & Interconnects**: Solder bumps, copper trace heat spreaders, via arrays, ribbon cable strain relief brackets, micro-capacitors on substrate perimeters.
- **Topology & Nodes**: Ingress/egress ports with calibrated bandwidth rings, ring buffer slots with read/write pointer flags, packet serialization headers.

---

## 4. Kinematic Precision & Kinetic Micro-Animations

Static models fail to teach how systems work. Models must feature mathematically coupled kinematic motions:

### 4.1 Kinematic Coupling
- **Reciprocating Piston Kinematics**: Harmonic displacement with angular offsets ($x(\theta) = r \cos\theta + \sqrt{l^2 - r^2 \sin^2\theta}$).
- **Elliptical Knuckle Pin Trajectories**: Articulated rods orbit an eccentric moving axis, creating distinct stroke variations for each slave cylinder.
- **Planetary Cam Gear Reductions**: Coaxial cam rings rotating in reverse at exact gear ratios ($N_{\text{cam}} = -N_{\text{crank}} / [2 \times L_{\text{lobes}}]$), actuating pushrods once per 720° cycle.
- **Synchronous Valvetrain Micro-Motion**: Rocker arms pivot dynamically as cam lobes engage; valve springs compress visibly when valves open.

### 4.2 Sensory & Micro-Effects
- **Electrical Spark Discharge**: Brilliant spark arc flash mesh at Top Dead Center on the compression-to-power transition ($0^\circ \pm 12^\circ$).
- **Combustion Kernel & Flame-Front**: Expanding incandescent flame core inside the active cylinder during the power stroke ($0^\circ \to 140^\circ$ ATDC).
- **Interactive Crankshaft Degree Scrubber**: Precision $0^\circ \to 720^\circ$ circular wheel/slider allowing the student to scrub motion frame-by-frame or jump to key events (Spark Advance, TDC, Valve Overlap, BDC).

---

## 5. Pedagogical Technical Textbook Standard

Every educational explainer must be architected as a visual, interactive engineering manual:

### 5.1 Two-Column Asymmetric Workbench Layout
- **Left Stage (58–60%)**: Interactive 3D/2D Isometric Workbench with cel-shading, dark ink outlines, floating leader callout lines, KPI chips, and view modes (Solid, Section Cutaway, Exploded Assembly, X-Ray).
- **Right Manual Folio (40–42%)**: Scrollable editorial narrative with article stamps (`§ 2.1.1`), figure titles (`FIG. 1.1`, `PLATE 2-A`), derivation wells, and interactive inspection tabs.

### 5.2 Mandatory Textbook Features
1. **Interactive Thermodynamic & State Diagrams**:
   - Authentic SVG $P-V$ (Pressure-Volume) indicator loops with isentropic compression, constant-volume spark spike, isentropic expansion, and exhaust blowdown.
   - Synchronized live tracking bead that travels the curve in real time with the 3D model.
2. **Interactive Figure Plates & Part Highlighting**:
   - Numbered callout badges (① Master Rod, ② Knuckle Pins, ③ Cam Ring, ④ Counterweights, ⑤ Rocker Arms).
   - Clicking any plate badge highlights that exact part in the 3D scene and opens a detailed metallurgy, tolerance, and formula specification.
3. **Mathematical Derivation Wells**:
   - Dark charcoal code wells (`#1F242D`) displaying step-by-step physical equations ($BHP = [P_{\text{bmep}} \cdot L \cdot A \cdot N \cdot n] / [33,000 \times 2]$), parameter values, and live solved outputs.
4. **Interactive Comprehension Quizzes**:
   - 4-question technical examination testing kinematics, gear ratios, and failure modes with instant grading, scoring badges, and engineering explanations.
5. **"Make Something Go Wrong" Stress & Failure Sandboxes**:
   - Realistic failure mode injection (e.g. knuckle pin seizure, valve float at overspeed, detonation from bad octane) with physical vibration shake and solver recalculation.

---

## 6. Signature UI Components

### 6.1 Tactile Hard-Shadow Buttons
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
  background: var(--iso-sage);
}
.btn-tactile-coral {
  background: var(--iso-coral);
  color: #1A202C;
}
```

### 6.2 Floating Diagram Pills & Dark Leader Callouts
- **Light Ink-Outlined Pill**: `background: #FFFFFF`, `border: 1.5px solid #1A202C`, `box-shadow: 1.5px 1.5px 0 #1A202C`, `border-radius: 9999px`.
- **Dark Ink Leader Callout**: `background: #1A202C`, `color: #FAF7F0`, `padding: 4px 10px`, `font-family: var(--font-mono)`.
- **Leader Trace Lines**: SVG lines (`stroke="#1A202C" stroke-width="1.5"`) with start and end anchor circles (`r="2.5"`).

### 6.3 Cel-Shading & Edges
- Mesh materials: 3-tone cel shading using light pastel fills (`--iso-sky`, `--iso-copper`, `--iso-amber`, `--iso-lavender`).
- Outlines: `EdgesGeometry` with dark charcoal ink line (`#1A202C`) for textbook clarity.
- Ground shadow: Soft flat taupe shadow on warm paper (`rgba(92, 82, 66, 0.18)`), eliminating dark Blender grids.
