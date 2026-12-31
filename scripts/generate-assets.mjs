import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const ALPHA_DIR = path.join(PUBLIC_DIR, 'assets', 'alphabet', 'en');
const SFX_DIR = path.join(PUBLIC_DIR, 'assets', 'audio', 'sfx');
const ICONS_DIR = path.join(PUBLIC_DIR, 'icons');

for (const dir of [ALPHA_DIR, SFX_DIR, ICONS_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

// ---------- 1. Custom friendly SVG illustrations for English A-Z ----------
const wrapSvg = (bg, inner, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${title}">
  <rect width="200" height="200" rx="36" fill="${bg}"/>
  <circle cx="34" cy="36" r="10" fill="#fff" opacity="0.55"/>
  <circle cx="170" cy="40" r="6" fill="#fff" opacity="0.55"/>
  <circle cx="164" cy="166" r="9" fill="#fff" opacity="0.45"/>
  ${inner}
</svg>`;

const cuteEyes = (lx, rx, y, r = 5.5) => `
  <circle cx="${lx}" cy="${y}" r="${r}" fill="#2A2D43"/>
  <circle cx="${rx}" cy="${y}" r="${r}" fill="#2A2D43"/>
  <circle cx="${lx - 1.8}" cy="${y - 1.8}" r="${r * 0.35}" fill="#fff"/>
  <circle cx="${rx - 1.8}" cy="${y - 1.8}" r="${r * 0.35}" fill="#fff"/>`;

const ILLUSTRATIONS = {
  a: {
    bg: '#FFE8E8',
    title: 'Smiling red apple',
    svg: `<path d="M100 58 C100 40 112 30 124 28" stroke="#6B4423" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M104 46 C122 24 148 30 144 50 C128 58 112 56 104 46Z" fill="#4ADE80"/>
      <path d="M100 66 C76 48 44 68 48 112 C52 152 80 172 100 162 C120 172 148 152 152 112 C156 68 124 48 100 66Z" fill="#FF5A5F"/>
      <ellipse cx="74" cy="92" rx="10" ry="18" transform="rotate(-18 74 92)" fill="#fff" opacity="0.3"/>
      ${cuteEyes(84, 116, 112)}
      <circle cx="72" cy="124" r="7" fill="#FF8FA3" opacity="0.65"/>
      <circle cx="128" cy="124" r="7" fill="#FF8FA3" opacity="0.65"/>
      <path d="M88 126 Q100 138 112 126" stroke="#2A2D43" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  },
  b: {
    bg: '#F7EDE2',
    title: 'Friendly brown bear',
    svg: `<circle cx="58" cy="64" r="24" fill="#9C6644"/><circle cx="58" cy="64" r="13" fill="#DDB892"/>
      <circle cx="142" cy="64" r="24" fill="#9C6644"/><circle cx="142" cy="64" r="13" fill="#DDB892"/>
      <circle cx="100" cy="112" r="56" fill="#B07D56"/>
      <ellipse cx="100" cy="128" rx="28" ry="22" fill="#EDE0D4"/>
      ${cuteEyes(80, 120, 102)}
      <ellipse cx="100" cy="120" rx="10" ry="7" fill="#3D2B1F"/>
      <path d="M100 127 V134 M90 134 Q100 143 110 134" stroke="#3D2B1F" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <circle cx="68" cy="118" r="8" fill="#FF9E9E" opacity="0.45"/><circle cx="132" cy="118" r="8" fill="#FF9E9E" opacity="0.45"/>`,
  },
  c: {
    bg: '#FFF2DC',
    title: 'Cheerful orange cat',
    svg: `<polygon points="54,96 46,40 88,68" fill="#FF9F1C"/><polygon points="58,86 53,54 78,72" fill="#FFD6A5"/>
      <polygon points="146,96 154,40 112,68" fill="#FF9F1C"/><polygon points="142,86 147,54 122,72" fill="#FFD6A5"/>
      <ellipse cx="100" cy="118" rx="58" ry="50" fill="#FF9F1C"/>
      <path d="M90 70 Q100 84 110 70" stroke="#E07A00" stroke-width="6" stroke-linecap="round" fill="none"/>
      ${cuteEyes(78, 122, 110)}
      <polygon points="100,122 92,130 108,130" fill="#FF6B81"/>
      <path d="M88 136 Q100 144 112 136" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M40 118 H64 M42 130 H64 M160 118 H136 M158 130 H136" stroke="#7A4400" stroke-width="4" stroke-linecap="round"/>`,
  },
  d: {
    bg: '#FFF9D6',
    title: 'Yellow rubber duck',
    svg: `<ellipse cx="106" cy="130" rx="54" ry="38" fill="#FFD166"/>
      <path d="M138 118 Q166 106 160 130 Q146 138 132 130Z" fill="#F4B400"/>
      <circle cx="82" cy="82" r="34" fill="#FFD166"/>
      <path d="M52 84 Q34 90 52 100 Q62 96 60 86Z" fill="#FF8C42"/>
      ${cuteEyes(74, 92, 78, 5)}
      <path d="M82 126 Q106 146 126 128" stroke="#F4B400" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M36 162 Q68 150 100 162 Q132 174 164 162" stroke="#56CFE1" stroke-width="8" stroke-linecap="round" fill="none"/>`,
  },
  e: {
    bg: '#EBF2F7',
    title: 'Gentle elephant',
    svg: `<ellipse cx="52" cy="108" rx="30" ry="38" fill="#8FAAC2"/><ellipse cx="54" cy="108" rx="18" ry="26" fill="#F8C8DC"/>
      <ellipse cx="148" cy="108" rx="30" ry="38" fill="#8FAAC2"/><ellipse cx="146" cy="108" rx="18" ry="26" fill="#F8C8DC"/>
      <circle cx="100" cy="104" r="46" fill="#9EB7CC"/>
      <path d="M90 118 C90 156 124 166 126 146 C128 138 116 138 114 146 C112 150 106 148 106 120" fill="#9EB7CC" stroke="#7A96AD" stroke-width="3" stroke-linecap="round"/>
      ${cuteEyes(82, 118, 96)}
      <circle cx="72" cy="112" r="7" fill="#F8A5C2" opacity="0.6"/><circle cx="128" cy="112" r="7" fill="#F8A5C2" opacity="0.6"/>`,
  },
  f: {
    bg: '#E2F8F5',
    title: 'Colorful swimming fish',
    svg: `<polygon points="134,104 176,72 176,136" fill="#FF9F1C"/>
      <ellipse cx="96" cy="104" rx="54" ry="38" fill="#2EC4B6"/>
      <path d="M74 72 Q96 42 122 72" fill="#FFBF69"/>
      <path d="M96 70 Q108 104 96 138" stroke="#CCF3EE" stroke-width="8" fill="none" stroke-linecap="round"/>
      <circle cx="64" cy="96" r="8" fill="#fff"/>${cuteEyes(64, 64, 96, 4.5)}
      <path d="M48 114 Q58 122 68 114" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>
      <circle cx="34" cy="68" r="8" fill="#fff" opacity="0.8"/><circle cx="44" cy="48" r="5" fill="#fff" opacity="0.7"/>`,
  },
  g: {
    bg: '#F2EEFF',
    title: 'Bunch of purple grapes',
    svg: `<path d="M100 54 C100 34 114 28 124 28" stroke="#6B4423" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="M96 44 C76 28 58 38 66 56 C80 58 92 54 96 44Z" fill="#4ADE80"/>
      ${[
        [72, 78], [100, 78], [128, 78],
        [62, 104], [90, 104], [118, 104], [138, 104],
        [76, 130], [104, 130], [126, 130],
        [92, 154], [112, 154],
      ].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="18" fill="${i % 2 === 0 ? '#8B5CF6' : '#7C3AED'}"/><circle cx="${x - 6}" cy="${y - 6}" r="4.5" fill="#DDD6FE" opacity="0.8"/>`).join('')}`,
  },
  h: {
    bg: '#FFEFEB',
    title: 'Cozy little house',
    svg: `<rect x="48" y="96" width="104" height="72" rx="10" fill="#FFF8E8" stroke="#F0D9B5" stroke-width="4"/>
      <polygon points="30,104 100,40 170,104" fill="#FF6B6B" stroke="#E04545" stroke-width="4" stroke-linejoin="round"/>
      <rect x="84" y="122" width="32" height="46" rx="12" fill="#FF9F1C"/>
      <circle cx="108" cy="146" r="3.5" fill="#FFF8EB"/>
      <rect x="58" y="112" width="18" height="20" rx="5" fill="#7DD3FC"/><rect x="124" y="112" width="18" height="20" rx="5" fill="#7DD3FC"/>
      <rect x="128" y="48" width="18" height="32" rx="4" fill="#F4A261"/>`,
  },
  i: {
    bg: '#FFF0F6',
    title: 'Pink ice cream cone',
    svg: `<polygon points="68,108 132,108 100,178" fill="#F4C07A"/>
      <path d="M80 128 L118 148 M88 150 L108 160 M120 128 L82 148" stroke="#D99B4E" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="100" cy="84" r="38" fill="#FF85B3"/>
      <circle cx="76" cy="96" r="20" fill="#FF85B3"/><circle cx="124" cy="96" r="20" fill="#FF85B3"/>
      <circle cx="100" cy="48" r="11" fill="#FF4D6D"/>
      <path d="M84 68 L90 74 M116 66 L112 73 M102 64 L106 68" stroke="#FFF9B0" stroke-width="5" stroke-linecap="round"/>
      ${cuteEyes(88, 112, 86, 4.5)}
      <path d="M93 96 Q100 102 107 96" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  j: {
    bg: '#F3EEFF',
    title: 'Happy jellyfish',
    svg: `<path d="M52 104 C52 54 148 54 148 104 C148 118 52 118 52 104Z" fill="#9D6BFF"/>
      <circle cx="76" cy="78" r="9" fill="#C4B5FD" opacity="0.7"/><circle cx="124" cy="82" r="6" fill="#C4B5FD" opacity="0.7"/>
      <path d="M68 114 Q60 134 70 152 Q76 164 68 172 M90 116 Q82 138 92 156 M112 116 Q120 138 110 156 M132 114 Q142 136 130 158" stroke="#8B5CF6" stroke-width="8" stroke-linecap="round" fill="none"/>
      ${cuteEyes(84, 116, 94)}
      <path d="M92 103 Q100 110 108 103" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  k: {
    bg: '#E8F4FF',
    title: 'Colorful flying kite',
    svg: `<path d="M100 132 Q86 154 112 164 Q134 172 120 184" stroke="#64748B" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <polygon points="100,26 146,80 100,134 54,80" fill="#3B9EFF"/>
      <polygon points="100,26 146,80 100,80" fill="#FF6B6B"/>
      <polygon points="100,80 100,134 54,80" fill="#FFD166"/>
      <path d="M100 26 V134 M54 80 H146" stroke="#fff" stroke-width="4.5"/>
      <circle cx="96" cy="156" r="6" fill="#FF6B6B"/><circle cx="122" cy="170" r="6" fill="#22C55E"/>`,
  },
  l: {
    bg: '#FFF4DC',
    title: 'Friendly smiling lion',
    svg: `${Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return `<circle cx="${100 + Math.cos(a) * 50}" cy="${104 + Math.sin(a) * 50}" r="22" fill="#D97706"/>`;
    }).join('')}
      <circle cx="100" cy="104" r="46" fill="#FBBF24"/>
      <ellipse cx="100" cy="118" rx="22" ry="16" fill="#FEF3C7"/>
      ${cuteEyes(82, 118, 96)}
      <polygon points="100,108 92,116 108,116" fill="#7C2D12"/>
      <path d="M100 116 V122 M90 124 Q100 132 110 124" stroke="#7C2D12" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  m: {
    bg: '#ECEFFF',
    title: 'Crescent moon and stars',
    svg: `<path d="M124 44 A60 60 0 1 0 152 138 A48 48 0 1 1 124 44Z" fill="#FFD166"/>
      <circle cx="84" cy="100" r="5" fill="#2A2D43"/>
      <path d="M78 118 Q88 126 98 116" stroke="#2A2D43" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <polygon points="148,54 152,64 162,64 154,70 157,80 148,74 139,80 142,70 134,64 144,64" fill="#A78BFA"/>
      <circle cx="164" cy="104" r="6" fill="#FBBF24"/><circle cx="136" cy="106" r="4" fill="#93C5FD"/>`,
  },
  n: {
    bg: '#F7F1EB',
    title: 'Cozy bird nest with blue eggs',
    svg: `<ellipse cx="78" cy="106" rx="18" ry="24" transform="rotate(-12 78 106)" fill="#7DD3FC"/>
      <ellipse cx="102" cy="100" rx="18" ry="25" fill="#93C5FD"/>
      <ellipse cx="124" cy="106" rx="18" ry="24" transform="rotate(14 124 106)" fill="#60A5FA"/>
      <path d="M36 118 C36 168 164 168 164 118 C144 132 56 132 36 118Z" fill="#A97155"/>
      <path d="M44 132 Q100 152 156 132 M54 146 Q100 164 146 146" stroke="#7D4E38" stroke-width="6" stroke-linecap="round" fill="none"/>`,
  },
  o: {
    bg: '#FFF2E2',
    title: 'Round juicy orange',
    svg: `<path d="M100 54 C100 40 112 32 120 34" stroke="#6B4423" stroke-width="7" stroke-linecap="round" fill="none"/>
      <path d="M104 46 C122 28 148 34 144 54 C128 60 112 58 104 46Z" fill="#22C55E"/>
      <circle cx="100" cy="112" r="56" fill="#FB8500"/>
      <circle cx="76" cy="84" r="12" fill="#FFB703" opacity="0.5"/>
      ${cuteEyes(82, 118, 108)}
      <path d="M88 124 Q100 136 112 124" stroke="#2A2D43" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <circle cx="68" cy="122" r="7" fill="#FF6B6B" opacity="0.45"/><circle cx="132" cy="122" r="7" fill="#FF6B6B" opacity="0.45"/>`,
  },
  p: {
    bg: '#EEF3F7',
    title: 'Cute penguin',
    svg: `<ellipse cx="100" cy="112" rx="48" ry="56" fill="#334155"/>
      <ellipse cx="100" cy="122" rx="32" ry="42" fill="#fff"/>
      <ellipse cx="52" cy="116" rx="14" ry="30" transform="rotate(18 52 116)" fill="#334155"/>
      <ellipse cx="148" cy="116" rx="14" ry="30" transform="rotate(-18 148 116)" fill="#334155"/>
      <ellipse cx="80" cy="166" rx="16" ry="8" fill="#FF9F1C"/><ellipse cx="120" cy="166" rx="16" ry="8" fill="#FF9F1C"/>
      ${cuteEyes(84, 116, 86)}
      <polygon points="100,96 88,108 112,108" fill="#FF9F1C"/>`,
  },
  q: {
    bg: '#FEF9E0',
    title: 'Golden queen crown',
    svg: `<polygon points="38,144 48,68 78,104 100,52 122,104 152,68 162,144" fill="#FACC15" stroke="#CA8A04" stroke-width="6" stroke-linejoin="round"/>
      <rect x="38" y="138" width="124" height="22" rx="10" fill="#EAB308"/>
      <circle cx="48" cy="64" r="9" fill="#FF6B6B"/><circle cx="100" cy="48" r="11" fill="#38BDF8"/><circle cx="152" cy="64" r="9" fill="#4ADE80"/>
      <circle cx="100" cy="122" r="10" fill="#F43F5E"/><circle cx="68" cy="126" r="7" fill="#60A5FA"/><circle cx="132" cy="126" r="7" fill="#A78BFA"/>`,
  },
  r: {
    bg: '#FDF0F6',
    title: 'Bright rainbow with clouds',
    svg: `<path d="M32 138 A68 68 0 0 1 168 138" stroke="#FF6B6B" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M46 138 A54 54 0 0 1 154 138" stroke="#FFBF69" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M60 138 A40 40 0 0 1 140 138" stroke="#52D1A0" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M74 138 A26 26 0 0 1 126 138" stroke="#3B82F6" stroke-width="14" fill="none" stroke-linecap="round"/>
      <circle cx="42" cy="144" r="18" fill="#fff"/><circle cx="60" cy="148" r="14" fill="#fff"/>
      <circle cx="158" cy="144" r="18" fill="#fff"/><circle cx="140" cy="148" r="14" fill="#fff"/>`,
  },
  s: {
    bg: '#FFF8DB',
    title: 'Shining yellow sun',
    svg: `${Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5;
      const x1 = 100 + Math.cos(a) * 58;
      const y1 = 100 + Math.sin(a) * 58;
      const x2 = 100 + Math.cos(a) * 76;
      const y2 = 100 + Math.sin(a) * 76;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#FF9F1C" stroke-width="10" stroke-linecap="round"/>`;
    }).join('')}
      <circle cx="100" cy="100" r="46" fill="#FFD166"/>
      ${cuteEyes(84, 116, 94)}
      <circle cx="72" cy="108" r="7" fill="#FF8C42" opacity="0.5"/><circle cx="128" cy="108" r="7" fill="#FF8C42" opacity="0.5"/>
      <path d="M84 112 Q100 128 116 112" stroke="#2A2D43" stroke-width="5" stroke-linecap="round" fill="none"/>`,
  },
  t: {
    bg: '#EAFBEF',
    title: 'Gentle green turtle',
    svg: `<ellipse cx="64" cy="148" rx="14" ry="10" fill="#4ADE80"/><ellipse cx="136" cy="148" rx="14" ry="10" fill="#4ADE80"/>
      <circle cx="152" cy="112" r="22" fill="#4ADE80"/>
      <circle cx="158" cy="106" r="4" fill="#2A2D43"/>
      <path d="M40 132 A56 50 0 0 1 146 132 Z" fill="#16A34A"/>
      <path d="M62 114 L92 92 L122 114 L106 132 H78 Z" fill="#22C55E" stroke="#14532D" stroke-width="4" stroke-linejoin="round"/>
      <rect x="34" y="128" width="118" height="14" rx="7" fill="#86EFAC"/>`,
  },
  u: {
    bg: '#E8F9FC',
    title: 'Colorful striped umbrella',
    svg: `<path d="M100 94 V152 A14 14 0 0 1 72 152" stroke="#78350F" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M34 102 A66 62 0 0 1 166 102 Q150 92 134 102 Q117 92 100 102 Q83 92 66 102 Q50 92 34 102Z" fill="#06B6D4"/>
      <path d="M66 102 Q100 32 134 102 Q117 92 100 102 Q83 92 66 102Z" fill="#FF6B6B"/>
      <circle cx="100" cy="36" r="6" fill="#FACC15"/>`,
  },
  v: {
    bg: '#FFF4E3',
    title: 'Wooden violin',
    svg: `<rect x="94" y="28" width="12" height="58" rx="4" fill="#78350F"/>
      <ellipse cx="100" cy="100" rx="28" ry="26" fill="#D97706"/>
      <ellipse cx="100" cy="140" rx="38" ry="34" fill="#B45309"/>
      <rect x="92" y="122" width="16" height="6" rx="2" fill="#2A2D43"/>
      <line x1="97" y1="36" x2="97" y2="152" stroke="#FEF3C7" stroke-width="2"/>
      <line x1="103" y1="36" x2="103" y2="152" stroke="#FEF3C7" stroke-width="2"/>
      <circle cx="148" cy="54" r="6" fill="#FF6B6B"/><path d="M154 54 V34 L168 38 V58" stroke="#FF6B6B" stroke-width="4" fill="none"/>`,
  },
  w: {
    bg: '#E8F6FF',
    title: 'Smiling blue whale',
    svg: `<path d="M98 68 Q94 44 76 42 M104 68 Q112 44 128 42" stroke="#38BDF8" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M36 116 C36 68 134 62 152 108 L174 88 L174 134 L148 128 C134 162 36 164 36 116Z" fill="#0EA5E9"/>
      <path d="M44 132 Q88 152 132 132" stroke="#E0F2FE" stroke-width="10" stroke-linecap="round" fill="none"/>
      <circle cx="70" cy="108" r="6" fill="#2A2D43"/><circle cx="68" cy="106" r="2" fill="#fff"/>
      <path d="M58 124 Q72 134 86 124" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  x: {
    bg: '#FFF0F3',
    title: 'Rainbow xylophone',
    svg: `<line x1="36" y1="88" x2="164" y2="96" stroke="#78350F" stroke-width="6" stroke-linecap="round"/>
      <line x1="36" y1="138" x2="164" y2="128" stroke="#78350F" stroke-width="6" stroke-linecap="round"/>
      ${[
        ['#FF5A5F', 42, 46, 114],
        ['#FF9F1C', 68, 52, 102],
        ['#FFD166', 94, 58, 90],
        ['#22C55E', 120, 64, 78],
        ['#3B82F6', 146, 70, 66],
      ].map(([c, x, y, h]) => `<rect x="${x}" y="${y}" width="20" height="${h}" rx="10" fill="${c}"/>`).join('')}
      <line x1="56" y1="34" x2="112" y2="66" stroke="#78350F" stroke-width="5" stroke-linecap="round"/>
      <circle cx="114" cy="68" r="9" fill="#FF6B6B"/>`,
  },
  y: {
    bg: '#E8FBF3',
    title: 'Playful yo-yo',
    svg: `<path d="M100 32 C100 60 120 62 110 88" stroke="#64748B" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <circle cx="100" cy="120" r="46" fill="#10B981"/>
      <circle cx="100" cy="120" r="30" fill="#FFD166"/>
      <circle cx="100" cy="120" r="14" fill="#FF6B6B"/>
      <circle cx="80" cy="96" r="7" fill="#fff" opacity="0.45"/>`,
  },
  z: {
    bg: '#F1F5F9',
    title: 'Cheerful striped zebra',
    svg: `<polygon points="62,76 58,36 88,60" fill="#fff" stroke="#334155" stroke-width="4"/>
      <polygon points="138,76 142,36 112,60" fill="#fff" stroke="#334155" stroke-width="4"/>
      <ellipse cx="100" cy="112" rx="48" ry="52" fill="#fff" stroke="#334155" stroke-width="4"/>
      <path d="M88 64 L100 84 L112 64 M56 96 L78 102 M144 96 L122 102 M56 122 L76 124 M144 122 L124 124" stroke="#334155" stroke-width="8" stroke-linecap="round"/>
      <ellipse cx="100" cy="138" rx="28" ry="20" fill="#94A3B8"/>
      ${cuteEyes(82, 118, 98)}
      <circle cx="90" cy="136" r="4" fill="#334155"/><circle cx="110" cy="136" r="4" fill="#334155"/>`,
  },
};

const manifestAssets = [];

for (const [id, data] of Object.entries(ILLUSTRATIONS)) {
  const filename = `${id}.svg`;
  const filePath = path.join(ALPHA_DIR, filename);
  fs.writeFileSync(filePath, wrapSvg(data.bg, data.svg, data.title), 'utf8');
  manifestAssets.push({
    id: `alphabet-en-${id}`,
    kind: 'image',
    path: `/assets/alphabet/en/${filename}`,
    mimeType: 'image/svg+xml',
    language: 'en',
    module: 'alphabet',
    alt: data.title,
  });
}

// ---------- 2. Synthesized local WAV sound effects ----------
function writeWav(filePath, sampleRate, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(filePath, buffer);
}

const SR = 22050;
function synthTone(duration, fn) {
  const len = Math.floor(SR * duration);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    out[i] = fn(i / SR, duration);
  }
  return out;
}

const SFX_DEFS = {
  tap: synthTone(0.09, (t, d) => Math.sin(2 * Math.PI * (520 + 180 * (t / d)) * t) * Math.exp(-t * 28) * 0.45),
  pop: synthTone(0.11, (t, d) => Math.sin(2 * Math.PI * (340 + 420 * (t / d)) * t) * Math.sin(Math.PI * (t / d)) * 0.45),
  flip: synthTone(0.14, (t, d) => Math.sin(2 * Math.PI * (420 + 210 * (t / d)) * t) * Math.sin(Math.PI * (t / d)) * 0.35),
  bump: synthTone(0.19, (t, d) => Math.sin(2 * Math.PI * (220 - 80 * (t / d)) * t) * Math.exp(-t * 14) * 0.45),
  retry: synthTone(0.28, (t) => {
    const f = t < 0.12 ? 329.63 : 392.0;
    const localT = t < 0.12 ? t : t - 0.12;
    const env = Math.sin(Math.min(1, localT / 0.14) * Math.PI) * Math.exp(-localT * 6);
    return (Math.sin(2 * Math.PI * f * t) * 0.8 + Math.sin(4 * Math.PI * f * t) * 0.12) * env * 0.35;
  }),
  chime: synthTone(0.35, (t) => {
    const env = Math.exp(-t * 7);
    const f = t < 0.09 ? 523.25 : t < 0.18 ? 659.25 : 783.99;
    return (Math.sin(2 * Math.PI * f * t) * 0.7 + Math.sin(4 * Math.PI * f * t) * 0.2) * env * 0.4;
  }),
  success: synthTone(0.46, (t) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const idx = Math.min(3, Math.floor(t / 0.1));
    const localT = t - idx * 0.1;
    const env = Math.exp(-localT * 8);
    return (Math.sin(2 * Math.PI * notes[idx] * t) * 0.75 + Math.sin(4 * Math.PI * notes[idx] * t) * 0.2) * env * 0.38;
  }),
};

for (const [name, samples] of Object.entries(SFX_DEFS)) {
  const filename = `${name}.wav`;
  writeWav(path.join(SFX_DIR, filename), SR, samples);
  manifestAssets.push({
    id: `sfx-${name}`,
    kind: 'audio',
    path: `/assets/audio/sfx/${filename}`,
    mimeType: 'audio/wav',
    module: 'core',
  });
}

// ---------- 3. PWA favicon SVG & pure-Node PNG icons ----------
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
  <rect width="192" height="192" rx="44" fill="#FF9F1C"/>
  <circle cx="96" cy="96" r="64" fill="#FFF8EB"/>
  <circle cx="74" cy="88" r="10" fill="#2A2D43"/>
  <circle cx="118" cy="88" r="10" fill="#2A2D43"/>
  <circle cx="71" cy="85" r="3.5" fill="#fff"/>
  <circle cx="115" cy="85" r="3.5" fill="#fff"/>
  <circle cx="58" cy="106" r="9" fill="#FF8FA3" opacity="0.6"/>
  <circle cx="134" cy="106" r="9" fill="#FF8FA3" opacity="0.6"/>
  <path d="M74 114 Q96 134 118 114" stroke="#2A2D43" stroke-width="9" stroke-linecap="round" fill="none"/>
</svg>`;
fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.svg'), faviconSvg, 'utf8');

const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[i] = c >>> 0;
}
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}
function writeSmileIconPng(filePath, size, maskable = false) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const cx = size / 2;
  const cy = size / 2;
  const pad = maskable ? 0 : size * 0.04;
  const bgR = 0xff, bgG = 0x9f, bgB = 0x1c;
  const crR = 0xff, crG = 0xf8, crB = 0xeb;
  const inkR = 0x2a, inkG = 0x2d, inkB = 0x43;
  const chR = 0xff, chG = 0x8f, chB = 0xa3;
  const corner = maskable ? 0 : size * 0.22;
  const faceRadius = maskable ? size * 0.30 : size * 0.34;
  const eyeOffsetX = faceRadius * 0.36;
  const eyeY = cy - faceRadius * 0.14;
  const eyeR = faceRadius * 0.14;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      const inBox = x >= pad && x < size - pad && y >= pad && y < size - pad;
      let insideRounded = inBox;
      if (inBox && corner > 0) {
        const dx = Math.max(pad + corner - x, 0, x - (size - pad - corner));
        const dy = Math.max(pad + corner - y, 0, y - (size - pad - corner));
        insideRounded = dx * dx + dy * dy <= corner * corner;
      }
      if (insideRounded) {
        r = bgR; g = bgG; b = bgB; a = 255;
        const fdx = x - cx;
        const fdy = y - cy;
        if (fdx * fdx + fdy * fdy <= faceRadius * faceRadius) {
          r = crR; g = crG; b = crB;
          const le = (x - (cx - eyeOffsetX)) ** 2 + (y - eyeY) ** 2;
          const re = (x - (cx + eyeOffsetX)) ** 2 + (y - eyeY) ** 2;
          const lc = (x - (cx - faceRadius * 0.56)) ** 2 + (y - (cy + faceRadius * 0.12)) ** 2;
          const rc = (x - (cx + faceRadius * 0.56)) ** 2 + (y - (cy + faceRadius * 0.12)) ** 2;
          if (lc <= (faceRadius * 0.14) ** 2 || rc <= (faceRadius * 0.14) ** 2) {
            r = chR; g = chG; b = chB;
          }
          if (le <= eyeR * eyeR || re <= eyeR * eyeR) {
            r = inkR; g = inkG; b = inkB;
          }
          // Friendly smile arc
          const sy = y - (cy + faceRadius * 0.18);
          const smileDist = Math.hypot(fdx, sy);
          if (sy >= 0 && Math.abs(smileDist - faceRadius * 0.36) <= faceRadius * 0.065) {
            r = inkR; g = inkG; b = inkB;
          }
        }
      }
      const p = rowStart + 1 + x * 4;
      raw[p] = r; raw[p + 1] = g; raw[p + 2] = b; raw[p + 3] = a;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', zlib.deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(filePath, png);
}

writeSmileIconPng(path.join(ICONS_DIR, 'icon-192.png'), 192, false);
writeSmileIconPng(path.join(ICONS_DIR, 'icon-512.png'), 512, false);
writeSmileIconPng(path.join(ICONS_DIR, 'icon-maskable-512.png'), 512, true);

// ---------- 4. Write asset manifest ----------
const manifest = {
  version: 1,
  generatedAt: new Date().toISOString(),
  assets: manifestAssets,
};
fs.writeFileSync(path.join(PUBLIC_DIR, 'assets', 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8');
console.log(`Generated ${manifestAssets.length} assets, 3 PWA PNG icons, favicon.svg, and manifest.json.`);
