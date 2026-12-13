#!/usr/bin/env node
// Rebuilds office characters in place from the CC0 Quaternius bodies already on this machine.
// Boss and security drop the ranger armor and wear the same clothed body as everyone else.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const OUT = path.join(process.env.AGENT_OFFICE_PREMIUM_DIR || path.join(os.homedir(), '.agent-office', 'premium'), 'models');
const OUTFITS = 'C:/Users/caner/OpenBot/Shared/3d-assets/quaternius_outfits/Modular Character Outfits - Fantasy[Standard]/Exports/glTF (Godot-Unreal)/Outfits';
const ALIAS = {
  pelvis: 'Pelvis', Head: 'head',
  upperarm_l: 'UpperArm_L', upperarm_r: 'UpperArm_R',
  hand_l: 'Hand_L', hand_r: 'Hand_R',
  thigh_l: 'Thigh_L', thigh_r: 'Thigh_R',
  foot_l: 'Foot_L', foot_r: 'Foot_R',
};

const LOOKS = {
  Boss_Female_01: { cloth: [0.10, 0.12, 0.18], pants: [0.07, 0.08, 0.10], hair: [0.15, 0.12, 0.10], skin: [0.86, 0.70, 0.56] },
  Boss_Male_01: { cloth: [0.08, 0.09, 0.13], pants: [0.06, 0.07, 0.09], hair: [0.22, 0.18, 0.14], skin: [0.85, 0.69, 0.55] },
  Business_Female_01: { cloth: [0.18, 0.24, 0.40], pants: [0.10, 0.11, 0.14], hair: [0.22, 0.14, 0.09], skin: [0.88, 0.72, 0.58] },
  Business_Female_02: { cloth: [0.16, 0.32, 0.42], pants: [0.10, 0.11, 0.14], hair: [0.12, 0.10, 0.09], skin: [0.76, 0.56, 0.42] },
  Business_Female_03: { cloth: [0.45, 0.24, 0.28], pants: [0.12, 0.10, 0.12], hair: [0.55, 0.36, 0.16], skin: [0.90, 0.75, 0.62] },
  Business_Female_04: { cloth: [0.16, 0.36, 0.34], pants: [0.10, 0.11, 0.13], hair: [0.15, 0.12, 0.10], skin: [0.62, 0.44, 0.32] },
  Business_Male_01: { cloth: [0.16, 0.22, 0.36], pants: [0.10, 0.11, 0.14], hair: [0.18, 0.12, 0.08], skin: [0.86, 0.70, 0.56] },
  Business_Male_02: { cloth: [0.20, 0.28, 0.40], pants: [0.09, 0.10, 0.12], hair: [0.10, 0.09, 0.08], skin: [0.68, 0.48, 0.36] },
  Business_Male_03: { cloth: [0.32, 0.22, 0.18], pants: [0.11, 0.10, 0.10], hair: [0.28, 0.18, 0.12], skin: [0.88, 0.72, 0.58] },
  Business_Male_04: { cloth: [0.14, 0.28, 0.26], pants: [0.09, 0.10, 0.11], hair: [0.42, 0.30, 0.14], skin: [0.84, 0.68, 0.54] },
  Cleaner_Female_01: { cloth: [0.18, 0.46, 0.36], pants: [0.12, 0.16, 0.14], hair: [0.16, 0.12, 0.10], skin: [0.82, 0.65, 0.50] },
  Cleaner_Male_01: { cloth: [0.16, 0.40, 0.30], pants: [0.12, 0.15, 0.13], hair: [0.20, 0.16, 0.12], skin: [0.78, 0.60, 0.46] },
  Developer_Female_01: { cloth: [0.16, 0.34, 0.68], pants: [0.10, 0.12, 0.18], hair: [0.48, 0.20, 0.14], skin: [0.88, 0.72, 0.58] },
  Developer_Female_02: { cloth: [0.32, 0.22, 0.62], pants: [0.12, 0.11, 0.16], hair: [0.12, 0.10, 0.12], skin: [0.84, 0.68, 0.54] },
  Developer_Male_01: { cloth: [0.14, 0.32, 0.66], pants: [0.10, 0.12, 0.18], hair: [0.22, 0.15, 0.10], skin: [0.86, 0.70, 0.56] },
  Developer_Male_02: { cloth: [0.20, 0.40, 0.58], pants: [0.10, 0.13, 0.18], hair: [0.14, 0.11, 0.09], skin: [0.72, 0.54, 0.40] },
  Security_Female_01: { cloth: [0.12, 0.18, 0.34], pants: [0.08, 0.09, 0.12], hair: [0.14, 0.12, 0.10], skin: [0.85, 0.69, 0.55] },
  Security_Male_01: { cloth: [0.10, 0.16, 0.32], pants: [0.08, 0.09, 0.12], hair: [0.12, 0.10, 0.09], skin: [0.74, 0.56, 0.42] },
};

function loadGltf(file) {
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const uri = json.buffers[0].uri;
  const bin = fs.readFileSync(path.join(path.dirname(file), uri));
  return { json, bin };
}

function colorOf(mat, rgb) {
  if (!mat.pbrMetallicRoughness) mat.pbrMetallicRoughness = {};
  mat.pbrMetallicRoughness.baseColorFactor = [...rgb, 1];
  mat.pbrMetallicRoughness.metallicFactor = 0;
  mat.pbrMetallicRoughness.roughnessFactor = mat.name === 'Shoes' ? 0.55 : 0.8;
}

function paint(doc, look) {
  for (const mat of doc.json.materials || []) {
    const n = (mat.name || '').toLowerCase();
    if (n.includes('cloth') || n.includes('suit')) colorOf(mat, look.cloth);
    else if (n.includes('pant')) colorOf(mat, look.pants);
    else if (n.includes('shoe') || n.includes('boot')) colorOf(mat, [0.08, 0.07, 0.06]);
    else if (n.includes('hair')) colorOf(mat, look.hair);
    else if (n.includes('skin') || n.includes('superhero')) colorOf(mat, look.skin);
  }
}

function ensureMat(doc, name, rgb) {
  let i = doc.json.materials.findIndex((m) => m.name === name);
  if (i < 0) {
    doc.json.materials.push({ name, pbrMetallicRoughness: { baseColorFactor: [...rgb, 1], metallicFactor: 0, roughnessFactor: 0.8 } });
    i = doc.json.materials.length - 1;
  } else colorOf(doc.json.materials[i], rgb);
  return i;
}

function swapArmor(doc, female) {
  const ranger = doc.json.nodes.some((n) => /Ranger/.test(n.name || ''));
  if (!ranger) return;
  const outfit = loadGltf(path.join(OUTFITS, female ? 'Female_Peasant.gltf' : 'Male_Peasant.gltf'));
  const pad = (4 - (doc.bin.length % 4)) % 4;
  const shift = doc.bin.length + pad;
  doc.bin = Buffer.concat([doc.bin, Buffer.alloc(pad), outfit.bin]);
  const viewBase = doc.json.bufferViews.length;
  const accBase = doc.json.accessors.length;
  for (const view of outfit.json.bufferViews) {
    doc.json.bufferViews.push({ ...view, byteOffset: (view.byteOffset || 0) + shift, buffer: 0 });
  }
  for (const acc of outfit.json.accessors) {
    const copy = { ...acc };
    if (acc.bufferView !== undefined) copy.bufferView = acc.bufferView + viewBase;
    doc.json.accessors.push(copy);
  }
  const skin = outfit.json.skins[0];
  const joints = skin.joints.map((ji) => {
    const raw = outfit.json.nodes[ji].name;
    const want = ALIAS[raw] || raw;
    const idx = doc.json.nodes.findIndex((n) => n.name === want);
    if (idx < 0) throw new Error(`missing bone ${raw}`);
    return idx;
  });
  doc.json.skins.push({ name: 'Peasant', joints, inverseBindMatrices: skin.inverseBindMatrices + accBase });
  const skinIndex = doc.json.skins.length - 1;
  const cloth = ensureMat(doc, 'Cloth', [0.2, 0.2, 0.2]);
  const pants = ensureMat(doc, 'Pants', [0.1, 0.1, 0.12]);
  const shoes = ensureMat(doc, 'Shoes', [0.08, 0.07, 0.06]);
  const skinMat = ensureMat(doc, 'Skin', [0.8, 0.66, 0.52]);
  const matFor = (name) => (/Feet/.test(name) ? shoes : /Legs/.test(name) ? pants : /Arms/.test(name) ? skinMat : cloth);
  const keep = /_(Arms|Body|Feet|Legs)$/;
  const added = [];
  for (const node of outfit.json.nodes) {
    if (!keep.test(node.name || '') || node.mesh === undefined) continue;
    const mesh = structuredClone(outfit.json.meshes[node.mesh]);
    mesh.name = node.name;
    for (const prim of mesh.primitives) {
      if (prim.indices !== undefined) prim.indices += accBase;
      for (const key of Object.keys(prim.attributes || {})) prim.attributes[key] += accBase;
      prim.material = matFor(node.name);
    }
    doc.json.meshes.push(mesh);
    added.push(doc.json.nodes.length);
    doc.json.nodes.push({ name: node.name, mesh: doc.json.meshes.length - 1, skin: skinIndex });
  }
  for (const node of doc.json.nodes) {
    if (!node.children) continue;
    node.children = node.children.filter((i) => !/Ranger/.test(doc.json.nodes[i].name || ''));
    if (node.name === 'Armature') node.children.push(...added);
  }
}

const peasant = loadGltf(path.join(OUTFITS, 'Male_Peasant.gltf'));
if (!peasant.json.skins?.[0]) throw new Error('peasant outfit has no skin');

for (const [name, look] of Object.entries(LOOKS)) {
  const file = path.join(OUT, `SK_Chr_${name}.gltf`);
  const doc = loadGltf(file);
  swapArmor(doc, name.includes('Female'));
  paint(doc, look);
  const binName = `SK_Chr_${name}.bin`;
  doc.json.buffers[0].uri = binName;
  doc.json.buffers[0].byteLength = doc.bin.length;
  fs.writeFileSync(path.join(OUT, binName), doc.bin);
  fs.writeFileSync(file, JSON.stringify(doc.json));
  const left = (doc.json.nodes || []).filter((n) => /Ranger/.test(n.name || '')).map((n) => n.name);
  console.log(name, left.length ? 'STILL ' + left.join(',') : 'office clothes');
}

const manifestPath = path.join(OUT, 'manifest.json');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
manifest.builtAt = new Date().toISOString();
manifest.note = 'Quaternius office characters. Ranger armor replaced with clothed bodies. Kenney and VNB furniture unchanged.';
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1));
console.log('updated', Object.keys(LOOKS).length);
