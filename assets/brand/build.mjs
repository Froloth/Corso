// Generates the canonical Corso and Corso Hub brand marks and lockup SVGs.
//
//   node assets/brand/build.mjs
//
// Marks are single-line stroked paths on a 700x700 viewBox (stroke-width 50,
// round caps and joins, centered to a 527-unit ink footprint). Lockups outline
// Plus Jakarta Sans SemiBold to SVG paths so every file is self-contained.

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadSync } from "opentype.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const marksDir = path.join(root, "marks");
const lockupsDir = path.join(root, "lockups");
const fontPath = path.join(root, "fonts", "PlusJakartaSans-SemiBold.ttf");

const VIEWBOX = 700;
const STROKE = 50;
const FOOTPRINT = 527;

// Lockup proportions relative to the original website header (24px box, 12px gap, 18px text):
// - marks are 15% larger against text
// - ink-to-text gap is 20% tighter
// - butterfly is undersized by 6% in lockups so Corso, Corso Hub, and Hub read as one family
const MARK_SCALE = 1.15;
const GAP_SCALE = 0.8;
const BUTTERFLY_LOCKUP_SCALE = 0.94;

// Lockup coordinate system: flower ink spans 140 units with a 2-unit margin on all sides (height 144).
const LOCKUP_INK = 140;
const LOCKUP_PAD = 2;
const LOCKUP_HEIGHT = LOCKUP_INK + LOCKUP_PAD * 2;

const MARK_COLORS = [
  { name: "white", hex: "#FFFFFF" },
  { name: "black", hex: "#000000" },
  { name: "green", hex: "#20744A" },
];

const LOCKUP_COLORS = [
  { name: "white", hex: "#FFFFFF" },
  { name: "black", hex: "#000000" },
];

// Corso lane mark: an open C (r 238) around a half arc (r 128), centered in 700x700.
const CORSO_MARK_PATH =
  "M532.32 197.02C500.92 159.6 458.78 132.75 411.6 120.11C364.42 107.47 314.5 109.65 268.6 126.35C222.7 143.06 183.06 173.48 155.04 213.49C127.03 253.5 112 301.16 112 350C112 398.84 127.03 446.5 155.04 486.51C183.06 526.52 222.7 556.94 268.6 573.65C314.5 590.35 364.42 592.53 411.6 579.89C458.78 567.25 500.92 540.4 532.32 502.98M350 222C316.05 222 283.49 235.49 259.49 259.49C235.49 283.49 222 316.05 222 350C222 383.95 235.49 416.51 259.49 440.51C283.49 464.51 316.05 478 350 478";

// Corso Hub mark: the Corso C around a small closed circle (a hub), centered in 700x700.
const CORSO_HUB_MARK_PATH =
  "M532.32 197.02C500.92 159.6 458.78 132.75 411.6 120.11C364.42 107.47 314.5 109.65 268.6 126.35C222.7 143.06 183.06 173.48 155.04 213.49C127.03 253.5 112 301.16 112 350C112 398.84 127.03 446.5 155.04 486.51C183.06 526.52 222.7 556.94 268.6 573.65C314.5 590.35 364.42 592.53 411.6 579.89C458.78 567.25 500.92 540.4 532.32 502.98M442 350C442 299.19 400.81 258 350 258C299.19 258 258 299.19 258 350C258 400.81 299.19 442 350 442C400.81 442 442 400.81 442 350Z";

const round = (value) => Number(value.toFixed(2));

function transformPath(d, scale, offsetX, offsetY) {
  let index = 0;
  return d.replace(/-?\d+(?:\.\d+)?/g, (token) => {
    const value = Number.parseFloat(token);
    const out = index % 2 === 0 ? offsetX + value * scale : offsetY + value * scale;
    index += 1;
    return String(round(out));
  });
}

function renderMarkSvg(d, color) {
  return [
    `<svg width="${VIEWBOX}" height="${VIEWBOX}" viewBox="0 0 ${VIEWBOX} ${VIEWBOX}" fill="none" xmlns="http://www.w3.org/2000/svg">`,
    `  <path d="${d}" stroke="${color}" stroke-width="${STROKE}" stroke-linecap="round" stroke-linejoin="round" />`,
    "</svg>",
    "",
  ].join("\n");
}

function renderLockupSvg({ font, markPath, markFactor, label, color }) {
  const emptyShare = (VIEWBOX - FOOTPRINT) / 2 / VIEWBOX;
  const headerBoxEm = (24 / 18) * MARK_SCALE;
  const flowerInkEm = headerBoxEm * (FOOTPRINT / VIEWBOX);
  const visibleGapEm = GAP_SCALE * (12 / 18 + (24 / 18) * emptyShare);

  const fontSize = LOCKUP_INK / flowerInkEm;
  const markCenter = LOCKUP_PAD + LOCKUP_INK / 2;
  const unitScale = (LOCKUP_INK / FOOTPRINT) * markFactor;
  const markOffset = markCenter - (VIEWBOX / 2) * unitScale;
  const bakedMark = transformPath(markPath, unitScale, markOffset, markOffset);
  const strokeWidth = round(STROKE * unitScale);

  // Baseline matches CSS display:flex; align-items:center; line-height:1 for Plus Jakarta Sans.
  const ascender = (font.ascender / font.unitsPerEm) * fontSize;
  const descender = (font.descender / font.unitsPerEm) * fontSize;
  const halfLeading = (fontSize - (ascender - descender)) / 2;
  const baselineY = markCenter - fontSize / 2 + halfLeading + ascender;

  const textOriginX = LOCKUP_PAD + LOCKUP_INK + visibleGapEm * fontSize;
  const textPath = font.getPath(label, textOriginX, baselineY, fontSize);
  const bounds = textPath.getBoundingBox();
  const width = Math.ceil(bounds.x2 + LOCKUP_PAD);

  return [
    `<svg width="${width}" height="${LOCKUP_HEIGHT}" viewBox="0 0 ${width} ${LOCKUP_HEIGHT}" fill="none" xmlns="http://www.w3.org/2000/svg">`,
    `  <path d="${bakedMark}" stroke="${color}" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`,
    `  <path d="${textPath.toPathData(2)}" fill="${color}" />`,
    "</svg>",
    "",
  ].join("\n");
}

function build() {
  mkdirSync(marksDir, { recursive: true });
  mkdirSync(lockupsDir, { recursive: true });

  const font = loadSync(fontPath);

  const marks = [
    { slug: "corso", d: CORSO_MARK_PATH },
    { slug: "corso-hub", d: CORSO_HUB_MARK_PATH },
  ];

  for (const mark of marks) {
    for (const color of MARK_COLORS) {
      const file = path.join(marksDir, `${mark.slug}-${color.name}.svg`);
      writeFileSync(file, renderMarkSvg(mark.d, color.hex));
    }
  }

  const lockups = [
    {
      slug: "corso",
      markPath: CORSO_MARK_PATH,
      markFactor: BUTTERFLY_LOCKUP_SCALE,
      label: "Corso",
    },
    { slug: "corso-hub", markPath: CORSO_HUB_MARK_PATH, markFactor: 1, label: "Corso Hub" },
    { slug: "hub", markPath: CORSO_HUB_MARK_PATH, markFactor: 1, label: "Hub" },
  ];

  for (const lockup of lockups) {
    for (const color of LOCKUP_COLORS) {
      const file = path.join(lockupsDir, `${lockup.slug}-${color.name}.svg`);
      writeFileSync(file, renderLockupSvg({ font, ...lockup, color: color.hex }));
    }
  }
}

build();
