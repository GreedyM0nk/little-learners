import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const VOCAB_DIR = path.join(PUBLIC_DIR, 'assets', 'vocab');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'assets', 'manifest.json');

const wrapSvg = (bg, inner, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${title}">
  <rect width="200" height="200" rx="36" fill="${bg}"/>
  <circle cx="32" cy="34" r="9" fill="#fff" opacity="0.55"/>
  <circle cx="170" cy="38" r="6" fill="#fff" opacity="0.55"/>
  <circle cx="164" cy="166" r="8" fill="#fff" opacity="0.45"/>
  ${inner}
</svg>`;

const cuteEyes = (lx, rx, y, r = 4.8) => `
  <circle cx="${lx}" cy="${y}" r="${r}" fill="#2A2D43"/>
  <circle cx="${rx}" cy="${y}" r="${r}" fill="#2A2D43"/>
  <circle cx="${lx - 1.5}" cy="${y - 1.5}" r="${r * 0.35}" fill="#fff"/>
  <circle cx="${rx - 1.5}" cy="${y - 1.5}" r="${r * 0.35}" fill="#fff"/>`;

const GROUPS = {
  fruits: {
    apple: {
      bg: '#FFE8E8', title: 'Smiling red apple',
      svg: `<path d="M100 58 C100 40 112 30 124 28" stroke="#6B4423" stroke-width="8" stroke-linecap="round" fill="none"/>
        <path d="M104 46 C122 24 148 30 144 50 C128 58 112 56 104 46Z" fill="#4ADE80"/>
        <path d="M100 66 C76 48 44 68 48 112 C52 152 80 172 100 162 C120 172 148 152 152 112 C156 68 124 48 100 66Z" fill="#FF5A5F"/>
        <ellipse cx="74" cy="92" rx="10" ry="18" transform="rotate(-18 74 92)" fill="#fff" opacity="0.3"/>
        ${cuteEyes(84, 116, 112)}<path d="M88 128 Q100 138 112 128" stroke="#2A2D43" stroke-width="5" stroke-linecap="round" fill="none"/>`,
    },
    banana: {
      bg: '#FFFBE0', title: 'Yellow smiling banana',
      svg: `<path d="M52 142 C92 164 156 130 146 52 C142 36 128 38 126 52 C120 100 84 128 52 124 C40 124 38 136 52 142Z" fill="#FACC15" stroke="#CA8A04" stroke-width="4" stroke-linejoin="round"/>
        <path d="M138 42 C144 32 150 32 150 42" stroke="#78350F" stroke-width="6" stroke-linecap="round" fill="none"/>
        ${cuteEyes(98, 120, 114, 4.2)}<path d="M102 126 Q112 134 120 124" stroke="#78350F" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    },
    orange: {
      bg: '#FFF3E0', title: 'Juicy orange fruit',
      svg: `<path d="M100 50 V34" stroke="#6B4423" stroke-width="7" stroke-linecap="round"/>
        <path d="M102 44 C122 24 146 32 140 50 C124 54 110 52 102 44Z" fill="#22C55E"/>
        <circle cx="100" cy="112" r="56" fill="#F97316"/>
        <circle cx="76" cy="88" r="10" fill="#fff" opacity="0.28"/>
        ${cuteEyes(82, 118, 108)}<path d="M88 126 Q100 138 112 126" stroke="#2A2D43" stroke-width="5" stroke-linecap="round" fill="none"/>`,
    },
    grapes: {
      bg: '#F3EEFF', title: 'Bunch of purple grapes',
      svg: `<path d="M100 52 C100 32 114 26 124 26" stroke="#6B4423" stroke-width="7" stroke-linecap="round" fill="none"/>
        <path d="M96 44 C76 26 58 38 66 56 C80 58 92 54 96 44Z" fill="#4ADE80"/>
        ${[[72,78],[100,78],[128,78],[62,106],[90,106],[118,106],[138,106],[76,134],[104,134],[126,134],[92,158],[112,158]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="17" fill="${i%2===0?'#8B5CF6':'#7C3AED'}"/><circle cx="${x-5}" cy="${y-5}" r="4" fill="#DDD6FE" opacity="0.8"/>`).join('')}`,
    },
    strawberry: {
      bg: '#FFF0F3', title: 'Sweet red strawberry',
      svg: `<path d="M100 62 C60 54 46 88 60 128 C72 158 92 172 100 172 C108 172 128 158 140 128 C154 88 140 54 100 62Z" fill="#EF4444"/>
        <path d="M62 64 L82 74 L100 50 L118 74 L138 64 L126 48 L100 56 L74 48Z" fill="#22C55E"/>
        ${[[76,102],[124,102],[82,134],[118,134],[100,152]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="3.2" ry="5" fill="#FDE047"/>`).join('')}
        ${cuteEyes(86, 114, 112, 4.5)}<path d="M90 126 Q100 134 110 126" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    },
    watermelon: {
      bg: '#ECFCF2', title: 'Watermelon slice',
      svg: `<path d="M28 84 A72 72 0 0 0 172 84 Z" fill="#16A34A"/>
        <path d="M38 84 A62 62 0 0 0 162 84 Z" fill="#F0FDF4"/>
        <path d="M46 84 A54 54 0 0 0 154 84 Z" fill="#FB7185"/>
        <ellipse cx="76" cy="108" rx="4" ry="6" fill="#2A2D43"/>
        <ellipse cx="100" cy="122" rx="4" ry="6" fill="#2A2D43"/>
        <ellipse cx="124" cy="108" rx="4" ry="6" fill="#2A2D43"/>`,
    },
    mango: {
      bg: '#FFF8E1', title: 'Golden sweet mango',
      svg: `<path d="M100 52 C100 34 112 28 122 28" stroke="#6B4423" stroke-width="7" stroke-linecap="round" fill="none"/>
        <path d="M104 44 C122 24 146 30 140 50 C124 54 112 52 104 44Z" fill="#22C55E"/>
        <path d="M104 54 C62 56 46 98 62 138 C76 170 116 174 138 144 C160 112 146 52 104 54Z" fill="#F59E0B"/>
        <ellipse cx="80" cy="96" rx="10" ry="20" transform="rotate(-16 80 96)" fill="#FDE047" opacity="0.5"/>
        ${cuteEyes(88, 118, 112, 4.5)}<path d="M92 128 Q104 138 114 128" stroke="#78350F" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    },
    pineapple: {
      bg: '#FFFBE6', title: 'Tropical pineapple',
      svg: `<path d="M100 68 L74 28 L94 46 L100 16 L106 46 L126 28 Z" fill="#16A34A"/>
        <ellipse cx="100" cy="122" rx="44" ry="52" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/>
        <path d="M68 96 L132 152 M132 96 L68 152 M84 74 L142 124 M116 74 L58 124" stroke="#CA8A04" stroke-width="3.5" opacity="0.45"/>
        ${cuteEyes(86, 114, 118, 4.8)}<path d="M88 134 Q100 144 112 134" stroke="#78350F" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    },
  },
  vegetables: {
    carrot: {
      bg: '#FFF4E6', title: 'Crunchy orange carrot',
      svg: `<path d="M100 58 L78 26 L98 46 L100 20 L102 46 L122 26 Z" fill="#22C55E"/>
        <path d="M68 62 Q100 44 132 62 L106 168 Q100 180 94 168 Z" fill="#F97316"/>
        <path d="M82 96 H98 M104 118 H118 M88 138 H100" stroke="#EA580C" stroke-width="4" stroke-linecap="round"/>
        ${cuteEyes(88, 112, 82, 4.4)}`,
    },
    tomato: {
      bg: '#FFF0F0', title: 'Bright red tomato',
      svg: `<circle cx="100" cy="114" r="56" fill="#EF4444"/>
        <path d="M100 44 L88 64 L66 60 L82 74 L74 88 L100 76 L126 88 L118 74 L134 60 L112 64 Z" fill="#16A34A"/>
        <ellipse cx="76" cy="94" rx="8" ry="14" transform="rotate(-18 76 94)" fill="#fff" opacity="0.3"/>
        ${cuteEyes(82, 118, 114)}<path d="M88 132 Q100 142 112 132" stroke="#2A2D43" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    },
    potato: {
      bg: '#FAF2E6', title: 'Friendly brown potato',
      svg: `<ellipse cx="100" cy="110" rx="56" ry="48" transform="rotate(-10 100 110)" fill="#C69C6D" stroke="#9C7348" stroke-width="3"/>
        <circle cx="68" cy="98" r="4" fill="#9C7348"/><circle cx="132" cy="126" r="5" fill="#9C7348"/><circle cx="116" cy="78" r="3.5" fill="#9C7348"/>
        ${cuteEyes(84, 116, 106)}<path d="M88 124 Q100 134 112 124" stroke="#5C3A21" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    },
    broccoli: {
      bg: '#ECFDF5', title: 'Little green broccoli tree',
      svg: `<rect x="82" y="106" width="36" height="62" rx="14" fill="#86EFAC"/>
        <circle cx="72" cy="88" r="28" fill="#16A34A"/><circle cx="128" cy="88" r="28" fill="#16A34A"/>
        <circle cx="100" cy="68" r="32" fill="#22C55E"/><circle cx="100" cy="94" r="26" fill="#22C55E"/>
        ${cuteEyes(88, 112, 92, 4.4)}<path d="M90 104 Q100 112 110 104" stroke="#14532D" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    },
    corn: {
      bg: '#FFFBEB', title: 'Sunny yellow corn cob',
      svg: `<ellipse cx="100" cy="96" rx="34" ry="60" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/>
        <path d="M74 68 H126 M68 92 H132 M68 116 H132 M86 44 V142 M114 44 V142" stroke="#CA8A04" stroke-width="2.5" opacity="0.45"/>
        <path d="M62 118 Q64 176 100 176 Q100 132 62 118Z" fill="#22C55E"/>
        <path d="M138 118 Q136 176 100 176 Q100 132 138 118Z" fill="#16A34A"/>
        ${cuteEyes(88, 112, 90, 4.2)}`,
    },
    pea: {
      bg: '#F0FDF4', title: 'Happy green pea pod',
      svg: `<path d="M32 124 Q100 184 168 92 Q132 112 100 112 Q62 112 32 124Z" fill="#16A34A"/>
        <circle cx="68" cy="116" r="18" fill="#4ADE80" stroke="#15803D" stroke-width="2.5"/>
        <circle cx="104" cy="110" r="18" fill="#4ADE80" stroke="#15803D" stroke-width="2.5"/>
        <circle cx="136" cy="94" r="16" fill="#4ADE80" stroke="#15803D" stroke-width="2.5"/>
        ${cuteEyes(98, 110, 108, 3)}`,
    },
    cucumber: {
      bg: '#EAFBF0', title: 'Crisp green cucumber',
      svg: `<rect x="42" y="76" width="116" height="52" rx="26" transform="rotate(-18 100 102)" fill="#22C55E" stroke="#15803D" stroke-width="4"/>
        <circle cx="72" cy="96" r="3" fill="#15803D"/><circle cx="128" cy="86" r="3" fill="#15803D"/><circle cx="108" cy="114" r="3" fill="#15803D"/>
        ${cuteEyes(86, 112, 98, 4.4)}<path d="M90 110 Q100 118 110 108" stroke="#14532D" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    },
    pumpkin: {
      bg: '#FFF4E6', title: 'Round orange pumpkin',
      svg: `<rect x="92" y="38" width="16" height="28" rx="6" fill="#16A34A"/>
        <ellipse cx="68" cy="116" rx="34" ry="48" fill="#EA580C"/>
        <ellipse cx="132" cy="116" rx="34" ry="48" fill="#EA580C"/>
        <ellipse cx="100" cy="116" rx="38" ry="52" fill="#F97316"/>
        ${cuteEyes(86, 114, 112)}<path d="M84 132 Q100 144 116 132" stroke="#2A2D43" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
    },
  },
  vehicles: {
    car: {
      bg: '#FFEFEF', title: 'Red toy car',
      svg: `<path d="M52 104 L68 68 H132 L148 104 Z" fill="#EF4444"/>
        <rect x="68" y="76" width="28" height="24" rx="5" fill="#BAE6FD"/>
        <rect x="104" y="76" width="28" height="24" rx="5" fill="#BAE6FD"/>
        <rect x="30" y="102" width="140" height="40" rx="14" fill="#DC2626"/>
        <circle cx="64" cy="144" r="18" fill="#1E293B"/><circle cx="64" cy="144" r="8" fill="#CBD5E1"/>
        <circle cx="136" cy="144" r="18" fill="#1E293B"/><circle cx="136" cy="144" r="8" fill="#CBD5E1"/>
        <circle cx="162" cy="116" r="7" fill="#FDE047"/>`,
    },
    bus: {
      bg: '#FFF9DB', title: 'Yellow school bus',
      svg: `<rect x="26" y="64" width="148" height="76" rx="16" fill="#FACC15" stroke="#CA8A04" stroke-width="3"/>
        <rect x="40" y="78" width="28" height="26" rx="5" fill="#BAE6FD"/>
        <rect x="76" y="78" width="28" height="26" rx="5" fill="#BAE6FD"/>
        <rect x="112" y="78" width="28" height="26" rx="5" fill="#BAE6FD"/>
        <rect x="146" y="80" width="20" height="48" rx="4" fill="#FEF08A"/>
        <circle cx="62" cy="144" r="17" fill="#1E293B"/><circle cx="62" cy="144" r="7" fill="#CBD5E1"/>
        <circle cx="138" cy="144" r="17" fill="#1E293B"/><circle cx="138" cy="144" r="7" fill="#CBD5E1"/>`,
    },
    train: {
      bg: '#EEF2FF', title: 'Colorful choo-choo train',
      svg: `<rect x="34" y="90" width="132" height="50" rx="10" fill="#3B82F6"/>
        <rect x="34" y="58" width="52" height="40" rx="8" fill="#EF4444"/>
        <rect x="44" y="68" width="32" height="20" rx="4" fill="#BAE6FD"/>
        <rect x="128" y="54" width="18" height="36" rx="4" fill="#334155"/>
        <circle cx="136" cy="40" r="10" fill="#E2E8F0"/><circle cx="152" cy="28" r="12" fill="#E2E8F0"/>
        <circle cx="62" cy="144" r="18" fill="#1E293B"/><circle cx="106" cy="144" r="14" fill="#1E293B"/><circle cx="142" cy="144" r="14" fill="#1E293B"/>`,
    },
    airplane: {
      bg: '#EBF8FF', title: 'Blue flying airplane',
      svg: `<path d="M26 108 L156 84 C172 82 178 98 162 106 L34 126 Z" fill="#0EA5E9"/>
        <polygon points="84,96 112,50 132,50 116,92" fill="#38BDF8"/>
        <polygon points="84,118 118,158 136,154 114,112" fill="#0284C7"/>
        <polygon points="28,112 42,74 58,76 50,110" fill="#F97316"/>
        <circle cx="110" cy="100" r="5" fill="#fff"/><circle cx="130" cy="96" r="5" fill="#fff"/>`,
    },
    boat: {
      bg: '#E6FAFF', title: 'Sailboat on blue water',
      svg: `<rect x="96" y="34" width="8" height="90" rx="4" fill="#78350F"/>
        <polygon points="104,40 158,112 104,112" fill="#EF4444"/>
        <polygon points="96,52 54,112 96,112" fill="#FFFFFF"/>
        <path d="M32 120 H168 L150 152 H50 Z" fill="#D97706"/>
        <path d="M20 156 Q56 142 96 156 Q136 170 180 156" stroke="#0EA5E9" stroke-width="10" stroke-linecap="round" fill="none"/>`,
    },
    bicycle: {
      bg: '#ECFDF5', title: 'Green kid bicycle',
      svg: `<circle cx="58" cy="128" r="28" fill="none" stroke="#1E293B" stroke-width="7"/>
        <circle cx="142" cy="128" r="28" fill="none" stroke="#1E293B" stroke-width="7"/>
        <path d="M58 128 L94 82 H126 L142 128 M94 82 L102 128 H58 M126 82 L134 62 H148" fill="none" stroke="#10B981" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M80 76 H102" stroke="#1E293B" stroke-width="7" stroke-linecap="round"/>`,
    },
    truck: {
      bg: '#FFF1EC', title: 'Orange dump truck',
      svg: `<rect x="26" y="74" width="88" height="58" rx="10" fill="#F97316"/>
        <path d="M118 84 H152 L170 112 V132 H118 Z" fill="#3B82F6"/>
        <rect x="128" y="92" width="24" height="20" rx="4" fill="#BAE6FD"/>
        <circle cx="62" cy="142" r="18" fill="#1E293B"/><circle cx="62" cy="142" r="8" fill="#CBD5E1"/>
        <circle cx="142" cy="142" r="18" fill="#1E293B"/><circle cx="142" cy="142" r="8" fill="#CBD5E1"/>`,
    },
    helicopter: {
      bg: '#F3EEFF', title: 'Purple toy helicopter',
      svg: `<line x1="48" y1="54" x2="152" y2="54" stroke="#334155" stroke-width="7" stroke-linecap="round"/>
        <line x1="100" y1="54" x2="100" y2="76" stroke="#334155" stroke-width="6"/>
        <ellipse cx="106" cy="108" rx="48" ry="30" fill="#8B5CF6"/>
        <path d="M112 82 A32 24 0 0 1 150 108 H112 Z" fill="#BAE6FD"/>
        <line x1="34" y1="108" x2="62" y2="108" stroke="#7C3AED" stroke-width="10" stroke-linecap="round"/>
        <circle cx="30" cy="108" r="10" fill="#FACC15"/>
        <path d="M74 148 H142" stroke="#334155" stroke-width="6" stroke-linecap="round"/>
        <path d="M88 136 V148 M124 136 V148" stroke="#334155" stroke-width="5"/>`,
    },
  },
  objects: {
    cup: {
      bg: '#E6F9FF', title: 'Blue drinking cup',
      svg: `<path d="M134 86 C164 86 164 130 134 130" fill="none" stroke="#0EA5E9" stroke-width="12" stroke-linecap="round"/>
        <path d="M56 72 H138 L128 152 Q126 164 112 164 H82 Q68 164 66 152 Z" fill="#38BDF8"/>
        <ellipse cx="97" cy="72" rx="41" ry="10" fill="#0284C7"/>
        ${cuteEyes(84, 110, 114, 4.5)}<path d="M88 128 Q97 136 106 128" stroke="#0C4A6E" stroke-width="4" stroke-linecap="round" fill="none"/>`,
    },
    book: {
      bg: '#FFF3E6', title: 'Open picture book',
      svg: `<path d="M28 62 Q68 48 100 66 Q132 48 172 62 V146 Q132 132 100 150 Q68 132 28 146 Z" fill="#F97316"/>
        <path d="M38 70 Q70 58 98 74 V140 Q70 124 38 138 Z" fill="#FFFFFF"/>
        <path d="M162 70 Q130 58 102 74 V140 Q130 124 162 138 Z" fill="#FFF8EB"/>
        <line x1="100" y1="68" x2="100" y2="148" stroke="#C2410C" stroke-width="4"/>`,
    },
    chair: {
      bg: '#FAF2E8', title: 'Wooden little chair',
      svg: `<rect x="60" y="38" width="80" height="58" rx="12" fill="#D97706"/>
        <rect x="74" y="52" width="52" height="24" rx="6" fill="#FDE68A"/>
        <rect x="52" y="96" width="96" height="20" rx="8" fill="#B45309"/>
        <rect x="62" y="116" width="12" height="48" rx="5" fill="#92400E"/>
        <rect x="126" y="116" width="12" height="48" rx="5" fill="#92400E"/>`,
    },
    ball: {
      bg: '#EFF6FF', title: 'Colorful bouncy ball',
      svg: `<circle cx="100" cy="100" r="62" fill="#3B82F6"/>
        <path d="M40 84 Q100 50 160 84" stroke="#FACC15" stroke-width="14" fill="none"/>
        <path d="M42 122 Q100 156 158 122" stroke="#EF4444" stroke-width="14" fill="none"/>
        <circle cx="76" cy="64" r="10" fill="#fff" opacity="0.45"/>`,
    },
    spoon: {
      bg: '#F1F5F9', title: 'Shiny silver spoon',
      svg: `<ellipse cx="100" cy="64" rx="28" ry="38" fill="#94A3B8" stroke="#64748B" stroke-width="4"/>
        <ellipse cx="92" cy="54" rx="8" ry="16" fill="#E2E8F0" opacity="0.7"/>
        <rect x="92" y="96" width="16" height="72" rx="8" fill="#94A3B8" stroke="#64748B" stroke-width="3"/>`,
    },
    clock: {
      bg: '#FEF2F2', title: 'Smiling wall clock',
      svg: `<circle cx="100" cy="100" r="62" fill="#EF4444"/>
        <circle cx="100" cy="100" r="50" fill="#FFFFFF"/>
        <line x1="100" y1="100" x2="100" y2="66" stroke="#2A2D43" stroke-width="6" stroke-linecap="round"/>
        <line x1="100" y1="100" x2="128" y2="112" stroke="#2A2D43" stroke-width="6" stroke-linecap="round"/>
        <circle cx="100" cy="100" r="6" fill="#EF4444"/>`,
    },
    umbrella: {
      bg: '#F5F3FF', title: 'Purple striped umbrella',
      svg: `<path d="M100 100 V152 Q100 168 84 168 Q72 168 72 156" fill="none" stroke="#6B4423" stroke-width="8" stroke-linecap="round"/>
        <path d="M28 104 A72 64 0 0 1 172 104 Q154 90 136 104 Q118 90 100 104 Q82 90 64 104 Q46 90 28 104 Z" fill="#8B5CF6"/>
        <path d="M100 40 Q124 68 136 104 Q118 90 100 104 Z" fill="#EC4899"/>
        <path d="M100 40 Q76 68 64 104 Q82 90 100 104 Z" fill="#2EC4B6"/>`,
    },
    shoe: {
      bg: '#FDF2F8', title: 'Pink little sneaker',
      svg: `<path d="M40 124 V74 L82 96 L124 98 Q166 102 166 132 H40 Z" fill="#EC4899"/>
        <rect x="34" y="130" width="136" height="18" rx="9" fill="#FFFFFF" stroke="#BE185D" stroke-width="3"/>
        <line x1="88" y1="90" x2="100" y2="104" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <line x1="106" y1="92" x2="118" y2="106" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    },
  },
};

const entries = [];
for (const [group, items] of Object.entries(GROUPS)) {
  const dir = path.join(VOCAB_DIR, group);
  fs.mkdirSync(dir, { recursive: true });
  for (const [id, spec] of Object.entries(items)) {
    const filename = `${id}.svg`;
    fs.writeFileSync(path.join(dir, filename), wrapSvg(spec.bg, spec.svg, spec.title), 'utf8');
    entries.push({
      id: `vocab-${group}-${id}`,
      kind: 'image',
      path: `/assets/vocab/${group}/${filename}`,
      mimeType: 'image/svg+xml',
      module: group,
      alt: spec.title,
    });
  }
}

const existingManifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  : { version: 1, generatedAt: new Date().toISOString(), assets: [] };

const keep = (existingManifest.assets ?? []).filter((a) => !a.id.startsWith('vocab-'));
const nextManifest = {
  version: 1,
  generatedAt: new Date().toISOString(),
  assets: [...keep, ...entries],
};
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2), 'utf8');
console.log(`Generated ${entries.length} vocab SVGs across 4 categories (${nextManifest.assets.length} total assets).`);
