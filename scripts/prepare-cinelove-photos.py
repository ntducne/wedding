"""Prepare cropped, smoothly downsampled photos for the V2 invitation frames."""
import hashlib
import json
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'public/assets/cinelove/photos'
OUTPUT.mkdir(parents=True, exist_ok=True)
layout = json.loads((ROOT / 'src/components/cineloveLayout.json').read_text())
portrait_crops = {
    'pIGGOVGwNO': (770, 2160, 1450, 3058),
    'BuirAho-zo': (1450, 1400, 2850, 2800),
    '6RGJcFAx2z': (420, 650, 1120, 1350),
}
vertical_focal_points = {
    'jJi9lL6Inm': .35, '1NjyOJEzF8': .28, 'Ajivx5NsVa': .35,
    'tcVnxPPobN': .25, 'wf0ZFQz_pJ': .44, 'THVokgiiTm': .52,
    'uaNarYt8ei': .62, 'BuirAho-zo': .35, '6RGJcFAx2z': .25,
}
manifest = {}

def prepare(key, source, width, height, focal=.5):
    image = ImageOps.exif_transpose(Image.open(ROOT / 'public/assets' / source)).convert('RGB')
    if key in portrait_crops:
        image = image.crop(portrait_crops[key])
    frame_width = round(width)
    frame_height = round(height)
    variants = []
    for density in (1, 2, 3):
        target = (frame_width * density, frame_height * density)
        # Never enlarge the original photo to manufacture extra pixels.
        if target[0] > image.width or target[1] > image.height:
            continue
        if key == 'p-9xHaXykV':
            # The backdrop grows with the gallery; keep the original photo's proportions.
            resized = ImageOps.pad(image, target, method=Image.Resampling.LANCZOS,
                                   color=(249, 241, 239), centering=(.5, .5))
        else:
            resized = ImageOps.fit(image, target, method=Image.Resampling.LANCZOS,
                                   centering=(.5, focal))
        name = f'{key}-{density}x.webp'
        temporary = OUTPUT / f'{name}.tmp'
        resized.save(temporary, 'WEBP', quality=94, method=6)
        temporary.replace(OUTPUT / name)
        revision = hashlib.sha256((OUTPUT / name).read_bytes()).hexdigest()[:8]
        variants.append((f'/assets/cinelove/photos/{name}?v={revision}', target[0]))
    manifest[key] = {
        'src': variants[0][0],
        'srcSet': ', '.join(f'{url} {pixels}w' for url, pixels in variants),
        'sizes': f'(max-width: 500px) {width / 5:.3f}vw, {frame_width}px',
    }

for node in layout:
    if node['kind'] != 'photo' or node['src'].startswith('/assets/cinelove/') or node['id'] == 'TcR5JELvVK':
        continue
    prepare(node['id'], Path(node['src']).name,
            float(node['style']['width'].removesuffix('px')),
            float(node['style']['height'].removesuffix('px')),
            vertical_focal_points.get(node['id'], .5))

prepare('envelope', 'IMG_9580.JPG', 210, 323, .5)
(ROOT / 'src/components/cinelovePhotos.json').write_text(
    json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
print(f'Prepared {len(manifest)} photo frames with responsive image sizes.')
