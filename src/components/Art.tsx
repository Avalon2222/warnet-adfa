import type { ReactNode } from "react";

/** Garis LED berpola jalur sirkuit, seperti yang terpasang di fasad dan plafon. */
function Led({ d, delay = 0 }: { d: string; delay?: number }) {
  return (
    <>
      <path d={d} className="led-halo" style={{ animationDelay: `${delay}s` }} />
      <path d={d} className="led-core" style={{ animationDelay: `${delay}s` }} />
    </>
  );
}

const leftTraces = [
  "M34 74 V150",
  "M58 74 V104 L78 124 V150",
  "M82 74 V96 L62 116",
  "M106 74 V150",
  "M130 74 V112 L112 130 V150",
  "M154 74 V98 L174 118 V150",
  "M178 74 V94",
  "M202 74 V120 L186 136",
  "M226 74 V150",
];

/**
 * Ilustrasi fasad: bangunan abu-abu dengan panel hitam, garis LED biru berpola sirkuit,
 * dan papan nama merah di tengah. Digambar ulang sebagai vektor, bukan foto.
 */
export function Facade() {
  return (
    <svg className="facade" viewBox="0 0 720 440" role="img" aria-label="Ilustrasi fasad gaming hall dengan garis LED biru dan papan nama merah">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#04060d" />
          <stop offset="1" stopColor="#0b1430" />
        </linearGradient>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2233" />
          <stop offset="1" stopColor="#111727" />
        </linearGradient>
        <linearGradient id="floorGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="signGlow" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor="#ff3347" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ff3347" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="720" height="440" fill="url(#sky)" />
      <g className="stars" fill="#cfe6ff">
        <circle cx="60" cy="28" r="1" />
        <circle cx="188" cy="14" r="0.8" />
        <circle cx="330" cy="34" r="1" />
        <circle cx="452" cy="18" r="0.7" />
        <circle cx="604" cy="30" r="1" />
        <circle cx="682" cy="12" r="0.8" />
      </g>

      {/* Badan bangunan */}
      <rect x="20" y="168" width="680" height="208" fill="url(#wall)" />
      <rect x="20" y="168" width="680" height="10" fill="#0a0f1c" />
      <rect x="250" y="196" width="220" height="180" fill="#151c2c" />

      {/* Panel hitam di bagian atas */}
      <polygon points="14,62 262,62 262,162 14,162" fill="#07090f" />
      <polygon points="458,62 706,62 706,162 458,162" fill="#07090f" />
      <polygon points="262,50 458,50 458,162 262,162" fill="#0b0e17" />
      <g stroke="#141a28" strokeWidth="1">
        <path d="M46 62 V162 M94 62 V162 M142 62 V162 M190 62 V162 M238 62 V162" />
        <path d="M482 62 V162 M530 62 V162 M578 62 V162 M626 62 V162 M674 62 V162" />
      </g>

      {/* Garis LED kiri dan kanan (dicerminkan) */}
      <g className="leds">
        {leftTraces.map((d, index) => (
          <Led key={`l${index}`} d={d} delay={index * 0.07} />
        ))}
        <g transform="translate(720 0) scale(-1 1)">
          {leftTraces.map((d, index) => (
            <Led key={`r${index}`} d={d} delay={0.3 + index * 0.07} />
          ))}
        </g>
      </g>

      {/* Papan nama */}
      <ellipse cx="360" cy="106" rx="150" ry="62" fill="url(#signGlow)" className="sign-glow" />
      <g className="sign">
        <rect x="284" y="78" width="152" height="40" fill="#12060a" stroke="#ff3347" strokeWidth="2" />
        <text x="360" y="107" textAnchor="middle" className="sign-word">
          ADFA
        </text>
        <text x="360" y="138" textAnchor="middle" className="sign-sub">
          WARNET
        </text>
      </g>

      {/* Jendela heksagon dengan cahaya dari dalam */}
      <g className="windows">
        <polygon points="62,236 82,222 150,222 170,236 150,250 82,250" />
        <polygon points="62,296 82,282 150,282 170,296 150,310 82,310" />
        <polygon points="550,236 570,222 638,222 658,236 638,250 570,250" />
        <polygon points="550,296 570,282 638,282 658,296 638,310 570,310" />
      </g>

      {/* Pintu utama: putih dengan bingkai merah bersudut */}
      <g>
        <rect x="318" y="232" width="84" height="144" fill="#e9eef7" />
        <path d="M318 232 H402 V376 H318 Z" fill="none" stroke="#0a0f1c" strokeWidth="3" />
        <path d="M330 376 V262 L346 246 H374 L390 262 V376" fill="none" stroke="#ff3347" strokeWidth="5" />
        <path d="M360 246 V376" stroke="#c9d2e3" strokeWidth="2" />
        <rect x="352" y="300" width="4" height="22" fill="#8a96b3" />
        <rect x="364" y="300" width="4" height="22" fill="#8a96b3" />
      </g>
      {/* Pintu samping hitam dengan garis LED */}
      <g>
        <rect x="270" y="262" width="34" height="114" fill="#06080e" />
        <Led d="M280 270 V312 L294 326 V370" delay={0.9} />
        <rect x="416" y="262" width="34" height="114" fill="#06080e" />
        <Led d="M440 270 V312 L426 326 V370" delay={1} />
      </g>

      {/* Lantai dan pantulan cahaya */}
      <rect x="0" y="376" width="720" height="64" fill="#070a13" />
      <rect x="20" y="376" width="680" height="64" fill="url(#floorGlow)" />
      <g stroke="var(--accent)" strokeOpacity="0.18" strokeWidth="1">
        <path d="M360 376 L360 440 M250 376 L190 440 M470 376 L530 440 M140 376 L20 440 M580 376 L700 440" />
      </g>
      <rect x="0" y="375" width="720" height="2" fill="#1d2740" />
    </svg>
  );
}

function Frame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <svg className="scene" viewBox="0 0 560 360" role="img" aria-label={label}>
      <defs>
        <linearGradient id="room" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05070e" />
          <stop offset="1" stopColor="#0a1020" />
        </linearGradient>
        <linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--zone)" stopOpacity="0.34" />
          <stop offset="1" stopColor="var(--zone)" stopOpacity="0.04" />
        </linearGradient>
      </defs>
      <rect width="560" height="360" fill="url(#room)" />
      <rect width="560" height="360" fill="url(#wash)" />
      {/* Panel dinding slat vertikal */}
      <g stroke="#ffffff" strokeOpacity="0.05">
        <path d="M40 60 V250 M80 60 V250 M120 60 V250 M160 60 V250 M400 60 V250 M440 60 V250 M480 60 V250 M520 60 V250" />
      </g>
      {/* Plafon dengan strip LED bersudut */}
      <rect width="560" height="52" fill="#030409" />
      <g className="zone-leds">
        <path d="M0 30 H120 L142 14 H260 L282 36 H420 L442 18 H560" />
        <path d="M60 46 H200 L214 34 H330" />
      </g>
      {/* Lantai */}
      <rect y="268" width="560" height="92" fill="#070a14" />
      <g stroke="var(--zone)" strokeOpacity="0.25">
        <path d="M0 268 H560 M280 268 V360 M150 268 L60 360 M410 268 L500 360" />
      </g>
      {children}
    </svg>
  );
}

function Keyboard({ x, y }: { x: number; y: number }) {
  const keys = [];
  for (let row = 0; row < 3; row++) for (let col = 0; col < 11; col++) keys.push(<rect key={`${row}-${col}`} x={x + 4 + col * 6} y={y + 3 + row * 5} width="4.4" height="3.4" rx="0.6" />);
  return (
    <g>
      <rect x={x} y={y} width="74" height="20" rx="2" fill="#0a0d16" stroke="#1c2436" />
      <g className="keys">{keys}</g>
    </g>
  );
}

function PcDesk({ x }: { x: number }) {
  return (
    <g>
      {/* Kursi gaming */}
      <path d={`M${x + 22} 300 V214 q0 -16 16 -16 h14 q16 0 16 16 V300 Z`} fill="#0c1020" stroke="var(--zone)" strokeOpacity="0.45" />
      <path d={`M${x + 30} 214 h30`} stroke="var(--zone)" strokeOpacity="0.5" />
      {/* Monitor */}
      <rect x={x} y="150" width="90" height="56" rx="3" fill="#05070e" stroke="#2a3550" />
      <rect x={x + 4} y="154" width="82" height="48" className="screen" />
      <path d={`M${x + 12} 190 l16 -14 l12 8 l18 -18 l20 12`} fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.5" />
      <rect x={x + 41} y="206" width="8" height="12" fill="#1a2236" />
      {/* Meja */}
      <rect x={x - 14} y="218" width="118" height="8" fill="#0b0f1a" stroke="#1c2436" />
      <Keyboard x={x + 8} y={228} />
    </g>
  );
}

function PsPod({ x }: { x: number }) {
  return (
    <g>
      {/* Pod putih bersudut chamfer */}
      <polygon points={`${x + 14},112 ${x + 130},112 ${x + 144},126 ${x + 144},262 ${x},262 ${x},126`} fill="#e8edf6" />
      <polygon points={`${x + 20},124 ${x + 126},124 ${x + 134},132 ${x + 134},206 ${x + 10},206 ${x + 10},132`} fill="#0a0d16" />
      <rect x={x + 18} y="132" width="108" height="66" className="screen" />
      <circle cx={x + 72} cy="165" r="15" fill="none" stroke="#ffffff" strokeOpacity="0.5" />
      <path d={`M${x + 18} 165 H${x + 126} M${x + 72} 132 V198`} stroke="#ffffff" strokeOpacity="0.35" />
      <rect x={x + 10} y="214" width="124" height="6" fill="var(--zone)" className="pod-light" />
      <rect x={x + 50} y="230" width="44" height="12" rx="2" fill="#f7f9fc" stroke="#c4cddc" />
      <rect x={x + 22} y="230" width="20" height="24" rx="2" fill="#0a0d16" />
      {/* Bangku */}
      <rect x={x + 8} y="286" width="128" height="16" rx="3" fill="#0b0f1a" stroke="var(--zone)" strokeOpacity="0.45" />
    </g>
  );
}

export function Scene({ zone }: { zone: "pc" | "ps" | "vip" | "cafe" }) {
  if (zone === "pc") {
    return (
      <Frame label="Ilustrasi area PC dengan cahaya ungu">
        <polygon points="248,84 264,74 296,74 312,84 296,94 264,94" fill="none" stroke="var(--zone)" strokeOpacity="0.5" />
        <polygon points="232,116 248,106 280,106 296,116 280,126 248,126" fill="none" stroke="var(--zone)" strokeOpacity="0.3" />
        <PcDesk x={44} />
        <PcDesk x={236} />
        <PcDesk x={428} />
      </Frame>
    );
  }
  if (zone === "ps") {
    return (
      <Frame label="Ilustrasi area PlayStation dengan pod konsol putih">
        <PsPod x={22} />
        <PsPod x={208} />
        <PsPod x={394} />
      </Frame>
    );
  }
  if (zone === "vip") {
    return (
      <Frame label="Ilustrasi ruang VIP dengan neon merah">
        {/* Neon geometris di dinding */}
        <g className="zone-leds">
          <path d="M60 230 L120 110 L180 230 Z" />
          <path d="M96 230 L120 180 L144 230" />
          <path d="M392 96 H500 L520 116 V210 H412 L392 190 Z" />
        </g>
        {/* TV */}
        <rect x="206" y="104" width="148" height="88" rx="3" fill="#05070e" stroke="#2a3550" />
        <rect x="212" y="110" width="136" height="76" className="screen" />
        <path d="M262 132 l36 16 l-36 16 Z" fill="#ffffff" fillOpacity="0.6" />
        <rect x="236" y="196" width="88" height="6" fill="var(--zone)" className="pod-light" />
        {/* Sofa */}
        <path d="M120 306 v-44 q0 -12 12 -12 h296 q12 0 12 12 v44 Z" fill="#0c1020" stroke="var(--zone)" strokeOpacity="0.5" />
        <path d="M150 274 h260" stroke="var(--zone)" strokeOpacity="0.35" />
        <rect x="100" y="270" width="28" height="42" rx="6" fill="#0c1020" stroke="var(--zone)" strokeOpacity="0.5" />
        <rect x="432" y="270" width="28" height="42" rx="6" fill="#0c1020" stroke="var(--zone)" strokeOpacity="0.5" />
        {/* Meja kecil dan camilan */}
        <rect x="236" y="316" width="88" height="10" rx="2" fill="#0b0f1a" stroke="#1c2436" />
        <path d="M262 316 l4 -18 h12 l4 18 Z" fill="#f7f9fc" />
        <circle cx="268" cy="296" r="4" fill="#ffe9a8" />
        <circle cx="276" cy="294" r="4" fill="#ffe9a8" />
      </Frame>
    );
  }
  return (
    <Frame label="Ilustrasi cafe dengan meja kasir berlampu biru">
      {/* Papan menu */}
      <rect x="196" y="78" width="168" height="74" rx="3" fill="#05070e" stroke="#2a3550" />
      <g stroke="#ffffff" strokeOpacity="0.5" strokeWidth="2">
        <path d="M212 96 H290 M212 110 H330 M212 124 H306 M212 138 H280" />
      </g>
      <g fill="var(--zone)">
        <rect x="336" y="93" width="16" height="5" />
        <rect x="336" y="121" width="16" height="5" />
      </g>
      {/* Lampu gantung */}
      <g stroke="#2a3550">
        <path d="M90 52 V96 M470 52 V96" />
      </g>
      <path d="M78 96 h24 l8 16 h-40 Z" fill="#0b0f1a" stroke="var(--zone)" strokeOpacity="0.6" />
      <path d="M458 96 h24 l8 16 h-40 Z" fill="#0b0f1a" stroke="var(--zone)" strokeOpacity="0.6" />
      {/* Meja kasir putih dengan LED */}
      <polygon points="116,196 444,196 460,212 460,290 100,290 100,212" fill="#e8edf6" />
      <rect x="112" y="226" width="336" height="8" fill="var(--zone)" className="pod-light" />
      <rect x="112" y="244" width="336" height="36" fill="#d3dbe8" />
      {/* Gelas dan mesin kopi */}
      <rect x="140" y="150" width="56" height="46" rx="3" fill="#0b0f1a" stroke="#2a3550" />
      <circle cx="168" cy="166" r="6" fill="var(--zone)" fillOpacity="0.7" />
      <rect x="160" y="178" width="16" height="18" fill="#05070e" />
      <path d="M360 196 l3 -30 h22 l3 30 Z" fill="#f7f9fc" fillOpacity="0.9" />
      <path d="M364 176 h20 l2 20 h-24 Z" fill="var(--zone)" fillOpacity="0.55" />
      <path d="M404 196 l3 -24 h18 l3 24 Z" fill="#f7f9fc" fillOpacity="0.9" />
      <path d="M408 182 h16 l1 14 h-18 Z" fill="#c98a4b" />
      {/* Kursi bar */}
      <g fill="#0b0f1a" stroke="var(--zone)" strokeOpacity="0.5">
        <rect x="150" y="300" width="44" height="8" rx="3" />
        <rect x="258" y="300" width="44" height="8" rx="3" />
        <rect x="366" y="300" width="44" height="8" rx="3" />
      </g>
      <g stroke="#2a3550" strokeWidth="2">
        <path d="M172 308 V344 M280 308 V344 M388 308 V344" />
      </g>
    </Frame>
  );
}

/** Jalur sirkuit pendek sebagai pemisah antarbagian. */
export function Trace({ flip = false }: { flip?: boolean }) {
  return (
    <svg className={`trace${flip ? " trace-flip" : ""}`} viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 20 H260 L280 6 H520 L540 20 H760 L780 34 H980 L1000 20 H1200" className="led-halo" />
      <path d="M0 20 H260 L280 6 H520 L540 20 H760 L780 34 H980 L1000 20 H1200" className="led-core" />
    </svg>
  );
}

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="mark">
      <polygon points="9,2 23,2 30,9 30,23 23,30 9,30 2,23 2,9" fill="#07090f" stroke="var(--accent)" strokeWidth="1.5" />
      <path d="M10 23 L16 9 L22 23 M12.6 18 H19.4" fill="none" stroke="#ff3347" strokeWidth="2.4" strokeLinecap="square" />
    </svg>
  );
}
