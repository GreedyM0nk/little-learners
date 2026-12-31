import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'assets', 'manifest.json');

if (!fs.existsSync(MANIFEST_PATH)) {
  console.error('Asset manifest not found at public/assets/manifest.json. Run npm run generate:assets first.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
const missing = [];
for (const entry of manifest.assets ?? []) {
  const fullPath = path.join(PUBLIC_DIR, entry.path.replace(/^\//, ''));
  if (!fs.existsSync(fullPath)) {
    missing.push(`${entry.id} -> ${entry.path}`);
  }
}

if (missing.length > 0) {
  console.error('Missing assets referenced in manifest:');
  for (const item of missing) console.error(`  - ${item}`);
  process.exit(1);
}

console.log(`Verified ${manifest.assets.length} local assets in public/assets/manifest.json.`);
