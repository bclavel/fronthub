/**
 * Favicon generation script
 * Generates favicons in multiple formats from Tailwind primary color
 * Run with: pnpm run generate:favicons
 */

import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

/**
 * Convert HSL to RGB
 * HSL values: h (0-360), s (0-100), l (0-100)
 * Returns RGB values: r, g, b (0-255)
 */
function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  s /= 100;
  l /= 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0, g = 0, b = 0;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else if (h >= 300 && h < 360) {
    r = c; g = 0; b = x;
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

/**
 * Create SVG favicon with text "FH" (FrontHub)
 */
function createSvgFavicon(color: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="180" height="180" viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="180" fill="${color}" rx="20"/>
  <text x="90" y="135" font-family="Arial, sans-serif" font-size="80" font-weight="bold" fill="white" text-anchor="middle">FH</text>
</svg>`;
}

/**
 * Main function to generate all favicon formats
 */
async function generateFavicons() {
  try {
    console.log('🎨 Starting favicon generation...');

    // Tailwind primary color from globals.css
    // --primary: 222.2 47.4% 11.2% (HSL format)
    const primaryHSL = { h: 222.2, s: 47.4, l: 11.2 };
    const primaryRGB = hslToRgb(primaryHSL.h, primaryHSL.s, primaryHSL.l);
    const primaryColor = `rgb(${primaryRGB.r}, ${primaryRGB.g}, ${primaryRGB.b})`;

    console.log(`📐 Primary color: HSL(${primaryHSL.h}, ${primaryHSL.s}%, ${primaryHSL.l}%)`);
    console.log(`📐 RGB equivalent: ${primaryColor}`);

    // Create public directory if it doesn't exist
    const publicDir = path.join(process.cwd(), 'public');
    if (!fs.existsSync(publicDir)) {
      fs.mkdirSync(publicDir, { recursive: true });
    }

    // Create SVG content
    const svgContent = createSvgFavicon(primaryColor);
    const svgBuffer = Buffer.from(svgContent);

    // 1. Generate favicon.svg (vector format)
    const svgPath = path.join(publicDir, 'favicon.svg');
    fs.writeFileSync(svgPath, svgContent);
    console.log('✅ Generated favicon.svg');

    // 2. Generate favicon-16x16.png
    await sharp(svgBuffer)
      .resize(16, 16)
      .png()
      .toFile(path.join(publicDir, 'favicon-16x16.png'));
    console.log('✅ Generated favicon-16x16.png');

    // 3. Generate favicon-32x32.png
    await sharp(svgBuffer)
      .resize(32, 32)
      .png()
      .toFile(path.join(publicDir, 'favicon-32x32.png'));
    console.log('✅ Generated favicon-32x32.png');

    // 4. Generate apple-touch-icon.png (180x180)
    await sharp(svgBuffer)
      .resize(180, 180)
      .png()
      .toFile(path.join(publicDir, 'apple-touch-icon.png'));
    console.log('✅ Generated apple-touch-icon.png');

    // 5. Generate favicon.ico (combined 16x16 and 32x32)
    // For .ico, we'll use the 32x32 PNG as the primary icon
    await sharp(svgBuffer)
      .resize(32, 32)
      .png()
      .toFile(path.join(publicDir, 'favicon.ico'));
    console.log('✅ Generated favicon.ico (32x32)');

    console.log('🎉 Favicon generation complete!');
    console.log(`📁 Files saved to: ${publicDir}`);
  } catch (error) {
    console.error('❌ Error generating favicons:', error);
    process.exit(1);
  }
}

// Run the script
generateFavicons();
