import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const OUT_DIR = path.join(PUBLIC_DIR, 'assets', 'stories');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'assets', 'manifest.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const scene = (bgTop, bgBot, inner, alt) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220" role="img" aria-label="${alt}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${bgTop}"/>
      <stop offset="100%" stop-color="${bgBot}"/>
    </linearGradient>
  </defs>
  <rect width="360" height="220" rx="28" fill="url(#g)"/>
  ${inner}
</svg>`;

const PAGES = {
  // Story 1: Sunny's Garden Morning
  'sunny-garden-1': scene('#E0F2FE', '#FEF9C3', `
    <circle cx="292" cy="56" r="30" fill="#FACC15"/>
    <ellipse cx="180" cy="200" rx="210" ry="52" fill="#86EFAC"/>
    <ellipse cx="136" cy="146" rx="38" ry="26" fill="#FFD166"/>
    <circle cx="116" cy="116" r="22" fill="#FFD166"/>
    <path d="M94 118 Q80 122 96 128 Z" fill="#F97316"/>
    <circle cx="110" cy="112" r="3.5" fill="#2A2D43"/>
    <circle cx="240" cy="158" r="14" fill="#EC4899"/>
    <circle cx="240" cy="158" r="10" fill="#EC4899"/>
    <rect x="237" y="166" width="6" height="20" fill="#16A34A"/>
    <circle cx="240" cy="158" r="4" fill="#FACC15"/>
  `, 'A cheerful yellow duck waking up under the bright morning sun'),
  'sunny-garden-2': scene('#DCFCE7', '#FEF08A', `
    <ellipse cx="180" cy="205" rx="210" ry="55" fill="#4ADE80"/>
    <circle cx="106" cy="140" r="22" fill="#EF4444"/><circle cx="152" cy="152" r="18" fill="#EF4444"/>
    <path d="M100 120 L106 106 L114 120Z" fill="#16A34A"/>
    <ellipse cx="246" cy="142" rx="34" ry="24" fill="#FFD166"/>
    <circle cx="228" cy="114" r="20" fill="#FFD166"/>
    <path d="M208 116 Q196 120 210 126 Z" fill="#F97316"/>
    <circle cx="224" cy="110" r="3.2" fill="#2A2D43"/>
  `, 'Little duck discovering bright red strawberries in the green garden'),
  'sunny-garden-3': scene('#DBEAFE', '#DCFCE7', `
    <ellipse cx="180" cy="205" rx="220" ry="52" fill="#86EFAC"/>
    <circle cx="96" cy="136" r="28" fill="#22C55E"/>
    <circle cx="180" cy="126" r="28" fill="#F472B6"/>
    <circle cx="264" cy="138" r="28" fill="#A78BFA"/>
    <rect x="92" y="156" width="8" height="32" fill="#15803D"/>
    <rect x="176" y="148" width="8" height="38" fill="#15803D"/>
    <rect x="260" y="158" width="8" height="30" fill="#15803D"/>
    <circle cx="96" cy="136" r="9" fill="#FACC15"/>
    <circle cx="180" cy="126" r="9" fill="#FEF08A"/>
    <circle cx="264" cy="138" r="9" fill="#FDE047"/>
  `, 'Three big colorful flowers blooming in the garden'),
  'sunny-garden-4': scene('#FEF3C7', '#FBCFE8', `
    <ellipse cx="180" cy="204" rx="210" ry="52" fill="#4ADE80"/>
    <rect x="108" y="146" width="144" height="36" rx="10" fill="#FFFFFF" stroke="#EF4444" stroke-width="5"/>
    <circle cx="144" cy="150" r="14" fill="#EF4444"/>
    <circle cx="184" cy="152" r="14" fill="#FACC15"/>
    <circle cx="222" cy="150" r="14" fill="#22C55E"/>
    <circle cx="180" cy="64" r="26" fill="#FACC15"/>
    <circle cx="80" cy="70" r="14" fill="#fff" opacity="0.8"/>
    <circle cx="282" cy="74" r="16" fill="#fff" opacity="0.8"/>
  `, 'A happy sunny picnic blanket with yummy apples, bananas, and berries'),

  // Story 2: Pip the Little Blue Bus
  'pip-blue-bus-1': scene('#E0F2FE', '#BAE6FD', `
    <rect x="0" y="168" width="360" height="52" fill="#64748B"/>
    <rect x="28" y="190" width="54" height="8" rx="4" fill="#FDE047"/>
    <rect x="148" y="190" width="54" height="8" rx="4" fill="#FDE047"/>
    <rect x="268" y="190" width="54" height="8" rx="4" fill="#FDE047"/>
    <rect x="92" y="92" width="176" height="72" rx="18" fill="#3B82F6"/>
    <rect x="112" y="106" width="36" height="28" rx="6" fill="#E0F2FE"/>
    <rect x="160" y="106" width="36" height="28" rx="6" fill="#E0F2FE"/>
    <rect x="208" y="106" width="36" height="28" rx="6" fill="#E0F2FE"/>
    <circle cx="132" cy="166" r="18" fill="#1E293B"/><circle cx="132" cy="166" r="7" fill="#CBD5E1"/>
    <circle cx="228" cy="166" r="18" fill="#1E293B"/><circle cx="228" cy="166" r="7" fill="#CBD5E1"/>
  `, 'Pip the cheerful little blue bus driving along the road'),
  'pip-blue-bus-2': scene('#DCFCE7', '#E0F2FE', `
    <rect x="0" y="168" width="360" height="52" fill="#64748B"/>
    <rect x="52" y="92" width="152" height="72" rx="18" fill="#3B82F6"/>
    <circle cx="256" cy="136" r="24" fill="#B07D56"/>
    <circle cx="238" cy="116" r="9" fill="#9C6644"/><circle cx="274" cy="116" r="9" fill="#9C6644"/>
    <circle cx="248" cy="132" r="3" fill="#2A2D43"/><circle cx="264" cy="132" r="3" fill="#2A2D43"/>
    <circle cx="94" cy="166" r="17" fill="#1E293B"/>
    <circle cx="172" cy="166" r="17" fill="#1E293B"/>
  `, 'Friendly brown bear waving to hop onto the blue bus'),
  'pip-blue-bus-3': scene('#FEF3C7', '#E0F2FE', `
    <path d="M0 164 Q180 120 360 164 V220 H0 Z" fill="#38BDF8"/>
    <path d="M24 146 Q180 96 336 146" stroke="#D97706" stroke-width="14" fill="none" stroke-linecap="round"/>
    <rect x="122" y="88" width="116" height="48" rx="14" fill="#3B82F6"/>
    <circle cx="148" cy="138" r="12" fill="#1E293B"/><circle cx="212" cy="138" r="12" fill="#1E293B"/>
    <circle cx="80" cy="54" r="20" fill="#FACC15"/>
  `, 'The blue bus crossing a curved bridge over sparkling blue water'),
  'pip-blue-bus-4': scene('#DCFCE7', '#BBF7D0', `
    <ellipse cx="180" cy="204" rx="220" ry="52" fill="#22C55E"/>
    <circle cx="70" cy="116" r="32" fill="#16A34A"/><rect x="62" y="138" width="16" height="42" fill="#78350F"/>
    <circle cx="290" cy="116" r="32" fill="#16A34A"/><rect x="282" y="138" width="16" height="42" fill="#78350F"/>
    <circle cx="180" cy="144" r="22" fill="#EC4899"/>
    <circle cx="140" cy="152" r="16" fill="#FACC15"/>
    <circle cx="220" cy="152" r="16" fill="#3B82F6"/>
  `, 'The happy friends playing with a ball in the sunny green park'),

  // Story 3: Sleepy Owl's Bedtime
  'sleepy-owl-1': scene('#FDE68A', '#F9A8D4', `
    <circle cx="180" cy="156" r="46" fill="#F97316"/>
    <ellipse cx="180" cy="204" rx="220" ry="52" fill="#4C1D95"/>
    <circle cx="84" cy="64" r="4" fill="#fff"/><circle cx="276" cy="54" r="5" fill="#fff"/>
    <circle cx="238" cy="86" r="3.5" fill="#fff"/>
  `, 'A warm orange sunset fading into a calm purple sky'),
  'sleepy-owl-2': scene('#312E81', '#1E1B4B', `
    <circle cx="274" cy="62" r="34" fill="#FEF08A"/>
    <circle cx="288" cy="54" r="28" fill="#312E81"/>
    <circle cx="72" cy="54" r="4.5" fill="#FDE047"/><circle cx="136" cy="36" r="3.5" fill="#fff"/>
    <circle cx="188" cy="78" r="4" fill="#FDE047"/><circle cx="96" cy="108" r="3.5" fill="#fff"/>
    <ellipse cx="180" cy="152" rx="40" ry="44" fill="#8B5CF6"/>
    <ellipse cx="180" cy="166" rx="26" ry="22" fill="#EDE9FE"/>
    <circle cx="164" cy="136" r="12" fill="#fff"/><circle cx="196" cy="136" r="12" fill="#fff"/>
    <circle cx="164" cy="136" r="4.5" fill="#1E1B4B"/><circle cx="196" cy="136" r="4.5" fill="#1E1B4B"/>
  `, 'Little purple owl waving hello to the glowing crescent moon'),
  'sleepy-owl-3': scene('#1E1B4B', '#3730A3', `
    <ellipse cx="180" cy="204" rx="220" ry="54" fill="#065F46"/>
    <circle cx="94" cy="126" r="40" fill="#10B981"/><rect x="86" y="156" width="16" height="44" fill="#78350F"/>
    <circle cx="266" cy="126" r="40" fill="#10B981"/><rect x="258" y="156" width="16" height="44" fill="#78350F"/>
    <circle cx="180" cy="64" r="4" fill="#FDE047"/><circle cx="144" cy="48" r="3" fill="#fff"/><circle cx="216" cy="48" r="3" fill="#fff"/>
  `, 'Calm green trees sleeping quietly under twinkling stars'),
  'sleepy-owl-4': scene('#312E81', '#0F172A', `
    <ellipse cx="180" cy="168" rx="64" ry="22" fill="#92400E"/>
    <ellipse cx="180" cy="136" rx="38" ry="34" fill="#8B5CF6"/>
    <path d="M160 132 Q168 140 176 132" stroke="#1E1B4B" stroke-width="4" stroke-linecap="round" fill="none"/>
    <path d="M184 132 Q192 140 200 132" stroke="#1E1B4B" stroke-width="4" stroke-linecap="round" fill="none"/>
    <text x="234" y="96" font-family="sans-serif" font-weight="bold" font-size="22" fill="#FEF08A">Z</text>
    <text x="256" y="74" font-family="sans-serif" font-weight="bold" font-size="16" fill="#FDE047">z</text>
  `, 'Little owl sleeping peacefully inside her cozy wooden nest'),
};

const entries = [];
for (const [id, svg] of Object.entries(PAGES)) {
  const filename = `${id}.svg`;
  fs.writeFileSync(path.join(OUT_DIR, filename), svg, 'utf8');
  entries.push({
    id: `story-${id}`,
    kind: 'image',
    path: `/assets/stories/${filename}`,
    mimeType: 'image/svg+xml',
    module: 'stories',
    alt: id.replace(/-/g, ' '),
  });
}

const existingManifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  : { version: 1, generatedAt: new Date().toISOString(), assets: [] };

const keep = (existingManifest.assets ?? []).filter((a) => !a.id.startsWith('story-'));
const nextManifest = {
  version: 1,
  generatedAt: new Date().toISOString(),
  assets: [...keep, ...entries],
};
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2), 'utf8');
console.log(`Generated ${entries.length} original story illustrations (${nextManifest.assets.length} total assets).`);
