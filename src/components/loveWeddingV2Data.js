import { COUPLE_CONFIG, EVENTS_CONFIG, INVITATION_SIDE, RSVP_CONFIG, TIMELINE_CONFIG, WEDDING_CONFIG } from '../config';
import { getInvitationConfig } from '../invitationConfig';
import photos from './cineloveV4Photos.json';
import photoSources from './loveWeddingV2Photos.json';
import layout from './loveWeddingV2.json';

const { groom, bride } = COUPLE_CONFIG;
const { reception, rite } = EVENTS_CONFIG;
const [day, month, year] = WEDDING_CONFIG.dateCompact.split('.');
const isBride = INVITATION_SIDE === 'bride';
const hall = reception.hallName || 'Tại Tư Gia Nhà Gái';
export const title = `${groom.shortName} & ${bride.shortName}`;
const alt = `Ảnh cưới của ${groom.shortName} và ${bride.shortName}`;
const saveDate = photos.saveDate.srcSet.split(', ').at(-1).split(' ')[0];
const landscape = item => item.width > item.height;
const portraits = [photos.cover.src, photos.calendar.src, saveDate, ...photos.album.filter(item => !landscape(item)).map(item => item.preview)];

function photo(src, width) {
  return { src, alt, srcSet: photoSources[src], sizes: `min(${width / 5}vw, ${width}px)` };
}

function family(side, column) {
  const { parents } = COUPLE_CONFIG[side];
  const { venue } = getInvitationConfig(side);
  const query = venue.mapCoordinates || `${venue.locationName}, ${venue.address}`;
  return {
    [column + 'Family']: { content: side === 'bride' ? 'NHÀ GÁI' : 'NHÀ TRAI' },
    [column + 'Parents']: { content: `${parents.father}\n${parents.mother}` },
    [column + 'Address']: { content: `${venue.locationName}\n${venue.address}` },
    [column + 'Map']: { url: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` },
  };
}

const icons = {
  'Đón khách': '/assets/v2/jYl1hZRWr4rZ.webp',
  'Check-in': '/assets/v2/jYl1hZRWr4rZ.webp',
  'Lễ đính hôn': '/assets/v2/Zpj2gFwrgjdt.png',
  'Làm lễ': '/assets/v2/Zpj2gFwrgjdt.png',
  'Ăn tiệc': '/assets/v2/cJcXlJooKpXl.png',
};

const data = {
  cover: { src: photos.cover.src, alt },
  stripTop: photo(photos.album[4].preview, 128),
  stripMiddle: photo(photos.album[0].preview, 156),
  stripBottom: photo(photos.album[7].preview, 170),
  date: { content: WEDDING_CONFIG.dateCompact.replaceAll('.', '. ') },
  shortNames: { content: [groom, bride].map(person => person.shortName.split(' ').at(-1)).join(' & ') },
  welcome: { content: RSVP_CONFIG.welcomeNote },
  calendar: { date: `${year}-${month}-${day}` },
  groom: { content: groom.shortName },
  bride: { content: bride.shortName },
  invitation: { content: `TRÂN TRỌNG KÍNH MỜI QUÝ KHÁCH TỚI THAM DỰ ${rite.title.toUpperCase()} CỦA HAI CHÚNG MÌNH` },
  rite: { content: rite.title.toUpperCase() },
  riteTime: { content: rite.time.replace(':', 'H') },
  riteDay: { content: day },
  riteMonth: { content: `THÁNG ${month}` },
  riteYear: { content: year },
  riteVenue: { content: hall.toUpperCase() },
  directions: { url: reception.googleMapsDirectionsUrl },
  receptionTime: { content: reception.receptionTime.replace(':', 'H') },
  receptionDay: { content: day },
  receptionMonth: { content: `THÁNG ${month}` },
  receptionYear: { content: year },
  hall: { content: hall.toUpperCase() },
  venue: { content: reception.locationName.toUpperCase() },
  address: { content: reception.address },
  ...family(isBride ? 'bride' : 'groom', 'left'),
  ...family(isBride ? 'groom' : 'bride', 'right'),
  album: { images: [
    ...photos.album.map(item => photo(item.preview, landscape(item) ? 330 : 220)),
    photo(photos.calendar.src, 220),
    photo(saveDate, 220),
  ] },
  carousel: { images: portraits.map(src => photo(src, 420)) },
  countdown: { targetDate: WEDDING_CONFIG.targetDate },
  record: photo(photos.album[1].preview, 175),
  couple: { content: title },
  thanks: { content: RSVP_CONFIG.note },
};

TIMELINE_CONFIG.forEach((event, i) => {
  data[`time${i}`] = { content: event.time };
  data[`event${i}`] = { content: event.title };
  data[`icon${i}`] = { src: icons[event.title] };
});

export const section = {
  ...layout,
  elements: layout.elements.map(element => ({
    ...element,
    props: { ...element.props, ...data[element.id] },
  })),
};
