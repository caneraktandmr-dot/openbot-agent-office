#!/usr/bin/env node
// Copies the Low Poly Office & Tech Pack props from a local folder into
// ~/.agent-office/premium/models/extras and writes the manifest the scene reads.
// The pack is free for personal and commercial use, but its files may not be
// redistributed, so the GLBs stay on this computer and are never committed.
//   node install_extras.mjs [folder with the pack's GLB files]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PREMIUM_DIR = process.env.AGENT_OFFICE_PREMIUM_DIR || path.join(os.homedir(), '.agent-office', 'premium');
const OUT = path.join(PREMIUM_DIR, 'models', 'extras');
const SRC = process.argv[2] || path.join(
  os.homedir(), 'Downloads', 'itch-arsiv', 'assets',
  'LowPolyOfficeTechPack_v1.0', 'LowPolyOfficeTechPack_v1.0', 'GLB',
);

if (!fs.existsSync(SRC) || !fs.statSync(SRC).isDirectory()) {
  console.error(`Pack folder not found: ${SRC}`);
  console.error('Pass the folder that holds the GLB files: node install_extras.mjs "C:/path/to/GLB"');
  process.exit(1);
}

const files = fs.readdirSync(SRC).filter((f) => f.toLowerCase().endsWith('.glb'));
if (!files.length) {
  console.error(`No .glb files in ${SRC}`);
  process.exit(1);
}

fs.mkdirSync(OUT, { recursive: true });
const names = [];
for (const file of files) {
  fs.copyFileSync(path.join(SRC, file), path.join(OUT, file));
  names.push(path.basename(file, path.extname(file)));
}
names.sort();
fs.writeFileSync(path.join(OUT, 'manifest.json'), `${JSON.stringify(names, null, 2)}\n`);
console.log(`Copied ${names.length} props to ${OUT}`);
console.log(`Manifest: ${path.join(OUT, 'manifest.json')}`);
