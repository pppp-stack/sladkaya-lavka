/**
 * Generates premium SVG product & sweet illustrations into public/
 * Run: node scripts/generate-images.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const products = [
  { file: "nostalgia", title: "Ностальгия", c1: "#E23B5A", c2: "#F7E8EC", c3: "#8B2942" },
  { file: "office-90s", title: "Офис 90-х", c1: "#2C3E50", c2: "#E8EEF2", c3: "#E23B5A" },
  { file: "rainbow-kids", title: "Радуга", c1: "#F4A261", c2: "#FFF3E0", c3: "#E76F51" },
  { file: "retro-lavka", title: "Ретро", c1: "#C9A227", c2: "#FBF3D5", c3: "#8B6914" },
  { file: "chocolate-fantasy", title: "Шоколад", c1: "#5D4037", c2: "#EFEBE9", c3: "#3E2723" },
  { file: "mini-nostalgia", title: "Мини", c1: "#E23B5A", c2: "#FADDE3", c3: "#9C2740" },
  { file: "family-party", title: "Семья", c1: "#7B68A6", c2: "#F0EBF8", c3: "#4A3A6B" },
  { file: "corporate-vip", title: "VIP", c1: "#1A1A1A", c2: "#F5F0E8", c3: "#C9A227" },
  { file: "school-bag", title: "Школа", c1: "#2A9D8F", c2: "#E0F5F2", c3: "#1B6B62" },
  { file: "sweet-kiosk", title: "Киоск", c1: "#E07A5F", c2: "#FCE8E2", c3: "#9C4632" },
  { file: "fruit-paradise", title: "Фрукты", c1: "#E9C46A", c2: "#FFF8E7", c3: "#E76F51" },
  { file: "for-teacher", title: "Учителю", c1: "#457B9D", c2: "#E8F1F7", c3: "#1D3557" },
  { file: "new-year-90s", title: "Новый год", c1: "#C1121F", c2: "#F8E8EA", c3: "#1B4332" },
  { file: "corporate-standard", title: "Стандарт", c1: "#495057", c2: "#F1F3F5", c3: "#E23B5A" },
  { file: "gum-party", title: "Жвачки", c1: "#FF6B9D", c2: "#FFE4EE", c3: "#C9184A" },
  { file: "sweet-mail", title: "Почта", c1: "#4A6741", c2: "#EAF2E8", c3: "#E23B5A" },
  { file: "oreo-moment", title: "Момент", c1: "#3D2914", c2: "#F5EDE4", c3: "#8B5E3C" },
  { file: "budget-compliment", title: "Комплимент", c1: "#E23B5A", c2: "#FFF5F7", c3: "#ADB5BD" },
  { file: "mega-nostalgia", title: "Мега", c1: "#E23B5A", c2: "#F7E8EC", c3: "#C9A227" },
];

const sweets = [
  { file: "belochka", label: "Белочка", emoji: "🐿️", c1: "#C4A484", c2: "#FFF8F0" },
  { file: "kis-kis", label: "Кис-кис", emoji: "🍬", c1: "#F4A261", c2: "#FFF3E6" },
  { file: "love-is", label: "Love is", emoji: "💕", c1: "#FF8FAB", c2: "#FFE4EC" },
  { file: "barbaris", label: "Барбарис", emoji: "🔴", c1: "#E23B5A", c2: "#FFE8ED" },
  { file: "alenka", label: "Алёнка", emoji: "🍫", c1: "#8B4513", c2: "#F5E6D3" },
  { file: "marmelad", label: "Мармелад", emoji: "🍊", c1: "#F4A261", c2: "#FFF0E0" },
  { file: "yubileynoe", label: "Юбилейное", emoji: "🍪", c1: "#D4A373", c2: "#FAEED9" },
  { file: "halva", label: "Халва", emoji: "🟨", c1: "#E9C46A", c2: "#FFF8E1" },
  { file: "artek", label: "Артек", emoji: "🧇", c1: "#C9A227", c2: "#FFF6D6" },
  { file: "duchesse", label: "Дюшес", emoji: "🍐", c1: "#A8C686", c2: "#F0F7E8" },
  { file: "zephyr", label: "Зефир", emoji: "☁️", c1: "#E8A0BF", c2: "#FFF0F6" },
  { file: "kozinak", label: "Козинак", emoji: "🍯", c1: "#BC6C25", c2: "#F8EBD8" },
];

function productSvg({ title, c1, c2, c3 }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="800" y2="1000" gradientUnits="userSpaceOnUse">
      <stop stop-color="${c2}"/>
      <stop offset="1" stop-color="#FAF8F6"/>
    </linearGradient>
    <linearGradient id="box" x1="200" y1="280" x2="600" y2="720" gradientUnits="userSpaceOnUse">
      <stop stop-color="#F5F0EA"/>
      <stop offset="1" stop-color="#E8DFD4"/>
    </linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="18" stdDeviation="24" flood-color="#1A1A1A" flood-opacity="0.12"/>
    </filter>
  </defs>
  <rect width="800" height="1000" fill="url(#bg)"/>
  <circle cx="650" cy="180" r="120" fill="${c1}" opacity="0.12"/>
  <circle cx="140" cy="820" r="160" fill="${c3}" opacity="0.08"/>
  <g filter="url(#soft)">
    <rect x="190" y="300" width="420" height="380" rx="28" fill="url(#box)"/>
    <rect x="190" y="300" width="420" height="70" rx="28" fill="${c1}"/>
    <rect x="190" y="340" width="420" height="30" fill="${c1}"/>
    <rect x="380" y="240" width="40" height="200" rx="8" fill="${c3}"/>
    <rect x="300" y="310" width="200" height="28" rx="6" fill="${c3}" opacity="0.85"/>
    <!-- candy dots inside lid area visual -->
    <circle cx="280" cy="480" r="28" fill="${c1}" opacity="0.9"/>
    <circle cx="360" cy="520" r="22" fill="${c3}" opacity="0.75"/>
    <circle cx="440" cy="470" r="26" fill="#C9A227" opacity="0.85"/>
    <circle cx="520" cy="530" r="20" fill="${c1}" opacity="0.7"/>
    <rect x="300" y="580" width="70" height="40" rx="8" fill="#5D4037" opacity="0.8"/>
    <rect x="390" y="575" width="55" height="48" rx="8" fill="#E76F51" opacity="0.75"/>
    <rect x="465" y="585" width="60" height="36" rx="8" fill="#2A9D8F" opacity="0.75"/>
  </g>
  <text x="400" y="760" text-anchor="middle" font-family="Georgia, serif" font-size="36" fill="#1A1A1A" opacity="0.9">${escapeXml(title)}</text>
  <text x="400" y="800" text-anchor="middle" font-family="system-ui,sans-serif" font-size="18" fill="#6B6560">Сладкая лавка</text>
</svg>`;
}

function sweetSvg({ label, c1, c2 }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600" fill="none">
  <defs>
    <linearGradient id="sbg" x1="0" y1="0" x2="600" y2="600">
      <stop stop-color="${c2}"/>
      <stop offset="1" stop-color="#FAF8F6"/>
    </linearGradient>
    <filter id="s" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-opacity="0.12"/>
    </filter>
  </defs>
  <rect width="600" height="600" fill="url(#sbg)"/>
  <circle cx="480" cy="120" r="80" fill="${c1}" opacity="0.15"/>
  <g filter="url(#s)">
    <ellipse cx="300" cy="280" rx="140" ry="90" fill="${c1}"/>
    <ellipse cx="300" cy="280" rx="100" ry="60" fill="#fff" opacity="0.25"/>
    <path d="M160 280 Q120 240 100 280 Q120 320 160 280" fill="${c1}" opacity="0.85"/>
    <path d="M440 280 Q480 240 500 280 Q480 320 440 280" fill="${c1}" opacity="0.85"/>
    <circle cx="260" cy="270" r="10" fill="#fff" opacity="0.5"/>
    <circle cx="330" cy="290" r="8" fill="#fff" opacity="0.4"/>
  </g>
  <text x="300" y="430" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#1A1A1A">${escapeXml(label)}</text>
</svg>`;
}

function escapeXml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const prodDir = path.join(root, "public", "products");
const sweetDir = path.join(root, "public", "sweets");
fs.mkdirSync(prodDir, { recursive: true });
fs.mkdirSync(sweetDir, { recursive: true });

for (const p of products) {
  fs.writeFileSync(path.join(prodDir, `${p.file}.svg`), productSvg(p));
}
for (const s of sweets) {
  fs.writeFileSync(path.join(sweetDir, `${s.file}.svg`), sweetSvg(s));
}

console.log(`Generated ${products.length} products + ${sweets.length} sweets`);
