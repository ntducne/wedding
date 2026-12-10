import { getInvitationConfig } from './invitationConfig.js';

const { side: invitationSide, dateCompact, lunarDate: receptionLunarDate, venue: receptionVenue } = getInvitationConfig(import.meta.env?.VITE_INVITATION_SIDE);
export { invitationSide as INVITATION_SIDE };
const isHaTinhInvitation = invitationSide === 'bride';
const receptionTime = isHaTinhInvitation ? '10:30' : '17:00';
const riteTime = isHaTinhInvitation ? '09:00' : '17:30';

export const COUPLE_CONFIG = {
  groom: {
    shortName: 'Hữu Tùng',
    parents: {
      father: 'Ông Nguyễn Hữu Sinh',
      mother: 'Bà Đoàn Thị Điệp',
    },
  },
  bride: {
    shortName: 'Thu Hoài',
    parents: {
      father: 'Ông Trần Quốc Nam',
      mother: 'Bà Nguyễn Thị Nguyệt',
    },
  },
};

export const WEDDING_CONFIG = {
  targetDate: new Date(isHaTinhInvitation ? `2026-12-19T${receptionTime}:00+07:00` : '2026-12-27T00:00:00+07:00'),
  dayOfWeek: isHaTinhInvitation ? 'THỨ BẢY' : 'CHỦ NHẬT',
  dateCompact,
};

export const EVENTS_CONFIG = {
  reception: {
    receptionTime,
    lunarDate: receptionLunarDate,
    hallName: receptionVenue.hallName,
    locationName: receptionVenue.locationName,
    address: receptionVenue.address,
    get googleMapsDirectionsUrl() {
      // Without an origin, Google Maps uses the guest's device location when available.
      const params = new URLSearchParams({
        api: '1',
        destination: receptionVenue.mapCoordinates || `${this.locationName}, ${this.address}`,
        dir_action: 'navigate',
      });
      return `https://www.google.com/maps/dir/?${params}`;
    },
  },
  rite: {
    title: isHaTinhInvitation ? 'Lễ Đính Hôn' : 'Lễ Thành Hôn',
    time: riteTime,
  },
};

export const TIMELINE_CONFIG = isHaTinhInvitation ? [
  { time: riteTime, title: 'Lễ đính hôn' },
  { time: receptionTime, title: 'Check-in' },
  { time: '11:00', title: 'Ăn tiệc' },
] : [
  { time: receptionTime, title: 'Đón khách' },
  { time: riteTime, title: 'Làm lễ' },
  { time: '17:30', title: 'Ăn tiệc' },
];

export const GIFT_CONFIG = {
  groom: {
    bankName: 'Vietcombank',
    accountNumber: '1014394417',
    accountHolder: 'NGUYEN HUU TUNG',
    qrUrl: 'https://api.vietqr.io/image/970436-1014394417-compact.png?accountName=NGUYEN%20HUU%20TUNG&amount=0',
  },
  bride: {
    bankName: 'Techcombank',
    accountNumber: '19037545604010',
    accountHolder: 'TRAN THI THU HOAI',
    qrUrl: '/assets/bride-qr.png',
  },
};

export const RSVP_CONFIG = {
  apiUrl: '/api/wedding',
  defaultSide: invitationSide,
  note: 'Cảm ơn bạn đã dành tình cảm và cùng chúng mình chia sẻ niềm vui trong ngày đặc biệt này.',
  welcomeNote: 'Chúng mình rất mong được đón bạn, vì sự hiện diện của bạn là niềm vui lớn nhất của chúng mình.',
};

export const MUSIC_CONFIG = {
  src: '/music.mp3',
};
