---
name: isometric-ligne-claire-ui
description: Design and engineer complete interactive websites and web apps in the "Isometric Ligne Claire Technical Workbench" aesthetic: warm drafting-paper surfaces, uniform dark-ink outlines, flat cel-shaded & diagonally hatched isometric illustrations, tactile hard-shadow UI controls, floating pill annotations, live SVG/3D kinetic animations, and an original Left-Folio / Right-Stage layout architecture.
---

# Isometric Ligne Claire — Complete Web Design, Illustration & Animation Skill

## 1. Visual DNA & Design Philosophy

This system blends Franco-Belgian Ligne Claire illustration (crisp, uniform dark-ink borders + flat, lively color fills) with tactile neo-editorial engineering manuals and interactive animated diagrams.

### Core Visual Pillars

- **Warm Drafting Paper, Never Sterile White or Blender Black**: Every canvas uses warm cream or ivory parchment (`#F7F3EA` / `#FAF7F0`) with subtle structural hairline borders—never clinical `#FFFFFF` or dark-mode glassmorphism.
- **Uniform Ink Outlines (1.5px–2px)**: Every isometric object, floating pill badge, active button, and diagram connector is outlined in deep charcoal-navy ink (`#1A202C`). This is what creates the "inky, lively" punch.
- **Flat Fills + Tactile Diagonal Hatching**: Instead of photorealistic gradients or blurry shadows, surfaces use 3-tone flat shading (lit top, midtone side, deep charcoal or hatched shadow face) plus 45° diagonal hatch stripes on technical cross-sections, growth blocks, and highlighted faces.
- **Hard-Offset Tactile Shadows (2px 2px 0)**: Interactive pills, primary buttons, and floating diagram callouts use crisp, zero-blur ink offset shadows—making the UI feel like physical index cards, stamped labels, and mechanical switches.
- **Kinetic Clarity (Mandatory Animation)**: Static diagrams are forbidden for core concepts. Every interactive stage must feature live, purposeful motion—traveling data packets, pulsing current dashes, isometric Z-axis assembly reveals, rising heat waves, or live load-meter surges—paired with explicit Play / Pause / Replay controls.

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

## 3. Original Layout Architecture (Left-Folio / Right-Stage)

To ensure your website feels distinct and educational rather than like a 3D modeling viewport:

1. **No Permanent Left Sidebar Tree**: Navigation lives in a sleek Top Command Bar with a Slide-Over Curriculum / Index Sheet (`[≡ Index]` trigger).
2. **Reversed Reading Flow (Left Folio $\rightarrow$ Right Full-Height Stage)**: Users read left-to-right. Place the Narrative, Controls & Code Folio on the **LEFT (37–40%)** and the Full-Bleed Interactive Isometric Stage on the **RIGHT (60–63%)**.
3. **Vertical Step Rail Inside the Left Folio**: Stepper scrubber with tactile buttons (`[← Prev]`, dots, `[Next Step →]`) that update both the explanatory prose and the 3D/SVG stage.

```
+------------------------------------------------------------------------------+
| [HEX] BRAND LAB   [≡ Index ▾]   [ Learn ] [ Sandbox ] [ Specs ]    [⌘K] [●ON]|
+--------------------------------+---------------------------------------------+
|  LEFT NARRATIVE FOLIO (37%)    |  RIGHT FULL-HEIGHT ISOMETRIC STAGE (63%)    |
|  ────────────────────────────  |  ┌─────────┐ ┌──────────────┐  ┌─────────┐  |
|  MODULE 03 · STEP 3 / 8        |  │ KPI 1   │ │ KPI 2 (LIVE) │  │ ↺  ⏸  │  |
|  [■ HOT SPOT]                  |  └─────────┘ └──────────────┘  └─────────┘  |
|                                |                                             |
|  Ranges create hot spots       |          . . . Isometric Grid . . .         |
|  Clear, concise explanation    |                                             |
|  prose with bold key terms...  |              ┌──────────┐                   |
|                                |             /  [NODE A]  \───●──► (CYL)     |
|  ┌──────────────────────────┐  |            │  route_key   │                 |
|  │ [!] CALLOUT / EXPERIMENT │  |             \____________/                  |
|  │ Tactile action buttons   │  |                   │  ⚡ animated flow        |
|  └──────────────────────────┘  |                   ▼                         |
|                                |          [ Dark Leader Callout •── ]        |
|  ┌──────────────────────────┐  |                                             |
|  │ Dark-Slate Code / Math   │  |  Legend: ● Request  ● Fault  ● Response     |
|  │ or Live 2D SVG Schematic │  |  ┌───────────────────────────────────────┐  |
|  └──────────────────────────┘  |  │ [←]  ●──●──◉──○──○──○  Step 3/8  [→]  │  |
|  [← Prev]   [ Next Step → ]    |  └───────────────────────────────────────┘  |
+--------------------------------+---------------------------------------------+
```

---

## 4. Signature UI Components

### 4.1 Tactile Hard-Shadow Buttons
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
.btn-tactile--primary {
  background: var(--iso-sage);
}
```

### 4.2 Floating Diagram Pills & Dark Leader Callouts
- **Light Ink-Outlined Pill**: `background: #FFFFFF`, `border: 1.5px solid #1A202C`, `box-shadow: 1.5px 1.5px 0 #1A202C`, `border-radius: 9999px`.
- **Dark Ink Leader Callout**: `background: #1A202C`, `color: #FAF7F0`, `padding: 4px 10px`, `font-family: var(--font-mono)`.

### 4.3 Cel-Shading & Edges
- Mesh materials: 3-tone cel shading using light pastel fills (`--iso-sky`, `--iso-copper`, `--iso-amber`).
- Outlines: `EdgesGeometry` with dark charcoal ink line (`#1A202C`) for mechanical comic/textbook clarity.
- Ground shadow: Soft flat taupe shadow on warm paper (`rgba(92, 82, 66, 0.18)`), eliminating dark Blender grids.
