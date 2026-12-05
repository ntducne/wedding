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
  C9Z1NCcZHb: ['HTH_5156.jpg', .5, .3],
  '0GtG_Ca-Pj': ['HTH_5351.jpg', .5, .3],
  '-y9Dccetwj': ['HTH_5184.jpg', .5, .3],
  gPzk6g5_na: ['HTH_5304.jpg', .5, .35],
  YoBblXFKFh: ['HTH_5942.jpg', .5, .55],
  Nip_rQrgsl: ['HTH_5656.jpg', .5, .5],
  A1kTdodiRX: ['HTH_6018.jpg', .5, .35],
  'w3jxxG-QI0': ['HTH_5515.jpg', .5, .55],
  SnRHDUuIyj: ['HTH_6170.jpg', .5, .6],
  g7vV8j9gdg: ['HTH_6263.jpg', .5, .55],
  '4RO1R8leeC': ['HTH_6012.jpg', .5, .4],
  '0-dft8so2q': ['HTH_5274.jpg', .5, .4],
  Uc46wZLxI0: ['HTH_6109.jpg', .5, .45],
  '8k4LP8WAjH': ['HTH_5685.jpg', .5, .55],
  'L4of-QfW1b': ['HTH_6158.jpg', .5, .6],
  mLVMZt39K7: ['HTH_5869.jpg', .5, .5],
  h3n_dVG5L2: ['HTH_6217.jpg', .5, .5],
  u0xrDQn9ED: ['HTH_5979.jpg', .5, .5],
  g505d5Or92: ['HTH_5401.jpg', .5, .4],
  Rz9Mu2Uvwp: ['HTH_5859.jpg', .5, .6],
  '8QngzwaXJU': ['MD_03430_1.jpg', .5, .45],
  '7MJoVOnL5h': ['MD_03458_1.jpg', .5, .45],
  zNGYANeLo8: ['HTH_5238.jpg', .5, .4],
  PmCq1w5oI7: ['HTH_5131.jpg', .5, .4],
  'iEhgfsy-EC': ['HTH_6234.jpg', .5, .6],
  baQNo2RW9s: ['HTH_5408.jpg', .5, .4],
  LuIHRNMnP2: ['HTH_5901.jpg', .5, .45],
  letter: ['HTH_5304.jpg', .5, .25],
};

const manifest = {};
// The opening envelope letter is not part of the canvas layout.
const frames = [...layout.filter(item => item.kind === 'photo'), { id: 'letter', width: 212.22, height: 141.48 }];
for (const node of frames) {
  const [file, focalX, focalY] = assignments[node.id];
  const { data, info } = await sharp(resolve(ROOT, 'public/assets/photos', file)).rotate().toBuffer({ resolveWithObject: true });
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
