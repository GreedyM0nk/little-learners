import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');
const ANIMALS_DIR = path.join(PUBLIC_DIR, 'assets', 'animals');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'assets', 'manifest.json');

fs.mkdirSync(ANIMALS_DIR, { recursive: true });

const wrapSvg = (bg, inner, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${title}">
  <rect width="200" height="200" rx="36" fill="${bg}"/>
  <circle cx="32" cy="34" r="9" fill="#fff" opacity="0.55"/>
  <circle cx="170" cy="38" r="6" fill="#fff" opacity="0.55"/>
  <circle cx="164" cy="166" r="8" fill="#fff" opacity="0.45"/>
  ${inner}
</svg>`;

const eyes = (lx, rx, y, r = 5.5) => `
  <circle cx="${lx}" cy="${y}" r="${r}" fill="#2A2D43"/>
  <circle cx="${rx}" cy="${y}" r="${r}" fill="#2A2D43"/>
  <circle cx="${lx - 1.8}" cy="${y - 1.8}" r="${r * 0.35}" fill="#fff"/>
  <circle cx="${rx - 1.8}" cy="${y - 1.8}" r="${r * 0.35}" fill="#fff"/>`;

const ANIMALS = {
  dog: {
    bg: '#FFF1E0',
    title: 'Friendly brown puppy dog',
    svg: `<ellipse cx="48" cy="108" rx="22" ry="42" transform="rotate(14 48 108)" fill="#8D5A36"/>
      <ellipse cx="152" cy="108" rx="22" ry="42" transform="rotate(-14 152 108)" fill="#8D5A36"/>
      <circle cx="100" cy="104" r="52" fill="#C68B59"/>
      <ellipse cx="100" cy="124" rx="26" ry="20" fill="#F3DEC4"/>
      ${eyes(80, 120, 94)}
      <ellipse cx="100" cy="116" rx="10" ry="7" fill="#2A2D43"/>
      <path d="M100 123 V130 M88 130 Q100 140 112 130" stroke="#2A2D43" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M96 135 Q100 148 106 135" fill="#FF758F"/>`,
  },
  cat: {
    bg: '#FFF2DC',
    title: 'Cheerful orange cat',
    svg: `<polygon points="54,96 46,40 88,68" fill="#FF9F1C"/><polygon points="58,86 53,54 78,72" fill="#FFD6A5"/>
      <polygon points="146,96 154,40 112,68" fill="#FF9F1C"/><polygon points="142,86 147,54 122,72" fill="#FFD6A5"/>
      <ellipse cx="100" cy="116" rx="56" ry="48" fill="#FF9F1C"/>
      <path d="M90 72 Q100 84 110 72" stroke="#D97706" stroke-width="6" stroke-linecap="round" fill="none"/>
      ${eyes(78, 122, 108)}
      <polygon points="100,120 92,128 108,128" fill="#FF6B81"/>
      <path d="M88 134 Q100 142 112 134" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M40 116 H64 M42 128 H64 M160 116 H136 M158 128 H136" stroke="#7A4400" stroke-width="4" stroke-linecap="round"/>`,
  },
  cow: {
    bg: '#EEF7FF',
    title: 'Gentle spotted cow',
    svg: `<ellipse cx="44" cy="82" rx="22" ry="11" transform="rotate(-18 44 82)" fill="#E2E8F0"/>
      <ellipse cx="156" cy="82" rx="22" ry="11" transform="rotate(18 156 82)" fill="#E2E8F0"/>
      <path d="M68 58 Q62 34 78 46" stroke="#F59E0B" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M132 58 Q138 34 122 46" stroke="#F59E0B" stroke-width="8" stroke-linecap="round" fill="none"/>
      <ellipse cx="100" cy="106" rx="50" ry="52" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="3"/>
      <circle cx="72" cy="82" r="16" fill="#334155"/><circle cx="132" cy="96" r="12" fill="#334155"/>
      ${eyes(82, 118, 100)}
      <ellipse cx="100" cy="136" rx="34" ry="22" fill="#FBCFE8"/>
      <circle cx="88" cy="134" r="4.5" fill="#9D174D"/><circle cx="112" cy="134" r="4.5" fill="#9D174D"/>
      <path d="M88 146 Q100 152 112 146" stroke="#9D174D" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  },
  goat: {
    bg: '#F3F7EC',
    title: 'Cute smiling goat',
    svg: `<path d="M74 60 Q64 26 52 38" stroke="#D6C7B2" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M126 60 Q136 26 148 38" stroke="#D6C7B2" stroke-width="10" stroke-linecap="round" fill="none"/>
      <ellipse cx="48" cy="90" rx="20" ry="10" transform="rotate(-12 48 90)" fill="#E7DFD5"/>
      <ellipse cx="152" cy="90" rx="20" ry="10" transform="rotate(12 152 90)" fill="#E7DFD5"/>
      <ellipse cx="100" cy="110" rx="44" ry="50" fill="#F5EFE6" stroke="#D6C7B2" stroke-width="3"/>
      <path d="M90 152 Q100 174 110 152Z" fill="#D6C7B2"/>
      ${eyes(84, 116, 100, 5)}
      <ellipse cx="100" cy="124" rx="9" ry="6" fill="#475569"/>
      <path d="M90 136 Q100 144 110 136" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  horse: {
    bg: '#FDF3E7',
    title: 'Happy brown horse',
    svg: `<path d="M78 44 Q62 56 66 96 L94 64Z" fill="#5C3A21"/>
      <polygon points="72,62 60,28 88,52" fill="#9A633A"/>
      <polygon points="128,62 140,28 112,52" fill="#9A633A"/>
      <ellipse cx="100" cy="112" rx="44" ry="56" fill="#B07446"/>
      <path d="M94 66 L106 66 L108 118 Q100 124 92 118Z" fill="#FFF8EB" opacity="0.9"/>
      ${eyes(82, 118, 96, 5.2)}
      <ellipse cx="100" cy="144" rx="28" ry="20" fill="#D9B08C"/>
      <circle cx="90" cy="140" r="4" fill="#5C3A21"/><circle cx="110" cy="140" r="4" fill="#5C3A21"/>
      <path d="M90 152 Q100 158 110 152" stroke="#5C3A21" stroke-width="3.5" stroke-linecap="round" fill="none"/>`,
  },
  lion: {
    bg: '#FFF6E5',
    title: 'Friendly smiling lion',
    svg: `<circle cx="100" cy="108" r="68" fill="#D97706"/>
      <circle cx="100" cy="108" r="56" fill="#F59E0B"/>
      <circle cx="64" cy="64" r="18" fill="#FBBF24"/><circle cx="136" cy="64" r="18" fill="#FBBF24"/>
      <circle cx="100" cy="112" r="42" fill="#FCD34D"/>
      ${eyes(84, 116, 102)}
      <polygon points="100,114 91,123 109,123" fill="#78350F"/>
      <path d="M100 123 V132 M88 132 Q100 142 112 132" stroke="#78350F" stroke-width="4.2" stroke-linecap="round" fill="none"/>
      <circle cx="72" cy="118" r="7" fill="#FB7185" opacity="0.45"/><circle cx="128" cy="118" r="7" fill="#FB7185" opacity="0.45"/>`,
  },
  elephant: {
    bg: '#EBF2F7',
    title: 'Gentle blue-gray elephant',
    svg: `<ellipse cx="52" cy="106" rx="30" ry="38" fill="#8FAAC2"/><ellipse cx="54" cy="106" rx="18" ry="26" fill="#F8C8DC"/>
      <ellipse cx="148" cy="106" rx="30" ry="38" fill="#8FAAC2"/><ellipse cx="146" cy="106" rx="18" ry="26" fill="#F8C8DC"/>
      <circle cx="100" cy="104" r="46" fill="#9EB7CC"/>
      <path d="M90 116 C90 156 124 166 126 146 C128 138 116 138 114 146 C112 150 106 148 106 120" fill="#9EB7CC" stroke="#7A96AD" stroke-width="3" stroke-linecap="round"/>
      ${eyes(82, 118, 96)}
      <circle cx="72" cy="112" r="7" fill="#F8A5C2" opacity="0.6"/><circle cx="128" cy="112" r="7" fill="#F8A5C2" opacity="0.6"/>`,
  },
  tiger: {
    bg: '#FFF2E6',
    title: 'Playful orange tiger',
    svg: `<circle cx="58" cy="64" r="19" fill="#F97316"/><circle cx="58" cy="64" r="10" fill="#FED7AA"/>
      <circle cx="142" cy="64" r="19" fill="#F97316"/><circle cx="142" cy="64" r="10" fill="#FED7AA"/>
      <ellipse cx="100" cy="112" rx="54" ry="48" fill="#FB923C"/>
      <path d="M88 68 V84 M100 64 V86 M112 68 V84" stroke="#2A2D43" stroke-width="5" stroke-linecap="round"/>
      <path d="M52 108 H68 M54 122 H70 M132 108 H148 M130 122 H146" stroke="#2A2D43" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="100" cy="126" rx="22" ry="18" fill="#FFF7ED"/>
      ${eyes(80, 120, 102)}
      <polygon points="100,116 92,124 108,124" fill="#EA580C"/>
      <path d="M88 132 Q100 140 112 132" stroke="#2A2D43" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
  monkey: {
    bg: '#F8EFE6',
    title: 'Happy brown monkey',
    svg: `<circle cx="48" cy="100" r="20" fill="#8D5A36"/><circle cx="48" cy="100" r="11" fill="#F2D2B6"/>
      <circle cx="152" cy="100" r="20" fill="#8D5A36"/><circle cx="152" cy="100" r="11" fill="#F2D2B6"/>
      <circle cx="100" cy="108" r="50" fill="#8D5A36"/>
      <ellipse cx="82" cy="96" rx="22" ry="20" fill="#F2D2B6"/>
      <ellipse cx="118" cy="96" rx="22" ry="20" fill="#F2D2B6"/>
      <ellipse cx="100" cy="126" rx="34" ry="24" fill="#F2D2B6"/>
      ${eyes(84, 116, 98)}
      <circle cx="94" cy="120" r="3" fill="#5C3A21"/><circle cx="106" cy="120" r="3" fill="#5C3A21"/>
      <path d="M84 132 Q100 146 116 132" stroke="#5C3A21" stroke-width="4.5" stroke-linecap="round" fill="none"/>`,
  },
  duck: {
    bg: '#FFF9D6',
    title: 'Yellow rubber duck',
    svg: `<ellipse cx="106" cy="130" rx="54" ry="38" fill="#FFD166"/>
      <path d="M138 118 Q166 106 160 130 Q146 138 132 130Z" fill="#F4B400"/>
      <circle cx="82" cy="82" r="34" fill="#FFD166"/>
      <path d="M52 84 Q34 90 52 100 Q62 96 60 86Z" fill="#FF8C42"/>
      ${eyes(74, 92, 78, 5)}
      <path d="M82 126 Q106 146 126 128" stroke="#F4B400" stroke-width="8" stroke-linecap="round" fill="none"/>
      <path d="M36 162 Q68 150 100 162 Q132 174 164 162" stroke="#56CFE1" stroke-width="8" stroke-linecap="round" fill="none"/>`,
  },
  parrot: {
    bg: '#EAFBF1',
    title: 'Colorful green parrot',
    svg: `<ellipse cx="102" cy="122" rx="38" ry="48" fill="#22C55E"/>
      <ellipse cx="122" cy="126" rx="18" ry="34" fill="#3B82F6"/>
      <ellipse cx="126" cy="136" rx="10" ry="22" fill="#EF4444"/>
      <circle cx="96" cy="76" r="30" fill="#22C55E"/>
      <path d="M100 48 Q112 30 120 48" stroke="#FACC15" stroke-width="7" stroke-linecap="round" fill="none"/>
      <circle cx="86" cy="72" r="11" fill="#fff"/>
      <circle cx="84" cy="72" r="5" fill="#2A2D43"/>
      <path d="M68 78 Q46 82 58 100 Q72 94 74 82Z" fill="#FACC15"/>
      <path d="M88 170 V180 M112 170 V180" stroke="#F59E0B" stroke-width="6" stroke-linecap="round"/>`,
  },
  owl: {
    bg: '#F3EEFF',
    title: 'Wise cute purple owl',
    svg: `<polygon points="62,72 52,38 86,56" fill="#7C3AED"/>
      <polygon points="138,72 148,38 114,56" fill="#7C3AED"/>
      <ellipse cx="100" cy="116" rx="52" ry="56" fill="#8B5CF6"/>
      <ellipse cx="100" cy="136" rx="34" ry="30" fill="#EDE9FE"/>
      <circle cx="78" cy="92" r="20" fill="#fff"/><circle cx="122" cy="92" r="20" fill="#fff"/>
      ${eyes(78, 122, 92, 7.5)}
      <polygon points="100,104 91,118 109,118" fill="#F59E0B"/>
      <path d="M84 134 Q92 142 100 134 Q108 142 116 134" stroke="#7C3AED" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  },
};

const animalEntries = [];
for (const [id, data] of Object.entries(ANIMALS)) {
  const filename = `${id}.svg`;
  fs.writeFileSync(path.join(ANIMALS_DIR, filename), wrapSvg(data.bg, data.svg, data.title), 'utf8');
  animalEntries.push({
    id: `animal-${id}`,
    kind: 'image',
    path: `/assets/animals/${filename}`,
    mimeType: 'image/svg+xml',
    module: 'animals',
    alt: data.title,
  });
}

const existingManifest = fs.existsSync(MANIFEST_PATH)
  ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
  : { version: 1, generatedAt: new Date().toISOString(), assets: [] };

const nonAnimalAssets = (existingManifest.assets ?? []).filter((a) => !a.id.startsWith('animal-'));
const nextManifest = {
  version: 1,
  generatedAt: new Date().toISOString(),
  assets: [...nonAnimalAssets, ...animalEntries],
};
fs.writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2), 'utf8');
console.log(`Generated ${animalEntries.length} animal SVGs and updated manifest (${nextManifest.assets.length} total assets).`);
