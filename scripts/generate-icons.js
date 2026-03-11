/**
 * Icon Generator Script
 * Run: node scripts/generate-icons.js
 *
 * Requires: npm install -D sharp
 *
 * This script generates all required PWA icon sizes from the SVG source.
 * For production, use a service like realfavicongenerator.net or run this script.
 */

// Since we can't run sharp in this environment, here's the script for reference:
//
// import sharp from 'sharp'
// import { readFileSync } from 'fs'
//
// const svg = readFileSync('public/icons/favicon.svg')
// const sizes = [72, 96, 128, 192, 512]
// for (const size of sizes) {
//   await sharp(svg).resize(size, size).png().toFile(`public/icons/icon-${size}.png`)
//   console.log(`Generated icon-${size}.png`)
// }
// await sharp(svg).resize(180, 180).png().toFile('public/icons/apple-touch-icon.png')
// await sharp(svg).resize(32, 32).png().toFile('public/icons/favicon-32.png')
// console.log('All icons generated!')

console.log('Icon generation script. Install sharp and uncomment the code above.')
console.log('Alternatively, use https://realfavicongenerator.net with public/icons/favicon.svg')
