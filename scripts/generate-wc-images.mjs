/**
 * generate-wc-images.mjs
 *
 * Generates distinct World Cup 2026 match cover graphics for every World Cup
 * MDX post in content/growth-mindset/ using SVG + @resvg/resvg-js, and wires
 * `coverImage` + `thumbnailType: "photo"` into each post's frontmatter.
 *
 * Usage:
 *   node scripts/generate-wc-images.mjs
 */

import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import { Resvg } from '@resvg/resvg-js'

const ROOT = process.cwd()
const CONTENT_DIR = path.join(ROOT, 'content', 'growth-mindset')
const OUTPUT_DIR = path.join(ROOT, 'public', 'images', 'posts')

const W = 1200
const H = 675

// Hexagon geometry: flat-top regular hexagon centered at (0, 0), radius R = 185
const HEX_R = 185
function hexPoints(r) {
  const pts = []
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i
    pts.push(`${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`)
  }
  return pts.join(' ')
}

// Helper: 5-pointed star SVG path centered at (cx, cy)
function starPath(cx, cy, outerR, innerR, points = 5, rotDeg = -90) {
  const pts = []
  const step = Math.PI / points
  const start = (rotDeg * Math.PI) / 180
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR
    const a = start + i * step
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

// Flag bounding box: x in [-200, 200], y in [-170, 170] (400 x 340)
// Every flag is centered at (0, 0) so it frames cleanly inside the hexagon clip.
const FLAGS = {
  ARG: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#75AADB"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#FFFFFF"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#75AADB"/>
    <circle cx="0" cy="0" r="38" fill="#F6B40E"/>
    <circle cx="0" cy="0" r="30" fill="#F6B40E" stroke="#C58B00" stroke-width="2"/>
  `,
  ALG: () => `
    <rect x="-200" y="-170" width="200" height="340" fill="#006633"/>
    <rect x="0" y="-170" width="200" height="340" fill="#FFFFFF"/>
    <circle cx="0" cy="0" r="76" fill="#D21034"/>
    <circle cx="20" cy="0" r="61" fill="#FFFFFF"/>
    <rect x="0" y="-61" width="12" height="122" fill="#FFFFFF" opacity="0"/>
    <path d="M 16,-60 A 61,61 0 1,0 16,60 A 74,74 0 1,1 16,-60 Z" fill="#D21034"/>
    <path d="${starPath(26, 0, 26, 10, 5, -18)}" fill="#D21034"/>
  `,
  AUS: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#012169"/>
    <g transform="translate(-100,-85) scale(0.5)">
      <rect x="-200" y="-170" width="400" height="340" fill="#012169"/>
      <path d="M-200,-170 L200,170 M200,-170 L-200,170" stroke="#FFFFFF" stroke-width="56"/>
      <path d="M-200,-170 L200,170 M200,-170 L-200,170" stroke="#C8102E" stroke-width="28"/>
      <path d="M-200,0 H200 M0,-170 V170" stroke="#FFFFFF" stroke-width="76"/>
      <path d="M-200,0 H200 M0,-170 V170" stroke="#C8102E" stroke-width="46"/>
    </g>
    <path d="${starPath(-100, 75, 40, 17, 7, -90)}" fill="#FFFFFF"/>
    <path d="${starPath(85, -85, 18, 8, 7, -90)}" fill="#FFFFFF"/>
    <path d="${starPath(45, -15, 18, 8, 7, -90)}" fill="#FFFFFF"/>
    <path d="${starPath(125, -25, 18, 8, 7, -90)}" fill="#FFFFFF"/>
    <path d="${starPath(85, 85, 18, 8, 7, -90)}" fill="#FFFFFF"/>
    <path d="${starPath(112, 30, 12, 5, 5, -90)}" fill="#FFFFFF"/>
  `,
  BEL: () => `
    <rect x="-200" y="-170" width="133.4" height="340" fill="#111111"/>
    <rect x="-66.6" y="-170" width="133.3" height="340" fill="#FDDA24"/>
    <rect x="66.7" y="-170" width="133.3" height="340" fill="#EF3340"/>
  `,
  BIH: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#002395"/>
    <polygon points="-85,-170 155,-170 155,170" fill="#FECB00"/>
    ${[-3, -2, -1, 0, 1, 2, 3].map(i =>
      `<path d="${starPath(-115 + i * 38, -125 + i * 42, 22, 9, 5, -90)}" fill="#FFFFFF"/>`
    ).join('')}
  `,
  BRA: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#009C3B"/>
    <polygon points="0,-130 165,0 0,130 -165,0" fill="#FFDF00"/>
    <circle cx="0" cy="0" r="70" fill="#002776"/>
    <path d="M-68,8 Q0,-28 68,18" fill="none" stroke="#FFFFFF" stroke-width="14"/>
  `,
  CAN: () => `
    <rect x="-200" y="-170" width="100" height="340" fill="#D80621"/>
    <rect x="-100" y="-170" width="200" height="340" fill="#FFFFFF"/>
    <rect x="100" y="-170" width="100" height="340" fill="#D80621"/>
    <path d="M0,-88 L-16,-50 L-44,-56 L-34,-24 L-70,-30 L-54,-4 L-76,8 L-34,34 L-40,52 L-6,46 L-6,84 L6,84 L6,46 L40,52 L34,34 L76,8 L54,-4 L70,-30 L34,-24 L44,-56 L16,-50 Z" fill="#D80621"/>
  `,
  CPV: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#003893"/>
    <rect x="-200" y="5" width="400" height="72" fill="#FFFFFF"/>
    <rect x="-200" y="29" width="400" height="24" fill="#CF2027"/>
    ${Array.from({ length: 10 }, (_, i) => {
      const a = (i * 36 - 90) * Math.PI / 180
      const cx = -38 + 68 * Math.cos(a)
      const cy = 41 + 68 * Math.sin(a)
      return `<path d="${starPath(cx, cy, 12, 5, 5, -90)}" fill="#F7D116"/>`
    }).join('')}
  `,
  COL: () => `
    <rect x="-200" y="-170" width="400" height="170" fill="#FCD116"/>
    <rect x="-200" y="0" width="400" height="85" fill="#003893"/>
    <rect x="-200" y="85" width="400" height="85" fill="#CE1126"/>
  `,
  CRO: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#FF0000"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#FFFFFF"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#171796"/>
    <g transform="translate(0, 6)">
      <path d="M-42,-48 H42 V20 C42,56 0,74 0,74 C0,74 -42,56 -42,20 Z" fill="#FFFFFF" stroke="#002395" stroke-width="4"/>
      ${[0,1,2,3,4].flatMap(r => [0,1,2,3,4].map(c =>
        (r + c) % 2 === 0 && r < 4
          ? `<rect x="${-38 + c * 15.2}" y="${-44 + r * 16}" width="15.2" height="16" fill="#FF0000"/>`
          : ''
      )).join('')}
      <polygon points="-36,-50 -20,-64 -4,-50 12,-64 28,-50 38,-62 38,-46 -38,-46" fill="#0093DD"/>
    </g>
  `,
  CUW: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#002B7F"/>
    <rect x="-200" y="45" width="400" height="44" fill="#F9E814"/>
    <path d="${starPath(-115, -95, 22, 9, 5, -90)}" fill="#FFFFFF"/>
    <path d="${starPath(-62, -55, 34, 14, 5, -90)}" fill="#FFFFFF"/>
  `,
  CZE: () => `
    <rect x="-200" y="-170" width="400" height="170" fill="#FFFFFF"/>
    <rect x="-200" y="0" width="400" height="170" fill="#D7141A"/>
    <polygon points="-200,-170 25,0 -200,170" fill="#11457E"/>
  `,
  COD: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#007FFF"/>
    <path d="M-230,190 L230,-190" stroke="#F7D618" stroke-width="84"/>
    <path d="M-230,190 L230,-190" stroke="#CE1021" stroke-width="58"/>
    <path d="${starPath(-105, -80, 44, 17, 5, -90)}" fill="#F7D618"/>
  `,
  ECU: () => `
    <rect x="-200" y="-170" width="400" height="170" fill="#FFD100"/>
    <rect x="-200" y="0" width="400" height="85" fill="#034EA2"/>
    <rect x="-200" y="85" width="400" height="85" fill="#ED1C24"/>
    <ellipse cx="0" cy="-4" rx="34" ry="44" fill="#77B5FE" stroke="#8C6239" stroke-width="7"/>
    <path d="M-46,-40 Q0,-68 46,-40" fill="none" stroke="#5C3A21" stroke-width="10"/>
  `,
  EGY: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#CE1126"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#FFFFFF"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#111111"/>
    <path d="M0,-38 L16,-22 L28,-22 L20,16 L12,34 L-12,34 L-20,16 L-28,-22 L-16,-22 Z" fill="#C09300"/>
  `,
  ENG: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#FFFFFF"/>
    <rect x="-200" y="-34" width="400" height="68" fill="#CE1124"/>
    <rect x="-34" y="-170" width="68" height="340" fill="#CE1124"/>
  `,
  FRA: () => `
    <rect x="-200" y="-170" width="133.4" height="340" fill="#002395"/>
    <rect x="-66.6" y="-170" width="133.3" height="340" fill="#FFFFFF"/>
    <rect x="66.7" y="-170" width="133.3" height="340" fill="#ED2939"/>
  `,
  GER: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#111111"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#DD0000"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#FFCE00"/>
  `,
  GHA: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#CE1126"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#FCD116"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#006B3F"/>
    <path d="${starPath(0, 2, 54, 21, 5, -90)}" fill="#111111"/>
  `,
  HAI: () => `
    <rect x="-200" y="-170" width="400" height="170" fill="#00209F"/>
    <rect x="-200" y="0" width="400" height="170" fill="#D21034"/>
    <rect x="-52" y="-38" width="104" height="76" fill="#FFFFFF"/>
    <path d="M0,-26 L18,22 H-18 Z" fill="#007A3D"/>
    <circle cx="0" cy="-18" r="14" fill="#D21034"/>
  `,
  IRN: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#239F40"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#FFFFFF"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#DA0000"/>
    <circle cx="0" cy="0" r="34" fill="none" stroke="#DA0000" stroke-width="8"/>
    <rect x="-4" y="-38" width="8" height="76" fill="#DA0000"/>
  `,
  CIV: () => `
    <rect x="-200" y="-170" width="133.4" height="340" fill="#F77F00"/>
    <rect x="-66.6" y="-170" width="133.3" height="340" fill="#FFFFFF"/>
    <rect x="66.7" y="-170" width="133.3" height="340" fill="#009E60"/>
  `,
  MEX: () => `
    <rect x="-200" y="-170" width="133.4" height="340" fill="#006847"/>
    <rect x="-66.6" y="-170" width="133.3" height="340" fill="#FFFFFF"/>
    <rect x="66.7" y="-170" width="133.3" height="340" fill="#CE1126"/>
    <circle cx="0" cy="2" r="32" fill="#8C5828"/>
    <path d="M-28,16 Q0,44 28,16" fill="none" stroke="#006847" stroke-width="8"/>
  `,
  MAR: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#C1272D"/>
    <path d="M0,-68 L40,56 L-64,-21 L64,-21 L-40,56 Z" fill="none" stroke="#006233" stroke-width="14" stroke-linejoin="miter"/>
  `,
  NED: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#AE1C28"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#FFFFFF"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#21468B"/>
  `,
  NZL: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#012169"/>
    <g transform="translate(-100,-85) scale(0.5)">
      <rect x="-200" y="-170" width="400" height="340" fill="#012169"/>
      <path d="M-200,-170 L200,170 M200,-170 L-200,170" stroke="#FFFFFF" stroke-width="56"/>
      <path d="M-200,-170 L200,170 M200,-170 L-200,170" stroke="#C8102E" stroke-width="28"/>
      <path d="M-200,0 H200 M0,-170 V170" stroke="#FFFFFF" stroke-width="76"/>
      <path d="M-200,0 H200 M0,-170 V170" stroke="#C8102E" stroke-width="46"/>
    </g>
    ${[[85, -85], [40, -10], [128, -22], [85, 85]].map(([x, y]) =>
      `<path d="${starPath(x, y, 22, 9, 5, -90)}" fill="#CC142B" stroke="#FFFFFF" stroke-width="4"/>`
    ).join('')}
  `,
  PAN: () => `
    <rect x="-200" y="-170" width="200" height="170" fill="#FFFFFF"/>
    <rect x="0" y="-170" width="200" height="170" fill="#D21034"/>
    <rect x="-200" y="0" width="200" height="170" fill="#005293"/>
    <rect x="0" y="0" width="200" height="170" fill="#FFFFFF"/>
    <path d="${starPath(-85, -80, 38, 15, 5, -90)}" fill="#005293"/>
    <path d="${starPath(85, 80, 38, 15, 5, -90)}" fill="#D21034"/>
  `,
  PAR: () => `
    <rect x="-200" y="-170" width="400" height="113.3" fill="#D52B1E"/>
    <rect x="-200" y="-56.7" width="400" height="113.4" fill="#FFFFFF"/>
    <rect x="-200" y="56.7" width="400" height="113.3" fill="#0038A8"/>
    <circle cx="0" cy="0" r="36" fill="none" stroke="#006847" stroke-width="7"/>
    <path d="${starPath(0, 0, 18, 7, 5, -90)}" fill="#FCD116"/>
  `,
  POR: () => `
    <rect x="-200" y="-170" width="160" height="340" fill="#006600"/>
    <rect x="-40" y="-170" width="240" height="340" fill="#FF0000"/>
    <circle cx="-40" cy="0" r="56" fill="#FFCC00"/>
    <path d="M-66,-28 H-14 V10 C-14,32 -40,42 -40,42 C-40,42 -66,32 -66,10 Z" fill="#FFFFFF" stroke="#FF0000" stroke-width="8"/>
  `,
  QAT: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#8D1B3D"/>
    <polygon points="-200,-170 -80,-170 -50,-151 -80,-132 -50,-113 -80,-94 -50,-75 -80,-56 -50,-38 -80,-19 -50,0 -80,19 -50,38 -80,56 -50,75 -80,94 -50,113 -80,132 -50,151 -80,170 -200,170" fill="#FFFFFF"/>
  `,
  KSA: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#006C35"/>
    <path d="M-85,-25 H85 M-70,-45 V-5 M-20,-50 V-10 M30,-48 V-12 M70,-42 V-8" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
    <path d="M-90,42 H75 L95,34 L82,50 H-90 Z" fill="#FFFFFF"/>
  `,
  SCO: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#005EB8"/>
    <path d="M-210,-180 L210,180 M210,-180 L-210,180" stroke="#FFFFFF" stroke-width="58"/>
  `,
  SEN: () => `
    <rect x="-200" y="-170" width="133.4" height="340" fill="#00853F"/>
    <rect x="-66.6" y="-170" width="133.3" height="340" fill="#FDEF42"/>
    <rect x="66.7" y="-170" width="133.3" height="340" fill="#E31B23"/>
    <path d="${starPath(0, 0, 44, 17, 5, -90)}" fill="#00853F"/>
  `,
  RSA: () => `
    <rect x="-200" y="-170" width="400" height="170" fill="#E03C31"/>
    <rect x="-200" y="0" width="400" height="170" fill="#001489"/>
    <path d="M-200,-170 L-30,0 L-200,170" fill="none" stroke="#FFFFFF" stroke-width="96"/>
    <path d="M-30,0 H200" stroke="#FFFFFF" stroke-width="96"/>
    <path d="M-200,-170 L-30,0 L-200,170" fill="none" stroke="#007749" stroke-width="64"/>
    <path d="M-30,0 H200" stroke="#007749" stroke-width="64"/>
    <polygon points="-200,-125 -75,0 -200,125" fill="#FFB81C"/>
    <polygon points="-200,-96 -104,0 -200,96" fill="#111111"/>
  `,
  KOR: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#FFFFFF"/>
    <g transform="rotate(-35)">
      <path d="M-64,0 A64,64 0 0,1 64,0 A32,32 0 0,1 0,0 A32,32 0 0,0 -64,0 Z" fill="#CD2E3A"/>
      <path d="M64,0 A64,64 0 0,1 -64,0 A32,32 0 0,1 0,0 A32,32 0 0,0 64,0 Z" fill="#0047A0"/>
    </g>
    <g stroke="#111111" stroke-width="10">
      <path d="M-125,-65 L-90,-105 M-112,-53 L-77,-93 M-99,-41 L-64,-81"/>
      <path d="M90,105 L125,65 M77,93 L112,53 M64,81 L99,41"/>
      <path d="M90,-105 L125,-65 M77,-93 L112,-53"/>
      <path d="M-125,65 L-90,105 M-112,53 L-77,93"/>
    </g>
  `,
  ESP: () => `
    <rect x="-200" y="-170" width="400" height="85" fill="#AA151B"/>
    <rect x="-200" y="-85" width="400" height="170" fill="#F1BF00"/>
    <rect x="-200" y="85" width="400" height="85" fill="#AA151B"/>
    <g transform="translate(-52, 0)">
      <rect x="-28" y="-34" width="56" height="68" rx="14" fill="#AA151B" stroke="#C59200" stroke-width="5"/>
      <rect x="-12" y="-18" width="24" height="36" rx="8" fill="#F1BF00"/>
    </g>
  `,
  SWE: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#006AA7"/>
    <rect x="-200" y="-32" width="400" height="64" fill="#FECC02"/>
    <rect x="-68" y="-170" width="64" height="340" fill="#FECC02"/>
  `,
  SUI: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#FF0000"/>
    <rect x="-32" y="-96" width="64" height="192" fill="#FFFFFF"/>
    <rect x="-96" y="-32" width="192" height="64" fill="#FFFFFF"/>
  `,
  TUR: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#E30A17"/>
    <circle cx="-25" cy="0" r="68" fill="#FFFFFF"/>
    <circle cx="-8" cy="0" r="54" fill="#E30A17"/>
    <path d="${starPath(54, 0, 30, 11, 5, -18)}" fill="#FFFFFF"/>
  `,
  URU: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#FFFFFF"/>
    ${[1, 3, 5, 7].map(i =>
      `<rect x="-200" y="${-170 + i * 37.8}" width="400" height="37.8" fill="#0038A8"/>`
    ).join('')}
    <rect x="-200" y="-170" width="180" height="188.9" fill="#FFFFFF"/>
    <circle cx="-110" cy="-76" r="42" fill="#FCD116"/>
  `,
  USA: () => `
    <rect x="-200" y="-170" width="400" height="340" fill="#FFFFFF"/>
    ${[0, 2, 4, 6, 8, 10, 12].map(i =>
      `<rect x="-200" y="${-170 + i * 26.15}" width="400" height="26.15" fill="#B22234"/>`
    ).join('')}
    <rect x="-200" y="-170" width="175" height="183" fill="#3C3B6E"/>
    ${[0,1,2,3].flatMap(r => [0,1,2,3,4].map(c =>
      `<circle cx="${-172 + c * 32}" cy="${-142 + r * 36}" r="6" fill="#FFFFFF"/>`
    )).join('')}
  `,
}

// 8 distinct World Cup 2026 visual varieties (color palettes & blob compositions)
const VARIETIES = [
  {
    name: 'classic-worldcup',
    bg: '#F3EFE6',
    topLeftA: '#FF6B1A',
    topLeftB: '#E03C31',
    topLeftC: '#FBBF24',
    topRightA: '#009E54',
    topRightB: '#A3E635',
    midBand: '#1652D8',
    midBandShadow: '#0F3EA8',
    bottomLeft: '#1652D8',
    vsColor: '#FFFFFF',
    codeColor: '#14233C',
    vsTagColor: '#16A34A',
    blobShift: 0,
  },
  {
    name: 'sunset-pitch',
    bg: '#F7F3EA',
    topLeftA: '#F43F5E',
    topLeftB: '#FB923C',
    topLeftC: '#FDE047',
    topRightA: '#0D9488',
    topRightB: '#34D399',
    midBand: '#1E3A8A',
    midBandShadow: '#172554',
    bottomLeft: '#2563EB',
    vsColor: '#FFFFFF',
    codeColor: '#1E293B',
    vsTagColor: '#0D9488',
    blobShift: 28,
  },
  {
    name: 'emerald-arena',
    bg: '#F1F5EE',
    topLeftA: '#059669',
    topLeftB: '#84CC16',
    topLeftC: '#FACC15',
    topRightA: '#EA580C',
    topRightB: '#F97316',
    midBand: '#0F766E',
    midBandShadow: '#115E59',
    bottomLeft: '#1D4ED8',
    vsColor: '#FFFFFF',
    codeColor: '#0F172A',
    vsTagColor: '#EA580C',
    blobShift: -24,
  },
  {
    name: 'royal-knockout',
    bg: '#F4F1F8',
    topLeftA: '#7C3AED',
    topLeftB: '#EC4899',
    topLeftC: '#F59E0B',
    topRightA: '#0284C7',
    topRightB: '#22D3EE',
    midBand: '#1D4ED8',
    midBandShadow: '#1E40AF',
    bottomLeft: '#4338CA',
    vsColor: '#FFFFFF',
    codeColor: '#1E1B4B',
    vsTagColor: '#7C3AED',
    blobShift: 40,
  },
  {
    name: 'samba-gold',
    bg: '#FBF7EC',
    topLeftA: '#F59E0B',
    topLeftB: '#EF4444',
    topLeftC: '#FDE047',
    topRightA: '#16A34A',
    topRightB: '#4ADE80',
    midBand: '#1E40AF',
    midBandShadow: '#1E3A8A',
    bottomLeft: '#15803D',
    vsColor: '#FFFFFF',
    codeColor: '#14233C',
    vsTagColor: '#D97706',
    blobShift: -36,
  },
  {
    name: 'atlantic-clash',
    bg: '#EEF4F8',
    topLeftA: '#0284C7',
    topLeftB: '#38BDF8',
    topLeftC: '#FBBF24',
    topRightA: '#E11D48',
    topRightB: '#FB7185',
    midBand: '#0F172A',
    midBandShadow: '#020617',
    bottomLeft: '#0369A1',
    vsColor: '#FFFFFF',
    codeColor: '#0F172A',
    vsTagColor: '#E11D48',
    blobShift: 18,
  },
  {
    name: 'crimson-derby',
    bg: '#F8F2EF',
    topLeftA: '#DC2626',
    topLeftB: '#F97316',
    topLeftC: '#FBBF24',
    topRightA: '#2563EB',
    topRightB: '#60A5FA',
    midBand: '#991B1B',
    midBandShadow: '#7F1D1D',
    bottomLeft: '#1D4ED8',
    vsColor: '#FFFFFF',
    codeColor: '#1F2937',
    vsTagColor: '#DC2626',
    blobShift: -18,
  },
  {
    name: 'tropical-kickoff',
    bg: '#F2F6F0',
    topLeftA: '#10B981',
    topLeftB: '#06B6D4',
    topLeftC: '#FACC15',
    topRightA: '#F97316',
    topRightB: '#EF4444',
    midBand: '#0369A1',
    midBandShadow: '#075985',
    bottomLeft: '#047857',
    vsColor: '#FFFFFF',
    codeColor: '#0F172A',
    vsTagColor: '#0284C7',
    blobShift: 32,
  },
]

const MATCHES = [
  { file: 'wc2026-argentina-vs-algeria-june-16.mdx', code1: 'ARG', code2: 'ALG', name1: 'Argentina', name2: 'Algeria' },
  { file: 'wc2026-argentina-vs-cape-verde-july-03.mdx', code1: 'ARG', code2: 'CPV', name1: 'Argentina', name2: 'Cape Verde' },
  { file: 'wc2026-argentina-vs-egypt-july-07.mdx', code1: 'ARG', code2: 'EGY', name1: 'Argentina', name2: 'Egypt' },
  { file: 'wc2026-belgium-vs-iran-june-21.mdx', code1: 'BEL', code2: 'IRN', name1: 'Belgium', name2: 'Iran' },
  { file: 'wc2026-brazil-vs-haiti-june-19.mdx', code1: 'BRA', code2: 'HAI', name1: 'Brazil', name2: 'Haiti' },
  { file: 'wc2026-canada-vs-qatar-june-18.mdx', code1: 'CAN', code2: 'QAT', name1: 'Canada', name2: 'Qatar' },
  { file: 'wc2026-colombia-vs-ghana-july-04.mdx', code1: 'COL', code2: 'GHA', name1: 'Colombia', name2: 'Ghana' },
  { file: 'wc2026-czechia-vs-south-africa-june-18.mdx', code1: 'CZE', code2: 'RSA', name1: 'Czechia', name2: 'South Africa' },
  { file: 'wc2026-ecuador-vs-curacao-june-20.mdx', code1: 'ECU', code2: 'CUW', name1: 'Ecuador', name2: 'Curaçao' },
  { file: 'wc2026-england-vs-croatia-june-17.mdx', code1: 'ENG', code2: 'CRO', name1: 'England', name2: 'Croatia' },
  { file: 'wc2026-england-vs-ghana-june-23.mdx', code1: 'ENG', code2: 'GHA', name1: 'England', name2: 'Ghana' },
  { file: 'wc2026-france-vs-senegal-june-16.mdx', code1: 'FRA', code2: 'SEN', name1: 'France', name2: 'Senegal' },
  { file: 'wc2026-germany-vs-ivory-coast-june-20.mdx', code1: 'GER', code2: 'CIV', name1: 'Germany', name2: 'Ivory Coast' },
  { file: 'wc2026-ghana-vs-panama-june-17.mdx', code1: 'GHA', code2: 'PAN', name1: 'Ghana', name2: 'Panama' },
  { file: 'wc2026-mexico-vs-south-korea-june-18.mdx', code1: 'MEX', code2: 'KOR', name1: 'Mexico', name2: 'South Korea' },
  { file: 'wc2026-netherlands-vs-sweden-june-20.mdx', code1: 'NED', code2: 'SWE', name1: 'Netherlands', name2: 'Sweden' },
  { file: 'wc2026-new-zealand-vs-egypt-june-21.mdx', code1: 'NZL', code2: 'EGY', name1: 'New Zealand', name2: 'Egypt' },
  { file: 'wc2026-portugal-vs-dr-congo-june-17.mdx', code1: 'POR', code2: 'COD', name1: 'Portugal', name2: 'DR Congo' },
  { file: 'wc2026-scotland-vs-morocco-june-19.mdx', code1: 'SCO', code2: 'MAR', name1: 'Scotland', name2: 'Morocco' },
  { file: 'wc2026-spain-vs-portugal-july-06.mdx', code1: 'ESP', code2: 'POR', name1: 'Spain', name2: 'Portugal' },
  { file: 'wc2026-spain-vs-saudi-arabia-june-21.mdx', code1: 'ESP', code2: 'KSA', name1: 'Spain', name2: 'Saudi Arabia' },
  { file: 'wc2026-switzerland-vs-bosnia-june-18.mdx', code1: 'SUI', code2: 'BIH', name1: 'Switzerland', name2: 'Bosnia and Herzegovina' },
  { file: 'wc2026-turkey-vs-paraguay-june-19.mdx', code1: 'TUR', code2: 'PAR', name1: 'Türkiye', name2: 'Paraguay' },
  { file: 'wc2026-uruguay-vs-cape-verde-june-21.mdx', code1: 'URU', code2: 'CPV', name1: 'Uruguay', name2: 'Cape Verde' },
  { file: 'wc2026-usa-vs-australia-june-19.mdx', code1: 'USA', code2: 'AUS', name1: 'USA', name2: 'Australia' },
  { file: 'world-cup-2026-ghana-vs-croatia-june27.mdx', code1: 'GHA', code2: 'CRO', name1: 'Ghana', name2: 'Croatia' },
]

function buildMatchSvg(match, index) {
  // Colombia vs Ghana gets the classic palette (index 0), others cycle through all 8 varieties
  const v = match.code1 === 'COL' && match.code2 === 'GHA'
    ? VARIETIES[0]
    : VARIETIES[(index + 1) % VARIETIES.length]

  const s = v.blobShift
  const flag1 = FLAGS[match.code1]()
  const flag2 = FLAGS[match.code2]()

  const outerHex = hexPoints(HEX_R + 14)
  const midHex = hexPoints(HEX_R + 7)
  const innerHex = hexPoints(HEX_R)

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <clipPath id="hex-clip">
      <polygon points="${innerHex}"/>
    </clipPath>
    <filter id="soft-shadow" x="-15%" y="-15%" width="130%" height="130%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000000" flood-opacity="0.22"/>
    </filter>
  </defs>

  <!-- Cream base -->
  <rect width="${W}" height="${H}" fill="${v.bg}"/>

  <!-- Top-left organic blobs -->
  <circle cx="${70 + s}" cy="${80}" r="240" fill="${v.topLeftA}"/>
  <circle cx="${330 + s}" cy="${20}" r="210" fill="${v.topLeftB}" opacity="0.92"/>
  <ellipse cx="${180 + s}" cy="${245}" rx="125" ry="48" fill="${v.topLeftC}" opacity="0.55"/>

  <!-- Top-right & bottom-right organic blobs -->
  <circle cx="${1080 - s}" cy="${60}" r="235" fill="${v.topRightA}"/>
  <circle cx="${1150 - s}" cy="${390}" r="230" fill="${v.topRightB}" opacity="0.72"/>
  <ellipse cx="${1015 - s}" cy="${215}" rx="170" ry="62" fill="${v.topRightB}" opacity="0.45"/>

  <!-- Subtle diagonal pill shadow under center banner -->
  <rect x="-40" y="278" width="1290" height="218" rx="70" transform="rotate(-1.8 600 387)" fill="${v.midBandShadow}" opacity="0.45"/>
  <!-- Center horizontal pill banner -->
  <rect x="-40" y="252" width="1290" height="222" rx="68" transform="rotate(-1.5 600 363)" fill="${v.midBand}"/>

  <!-- Bottom-left REP YOUR SIDE curved blob -->
  <ellipse cx="${265 + s * 0.5}" cy="645" rx="515" ry="152" fill="${v.bottomLeft}" stroke="#1E40AF" stroke-width="3" opacity="0.98"/>

  <!-- Top-center 2026 black badge -->
  <rect x="285" y="24" width="630" height="156" rx="34" fill="#141414" filter="url(#soft-shadow)"/>
  <text x="415" y="138" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-weight="900" font-size="112" fill="#FFFFFF" text-anchor="middle" letter-spacing="-2">20</text>
  <text x="785" y="138" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-weight="900" font-size="112" fill="#FFFFFF" text-anchor="middle" letter-spacing="-2">26</text>

  <!-- Soccer ball between 20 and 26 -->
  <g transform="translate(600, 98)">
    <circle cx="0" cy="0" r="46" fill="#FFFFFF"/>
    <path d="${starPath(0, 0, 17, 7, 5, -90)}" fill="#1652D8"/>
    <circle cx="0" cy="-36" r="8" fill="#1652D8"/>
    <circle cx="34" cy="-11" r="8" fill="#1652D8"/>
    <circle cx="21" cy="29" r="8" fill="#1652D8"/>
    <circle cx="-21" cy="29" r="8" fill="#1652D8"/>
    <circle cx="-34" cy="-11" r="8" fill="#1652D8"/>
  </g>

  <!-- Left Team Hexagon Flag -->
  <g transform="translate(310, 336)" filter="url(#soft-shadow)">
    <polygon points="${outerHex}" fill="#9E7B2F" stroke="#7A5C1E" stroke-width="2"/>
    <polygon points="${midHex}" fill="#F3DC8E" stroke="#C5A253" stroke-width="3"/>
    <g clip-path="url(#hex-clip)">
      ${flag1}
    </g>
    <polygon points="${innerHex}" fill="none" stroke="#9E7B2F" stroke-width="3"/>
  </g>

  <!-- Center VS -->
  <text x="600" y="370" font-family="Arial Black, Impact, Segoe UI, sans-serif" font-weight="900" font-size="82" fill="${v.vsColor}" text-anchor="middle" filter="url(#soft-shadow)">VS</text>

  <!-- Right Team Hexagon Flag -->
  <g transform="translate(890, 336)" filter="url(#soft-shadow)">
    <polygon points="${outerHex}" fill="#9E7B2F" stroke="#7A5C1E" stroke-width="2"/>
    <polygon points="${midHex}" fill="#F3DC8E" stroke="#C5A253" stroke-width="3"/>
    <g clip-path="url(#hex-clip)">
      ${flag2}
    </g>
    <polygon points="${innerHex}" fill="none" stroke="#9E7B2F" stroke-width="3"/>
  </g>

  <!-- Bottom-left REP YOUR SIDE / SELECCIÓN -->
  <text x="556" y="614" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="22" fill="#FFFFFF" text-anchor="middle" letter-spacing="5">REP YOUR SIDE</text>
  <text x="556" y="644" font-family="Arial, sans-serif" font-weight="800" font-size="16" fill="#FFFFFF" text-anchor="middle" letter-spacing="4" opacity="0.95">/ SELECCIÓN</text>

  <!-- Bottom-right Matchup Code -->
  <text x="1152" y="630" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="40" text-anchor="end">
    <tspan fill="${v.codeColor}">${match.code1} </tspan>
    <tspan fill="${v.vsTagColor}" font-size="28">vs</tspan>
    <tspan fill="${v.codeColor}"> ${match.code2}</tspan>
  </text>
</svg>`
}

function updateMdxFrontmatter(filePath, imagePublicPath, altText) {
  const raw = fs.readFileSync(filePath, 'utf-8')
  const parsed = matter(raw)
  parsed.data.coverImage = imagePublicPath
  parsed.data.thumbnailType = 'photo'
  if (!parsed.data.imageAlt) {
    parsed.data.imageAlt = altText
  }
  const updated = matter.stringify(parsed.content, parsed.data)
  fs.writeFileSync(filePath, updated, 'utf-8')
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })

  let count = 0
  for (let i = 0; i < MATCHES.length; i++) {
    const match = MATCHES[i]
    const slug = match.file.replace(/\.mdx$/, '')
    const outFile = `${slug}.png`
    const outPath = path.join(OUTPUT_DIR, outFile)
    const publicPath = `/images/posts/${outFile}`

    const svg = buildMatchSvg(match, i)
    const resvg = new Resvg(svg, {
      fitTo: { mode: 'width', value: W },
      font: { loadSystemFonts: true, defaultFontFamily: 'Arial' },
    })
    const png = resvg.render().asPng()
    fs.writeFileSync(outPath, png)

    const mdxPath = path.join(CONTENT_DIR, match.file)
    if (!fs.existsSync(mdxPath)) {
      throw new Error(`Missing MDX file: ${mdxPath}`)
    }
    updateMdxFrontmatter(
      mdxPath,
      publicPath,
      `${match.name1} vs ${match.name2} — World Cup 2026 match graphic (${match.code1} vs ${match.code2})`
    )
    count++
    console.log(`✓ [${count}/${MATCHES.length}] ${outFile} (${match.code1} vs ${match.code2})`)
  }

  console.log(`\nGenerated ${count} World Cup 2026 match images and updated all MDX frontmatters.`)
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
