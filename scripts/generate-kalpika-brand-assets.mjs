import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const ICON_SVG = fs.readFileSync(path.join(ROOT, 'public/assets/brand/kalpika-icon.svg'), 'utf8');
const FREDOKA_WOFF = fs
  .readFileSync(
    path.join(ROOT, 'node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2')
  )
  .toString('base64');
const NUNITO_WOFF = fs
  .readFileSync(
    path.join(ROOT, 'node_modules/@fontsource/nunito/files/nunito-latin-700-normal.woff2')
  )
  .toString('base64');

const TMP_DIR = path.join(ROOT, '.kalpika-render-tmp');
fs.mkdirSync(TMP_DIR, { recursive: true });

const fontStyles = `
  @font-face {
    font-family: 'Fredoka';
    font-style: normal;
    font-weight: 700;
    src: url(data:font/woff2;base64,${FREDOKA_WOFF}) format('woff2');
  }
  @font-face {
    font-family: 'Nunito';
    font-style: normal;
    font-weight: 700;
    src: url(data:font/woff2;base64,${NUNITO_WOFF}) format('woff2');
  }
`;

// Plain robot-only SVG (transparent background) for Android adaptive icon foreground
const ROBOT_FG_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" fill="none">
  <circle cx="64" cy="24" r="8" fill="#FFC94A" stroke="#D99714" stroke-width="2.5"/>
  <rect x="61.5" y="30" width="5" height="12" rx="2.5" fill="#34365F"/>
  <rect x="20" y="54" width="12" height="24" rx="6" fill="#FFFFFF" stroke="#34365F" stroke-width="4"/>
  <rect x="96" y="54" width="12" height="24" rx="6" fill="#FFFFFF" stroke="#34365F" stroke-width="4"/>
  <rect x="29" y="39" width="70" height="54" rx="23" fill="#FFF9EF" stroke="#34365F" stroke-width="4.5"/>
  <rect x="38" y="49" width="52" height="33" rx="15" fill="#FFFFFF" stroke="#83C9D3" stroke-width="3.2"/>
  <ellipse cx="52" cy="63" rx="5.8" ry="6.8" fill="#34365F"/>
  <ellipse cx="76" cy="63" rx="5.8" ry="6.8" fill="#34365F"/>
  <circle cx="54" cy="60.5" r="2.2" fill="#FFFFFF"/>
  <circle cx="78" cy="60.5" r="2.2" fill="#FFFFFF"/>
  <ellipse cx="44" cy="71" rx="4" ry="2.3" fill="#F28B70" fill-opacity="0.6"/>
  <ellipse cx="84" cy="71" rx="4" ry="2.3" fill="#F28B70" fill-opacity="0.6"/>
  <path d="M58 72C60.8 75.5 67.2 75.5 70 72" stroke="#34365F" stroke-width="3.4" stroke-linecap="round"/>
  <rect x="44" y="92" width="40" height="17" rx="8.5" fill="#FFFFFF" stroke="#34365F" stroke-width="4"/>
  <circle cx="54" cy="100.5" r="3.4" fill="#F28B70"/>
  <circle cx="64" cy="100.5" r="3.4" fill="#FFC94A"/>
  <circle cx="74" cy="100.5" r="3.4" fill="#8ED8C7"/>
</svg>`;

const launchOptions = process.env.PW_CHANNEL ? { channel: process.env.PW_CHANNEL } : { channel: 'chrome' };
const browser = await chromium.launch(launchOptions);
const page = await browser.newPage({ deviceScaleFactor: 1 });

// 1. Full rounded-square/opaque icon (1024x1024)
await page.setViewportSize({ width: 1024, height: 1024 });
await page.setContent(`
  <html><head><style>${fontStyles} html,body{margin:0;width:1024px;height:1024px;background:linear-gradient(135deg,#8E83C8 0%,#83C9D3 58%,#8ED8C7 100%);display:flex;align-items:center;justify-content:center;overflow:hidden;} svg{width:960px;height:960px;}</style></head>
  <body>${ICON_SVG}</body></html>
`);
await page.screenshot({ path: path.join(TMP_DIR, 'icon-master-1024.png'), omitBackground: false });

// 2. Transparent robot foreground for Android adaptive icon (1024x1024, safe 62% center)
await page.setContent(`
  <html><head><style>html,body{margin:0;width:1024px;height:1024px;background:transparent;display:flex;align-items:center;justify-content:center;} svg{width:620px;height:620px;}</style></head>
  <body>${ROBOT_FG_SVG}</body></html>
`);
await page.screenshot({ path: path.join(TMP_DIR, 'icon-fg-1024.png'), omitBackground: true });

// 3. Maskable full-bleed icon (1024x1024, safe 72% robot centered on full sky gradient)
await page.setContent(`
  <html><head><style>
    html,body{margin:0;width:1024px;height:1024px;background:linear-gradient(135deg,#8E83C8 0%,#83C9D3 58%,#8ED8C7 100%);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;}
    .rb{position:absolute;bottom:-120px;width:1100px;height:620px;border-radius:50%;border:48px solid rgba(255,201,74,0.34);box-sizing:border-box;}
    svg{width:700px;height:700px;position:relative;z-index:2;}
  </style></head>
  <body><div class="rb"></div>${ROBOT_FG_SVG}</body></html>
`);
await page.screenshot({ path: path.join(TMP_DIR, 'icon-maskable-1024.png'), omitBackground: false });

// 4. Branded Kalpika splash master (1600x1600 transparent overlay -> alpha-composited onto any aspect ratio gradient)
await page.setViewportSize({ width: 1600, height: 1600 });
await page.setContent(`
  <html><head><style>${fontStyles}
    html,body{margin:0;width:1600px;height:1600px;background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden;}
    .rainbow{position:absolute;top:150px;left:50%;transform:translateX(-50%);width:1080px;opacity:0.42;}
    .star-l{position:absolute;top:240px;left:220px;width:64px;height:64px;color:#FFC94A;}
    .star-r{position:absolute;top:300px;right:220px;width:48px;height:48px;color:#8E83C8;}
    .logo{position:relative;z-index:2;width:420px;height:420px;margin-bottom:32px;filter:drop-shadow(0 18px 26px rgba(52,54,95,0.16));}
    .title{position:relative;z-index:2;font-family:'Fredoka',sans-serif;font-weight:700;font-size:172px;line-height:1;color:#FFC94A;-webkit-text-stroke:12px #CF6045;paint-order:stroke fill;text-shadow:0 11px 0 #CF6045;letter-spacing:3px;margin:0;}
    .sub{position:relative;z-index:2;font-family:'Nunito',sans-serif;font-weight:700;font-size:54px;color:#34365F;opacity:0.9;margin-top:26px;letter-spacing:0.5px;}
  </style></head>
  <body>
    <svg class="rainbow" viewBox="0 0 320 170" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M24 160C24 85 85 24 160 24C235 24 296 85 296 160" stroke="#F28B70" stroke-width="11" stroke-linecap="round"/>
      <path d="M38 160C38 93 93 38 160 38C227 38 282 93 282 160" stroke="#FFC94A" stroke-width="11" stroke-linecap="round"/>
      <path d="M52 160C52 100 100 52 160 52C220 52 268 100 268 160" stroke="#8ED8C7" stroke-width="11" stroke-linecap="round"/>
      <path d="M66 160C66 108 108 66 160 66C212 66 254 108 254 160" stroke="#83C9D3" stroke-width="11" stroke-linecap="round"/>
      <path d="M80 160C80 116 116 80 160 80C204 80 240 116 240 160" stroke="#8E83C8" stroke-width="11" stroke-linecap="round"/>
    </svg>
    <svg class="star-l" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"/></svg>
    <svg class="star-r" viewBox="0 0 24 24" fill="currentColor" opacity="0.7"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"/></svg>
    <div class="logo">${ICON_SVG}</div>
    <h1 class="title">Kalpika</h1>
    <div class="sub">Console &#8211; Little Learners&#8217;</div>
  </body></html>
`);
await page.screenshot({ path: path.join(TMP_DIR, 'splash-master-1600.png'), omitBackground: true });

await browser.close();
console.log('Rendered Kalpika master icon & splash assets with bundled Fredoka + Nunito fonts.');
