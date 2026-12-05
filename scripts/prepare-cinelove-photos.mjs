// Crop and downsample the couple's photos to each photo frame of the V2 invitation (src/components/cineloveLayout.json).
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = resolve(ROOT, 'public/assets/cl2/photos');
const layout = JSON.parse(readFileSync(resolve(ROOT, 'src/components/cineloveLayout.json'), 'utf8'));
mkdirSync(OUTPUT, { recursive: true });

// frame id -> [source file, horizontal focal point, vertical focal point]
const assignments = {
  C9Z1NCcZHb: ['IMG_9698.JPG', .5, .3],
  '0GtG_Ca-Pj': ['groom.jpg', .5, .3],
  '-y9Dccetwj': ['bride.jpg', .5, .3],
  gPzk6g5_na: ['IMG_9703.JPG', .5, .3],
  YoBblXFKFh: ['IMG_9535.JPG', .5, .4],
  Nip_rQrgsl: ['IMG_9726.JPG', .5, .45],
  A1kTdodiRX: ['IMG_9759.JPG', .5, .4],
  'w3jxxG-QI0': ['IMG_9580.JPG', .5, .55],
  SnRHDUuIyj: ['IMG_9785.JPG', .5, .35],
  g7vV8j9gdg: ['IMG_9786.JPG', .5, .5],
  '4RO1R8leeC': ['IMG_9773.JPG', .5, .4],
  '0-dft8so2q': ['IMG_9704.JPG', .5, .35],
  Uc46wZLxI0: ['IMG_9779.JPG', .5, .35],
  '8k4LP8WAjH': ['IMG_9475.JPG', .5, .6],
  'L4of-QfW1b': ['IMG_9758.JPG', .5, .4],
  mLVMZt39K7: ['IMG_9761.JPG', .55, .5],
  h3n_dVG5L2: ['IMG_9777_SnapseedCopy.jpg', .5, .4],
  u0xrDQn9ED: ['gallery-1.jpg', .55, .5],
  g505d5Or92: ['IMG_9779.JPG', .5, .6],
  Rz9Mu2Uvwp: ['IMG_9535.JPG', .5, .6],
  '8QngzwaXJU': ['IMG_9475.JPG', .5, .35],
  '7MJoVOnL5h': ['IMG_9773.JPG', .5, .55],
  zNGYANeLo8: ['IMG_9759.JPG', .5, .6],
  PmCq1w5oI7: ['IMG_9785.JPG', .5, .6],
  'iEhgfsy-EC': ['IMG_9786.JPG', .5, .3],
  baQNo2RW9s: ['IMG_9580.JPG', .5, .3],
  LuIHRNMnP2: ['IMG_9726.JPG', .5, .4],
  letter: ['IMG_9703.JPG', .5, .3],
};

const manifest = {};
// The opening envelope letter is not part of the canvas layout.
const frames = [...layout.filter(item => item.kind === 'photo'), { id: 'letter', width: 212.22, height: 141.48 }];
for (const node of frames) {
  const [file, focalX, focalY] = assignments[node.id];
  const { data, info } = await sharp(resolve(ROOT, 'public/assets', file)).rotate().toBuffer({ resolveWithObject: true });
  const aspect = node.width / node.height;
  let cropWidth = info.width;
  let cropHeight = Math.round(cropWidth / aspect);
  if (cropHeight > info.height) { cropHeight = info.height; cropWidth = Math.round(cropHeight * aspect); }
  const left = Math.min(info.width - cropWidth, Math.max(0, Math.round(info.width * focalX - cropWidth / 2)));
  const top = Math.min(info.height - cropHeight, Math.max(0, Math.round(info.height * focalY - cropHeight / 2)));
  const crop = await sharp(data).extract({ left, top, width: cropWidth, height: cropHeight }).toBuffer();
  const variants = [];
  for (const scale of [1, 2, 3]) {
    const width = Math.round(node.width * scale);
    if (width > cropWidth && scale > 1) break;
    const output = await sharp(crop).resize(width, Math.round(width / aspect), { kernel: 'lanczos3' }).webp({ quality: 80 }).toBuffer();
    const name = `${node.id}-${scale}x.webp`;
    writeFileSync(resolve(OUTPUT, name), output);
    variants.push({ name, width, version: createHash('sha1').update(output).digest('hex').slice(0, 8) });
  }
  const url = variant => `/assets/cl2/photos/${variant.name}?v=${variant.version}`;
  manifest[node.id] = {
    src: url(variants[0]),
    srcSet: variants.map(variant => `${url(variant)} ${variant.width}w`).join(', '),
    sizes: `(max-width: 500px) ${(node.width / 393 * 100).toFixed(3)}vw, ${Math.round(node.width)}px`,
  };
}
writeFileSync(resolve(ROOT, 'src/components/cinelovePhotos.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Prepared ${Object.keys(manifest).length} photo frames.`);
