// Crop the couple's photos to each photo frame of the V3 invitation (src/components/cineloveV3Layout.json).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = resolve(ROOT, 'public/assets/cl3/photos');
const layout = JSON.parse(readFileSync(resolve(ROOT, 'src/components/cineloveV3Layout.json'), 'utf8'));
mkdirSync(OUTPUT, { recursive: true });

// frame id -> [source file under public/assets, horizontal focal point, vertical focal point]
const assignments = {
  lloojEpatD: ['images/IMG_3867.JPEG', .5, .3],
  iHermvRQEf: ['photos/HTH_5184.jpg', .5, .3],
  kkD4vAeZyO: ['photos/HTH_5351.jpg', .5, .3],
  Oy_R2zGDMv: ['images/IMG_3884.JPEG', .5, .4],
  '7fc0CzUvVu': ['images/IMG_3863.JPEG', .5, .3],
  aeEVKfyjFI: ['images/IMG_3885.JPEG', .5, .45],
  'Y-4jxqvfab': ['images/IMG_3859.JPEG', .5, .3],
  N8EpN9cxIa: ['images/IMG_3858.JPEG', .5, .3],
  '6dBnNAkjBe': ['images/IMG_3881.JPEG', .5, .35],
  ZP0aX_4NEL: ['images/IMG_3869.JPEG', .5, .25],
  Ksttiy24z0: ['images/IMG_3889.JPEG', .5, .5],
  DPTfZNV244: ['images/IMG_3883.JPEG', .5, .4],
  Tvw8cHY0AM: ['images/IMG_3865.JPEG', .5, .45],
  fzfQxGbKGV: ['images/IMG_3868.JPEG', .5, .55],
};

const manifest = {};
for (const node of layout.filter(item => item.kind === 'photo')) {
  const [file, focalX, focalY] = assignments[node.id];
  const { data, info } = await sharp(resolve(ROOT, 'public/assets', file)).rotate().toBuffer({ resolveWithObject: true });
  const aspect = node.width / node.height;
  let width = info.width;
  let height = Math.round(width / aspect);
  if (height > info.height) { height = info.height; width = Math.round(height * aspect); }
  const left = Math.min(info.width - width, Math.max(0, Math.round(info.width * focalX - width / 2)));
  const top = Math.min(info.height - height, Math.max(0, Math.round(info.height * focalY - height / 2)));
  // Three times the frame width covers high density screens.
  const output = await sharp(data).extract({ left, top, width, height }).resize(Math.round(node.width * 3)).webp({ quality: 84 }).toBuffer();
  writeFileSync(resolve(OUTPUT, `${node.id}.webp`), output);
  manifest[node.id] = `/assets/cl3/photos/${node.id}.webp`;
}
writeFileSync(resolve(ROOT, 'src/components/cineloveV3Photos.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Prepared ${Object.keys(manifest).length} photo frames.`);
