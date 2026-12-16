const sharp = require('sharp');
const path = require('path');

const srcFile = path.join(__dirname, '../assets/images/logo-source.png');
const outDir = path.join(__dirname, '../assets/images');

const BG_COLOR = '#0B0F1A';

async function generate() {
  try {
    const logoBuffer = await sharp(srcFile).resize(700, 700, { fit: 'inside' }).toBuffer();

    // Splash Icon: Transparent background, 1024x1024, with a subtle glow behind the logo
    const svgGlow = Buffer.from(`
      <svg width="1024" height="1024" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#00D1FF" stop-opacity="0.4" />
            <stop offset="60%" stop-color="#00D1FF" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="1024" height="1024" fill="url(#glow)" />
      </svg>
    `);

    await sharp(svgGlow)
      .composite([{ input: logoBuffer, gravity: 'center' }])
      .png()
      .toFile(path.join(outDir, 'splash-icon.png'));

    console.log('🎉 Splash icon updated with glow (transparent bg)!');
  } catch (error) {
    console.error('❌ Error generating assets:', error);
  }
}

generate();
