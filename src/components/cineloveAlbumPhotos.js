import layout from './cineloveLayout.json';
import photos from './cinelovePhotos.json';
import v3Photos from './cineloveV3Photos.json';

const albumHeading = layout.find(node => node.kind === 'text' && node.html === 'Album ảnh');

export const v2AlbumPhotos = layout
  .filter(node => node.kind === 'photo' && node.top > albumHeading.top)
  .sort((a, b) => a.top - b.top || a.left - b.left)
  .map(({ id, width, height }, index) => {
    const title = `Ảnh cưới ${index + 1}`;
    if (id === 'Nip_rQrgsl') {
      // V3 uses a larger crop from the same original photo.
      return { src: v3Photos.lloojEpatD, width: 1179, height: 1706, title };
    }
    const src = photos[id].srcSet.split(', ').at(-1).split(' ')[0];
    return { src, width: Math.round(width * 3), height: Math.round(height * 3), title };
  });
