import { getInvitationConfig } from './invitationConfig.js';

const { side: invitationSide, dateCompact, lunarDate: receptionLunarDate, venue: receptionVenue } = getInvitationConfig(import.meta.env?.VITE_INVITATION_SIDE);
export { invitationSide as INVITATION_SIDE };
const isHaTinhInvitation = invitationSide === 'bride';
const day = dateCompact.slice(0, 2);
const receptionTime = isHaTinhInvitation ? '10:30' : '17:30';

export const COUPLE_CONFIG = {
  groom: {
    fullName: 'Nguyễn Hữu Tùng',
    shortName: 'Hữu Tùng',
    nickName: 'Tùng',
    role: 'CHÚ RỂ · GROOM',
    badge: 'PORTRAIT I',
    bio: '“Một người bạn đời điềm tĩnh, ấm áp và luôn muốn tạo dựng một mái ấm bình yên cho người mình yêu thương nhất.”',
    traits: ['Song Ngư', 'Software Engineer', 'Yêu Thu Hoài'],
    avatar: '/assets/photos/HTH_5351.jpg',
    parents: {
      father: 'Ông Nguyễn Hữu Sinh',
      mother: 'Bà Đoàn Thị Điệp',
      address: 'Quận Phú Nhuận, TP. Hồ Chí Minh',
    },
  },
  bride: {
    fullName: 'Trần Thị Thu Hoài',
    shortName: 'Thu Hoài',
    nickName: 'Hoài',
    role: 'CÔ DÂU · BRIDE',
    badge: 'PORTRAIT II',
    bio: '“Cô gái mang trái tim thuần khiết, yêu cái đẹp, nghệ thuật và nụ cười rạng ngời như đóa bạch trà đầu hạ.”',
    traits: ['Bạch Dương', 'Quality Control', 'Yêu Hoa Cỏ'],
    avatar: '/assets/IMG_9758-display.jpg',
    parents: {
      father: 'Ông Trần Quốc Nam',
      mother: 'Bà Nguyễn Thị Nguyệt',
      address: 'TP. Thủ Đức, TP. Hồ Chí Minh',
    },
  },
};


export const WEDDING_CONFIG = {

  targetDate: new Date(isHaTinhInvitation ? `2026-12-19T${receptionTime}:00+07:00` : '2026-12-27T00:00:00+07:00'),


  day,
  monthYear: 'THÁNG MƯỜI HAI · 2026',
  dayOfWeek: isHaTinhInvitation ? 'THỨ BẢY' : 'CHỦ NHẬT',
  dateCompact,
  timeCompact: dateCompact.slice(0, 5),
  lunarDate: '',


  editionBadge: 'EDITION N° 12 · TRÂN TRỌNG KÍNH MỜI',
  romanticQuote: '“Hạnh phúc lớn nhất của cuộc đời là tìm được một người cùng ta già đi.”',
  invitationMessage: '“Sự hiện diện của Quý khách là niềm vinh hạnh to lớn và lời chúc phúc quý giá nhất cho khởi đầu hôn nhân của chúng mình.”',
  footerQuote: '“Tình yêu chân thật không bao giờ có hồi kết. Nó chỉ ngày một sâu đậm hơn theo năm tháng.”',
  footerLocationTag: `${day} · 12 · 2026 — ${isHaTinhInvitation ? 'XÓM ÍCH HẬU, HÀ TĨNH' : 'HOÀNG GIA 2, HÀ NỘI'}`,


  heroImage: '/assets/IMG_9761.JPG',
};


export const EVENTS_CONFIG = {
  ceremony: {
    subtitle: 'NGHI LỄ TRUYỀN THỐNG',
    title: 'Lễ Gia Tiên',
    description: 'Nghi thức báo cáo ông bà tổ tiên & gắn kết hai họ',
    time: `09:00 — ${WEDDING_CONFIG.dateCompact}`,
    lunarTime: '',
    locationName: 'Tư Gia Nhà Gái',
    address: '45 Đường số 8, Phường An Khánh, TP. Thủ Đức, TP. Hồ Chí Minh',
  },
  reception: {
    subtitle: 'TIỆC MỪNG CHÍNH THỨC',
    title: 'Lễ Thành Hôn & Tiệc Cưới',
    description: 'Đón tiếp quý quan khách, đối tác & bạn bè thân thiết',
    receptionTime,
    lunarDate: receptionLunarDate,
    program: isHaTinhInvitation ? [
      '09:00 — Lễ đính hôn',
      '10:30 — Check-in',
      '11:00 — Ăn tiệc',
    ] : [
      '17:00 — Đón khách',
      '17:30 — Làm lễ',
      '17:30 — Ăn tiệc',
    ],
    locationName: receptionVenue.locationName,
    venueDetails: receptionVenue.address,
    address: receptionVenue.address,
    get googleMapsUrl() {
      return receptionVenue.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${this.locationName}, ${this.address}`)}`;
    },
    get googleMapsDirectionsUrl() {
      // Without an origin, Google Maps uses the guest's device location when available.
      const params = new URLSearchParams({
        api: '1',
        destination: receptionVenue.mapCoordinates || `${this.locationName}, ${this.address}`,
        dir_action: 'navigate',
      });
      return `https://www.google.com/maps/dir/?${params}`;
    },
    get googleMapsEmbedUrl() {
      const query = receptionVenue.mapCoordinates || `${this.locationName}, ${this.address}`;
      return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
    },
    get googleCalendarUrl() {
      const title = encodeURIComponent(`Lễ Cưới ${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName}`);
      const details = encodeURIComponent(`Trân trọng kính mời quý khách đến dự tiệc cưới của ${COUPLE_CONFIG.groom.shortName} và ${COUPLE_CONFIG.bride.shortName}! Bắt đầu lúc ${this.receptionTime}, ngày ${WEDDING_CONFIG.dateCompact}.`);
      const location = encodeURIComponent(`${this.locationName} ${this.address}`);
      const dates = isHaTinhInvitation ? '20261219/20261220' : '20261227/20261228';
      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
    },
  },
};


// Party timeline of the V2 invitation. `art` picks the illustration /assets/cl2/story-<art>.png.
export const TIMELINE_CONFIG = isHaTinhInvitation ? [
  { time: '09:00', title: 'Lễ đính hôn', art: 4 },
  { time: '10:30', title: 'Check-in', art: 1 },
  { time: '11:00', title: 'Ăn tiệc', art: 3 },
] : [
  { time: '17:00', title: 'Đón khách', art: 1 },
  { time: '17:30', title: 'Làm lễ', art: 3 },
  { time: '17:30', title: 'Ăn tiệc', art: 2 },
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
  deadline: '25.11.2026',
  note: 'Cảm ơn bạn đã dành tình cảm và cùng chúng mình chia sẻ niềm vui trong ngày đặc biệt này.',
  welcomeNote: 'Chúng mình rất mong được đón bạn, vì sự hiện diện của bạn là niềm vui lớn nhất của chúng mình.',
  relations: [
    'Bạn bè thân thiết',
    'Họ Hàng & Gia Đình',
    'Đồng nghiệp & Đối tác',
    'Bạn cô dâu',
    'Bạn chú rể',
  ],
};


export const MUSIC_CONFIG = {
  src: '/music.mp3',
  title: 'Nhạc cưới',
  subtitle: 'Giai điệu ngày chung đôi',
};
