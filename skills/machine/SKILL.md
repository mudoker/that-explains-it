---
name: machine
description: Turn one line ("a turbofan jet engine", "a mechanical watch", "an LVAD heart pump") into a photoreal, physics based, interactive 3D simulation of that machine in a single HTML file, plus a 20 to 30 second film to post it. Real proportions in metres, real materials (PBR metals, paints, polymers, glass), studio lighting with soft shadows, moving parts driven by a small solver that computes real numbers (thrust, torque, rpm, flow, pressure, efficiency), and modes to explode it, cut it open with clean section caps, x-ray it, slow it down, label it and break it. Use this whenever someone asks to build, simulate, visualise, explain or "show how X works" for any machine, engine, mechanism, device, instrument or piece of hardware, wants an interactive 3D model or a cutaway, or wants a video of a machine for a post, even if they never say "simulation" or "three.js".
---

# Machine Skill

You build a machine the way a product studio photographs one and an engineer explains one: the real thing at its real size, in real materials, on a clean studio set, running on real equations. One line in, one HTML file out, and a film in one command.

The output is always:

1. `<name>.html`: a single self contained page (three.js 0.170 from jsDelivr, the kit inlined). It opens from disk, from any static host, or inside an iframe.
2. A film: `node scripts/record.mjs <name>.html out/<name>.mp4 --music freepd:<Category>/<Name>`.

Open `examples/` first. Every example was made from the one line at the top of its page. `examples/turbofan.html` is the reference: read it end to end before you write anything.

## The bar

Before you start, picture the frame a viewer sees after three seconds. It must already look like a studio product photograph of the real machine: correct silhouette and proportions, metal that reads as metal, a soft shadow on a paper floor, nothing floating, nothing clipping, nothing placeholder. Then it moves, and every number on screen is computed.

A result is not done while any of these is true:

- a part a mechanic would expect is missing (no fuel nozzles in a combustor, no escapement in a watch, no valves in an engine)
- something floats, intersects, or has a visible seam or gap at a joint
- a material looks like plastic when it should be metal, or everything is one grey
- a number on screen is typed in rather than computed by the solver
- the cutaway shows hollow shells instead of solid section faces
- the first frame of the film is not beautiful

## Workflow

### 1. Research the real machine (5 minutes, no code)

Write down, in a comment block at the top of the machine script, from what you know (and the web if you have it):

- **The real dimensions** in metres of the 5 to 10 parts that define the silhouette (a turbofan: fan diameter 2.85 m, length 4.9 m, nacelle max diameter 3.44 m).
- **The parts list** in assembly order, each with its material. Aim for 15 to 40 named parts; repeated parts (blades, teeth, bolts, coils) count individually.
- **The physics** that makes it work, as 3 to 6 equations you will actually compute, with real constants and the operating point (a turbofan: Brayton cycle, take-off at N1 100 %, OPR 42, T4 1,750 K, about 330 kN).
- **The one number** a viewer cares about: the hero (thrust, torque, beats per hour, flow, power). It gets a huge serif readout and a thin bar.
- **The input** a viewer wants to drive: one slider (throttle, wind speed, rpm, pump speed, grind size).
- **The break**: the failure an engineer worries about, and what the solver says happens (fan blade off and the imbalance load, valve float above the redline, a stalled pump, overpressure). This must be a computed consequence, not an animation.

### 2. Build the page from the template

Copy `kit/template.html` to `<name>.html`. It has the import map (pinned three@0.170.0), the fonts, a marked block where the kit goes, and the four sections you fill in:

```js
const { THREE, Lab, MAT, GEO, heatGlow, clamp, lerp, approach, fmt } = window.LabKit
const lab = new Lab({ prompt, no, title, sub, size, view, cut })   // 1. the lab
// 2. the parts      lab.mesh(GEO..., MAT..., { name, pos, explode, xray, count })
// 3. the solver     lab.hero(...); lab.slider(...); lab.onTick((dt, lab) => { ... lab.setHero(...) })
// 4. break, explain, film      lab.breakIt(...); lab.how(...); lab.autoFilm(...); lab.start()
```

Right after copying, run `node <skill dir>/scripts/inline.mjs <name>.html`: it pastes the kit into the marked block so the page is one self contained file wherever it lives (the template's `src="../kit/lab-kit.js"` only resolves inside this repo). Then write your machine in the second script block.

### 3. Geometry: real solids at real size

Work in metres in the machine's own frame, Y up, the floor at y = 0 unless you set `ground`. Set `size` to the longest real dimension; the kit scales the display so every machine sits the same on the set, and the scale bar shows real size.

- **Round parts** (shafts, discs, casings, nozzles, cones, spinners, pistons, bezels): `GEO.lathe([[r, y], ...])` with a CLOSED profile. Walls: `GEO.shell(profile, thickness)`, tubes: `GEO.tube(rOut, rIn, h)`, chamfered discs: `GEO.disc(r, h)`. Corners stay crisp and curves shade smooth automatically.
- **Blades and vanes**: `GEO.rotor({ count, axis, r0, r1, chord, thick, camber, twist, pitch, sweep })` builds real cambered, twisted airfoils (NACA thickness) as closed solids and rings them. Use `[root, tip]` arrays for chord, thick and camber.
- **Gears**: `GEO.gear({ teeth, module, width, bore, helix, spokes, rim })`. Mesh two gears at centre distance `(z1 + z2) * module / 2` and turn them at the inverse tooth ratio, offset by half a tooth.
- **Pipes, hoses, wires**: `GEO.pipe(points, r)` (closed, capped). Route them along the structure from port to port, never through a part.
- **Fasteners**: `GEO.bolts(n, R, size, h)` on every flange. Springs: `GEO.spring(R, wire, turns, len)`. Boxes: `GEO.rbox(w, h, d, r)` (always rounded, never sharp). Plates with holes: `GEO.extrude(shape, depth)`.
- **Masses and inertias** come from the geometry: `GEO.volume(geo)` gives volume and centroid, multiply by the real density.

Rules that keep it clean:

- **Every part is a closed solid** (lathe profiles closed, shells with thickness, pipes capped). That is what lets the cutaway draw solid section faces. Open surfaces show as hollow when cut.
- **Nothing intersects visibly and nothing floats — Strict Spatial Collision & Clearance Audit**:
  - **Axial Z/Y Layer Table**: Before building meshes, document disjoint coordinate bands with $\ge 0.02\text{ m}$ clearance for every rotating, reciprocating, and stationary plane (e.g. Rear Induction vs. Rod Plane vs. Cam Ring Plane vs. Pushrod Plane).
  - **Unrotated Pivot Group Rule**: NEVER parent radial rods, arms, or pins directly to a mesh rotated by `rotation.x = Math.PI / 2` (which swaps local Y/Z and stabs linkages out the front face into adjacent parts!). Always use an unrotated `THREE.Group` pivot and isolate cylinder rotations on leaf meshes.
  - **360° Dynamic Swept-Volume & Plinth Clearance**: Verify mathematically that every orbiting ring, cage, counterweight, and blade clears its base plinth/floor across a full 360° revolution ($y_{\text{center}} - R_{\text{swept\_max}} \ge y_{\text{plinth\_top}} + 0.08$) and satisfies concentric radial clearance ($R_{\text{inner\_max}} + \delta < R_{\text{outer\_min}}$). No rotating ring or cube may ever slice into its base stand!
  - **Fluid Aerodynamics, Wind & Atmosphere (NO Rigid Capsules!)**: Never depict wind or airflow as chunky floating spheres or stiff capsules. Build **continuous curved streamline ribbons** (`TubeGeometry` / camera-aligned tapered ribbons along `CatmullRomCurve3` splines) with **UV-scrolled translucent alpha-tapered shaders**, helical swirl vorticity behind rotating fan/propeller blades, blade-tip vortex curls, rising buoyant thermal exhaust plumes ($y \propto \Delta T \cdot s^2$), and wispy atmospheric mist/micro-condensation droplets coupled live to throttle, RPM, and ambient temperature.
  - **Live Calibrated Scale Bar & Projected 3D Callouts**: Render a mathematically calibrated alternating CAD bar scale dynamically recomputed from `camera.fov`, `camera.dist`, `viewportHeight`, and physical machine length (`1-2-5` metric steps + zoom factor). Anchor floating callouts to projected 3D part coordinates with crisp leader lines rather than floating unattached in empty margins.
  - **Build-Time Collision Worksheet (required for every model)**: Record each major assembly's world-space bounds and intentional contact pairs before adding detail. Check actual rotated geometry, not only unrotated local boxes. Flag any non-mating bounds overlap; then correct placement, dimensions, axis rotation, or parent transforms until the overlap is removed. Mating shafts, bearings, gears, seals, and fasteners may touch only at their designed contact surfaces.
  - **Clearance Proof Across Motion and Modes**: Check radial tip clearance, axial end-play, shaft/bearing alignment, and 360° swept envelopes at minimum and maximum input. Repeat the check after cutaway, exploded, and x-ray transforms; moving an assembly for inspection must not create accidental intersections or separate intended joints.
  - **Detail-Part Attachment Audit**: Every bolt, spring, plug, hose, fin, and wire must terminate on its parent component or a defined fitting. No detail floats, pierces a housing without a port, passes through a neighboring assembly, or shares the same plane as another detail by accident. Verify the result from front, side, and isometric views.
- **Detail where the eye goes**: bolt circles on flanges, chamfers, a lip, a label plate, fuel lines, a harness. Big flat areas get a seam, a panel line or a texture finish.
- **Minute Mechanical Realism (Mandatory Hardware)**: Include functional micro-details: knuckle pins with retaining cotter pins, dual overhead rocker arms, coiled valve springs that compress dynamically, dual aviation spark plugs with electrical spark flash arcs at TDC, curved induction runners, stepped cooling fins, and chamfered counterweights.
- **Kinetic Micro-Animations & Synchronization**: Moving parts must not spin blindly; they must execute mathematically coupled kinematics (reverse planetary cam ring gearing at 1/8 speed, reciprocating pistons, elliptical slave paths, valve lift, spark timing). Provide an interactive degree scrubber (0°–720°) for slow-motion micro-inspection.
- **Failure Visualization Must Show a Local Cause**: A fault cannot rely on global camera shake alone. Stop or deform the affected mechanism, visibly mark or detach the failed component, and add cause-appropriate effects such as a localized smoke plume, flame, sparks, leaking fluid, frost, or debris. Keep the effect attached to the failure location, update it from the fault state, and restore every part and effect on reset.
- **Scale Bar Calibration Must Match the Rendered Model**: Derive metres-per-scene-unit from the visible model envelope and the corresponding real dimension. Recompute the 1-2-5 scale bar from the active camera field of view, distance, and viewport height after zoom and resize; verify that a known physical feature measures correctly at reset and at both zoom limits.
- **Textbook Pedagogical Manual Architecture**: Present the machine as an educational technical workbench with streamlined `Manual` and `Quiz` tabs (NO redundant `Sandbox`, `Fig. Plates`, `BOM` tabs, and NO separate `Interactive System Schematic` section!). Pair the 3D Stage on the Left with a Scrollable Editorial Textbook Manual on the Right featuring:
  - Collapsible `§1.2 Step-by-Step: How It Works` (15–18 steps / 5–6 pages with inline `FIG 01..N` mini sketches, KaTeX formulas, `physicsNote` callouts, and `keyMetrics` chips).
  - Enriched Interactive `§1.4 Governing Equations & Live Substitution` typeset with **KaTeX** (stacked fractions, proper Greek symbols $\eta_{\text{th}}, \Pi, \gamma$, dot rates $\dot{m}$, square roots — NEVER raw ASCII code strings!) including **inline Min/Nominal/Peak presets, live parameter sliders, % delta vs. nominal telemetry, Copy LaTeX, and a live parameter-substituted KaTeX line** reacting dynamically to every slider!
  - Dedicated `§1.6 Operating Envelope & Fault Modes` card and a **separate standalone `§1.7 Comprehension Quiz` section** below and outside the `§1.6` card, backed by **6+ bespoke tiered questions (`Core` / `Applied` / `Mastery`)** per machine with KaTeX formula derivations, live progress bar, mastery tier grading, and `Inspect in 3D` part sync (never fall back to another machine's quiz!).
  - **Catastrophic Multi-Effect Failure VFX (Never Shake-Only!)**: Failure modes must visually spawn rising billowing smoke clouds, flickering fire flames, ballistic electrical sparks, physically fractured/tilted parts, or frost crystal buildup rather than merely rattling the model.
  - **Strict Modularity (<300 Lines Per File)**: Isolate every 3D model in its own file, every engine in its own page, and share reusable 3D primitives (`fan`, `wire-pipe`, `wind-waves`, `failure-vfx`) across models with zero duplication.
  - **Strict Front-to-Back Raycast Occlusion & Complete Outer-Shell Tagging**: 3D hover-to-highlight MUST strictly respect camera depth occlusion (ignoring `LineSegments`, VFX sprites, hidden parts, and points clipped by active Section planes) so opaque outer cases are NEVER bypassed to highlight hidden interior parts; every hoverable outer casing mesh MUST be tagged via `tagPart(...)` and highlightable.
- **CAD-Grade Craftsmanship & Anti-"Random Blender Primitive" Mandate**: Models MUST NEVER look like crude stacked cylinders, sharp unchamfered cubes, or flat boxes pretending to be blades. Achieve museum-grade industrial design:
  - Use closed multi-point `LatheGeometry` profiles for aerodynamic nacelles, intake lips, pistons, and spun housings; `ExtrudeGeometry` with `bevelEnabled: true` for H-beam rods, flanges, brackets, and ribs; `CatmullRomCurve3` `TubeGeometry` for braided hoses, manifolds, and flared refrigerant lines.
  - Build **true twisted cambered NACA airfoils** (never flat boxes), **genuine helical `TubeGeometry` coil springs** (never smooth cylinders), and **true involute gears** with recessed spoked webs and lightening holes.
  - Apply a **60-30-10 editorial color hierarchy**: 60% warm architectural neutrals (`#EAE3D4`, `#CAC4B8`, `#6B7485`), 30% structured subsystem pastels (`#A6C8F0`, `#D6C4EE`, `#F5C378`), and 10% vivid focal accents (`#EC8B53` sandy orange, `#DF6347` combustion), outlined in crisp `#1A202C` ink creases.
- **Direct 3D Model Interactivity (Beyond Buttons!)**: Wire Three.js `Raycaster` & pointer-drag gestures directly onto the 3D geometry so users manipulate the machine itself:
  - **Hover-to-Inspect**: Hovering any sub-part highlights it in sandy orange (`#EC8B53`) and pops a live engineering tooltip (Name, Alloy, Temp/RPM/Stress).
  - **Click-to-Focus & Textbook Sync**: Clicking any 3D part focuses the camera on it and auto-scrolls the right-hand textbook manual to its exact chapter/figure plate.
  - **Click-to-Peel Outer Panels**: Clicking a cowling, faceplate, or crankcase cover smoothly unbolts and slides it open to expose the internal mechanism.
  - **Direct 3D Drag Handles**: Let users physically grab and drag 3D levers (throttle, swashplate tilt), spin flywheels directly to scrub crank angle, or slide a draggable cutaway slice plane across the model.
  - **Localized Click-to-Fault**: Clicking a specific cylinder, fan, or node injects a fault right at that clicked component.
- **Collapsible Left Navigation Bar**: Replace isolated top-left `← Index` buttons with a sleek collapsible Left Navigation Sidebar (`w-60` expanded / `w-13` compact icon rail) housing Home/Catalog and the full mechanism index highlighted in bright sandy Claude orange (`#EC8B53`).
- **Visual Style — Isometric Ligne Claire & Claude Sandy Orange Active System**: Warm drafting paper canvas (`#FAF7F0`), uniform 1.5px dark ink outlines (`#1A202C`), flat 3-tone cel shading, and zero-blur tactile hard-offset shadows (`2px 2px 0 #1A202C`). Use **bright warm sandy orange (`#EC8B53`, hover `#E27A3F`, soft tint `#FDF0E6`)** for ALL active tabs, view modes, speed toggles, selected figure plates, and sliders—never green for active controls (reserve green strictly for passive "correct/healthy" badges).
- **Zero-Blank-Void, High-Density Internal Engineering & Zero-Overlap Gate**:
  - **Zero Hollow Shells / High-Density Internal Hardware (Mandatory!)**: NEVER ship a hollow outer casing with only 3–4 sparse primitive shapes inside! Every machine MUST be engineered from the inside out across all bays: power supply / VRM / driver PCBs (with discrete ICs, toroidal inductors, electrolytic caps, MOSFET heatsinks, copper heatpipes), wiring harnesses & conduits, mounting standoffs, EPDM/silicone seals & gaskets, structural bulkheads/baffles, optical/thermal/reed/hall sensors, fasteners, and secondary linkages. Outer shells (modems, routers, purifiers, diffusers, car bodies) MUST split cleanly open in Exploded and Section views — never leave a sealed box hiding internal parts.
  - **9–14 Granular Annotated Sub-Assemblies & Collision-Free Exploded Views**: Every machine MUST tag (`tagPart`) and list **9–14 distinct sub-assemblies** in `machine.parts` (never 4–5 coarse buckets!) so exploded views and 3D labels reveal real engineering depth. Verify every `explodeDir` mathematically against radial sums ($d > r_1 + r_2$) and axial extents so zero parts collide or pierce housing walls in Exploded mode.
  - **Every Interactive Input MUST Visibly Transform the 3D Scene (Zero Formula-Only Sliders!)**: Provide **4+ interactive physical parameter sliders** directly inside `§ 1.4 Live Equation Workbench` (NO duplicate `§ 1.5 Interactive Parameter Lab` section!). Every single slider MUST drive an immediate, unmistakable 3D visual response via `parts.inputUpdaters` / `input-visuals.ts` — physical geometry changes (spawning partition walls, sliding client distance, folding antennas, air-gap/offset shifts, liquid fill height, oscillating sweep head, 48V ride height), wave speed/scale/reach, flame height & wind tilt, droplet size, or thermal/optical emissive glow.
  - **Continuous Scrollable Textbook**: Never paginate the manual into tiny 1-paragraph stubs that leave 70% blank beige void. Render complete scrollable multi-section chapters (`§1.1 Principle + Spec Strip`, collapsible `§1.2 How It Works` with 15+ steps, enriched interactive `§1.4 Governing Equations & Live Substitution`, `§1.6 Fault Modes`, and standalone `§1.7 Comprehension Quiz`) with a quick-jump section rail.
  - **Collision-Free Unified HUD**: All top KPI chips, inspection target banners, and bottom playback controls must live in a single Flexbox HUD stack owned by the parent stage—child canvases must NEVER independently place `absolute top-6 left-6` badges that overlap KPI chips!
- **Multi-Part & Multi-Unit Systems (Outdoor vs. Indoor Inspection)**: When simulating multi-unit machines (such as a split-system Air Conditioner, an EV powertrain, or a hydraulic crane), architect the model as an interconnected assembly of distinct physical sub-models:
  - **Macro System Assembly**: Position all units in spatial context (e.g. Outdoor Condenser Unit $\leftrightarrow$ Refrigerant Copper Lines $\leftrightarrow$ Indoor Evaporator Unit) with continuous animated fluid/energy flow showing phase/state transitions.
  - **Dual-Level Inspection (Outer Shell vs. Inner Mechanism)**: Each sub-unit must feature both an outer enclosure model (stamped louvers, safety grilles, service access panels, sheet metal housing) and an inner mechanism model (rotary compressor eccentric, motor windings, capillary tube, evaporator coils, cross-flow blower drum) revealed via dedicated section cutaways.
  - **Sub-Unit Navigator**: Provide a unit focus switcher (`[All Units]`, `[Outdoor Condenser]`, `[Indoor Evaporator]`, `[Circuit Flow]`) that tweens camera focus and cross-references corresponding textbook figure plates and chapters.
  - **Atmospheric & Airflow Environmental Interaction**: Simulate the machine's active thermodynamic dialogue with surrounding air:
    - *Outdoor Air Rejection*: Ambient air drawn across condenser coils by the axial fan; rising buoyant hot thermal exhaust plume ($Q_H = \dot{m}_{\text{air}} C_p \Delta T$).
    - *Indoor Room Airflow & Dehumidification*: Humid room air drawn across freezing evaporator fins; dew-point condensation droplets trickling into the drain pan; cool dry air discharged via oscillating louvers.
    - *Reversible Heat Pump Flow*: 4-way valve reversal, winter heat absorption from sub-zero air, outdoor coil frost accumulation, and hot-gas defrost bypass cycle.
- **Give the machine a base**: a stand, cradle, plinth, bench or mount with feet on the floor. Machines rarely float in real life.
- **Budget**: up to about 700k triangles and 200 meshes. Merge repeated static parts with `GEO.merge` / `GEO.ring`; keep moving groups separate.

### 4. Materials: never one grey

Use `MAT.*` presets; they carry measured reflectances so steel, titanium, aluminium, brass and copper look different side by side. Every preset takes overrides (`color`, `roughness`, `clearcoat`, any MeshPhysicalMaterial field) and a `finish` (micro roughness texture: `turned` rings on lathe parts, `brushed` streaks, `cast` blotches, `smudge`, `knurl`).

| Use | Preset |
|---|---|
| shafts, discs, machined parts | `MAT.steel`, `MAT.stainless`, `MAT.chrome` |
| housings, castings | `MAT.aluminium`, `MAT.castIron`, `MAT.steelDark` |
| blades, aerospace | `MAT.titanium`, `MAT.inconel` (+ `heatGlow`) |
| fittings, wiring | `MAT.brass`, `MAT.copper`, `MAT.gold` |
| painted bodies | `MAT.paint({ color })`, `MAT.satin`, `MAT.anodised({ color })` |
| polymers | `MAT.plastic`, `MAT.rubber`, `MAT.carbon` |
| windows, crystals | `MAT.glass`, `MAT.sapphire`, `MAT.ruby`, `MAT.enamel` |
| light, flame, hot gas | `MAT.glow`, `heatGlow(material, kelvin)` |

Pick a palette like an industrial designer: mostly metals and one or two painted colours, one accent at most. Hot parts glow from the solver's temperature (`material.userData.heat.value = T`).

### 5. The solver: real numbers or nothing

Write a small pure function from the input and state to every number you show, with real units and real constants. Integrate dynamics with `approach` (first order lag: spool up, thermal mass) or `rk4` (springs, escapements, pendulums). Then drive the motion from it: an rpm from the solver turns the shaft, a flow from the solver moves the particles, a temperature heats the metal.

- One hero: `lab.hero({ label, unit, max })` then `lab.setHero(value, { state, sub, bad })` each tick. `state` is two or three words (spooling up, take-off, choked flow). `sub` is one line with 2 or 3 more numbers.
- One slider: `lab.slider({ id, label, min, max, value, unit, ends })`. A second only if the machine truly needs it.
- Labels hang on static parts at points on the section planes: `lab.label(obj, 'HP turbine', { at: [x, y, z], value: () => '12,979 rpm' })`.
- `lab.how(words, equations)` fills "How it is computed": the model in plain words and the equations as written in the code. Say what is simplified.
- If a motion is too fast to see (a 2,700 rpm fan), show it slowed and say so in `how` ("spin shown 1:60"). Never slow the numbers.
- Sanity check the operating point against the public figure you wrote down in step 1. If you are off by more than about 20 %, fix the model, not the number.

### 6. Flow, heat and effects

- `lab.flow({ paths, count, length, color, parent })`: streaks that ride along paths you build from the real flowpath (air through a duct, blood through a pump, water through a puck). Set `.speed` from the solver and `.opacity` from `lab.state.cut` so they show inside the cutaway. Colour by a computed quantity (temperature, pressure).
- `lab.plume({ radius, length, dir, color: 'rocket' | 'jet', shocks })`: an exhaust with Mach diamonds; set `.power` from the solver.
- `lab.sparks.emit(worldPos, n, speed)` and `lab.shed(mesh, v, w)` for breaks: sparks fall with gravity and bounce; a shed part becomes a rigid body that lands on the floor.

### 7. Modes (the kit does them; you set them up)

- **Explode**: each `lab.add`/`lab.mesh` takes `explode: [dx, dy, dz]` in the parent's frame (metres). Move parts along their assembly axis, outer shells furthest, and keep the core in place. Nothing should cross anything on the way out.
- **Cutaway**: `cut: { a, b, center, reach }` on the Lab. `a` and `b` are the directions of the removed region: `a = [0,0,1], b = [0,1,0]` removes the quarter toward the viewer and up (best for things with an axis); `b = a` removes a half. Section faces are drawn automatically for every closed solid, with a faint hatch.
- **X-ray**: `xray: 'shell'` on outer casings turns them to glass with fine edges, so the core shows while it runs.
- **Slow motion, labels, pause** come for free (keys S, L, Space). The interactive parts are mouse orbit, the slider and the buttons.
- **Break it**: `lab.breakIt({ label, run(lab), reset(lab) })`. `run` changes the solver state (a blade released, a valve stuck, a seal blown) and the solver computes the consequence. Show it in the hero (`bad: true`) and with sparks, debris or shake.

### 8. Look at it like a critic (required)

Render and READ every image you make. Use the scripts:

```sh
node scripts/shot.mjs <name>.html out/review.png                               # the first look
node scripts/shot.mjs <name>.html out/cut.png --js "lab.toggle('cut', true); lab.toggle('labels', true)"
node scripts/shot.mjs <name>.html out/near.png --js "lab.setView({ az: 70, el: 8, dist: 0.8, target: [x, y, z] })"
node scripts/shot.mjs <name>.html out/film --film 1,4,8,12,17,22,26                 # film stills
```

Do at least four review rounds. In each: whole view, cutaway with labels, exploded, two close ups of joints, and the film stills. Compare against real product photography of the machine in your memory: proportions, part count, materials, how light falls on it. List what is wrong, fix it, render again. Stop only when the list is empty. The shot script prints fps, part count and triangles; keep interactive frame rates above 30.

### 9. The film

`lab.autoFilm({ runBeat, runSub, breakBeat, breakSub, sliderTo })` writes the standard 28 second story from your machine, in numbered beats with the editorial captions:

1. One sentence is the whole brief (the prompt bar types itself).
2. Claude builds the machine (parts fly in by assembly order while the counter climbs: "84 of 3,597 parts").
3. It runs (a cursor drags the slider; the hero number climbs from the solver).
4. Cut it open (section caps, labels with live values).
5. Take it apart (explode).
6. Break it (the cursor clicks the break button; the solver decides what fails).

It loops: the last camera key returns to the first. For a custom film use `lab.film('name', { len, assemble, shots, events })`: shots are camera keys `{ t, az, el, dist, target, fov }`, events are `{ t, beat: ['07', 'Bold sentence.', 'Grey sentence.'], set: { cut: 1 }, slider: { id, to, dur }, cursor: { to: 'slider:id:0.8' | 'button:break' | [x, y], click: true }, do(lab) {} }`.

Record (needs Node 18+, Playwright with Chromium, ffmpeg):

```sh
node scripts/record.mjs <name>.html out/<name>.mp4 --music freepd:Classical/Easy_Lemon
node scripts/record.mjs <name>.html out/<name>-portrait.mp4 --w 1080 --h 1350
```

The page runs in film mode (`?film=1`): its clock only moves when the recorder steps it, so every frame is complete and the film is identical every take. The recorder guards every screenshot against the magenta frames a stalled headless GPU can return, and scans the finished film; it exits non zero if any frame is pink. Music from FreePD is CC0; credit the track anyway.

## Writing on screen

The page is editorial, not a dashboard: a prompt bar, a serif title with an italic subtitle, one huge number with italic units and a thin bar, one line of supporting numbers, one slider. Write like a good caption: short, concrete, no hype, real units with a space (`338 kN`, `1,750 K`, `4.2 L/min`), thousands separated. Beat captions are a bold sentence and a grey sentence.

## Failure Modes & Modular Sub-Assembly Granularity

- **1-Click Normal / Fault Segmented Bar**: Always include an explicit **`Normal`** mode (which clears all part highlights and restores nominal operation) alongside concise 1-click fault pills (`[● Normal] [⚠ Fault 1] [⚠ Fault 2]`). Never use a dropdown + separate trigger button. Clicking a fault highlights its affected sub-assembly and shifts multi-effect VFX (fire, buoyant charcoal smoke, ballistic sparks, frost/mist, and fractured/tilted parts) directly to that fault's 3D origin.
- **Turbofan-Grade Sub-Assembly Granularity (80–150+ Discrete Sub-Meshes)**: Never ship sparse 20-mesh primitive boxes. Pack every machine with museum-grade internal hardware (individual battery cells, finned heatsinks, SMD capacitors, coiled springs, knurled gears, RGB display layers, brake calipers, fasteners, harnesses) by splitting into **2–3 sub-assembly files** (`models/<machine>/{index,part-a,part-b,part-c}.ts`, each `<260` lines) and sharing reusable helpers (`fan`, `wire-pipe`, `wind-waves`, `sound-waves`, `failure-vfx`).
- **Internal Wiring, Harnesses, Mounts & Zero-Hollow-Interior Mandate**: NEVER leave PCBs, batteries, drivers, transducers, or button panels floating disconnected inside an empty shell — `X-Ray` and `Section` views must look densely engineered:
  - Route curved `CatmullRomCurve3` `TubeGeometry` wire pairs (red `+` / black `−` power leads, twisted speaker/transducer leads, sensor wires) and flat FFC flex ribbons from every DC/USB port, battery BMS, control daughterboard, fan, and sensor into JST/ZIF connectors on the main PCB.
  - Anchor PCBs on brass/steel standoffs, cradle batteries with retention straps, add internal chassis bracing ribs, silicone gaskets, air-duct snorkels, splash-guard struts, condensation vanes, and populated PCB electronics (toroidal inductors, MOSFET heatsinks, electrolytic caps, MCUs) — with every spring, bracket, and hood seated 100% flush with zero air gaps.
  - **100% Sealed `Solid` Shells, Port-Normal Cables & Exploded VFX Suppression**: Include full perimeter skirts/bezel walls on every clamshell lid or round puck so zero internal PCBs/magnets/coils peek through gaps in `Solid` mode; route external patch cables straight out along each port's outward normal behind housings (zero side-wall clipping); auto-hide ALL active physics VFX (`flameRings`, `windWaves`, `soundWaves`, `droplets`) whenever `isExploded` is true; and classify models into accurate engineering domains (`Aerospace`, `Automotive`, `Home & HVAC`, `Electronics & Audio`, `Everyday Mechanics`, `Networking & Systems`, `DSA`) instead of catch-all buckets.
  - **Real-World Orthographic Proportions, Multi-Station Lofted Bodies & Collision-Free Exploded Gaps**: Fetch official dimensions (`L × W × H`, wheelbase) for vehicles/aircraft and sculpt smooth multi-station lofted `BufferGeometry` shells with parabolic plan-view `xSweep` nose/tail curvature (`computeVertexNormals()` + `MeshPhysicalMaterial` clearcoat) rather than stacked boxes or flat-capped noses. Open the lower-body top deck and greenhouse bottom floor across the cabin footprint so seats and cockpits assemble cleanly inside the glasshouse, align all underbody pans/subframes/sumps flush to a unified floor plane with zero dangling brackets, and explode internal assemblies with `≥0.45`-unit air gaps and zero parent+child double explosions.
- **Fluid Airflow, Realistic Sprite Fire & Zero Collisions**:
  - Always set `side: THREE.DoubleSide` on all materials and `depthWrite = false` in X-Ray so spinning rotors and 360° orbits never cull or hide parts.
  - Build **complete closed `Solid` housings** with removable front `cutawayShells` that open cleanly in `Section` view, and explode **every internal sub-assembly** with wide, strictly disjoint vectors (`0.5–1.6+` units) so zero parts collide in Exploded view.
  - Counter-rotate eccentric rod hubs (`orbitingUprightZ`) so radial rods stay aimed at their cylinders.
  - **Domain-Appropriate VFX Only**: Never force every effect onto every machine — use needle-tapered `#000000`-backed scrolling `alphaMap` wind wisps ONLY for airflow systems (jets, fans, HVAC), expanding concentric acoustic wavefront rings (`sound-waves.ts`) for speakers/acoustics, droplets/frost ONLY for condensation/refrigeration, and additive radial-gradient `THREE.Sprite` CanvasTextures for fire/smoke/sparks (never flat strips or faceted cones).
  - **Deep Formula-Driven "How It Works" Walkthroughs (15–18 Steps, 5–6 Pages Minimum)**: Never ship brief 2–3 page stubs! Every machine MUST provide **15–18 progressive textbook engineering steps** (5–6 full pages at 3 steps/page with flush SVG connector arrows and unique inline `FIG 01..N` Ligne Claire mini technical sketches) tracing the complete physical lifecycle: (a) Energy/Fuel/Power Intake & Conditioning, (b) Core Mechanical/Thermodynamic/Electromagnetic/Optical Conversion, (c) Secondary Subsystems (cooling, lubrication, seals, shielding, acoustics, structural bracing), (d) Closed-Loop Sensors & Safety Interlocks, and (e) Output Performance, Real-World Loss Budgets & Physical Failure Limits. Each step MUST combine:
    1. A clear `plainSummary` physical takeaway,
    2. A substantive 2–3 sentence `whatHappens` mechanical/thermodynamic explanation with real operating numbers and units,
    3. An inline **KaTeX LaTeX `formula` + `formulaLabel`** governing that specific stage (e.g., Bernoulli, Faraday, Ideal Gas, Malus, Snell, Navier-Stokes, Fourier, Shannon-Hartley),
    4. A concise `physicsNote` engineering notion / physical trade-off callout explaining *why* the hardware is designed that way and what physical limit it confronts, and
    5. Optional `keyMetrics` quantitative telemetry chips (`["2.2 bar", "366 kJ/kg", "60 µm"]`) for instant visual scanning.
  - Include full `[-82°, +82°]` 360° natural trackball orbit + quick camera presets (`Iso / Front / Side / Back / Top / 360°` clockwise turntable), and 3D hover highlight with SVG leader-line callout plates.

## What to say when you hand it over

Give the path of the HTML file, the film command, the operating point the solver reaches against the public figure, and anything you simplified. Offer the next machine.
