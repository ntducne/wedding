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

// frame id -> [source file, horizontal focal point, vertical focal point, optional zoom (default 1)]
const assignments = {
  C9Z1NCcZHb: ['images/IMG_3883.JPEG', .5, .3],
  '0GtG_Ca-Pj': ['photos/HTH_5351.jpg', .5, .3],
  '-y9Dccetwj': ['photos/HTH_5184.jpg', .5, .3],
  gPzk6g5_na: ['images/IMG_3869.JPEG', .5, .35],
  YoBblXFKFh: ['images/IMG_3868.JPEG', .5, .5],
  Nip_rQrgsl: ['images/IMG_3867.JPEG', .5, .45],
  A1kTdodiRX: ['images/IMG_3859.JPEG', .5, .35],
  'w3jxxG-QI0': ['images/IMG_3881.JPEG', .5, .5],
  SnRHDUuIyj: ['images/IMG_3861.JPEG', .5, .6],
  g7vV8j9gdg: ['images/IMG_3713.JPG', .5, .5],
  '4RO1R8leeC': ['images/IMG_3884.JPEG', .5, .4],
  '0-dft8so2q': ['images/IMG_3858.JPEG', .5, .4],
  Uc46wZLxI0: ['images/IMG_3885.JPEG', .5, .45],
  '8k4LP8WAjH': ['images/IMG_3865.JPEG', .5, .55],
  'L4of-QfW1b': ['images/IMG_3129.JPG', .5, .5],
  mLVMZt39K7: ['images/IMG_3134.JPG', .5, .5],
  h3n_dVG5L2: ['images/IMG_3885.JPEG', .5, .65],
  u0xrDQn9ED: ['images/IMG_3889.JPEG', .5, .5],
  g505d5Or92: ['images/IMG_3863.JPEG', .5, .35],
  Rz9Mu2Uvwp: ['images/IMG_3710.JPG', .5, .55],
  '8QngzwaXJU': ['images/IMG_3711.JPG', .5, .5],
  '7MJoVOnL5h': ['images/IMG_3714.JPG', .5, .5],
  zNGYANeLo8: ['images/IMG_3135.JPG', .5, .5],
  PmCq1w5oI7: ['images/IMG_3866.JPEG', .5, .55],
  'iEhgfsy-EC': ['images/IMG_3871.JPEG', .45, .55],
  baQNo2RW9s: ['images/IMG_3882.JPEG', .5, .5],
  LuIHRNMnP2: ['images/IMG_3105.JPG', .5, .5],
  letter: ['images/IMG_3863.JPEG', .5, .5],
};

const manifest = {};
// The opening envelope letter is not part of the canvas layout.
const frames = [...layout.filter(item => item.kind === 'photo'), { id: 'letter', width: 212.22, height: 318.33 }];
for (const node of frames) {
  const [file, focalX, focalY, zoom = 1] = assignments[node.id];
  const { data, info } = await sharp(resolve(ROOT, 'public/assets', file)).rotate().toBuffer({ resolveWithObject: true });
  const aspect = node.width / node.height;
  let cropWidth = info.width;
  let cropHeight = Math.round(cropWidth / aspect);
  if (cropHeight > info.height) { cropHeight = info.height; cropWidth = Math.round(cropHeight * aspect); }
  cropWidth = Math.round(cropWidth / zoom);
  cropHeight = Math.round(cropHeight / zoom);
  const left = Math.min(info.width - cropWidth, Math.max(0, Math.round(info.width * focalX - cropWidth / 2)));
  const top = Math.min(info.height - cropHeight, Math.max(0, Math.round(info.height * focalY - cropHeight / 2)));
  const crop = await sharp(data).extract({ left, top, width: cropWidth, height: cropHeight }).toBuffer();
  const variants = [];
  for (const scale of [1, 2, 3]) {
    const width = Math.round(node.width * scale);
    if (width > cropWidth && scale > 1) break;
    const output = await sharp(crop).resize(width, Math.round(width / aspect), { kernel: 'lanczos3' }).webp({ quality: 86 }).toBuffer();
    const name = `${node.id}-${scale}x.webp`;
    writeFileSync(resolve(OUTPUT, name), output);
    variants.push({ name, width, version: createHash('sha1').update(output).digest('hex').slice(0, 8) });
  }
  const url = variant => `/assets/cl2/photos/${variant.name}?v=${variant.version}`;
  manifest[node.id] = {
    src: url(variants[0]),
    srcSet: variants.map(variant => `${url(variant)} ${variant.width}w`).join(', '),
    // The canvas is scaled to the page column (see .cl2-column), so size the frame from that width.
    sizes: `calc(${(node.width / 393).toFixed(4)} * min(100vw, max(393px, 55vh)))`,
  };
}
writeFileSync(resolve(ROOT, 'src/components/cinelovePhotos.json'), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`Prepared ${Object.keys(manifest).length} photo frames.`);
