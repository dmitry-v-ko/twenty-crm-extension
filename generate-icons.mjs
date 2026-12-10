import sharp from 'sharp';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// GxG accent pink background, white user+checkmark icon
// Person: filled circle (head) + filled arc (shoulders)
// Checkmark badge: dark circle bottom-right with a tick

function buildSvg(size) {
  const r = Math.round(size * 0.2);   // corner radius ~20%
  const cx = size / 2;
  const cy = size / 2;

  // Person geometry (scaled to icon size, centered slightly above-middle)
  const headR   = size * 0.195;       // head circle radius
  const headCy  = size * 0.345;       // head center y
  const bodyTop = headCy + headR + size * 0.03;
  const bodyR   = size * 0.44;        // shoulder arc radius
  const bodyBot = size * 0.82;        // clip body at this y

  // Checkmark badge — bottom-right quadrant
  const badgeR  = size * 0.23;
  const badgeCx = size * 0.72;
  const badgeCy = size * 0.72;
  // Tick path inside badge (relative to badge center)
  const t = badgeR * 0.38;
  const t2 = badgeR * 0.22;
  const tx1 = badgeCx - t;
  const ty1 = badgeCy;
  const tx2 = badgeCx - t2;
  const ty2 = badgeCy + t * 0.65;
  const tx3 = badgeCx + t;
  const ty3 = badgeCy - t * 0.65;

  // Arc for shoulders: arc from left edge to right edge, opening downward
  // Center of arc is directly below head
  const arcCx = cx;
  const arcCy = bodyTop + bodyR;           // arc center
  // Intersect arc with bodyBot to get start/end x
  const dY = bodyBot - arcCy;
  const arcX = Math.sqrt(Math.max(0, bodyR * bodyR - dY * dY));
  const bodyL = arcCx - arcX;
  const bodyRx = arcCx + arcX;

  // strokeW for person silhouette — we'll draw filled shapes
  const sw = Math.max(1, size * 0.065);

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <clipPath id="clip"><rect width="${size}" height="${size}" rx="${r}"/></clipPath>
    <clipPath id="body-clip">
      <rect x="0" y="0" width="${size}" height="${bodyBot}"/>
    </clipPath>
  </defs>
  <g clip-path="url(#clip)">
    <!-- Pink background -->
    <rect width="${size}" height="${size}" fill="#FF14B1"/>

    <!-- Person silhouette: head -->
    <circle cx="${cx}" cy="${headCy}" r="${headR}" fill="white"/>

    <!-- Person silhouette: shoulders arc (clipped at bodyBot) -->
    <g clip-path="url(#body-clip)">
      <circle cx="${arcCx}" cy="${arcCy.toFixed(2)}" r="${bodyR}" fill="white"/>
    </g>

    <!-- Checkmark badge: dark circle -->
    <circle cx="${badgeCx}" cy="${badgeCy}" r="${badgeR}" fill="#030712"/>

    <!-- Tick mark -->
    <polyline
      points="${tx1.toFixed(1)},${ty1.toFixed(1)} ${tx2.toFixed(1)},${ty2.toFixed(1)} ${tx3.toFixed(1)},${ty3.toFixed(1)}"
      fill="none"
      stroke="#FF14B1"
      stroke-width="${(sw * 0.85).toFixed(1)}"
      stroke-linecap="round"
      stroke-linejoin="round"/>
  </g>
</svg>`;
}

const sizes = [16, 32, 48, 96, 128];
const iconDir = join(__dirname, 'public', 'icon');

for (const size of sizes) {
  const svg = buildSvg(size);
  const svgBuf = Buffer.from(svg, 'utf8');
  const pngBuf = await sharp(svgBuf).png().toBuffer();
  const outPath = join(iconDir, `${size}.png`);
  writeFileSync(outPath, pngBuf);
  console.log(`✓ ${size}x${size} → ${outPath}`);
}

console.log('All icons generated.');
