import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/fredoka/latin-400.css';
import '@fontsource/fredoka/latin-600.css';
import '@fontsource/fredoka/latin-700.css';
import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/noto-sans-bengali/bengali-400.css';
import '@fontsource/noto-sans-bengali/bengali-600.css';
import '@fontsource/noto-sans-bengali/bengali-700.css';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-600.css';
import '@fontsource/noto-sans-devanagari/devanagari-700.css';
import { registerBuiltInModules } from '@/core/modules/registerBuiltIns';
import { initI18n } from '@/core/i18n';
import { assetResolver, type AssetManifest } from '@/core/assets/manifest';
import { App } from '@/app/App';
import './styles/index.css';

// Load asset manifest asynchronously in background without blocking initial paint.
void fetch('/assets/manifest.json')
  .then((res) => (res.ok ? (res.json() as Promise<AssetManifest>) : null))
  .then((manifest) => {
    if (manifest) assetResolver.load(manifest);
  })
  .catch(() => {
    // Fallback paths defined in language packs remain active when offline before first fetch.
  });

initI18n();
registerBuiltInModules();

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
