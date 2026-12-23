export type SketchKind =
  | "fan"
  | "compressor"
  | "combustor"
  | "turbine"
  | "evaporator"
  | "condenser"
  | "valve"
  | "refrigerant"
  | "cylinder"
  | "speaker"
  | "passive-radiator"
  | "sound-waves"
  | "airfoil"
  | "hepa-filter"
  | "laser-sensor"
  | "piezo-mist"
  | "magsafe-flux"
  | "fiber-modem"
  | "wifi-beam"
  | "lighter-spark"
  | "display-stack"
  | "ev-skateboard"
  | "spectrogram"
  | "constellation"
  | "hash-shard"
  | "offset-histogram"
  | "bpe-tokens"
  | "attention-grid"
  | "kv-cache"
  | "mlp-sampler"
  | "dns-tree"
  | "tcp-ladder"
  | "packet-layers"
  | "cdn-edge"
  | "electronics"
  | "component"

export function getSketchKind(machineId: string, partId: string, title: string): SketchKind {
  const s = `${partId} ${title}`.toLowerCase()
  if (machineId === "internet-request-response") {
    if (s.includes("dns") || s.includes("bgp") || s.includes("anycast") || s.includes("nat")) return "dns-tree"
    if (s.includes("handshake") || s.includes("quic") || s.includes("cwnd") || s.includes("aimd") || s.includes("mathis") || s.includes("tcp")) return "tcp-ladder"
    if (s.includes("pdu") || s.includes("encapsul") || s.includes("tls") || s.includes("http") || s.includes("multiplex") || s.includes("brotli")) return "packet-layers"
    if (s.includes("edge") || s.includes("cdn") || s.includes("origin") || s.includes("cache") || s.includes("backhaul") || s.includes("telemetry") || s.includes("sql")) return "cdn-edge"
  }
  if (s.includes("passive") || s.includes("radiator")) return "passive-radiator"
  if (s.includes("pressure waves") || s.includes("travel through air")) return "sound-waves"
  if (s.includes("hepa") || s.includes("carbon") || s.includes("pleat") || s.includes("dusty")) return "hepa-filter"
  if (s.includes("laser") || s.includes("pm2.5") || s.includes("sensor")) return "laser-sensor"
  if (s.includes("piezo") || s.includes("mist") || s.includes("ultrasonic") || s.includes("chimney") || s.includes("water")) return "piezo-mist"
  if (s.includes("magsafe") || s.includes("tx-coil") || s.includes("rx-coil") || s.includes("magnet") || s.includes("induct")) return "magsafe-flux"
  if (s.includes("modem") || s.includes("fiber") || s.includes("ethernet") || s.includes("wan")) return "fiber-modem"
  if (s.includes("wifi") || s.includes("mimo") || s.includes("beamform") || s.includes("laptop") || s.includes("radio")) return "wifi-beam"
  if (s.includes("flint") || s.includes("striker") || s.includes("butane") || s.includes("windguard")) return "lighter-spark"
  if (s.includes("led-backlight") || s.includes("rgb") || s.includes("polarizer") || s.includes("lgp") || s.includes("pixel")) return "display-stack"
  if (s.includes("4680") || s.includes("drive-unit") || s.includes("skateboard") || s.includes("aero-body") || s.includes("sic")) return "ev-skateboard"
  if (s.includes("spectrogram") || s.includes("stft") || s.includes("hann")) return "spectrogram"
  if (s.includes("constellation") || s.includes("target-zone") || s.includes("peak") || s.includes("combinatorial")) return "constellation"
  if (s.includes("hash-shard") || s.includes("ram-index") || s.includes("catalog-nvme") || s.includes("shard")) return "hash-shard"
  if (s.includes("histogram") || s.includes("coherency") || s.includes("offset")) return "offset-histogram"
  if (s.includes("bpe") || s.includes("token") || s.includes("rope") || s.includes("embedding")) return "bpe-tokens"
  if (s.includes("attention") || s.includes("qkv") || s.includes("causal") || s.includes("softmax")) return "attention-grid"
  if (s.includes("kv-cache") || s.includes("hbm") || s.includes("nvlink") || s.includes("prefill")) return "kv-cache"
  if (s.includes("swiglu") || s.includes("mlp") || s.includes("moe") || s.includes("lm-head") || s.includes("sampler")) return "mlp-sampler"
  if (s.includes("fan") || s.includes("impeller") || s.includes("rotor")) return "fan"
  if (s.includes("compress") || s.includes("hpc") || s.includes("spool")) return "compressor"
  if (s.includes("combust") || s.includes("ignition") || s.includes("fuel")) return "combustor"
  if (s.includes("turbine") || s.includes("hpt") || s.includes("lpt") || s.includes("shaft")) return "turbine"
  if (s.includes("evaporator") || s.includes("condensate")) return "evaporator"
  if (s.includes("condenser")) return "condenser"
  if (s.includes("valve")) return "valve"
  if (s.includes("refrigerant") || s.includes("pipe") || s.includes("line")) return "refrigerant"
  if (machineId === "radial-engine" || s.includes("cylinder") || s.includes("piston") || s.includes("crank")) return "cylinder"
  if (s.includes("speaker") || s.includes("acoustic") || s.includes("voice coil") || s.includes("cone")) return "speaker"
  if (s.includes("airfoil") || s.includes("coanda") || s.includes("bypass") || s.includes("intake")) return "airfoil"
  if (s.includes("pcb") || s.includes("motor") || s.includes("battery") || s.includes("antenna") || s.includes("soc") || s.includes("stand-base")) return "electronics"
  return "component"
}

export function StepTechnicalSketch({ kind, step, label, active }: { kind: SketchKind; step: number; label: string; active: boolean }) {
  const blue = "#5B9BD5"
  const orange = "var(--iso-claude-orange)"
  const ink = "var(--ink-primary)"
  const muted = "#8C887F"
  const airflow = (y: number) => (
    <g key={`air-${y}`}>
      <path d={`M12 ${y} H58`} fill="none" stroke={blue} strokeWidth="3" strokeDasharray="5 4" />
      <path d={`m58 ${y} -7 -4 v8 z`} fill={blue} />
    </g>
  )

  return (
    <svg viewBox="0 0 260 112" role="img" aria-label={`${label} technical sketch, step ${step}`} className="h-[104px] w-full rounded-sm border border-[var(--border-medium)] bg-[var(--bg-stage)]">
      <path d="M0 28H260M0 56H260M0 84H260M52 0V112M104 0V112M156 0V112M208 0V112" stroke="#EAE3D4" strokeWidth=".6" />
      <text x="9" y="13" fill={muted} fontSize="7" fontFamily="monospace">
        FIG {String(step).padStart(2, "0")} · {label.toUpperCase().slice(0, 25)}
      </text>

      {kind === "fan" && <g><path d="M32 55H218" stroke={ink} strokeWidth="2" />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${72 + i * 28} 55)`}><circle r="20" fill="#fff" stroke={ink} strokeWidth="1.5" /><circle r="3" fill={orange} /><path d="M2 -3 Q13 -20 8 -7 L3 -1 M3 2 Q20 11 7 9 L1 4 M-3 3 Q-12 20 -8 7 L-4 1 M-3 -2 Q-20 -10 -7 -8 L-1 -3" fill={blue} stroke={ink} strokeWidth=".7" /></g>)}{airflow(91)}<text x="85" y="103" fill={ink} fontSize="8" fontFamily="monospace">ROTOR → AXIAL FLOW</text></g>}
      {kind === "compressor" && <g><path d="M36 30H218V82H36Z" fill="#fff" stroke={ink} strokeWidth="1.5" /><path d="M38 40H218M38 72H218" stroke={muted} strokeWidth="1" />{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${64 + i * 30} 56)`}><path d="M-8 -14L4 -2L-7 0ZM8 14L-4 2L7 0Z" fill={i === 4 ? orange : blue} stroke={ink} strokeWidth=".7" /></g>)}<path d="M30 55H214" stroke={orange} strokeWidth="2" strokeDasharray="4 3" /><path d="m214 55 -7 -4 v8 z" fill={orange} /><text x="72" y="101" fill={ink} fontSize="8" fontFamily="monospace">STAGE 1 → STAGE 5 · P↑</text></g>}
      {kind === "combustor" && <g><path d="M32 42H218L232 56L218 70H32Z" fill="#fff" stroke={ink} strokeWidth="1.5" /><path d="M48 56H77M187 56H222" stroke={blue} strokeWidth="3" strokeDasharray="4 3" /><path d="M88 36V45M112 36V45M136 36V45M160 36V45" stroke={ink} strokeWidth="2" /><path d="M94 70Q103 53 112 70Q121 47 130 70Q140 52 149 70Q158 47 167 70" fill={orange} stroke="#B85825" strokeWidth="1" /><text x="85" y="100" fill={ink} fontSize="8" fontFamily="monospace">FUEL + AIR → HOT GAS</text></g>}
      {kind === "turbine" && <g><path d="M32 34H225V78H32Z" fill="#fff" stroke={ink} strokeWidth="1.5" /><path d="M32 56H225" stroke={orange} strokeWidth="2" strokeDasharray="5 3" />{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${72 + i * 38} 56)`}><path d="M0 -20L10 -4L2 -2ZM0 20L-10 4L-2 2Z" fill={i < 2 ? orange : blue} stroke={ink} strokeWidth=".8" /></g>)}<path d="M68 88H196" stroke={ink} strokeWidth="2" /><circle cx="122" cy="88" r="5" fill={blue} stroke={ink} /><text x="80" y="105" fill={ink} fontSize="8" fontFamily="monospace">GAS TORQUE → SHAFT</text></g>}
      {kind === "evaporator" && <g><path d="M64 29H197V75H64Z" fill="#fff" stroke={ink} strokeWidth="1.5" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${76 + i * 20} 32V72`} stroke={blue} strokeWidth="2" />)}<path d="M70 38H187Q194 38 194 46T186 54H75Q67 54 67 62T76 69H194" fill="none" stroke={orange} strokeWidth="2.2" />{airflow(43)}{airflow(62)}<path d="M205 45v22" stroke={blue} strokeWidth="2" /><path d="m201 64 4 6 4-6" fill="none" stroke={blue} strokeWidth="1.5" /><text x="89" y="99" fill={ink} fontSize="8" fontFamily="monospace">ROOM HEAT → REFRIGERANT</text></g>}
      {kind === "condenser" && <g><rect x="75" y="27" width="120" height="56" rx="2" fill="#fff" stroke={ink} strokeWidth="1.5" />{[0, 1, 2, 3, 4, 5, 6].map((i) => <path key={i} d={`M${86 + i * 15} 30V80`} stroke={muted} strokeWidth="1" />)}<circle cx="135" cy="55" r="19" fill="var(--bg-stage)" stroke={ink} strokeWidth="1.3" /><circle cx="135" cy="55" r="3" fill={orange} /><path d="M135 52Q146 37 141 51L136 54M138 57Q153 64 139 61L135 58M132 58Q122 73 127 58L133 55" fill={blue} stroke={ink} strokeWidth=".7" />{airflow(91)}<text x="92" y="105" fill={ink} fontSize="8" fontFamily="monospace">HOT GAS → OUTDOOR AIR</text></g>}
      {kind === "valve" && <g><path d="M28 55H232" stroke={orange} strokeWidth="5" /><path d="M111 38L130 55L111 72ZM149 38L130 55L149 72Z" fill="#F5C378" stroke={ink} strokeWidth="1.5" /><path d="M130 27V45M119 27H141" stroke={ink} strokeWidth="2" /><path d="M43 43V67M205 43V67" stroke={blue} strokeWidth="2" /><text x="57" y="98" fill={ink} fontSize="8" fontFamily="monospace">HIGH P → METERED LOW P</text></g>}
      {kind === "refrigerant" && <g><path d="M58 34H196V78H58Z" fill="none" stroke={orange} strokeWidth="3" /><path d="M105 34V78" stroke={ink} strokeWidth="1.5" strokeDasharray="3 2" /><path d="M73 34h36M119 78h34" stroke={blue} strokeWidth="2" /><path d="m89 29 8 5-8 5M166 73l8 5-8 5" fill="none" stroke={orange} strokeWidth="2" /><circle cx="58" cy="34" r="5" fill="#A6C8F0" stroke={ink} /><circle cx="196" cy="78" r="5" fill={orange} stroke={ink} /><text x="86" y="100" fill={ink} fontSize="8" fontFamily="monospace">SEALED REFRIGERANT LOOP</text></g>}
      {kind === "cylinder" && <g><rect x="97" y="31" width="66" height="48" fill="#fff" stroke={ink} strokeWidth="1.5" /><path d="M101 39H159M106 36V30M154 36V30" stroke={blue} strokeWidth="2" /><rect x="112" y="49" width="36" height="9" fill="#F5C378" stroke={ink} /><path d="M130 58V77L150 88" fill="none" stroke={ink} strokeWidth="3" /><circle cx="151" cy="88" r="6" fill={orange} stroke={ink} /><path d="M130 64V74" stroke={orange} strokeWidth="2" /><text x="81" y="105" fill={ink} fontSize="8" fontFamily="monospace">PISTON ↔ CRANKSHAFT</text></g>}
      {kind === "speaker" && <g><path d="M62 42H102L145 27V85L102 70H62Z" fill="#A6C8F0" stroke={ink} strokeWidth="1.5" /><rect x="74" y="47" width="18" height="18" fill={orange} stroke={ink} /><path d="M148 39Q171 56 148 73M159 31Q193 56 159 81" fill="none" stroke={orange} strokeWidth="2" /><text x="72" y="104" fill={ink} fontSize="8" fontFamily="monospace">VOICE COIL → CONE PUSH</text></g>}
      {kind === "passive-radiator" && <g><rect x="66" y="31" width="128" height="50" rx="6" fill="#fff" stroke={ink} strokeWidth="1.5" /><path d="M58 34Q50 56 58 78M202 34Q210 56 202 78" fill="none" stroke={orange} strokeWidth="3.5" /><path d="M115 56H74M145 56H186" stroke={blue} strokeWidth="2.2" strokeDasharray="4 2" /><path d="m74 56 7-4v8zm112 0-7-4v8z" fill={blue} /><circle cx="130" cy="56" r="10" fill="#F5C378" stroke={ink} /><text x="64" y="102" fill={ink} fontSize="8" fontFamily="monospace">SEALED AIR → SIDE BASS</text></g>}
      {kind === "sound-waves" && <g><circle cx="48" cy="56" r="12" fill={orange} stroke={ink} strokeWidth="1.5" />{[28, 50, 74, 100, 128].map((r, i) => <path key={r} d={`M${48 + r * 0.72} ${56 - r * 0.55} Q${48 + r * 1.15} 56 ${48 + r * 0.72} ${56 + r * 0.55}`} fill="none" stroke={i % 2 === 0 ? orange : blue} strokeWidth="2.2" opacity={1 - i * 0.14} />)}<text x="62" y="104" fill={ink} fontSize="8" fontFamily="monospace">SPHERICAL PRESSURE WAVES</text></g>}
      {kind === "airfoil" && <g><path d="M62 77Q121 25 203 46Q151 55 62 77Z" fill="var(--bg-stage)" stroke={ink} strokeWidth="1.5" /><path d="M24 44H94M20 55H106M27 66H89" stroke={blue} strokeWidth="2" strokeDasharray="4 3" /><path d="M201 47h25M196 53h30M188 59h38" stroke={orange} strokeWidth="2" /><text x="84" y="100" fill={ink} fontSize="8" fontFamily="monospace">PRESSURE → SMOOTH AIR JET</text></g>}
      {kind === "hepa-filter" && <g>{[38, 56, 74].map((y) => <circle key={y} cx="32" cy={y} r="3.5" fill={orange} />)}<path d="M76 28L88 40L76 52L88 64L76 76L88 86" fill="none" stroke={ink} strokeWidth="2.5" /><rect x="116" y="30" width="28" height="54" fill="#3B3F48" stroke={ink} strokeWidth="1.5" />{[40, 56, 72].map((y) => <path key={y} d={`M166 ${y}H226`} stroke={blue} strokeWidth="2.5" strokeDasharray="5 3" />)}<text x="58" y="103" fill={ink} fontSize="8" fontFamily="monospace">DUST → HEPA → CARBON → PURE</text></g>}
      {kind === "laser-sensor" && <g><rect x="28" y="46" width="32" height="20" fill={orange} stroke={ink} strokeWidth="1.5" /><path d="M60 56H204" stroke="#E03E2D" strokeWidth="2" strokeDasharray="6 3" /><circle cx="132" cy="56" r="5" fill={ink} /><path d="M132 56L132 30" stroke={orange} strokeWidth="1.8" strokeDasharray="3 2" /><rect x="112" y="20" width="40" height="12" fill={blue} stroke={ink} /><text x="64" y="102" fill={ink} fontSize="8" fontFamily="monospace">650 nm LASER → PM2.5 COUNT</text></g>}
      {kind === "piezo-mist" && <g><rect x="68" y="54" width="124" height="32" fill="#BAE6FD" stroke={ink} strokeWidth="1.5" /><rect x="104" y="78" width="52" height="8" fill={orange} stroke={ink} /><path d="M74 54Q92 46 110 54T146 54T184 54" fill="none" stroke={blue} strokeWidth="2" />{[108, 126, 144, 118, 136].map((x, i) => <circle key={x} cx={x} cy={38 - (i % 3) * 8} r="3.5" fill={blue} opacity="0.85" />)}<text x="62" y="103" fill={ink} fontSize="8" fontFamily="monospace">1.7 MHz PIEZO → 3.8 µm MIST</text></g>}
      {kind === "magsafe-flux" && <g><rect x="46" y="30" width="18" height="52" rx="3" fill={orange} stroke={ink} strokeWidth="1.5" /><rect x="196" y="30" width="18" height="52" rx="3" fill={blue} stroke={ink} strokeWidth="1.5" />{[38, 56, 74].map((y) => <path key={y} d={`M68 ${y}Q130 ${y - 14} 192 ${y}`} fill="none" stroke={orange} strokeWidth="2" strokeDasharray="4 3" />)}<text x="68" y="103" fill={ink} fontSize="8" fontFamily="monospace">Tx COIL → EM FLUX → Rx COIL</text></g>}
      {kind === "fiber-modem" && <g><path d="M18 56Q34 42 50 56T82 56" fill="none" stroke="#0F827D" strokeWidth="2.5" /><rect x="86" y="34" width="44" height="44" rx="3" fill="#6B7485" stroke={ink} strokeWidth="1.5" /><path d="M130 56H192" stroke={orange} strokeWidth="3.5" /><rect x="192" y="38" width="42" height="36" rx="3" fill="#fff" stroke={ink} strokeWidth="1.5" /><text x="58" y="103" fill={ink} fontSize="8" fontFamily="monospace">FIBER LIGHT → CAT6 ETHERNET</text></g>}
      {kind === "wifi-beam" && <g><rect x="30" y="62" width="42" height="18" rx="2" fill={ink} /><path d="M40 62V32M62 62V32" stroke={ink} strokeWidth="2.5" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${86 + i * 24} ${38 - i * 4}Q${104 + i * 24} 54 ${86 + i * 24} ${70 + i * 4}`} fill="none" stroke={i % 2 === 0 ? orange : blue} strokeWidth="2.2" />)}<path d="M192 74H238L232 42H198Z" fill="#CAC4B8" stroke={ink} strokeWidth="1.5" /><text x="62" y="103" fill={ink} fontSize="8" fontFamily="monospace">4×4 MIMO RF → CLIENT LAPTOP</text></g>}
      {kind === "lighter-spark" && <g><rect x="52" y="54" width="38" height="32" rx="2" fill="#BAE6FD" stroke={ink} strokeWidth="1.5" /><path d="M71 54V42" stroke={orange} strokeWidth="4" /><path d="M63 40Q71 16 79 40Z" fill={orange} stroke="#B85825" /><circle cx="136" cy="52" r="14" fill="#CAC4B8" stroke={ink} strokeWidth="1.8" /><path d="M136 66V86" stroke={ink} strokeWidth="4" strokeDasharray="3 2" /><path d="M118 46L92 38M118 54L96 48" stroke={orange} strokeWidth="1.8" strokeDasharray="3 2" /><text x="58" y="103" fill={ink} fontSize="8" fontFamily="monospace">FLINT SPARK + BUTANE → FLAME</text></g>}
      {kind === "display-stack" && <g>{[0, 1, 2, 3].map((i) => <rect key={i} x={48 + i * 44} y="30" width="22" height="52" rx="2" fill={i === 0 ? "#F5C378" : i === 1 ? "#BAE6FD" : i === 2 ? "#B8DFB0" : "#1A202C"} stroke={ink} strokeWidth="1.5" />)}<path d="M30 56H226" stroke={orange} strokeWidth="2.2" strokeDasharray="5 3" /><text x="52" y="103" fill={ink} fontSize="8" fontFamily="monospace">LED → LGP → RGB LCD → GLASS</text></g>}
      {kind === "ev-skateboard" && <g><rect x="56" y="58" width="148" height="16" rx="3" fill={blue} stroke={ink} strokeWidth="1.5" /><circle cx="72" cy="76" r="12" fill={ink} /><circle cx="188" cy="76" r="12" fill={ink} /><rect x="64" y="42" width="24" height="14" fill={orange} stroke={ink} /><rect x="172" y="42" width="24" height="14" fill={orange} stroke={ink} /><path d="M88 49H172" stroke={orange} strokeWidth="2.5" strokeDasharray="5 2" /><text x="54" y="103" fill={ink} fontSize="8" fontFamily="monospace">4680 PACK → 400 V → DUAL AWD</text></g>}
      {kind === "spectrogram" && <g>{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => [0, 1, 2, 3].map((r) => <rect key={`${c}-${r}`} x={42 + c * 20} y={24 + r * 16} width="16" height="12" rx="1" fill={(c + r * 2) % 5 === 0 ? orange : (c * 3 + r) % 4 === 0 ? blue : "#EAE3D4"} stroke={ink} strokeWidth=".8" />))}<rect x="116" y="20" width="8" height="70" fill={orange} opacity="0.35" stroke={orange} /><text x="64" y="103" fill={ink} fontSize="8" fontFamily="monospace">1024-PT STFT → TIME × FREQ</text></g>}
      {kind === "constellation" && <g><rect x="34" y="24" width="192" height="62" rx="2" fill="#1A202C" stroke={ink} /><rect x="108" y="28" width="96" height="54" fill={orange} fillOpacity="0.16" stroke={orange} strokeDasharray="3 2" /><line x1="76" y1="62" x2="128" y2="38" stroke={orange} strokeWidth="1.6" /><line x1="76" y1="62" x2="162" y2="56" stroke={orange} strokeWidth="1.6" /><line x1="76" y1="62" x2="188" y2="42" stroke={orange} strokeWidth="1.6" /><circle cx="76" cy="62" r="5" fill={orange} stroke="#fff" /><circle cx="128" cy="38" r="3.5" fill={blue} stroke="#fff" /><circle cx="162" cy="56" r="3.5" fill={blue} stroke="#fff" /><circle cx="188" cy="42" r="3.5" fill={blue} stroke="#fff" /><text x="58" y="103" fill={ink} fontSize="8" fontFamily="monospace">ANCHOR → [f₁ | f₂ | Δt] HASH</text></g>}
      {kind === "hash-shard" && <g><rect x="44" y="28" width="44" height="56" rx="2" fill="#B8DFB0" stroke={ink} strokeWidth="1.4" /><rect x="108" y="28" width="44" height="56" rx="2" fill="#A6C8F0" stroke={ink} strokeWidth="1.4" /><rect x="172" y="28" width="44" height="56" rx="2" fill="#F5C378" stroke={ink} strokeWidth="1.4" /><path d="M22 56H44M88 56H108M152 56H172" stroke={orange} strokeWidth="2" /><text x="56" y="103" fill={ink} fontSize="8" fontFamily="monospace">h mod S → O(1) RAM SHARDS</text></g>}
      {kind === "offset-histogram" && <g>{[10, 18, 12, 22, 16, 62, 14, 20, 11, 17, 9].map((h, i) => <rect key={i} x={44 + i * 16} y={86 - h} width="12" height={h} rx="1" fill={i === 5 ? orange : muted} stroke={ink} strokeWidth=".8" />)}<text x="54" y="103" fill={ink} fontSize="8" fontFamily="monospace">τ* SPIKE → Δt COHERENCY LOCK</text></g>}
      {kind === "bpe-tokens" && <g>{["The", "cat", "sat", "on"].map((w, i) => <g key={w}><rect x={30 + i * 52} y="34" width="44" height="24" rx="3" fill={i === 1 ? orange : i % 2 === 0 ? blue : "#B8DFB0"} stroke={ink} strokeWidth="1.2" /><text x={52 + i * 52} y="49" textAnchor="middle" fontSize="9" fontFamily="monospace" fontWeight="bold" fill={ink}>{w}</text></g>)}<circle cx="130" cy="76" r="10" fill="none" stroke={orange} strokeWidth="2" /><line x1="130" y1="76" x2="138" y2="70" stroke={orange} strokeWidth="2" /><text x="60" y="103" fill={ink} fontSize="8" fontFamily="monospace">BPE IDs + RoPE m·θ_i ROTATION</text></g>}
      {kind === "attention-grid" && <g>{[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => <rect key={`${r}-${c}`} x={68 + c * 24} y={24 + r * 12} width="20" height="10" rx="1" fill={c > r ? "#1A202C" : c === r ? orange : blue} opacity={c > r ? 0.9 : 0.4 + ((r + c) % 3) * 0.25} />))}<text x="54" y="103" fill={ink} fontSize="8" fontFamily="monospace">SOFTMAX(QKᵀ/√d_k + M) CAUSAL</text></g>}
      {kind === "kv-cache" && <g>{Array.from({ length: 8 }).map((_, i) => <g key={i}><rect x={38 + i * 24} y="34" width="18" height="22" rx="2" fill={i < 6 ? blue : "#EAE3D4"} stroke={ink} strokeWidth="1" /><rect x={38 + i * 24} y="60" width="18" height="22" rx="2" fill={i < 6 ? "#B8DFB0" : "#EAE3D4"} stroke={ink} strokeWidth="1" /></g>)}<text x="56" y="103" fill={ink} fontSize="8" fontFamily="monospace">K/V BLOCKS → HBM3e 80 GB</text></g>}
      {kind === "mlp-sampler" && <g><rect x="34" y="34" width="40" height="44" rx="2" fill="#D6C4EE" stroke={ink} /><rect x="92" y="28" width="40" height="56" rx="2" fill={orange} stroke={ink} />{[54, 30, 18, 10, 6].map((h, i) => <rect key={i} x={154 + i * 16} y={84 - h} width="12" height={h} rx="1" fill={i === 0 ? orange : blue} stroke={ink} strokeWidth=".8" />)}<text x="54" y="103" fill={ink} fontSize="8" fontFamily="monospace">SwiGLU / MoE → SOFTMAX P(x)</text></g>}
      {kind === "dns-tree" && <g><circle cx="130" cy="28" r="10" fill={orange} stroke={ink} strokeWidth="1.4" /><text x="130" y="31" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#1A202C">.</text><path d="M122 36L82 54M138 36L178 54M82 68L58 84M82 68L106 84M178 68L202 84" stroke={ink} strokeWidth="1.4" /><rect x="64" y="54" width="36" height="16" rx="2" fill={blue} stroke={ink} /><rect x="160" y="54" width="36" height="16" rx="2" fill={blue} stroke={ink} /><rect x="42" y="80" width="32" height="14" rx="2" fill="#B8DFB0" stroke={ink} /><rect x="90" y="80" width="32" height="14" rx="2" fill="#B8DFB0" stroke={ink} /><rect x="186" y="80" width="32" height="14" rx="2" fill="#F5C378" stroke={ink} /><text x="64" y="106" fill={ink} fontSize="7.5" fontFamily="monospace">ROOT → TLD → AUTH · BGP AS</text></g>}
      {kind === "tcp-ladder" && <g><line x1="68" y1="22" x2="68" y2="88" stroke={ink} strokeWidth="2" /><line x1="192" y1="22" x2="192" y2="88" stroke={orange} strokeWidth="2" /><path d="M72 30L188 42M188 50L72 62M72 70L188 82" stroke={blue} strokeWidth="2.2" /><path d="M188 42l-7-4v7zM72 62l7-4v7zM188 82l-7-4v7z" fill={orange} /><text x="104" y="33" fontSize="7" fontFamily="monospace" fill={ink}>SYN / INIT</text><text x="106" y="54" fontSize="7" fontFamily="monospace" fill={ink}>ACK + TLS</text><text x="104" y="74" fontSize="7" fontFamily="monospace" fill={ink}>1-RTT DATA</text><text x="66" y="103" fill={ink} fontSize="8" fontFamily="monospace">CWND AIMD · 1-RTT QUIC</text></g>}
      {kind === "packet-layers" && <g>{[{ x: 34, w: 192, c: "#2C3340", t: "L2 ETH" }, { x: 52, w: 156, c: "#64748B", t: "L3 IPv6" }, { x: 70, w: 120, c: "#1B7470", t: "L4+L6 TLS" }, { x: 88, w: 84, c: "#EC8B53", t: "L7 HTTP" }].map((l, i) => <g key={l.t}><rect x={l.x} y={24 + i * 16} width={l.w} height="13" rx="2" fill={l.c} stroke={ink} strokeWidth="1" /><text x="130" y={33.5 + i * 16} textAnchor="middle" fontSize="7.5" fontFamily="monospace" fontWeight="bold" fill="#FAF7F0">{l.t}</text></g>)}<text x="66" y="103" fill={ink} fontSize="8" fontFamily="monospace">L2→L7 PDU ENCAPSULATION</text></g>}
      {kind === "cdn-edge" && <g><rect x="28" y="42" width="38" height="28" rx="2" fill="#CAC4B8" stroke={ink} strokeWidth="1.4" /><rect x="104" y="28" width="52" height="56" rx="2" fill={blue} stroke={ink} strokeWidth="1.4" /><rect x="192" y="34" width="42" height="44" rx="2" fill="#2C3340" stroke={ink} strokeWidth="1.4" /><path d="M66 56H104" stroke="#10B981" strokeWidth="2.5" /><path d="M156 56H192" stroke={orange} strokeWidth="2" strokeDasharray="4 3" /><text x="130" y="59" textAnchor="middle" fontSize="8" fontFamily="monospace" fontWeight="bold" fill="#1A202C">EDGE</text><text x="213" y="59" textAnchor="middle" fontSize="7.5" fontFamily="monospace" fill="#FAF7F0">DB</text><text x="58" y="103" fill={ink} fontSize="8" fontFamily="monospace">HIT 18ms · MISS → ORIGIN</text></g>}
      {kind === "electronics" && <g><rect x="70" y="29" width="120" height="57" rx="3" fill="#B8DFB0" stroke={ink} strokeWidth="1.5" /><rect x="84" y="42" width="35" height="28" fill="#fff" stroke={ink} /><rect x="140" y="42" width="35" height="28" fill="#fff" stroke={ink} /><path d="M119 56H140M45 56H70" stroke={orange} strokeWidth="2" /><path d="m63 52 7 4-7 4M133 52l7 4-7 4" fill={orange} /><text x="83" y="101" fill={ink} fontSize="8" fontFamily="monospace">SIGNAL → POWER → OUTPUT</text></g>}
      {kind === "component" && <g><rect x="42" y="35" width="48" height="40" fill="#A6C8F0" stroke={ink} strokeWidth="1.5" /><rect x="106" y="35" width="48" height="40" fill="#F5C378" stroke={ink} strokeWidth="1.5" /><rect x="170" y="35" width="48" height="40" fill="#B8DFB0" stroke={ink} strokeWidth="1.5" /><path d="M90 55H106M154 55H170" stroke={orange} strokeWidth="2" /><text x="82" y="100" fill={ink} fontSize="8" fontFamily="monospace">ASSEMBLY FLOW · STEP {step}</text></g>}
      <circle cx="245" cy="14" r="5" fill={active ? orange : muted} />
    </svg>
  )
}
