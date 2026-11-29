# 2D Companions: Architectural Topology & Excalidraw Parity

While 3D models provide spatial depth, internal structure, and physical disassembly, complex systems also demand **clean 2D architectural topology and sequence diagrams**. Every explainer in this suite provides an integrated 2D companion.

---

## 1. Dual Mode Architecture

The 2D companion operates in three modes switchable via the `[D]` key or mode button:
1. **3D Only**: Full-screen 3D physical spatial laboratory.
2. **Split View (3D + 2D)**: Left 60% viewport displays the 3D physical model; right 40% viewport displays the synchronized 2D architectural topology.
3. **2D Overlay / Full**: Expanded high-resolution 2D architecture view with step-by-step sequence traces and data payloads.

---

## 2. Shared Aesthetic Language & Color Tokens

The 2D diagrams strictly respect the editorial paper and night design system:
- **Canvas**: Clean `--paper` (`#f3f2ee`) or night graphite (`#0d0e10`).
- **Borders & Strokes**: Clean single-pixel architectural lines (`--line: #e4e2dc`) or subtle warm ink borders.
- **Node Containers**: Rounded rectangles (`rx="8" ry="8"`), subtle off-white fills (`rgba(0,0,0,0.02)`), crisp serif headers (`font-family: Instrument Serif`), and monospace port numbers (`font-family: JetBrains Mono`).
- **Connection Lines**: Orthogonal or cubic bezier routed connectors with directional arrowheads.
- **Active State Highlights**: When a 3D component is hovered or selected, the corresponding 2D node highlights with `--accent` or `--signal-blue`.

---

## 3. Two Companion Engines Supported

### Engine A: Native SVG Architectural Topology (Zero Dependencies)
Built directly into `system-kit.js`. Uses vector SVG with interactive click-to-inspect nodes, animated SVG stroke-dasharray flow pulses, and real-time state updates:

```javascript
lab.companion2D({
  type: 'svg',
  render: (svg, state) => `
    <g class="tier" id="edge-tier">
      <rect x="40" y="80" width="160" height="90" rx="6" class="box" />
      <text x="50" y="110" class="title">Cloudflare Edge</text>
      <text x="50" y="135" class="metric">Hit Ratio: ${state.hitRatio}%</text>
    </g>
    <!-- Dynamic connectors & animated pulse dots -->
    <path d="M 200 125 L 340 125" class="wire ${state.compacting ? 'active' : ''}" />
  `
})
```

### Engine B: Excalidraw-Diagram Integration
For hand-drawn, expressive visual arguments (leveraging the user's installed `excalidraw-diagram` skill):
- Generates valid `.excalidraw` JSON structures that can be rendered using the Playwright render pipeline or embedded directly via the Excalidraw SVG canvas.
- Uses `kit/excalidraw-theme.json` to lock Excalidraw strokes, fills, and fonts to our editorial palette (`#f3f2ee`, `#141414`, `#8c8b87`, `#e4572e`).

---

## 4. State Synchronization Protocol

The 3D physical engine and 2D diagram share a unified reactive state bus:
- **Slider Input**: Changing the RPS slider in 3D updates both the 3D particle conduit velocity and the 2D throughput numbers.
- **Failure / Chaos Injection ("Break It")**: Clicking "Break It" (or pressing `B`) immediately flags the failed node in 3D (sparks, red heat, smoke) and colors the 2D box red with a broken dashed border.
- **Inspection Selection**: Clicking any 3D server blade centers the camera in 3D and zooms into that component's detailed block in the 2D companion panel.
