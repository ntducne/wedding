import { getInvitationConfig } from './invitationConfig.js';

const invitationPath = typeof window !== 'undefined' ? window.location.pathname.replace(/\/+$/, '') : '';
export const IS_V2_INVITATION = invitationPath === '/v2';
export const IS_V3_INVITATION = invitationPath === '/v3';
export const IS_V4_INVITATION = invitationPath === '/v4';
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


export const ST1517_SAMPLE_CONFIG = {
  groom: {
    fullName: 'NGUYỄN HỮU TÙNG',
    shortName: 'HỮU TÙNG',
    title: 'Trưởng Nam',
    parents: {
      father: 'Ông NGUYỄN VĂN HÀ',
      mother: 'Bà PHÙNG NGỌC THU',
      address: 'Quận 10, TP.HCM',
    },
  },
  bride: {
    fullName: 'TRẦN THỊ THU HOÀI',
    shortName: 'THU HOÀI',
    title: 'Thứ Nữ',
    parents: {
      father: 'Ông PHẠM TUẤN ANH',
      mother: 'Bà HỒ THỊ BÍCH NGỌC',
      address: 'Quận 2, TP.HCM',
    },
  },
  wedding: {
    day: '28',
    month: '12',
    year: '2025',
    yearShort: '25',
    dayOfWeek: 'Chủ Nhật',
    dateCompact: '28 . 12 . 2025',
    lunarDate: 'Nhằm ngày 10 tháng 11 năm Ất Tỵ',
    ceremonyTime: '10 giờ 00',
    ceremonyLocation: 'Tư Gia',
    receptionTime: '19 giờ 00',
    venueName: 'THE ADORA CENTER',
    hallName: 'OPAL - GROUND FLOOR',
    address: '421 Ngô Gia Tự, Phường 9, Quận 5, TP. HCM',
    timeline: [
      { time: '18:00', title: 'Đón Khách', desc: 'Welcome & Photo Booth' },
      { time: '19:00', title: 'Làm Lễ', desc: 'Wedding Ceremony' },
      { time: '19:15', title: 'Khai Tiệc', desc: 'Dinner & Toast' },
    ],
    envelopeQuote: "you've\nmade\nour day.",
  },
};


export const ST1558_SAMPLE_CONFIG = {
  groom: {
    fullName: 'Nguyễn Hữu Tùng',
    shortName: 'Hữu Tùng',
    parents: {
      father: 'Ông Lê Văn Hùng',
      mother: 'Bà Nguyễn Thị Mỹ Lan',
      address: 'K701/49 Nguyễn Văn Linh, Thạc Gián, Thanh Khê, TP. Đà Nẵng',
    },
  },
  bride: {
    fullName: 'Trần Thị Thu Hoài',
    shortName: 'Thu Hoài',
    parents: {
      father: 'Ông Nguyễn Văn Quang',
      mother: 'Bà Hồ Thị Mường',
      address: '26 Phú Hưng Phú, Nam Đông, Thừa Thiên Huế',
    },
  },
  wedding: {
    day: '14',
    month: '07',
    year: '2024',
    dayOfWeek: 'CHỦ NHẬT',
    dateCompact: '14. 07. 2024',
    lunarDate: 'Nhằm ngày 09 tháng 06 năm Giáp Thìn',
    ceremonyTime: '10 Giờ 30',
    ceremonyLocation: 'Tư Gia',
    receptionTime: '17 GIỜ 00',
    venueName: 'For You Palace',
    hallName: 'Sảnh Rose',
    address: 'Công viên trung tâm, Đường 2/9, Hòa Cường Bắc, Hải Châu, TP. Đà Nẵng',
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


export const STORY_CONFIG = [
  {
    roman: 'CHAPTER I',
    date: '09.2025',
    title: 'Ánh Nhìn Đầu Tiên',
    content: 'Những ánh mắt ngờ nghệch, vài lời chào hỏi xã giao và những lần cùng cặp trên sân cầu đã mở đầu cho chuỗi ngày trò chuyện không hồi kết.',
    side: 'left',
  },
  {
    roman: 'CHAPTER II',
    date: '01.2026',
    title: 'Những Ngày Cận Kề Tết Nguyên Đán',
    content: 'Rủ nhau đi ăn mừng sinh nhật trước khi về quê ăn Tết. Rồi anh ta ngỏ lời: “Hôm nay em muốn hỏi là em có thể chính thức trở thành người yêu của chị không ạ?”. Thế là hai đứa yêu nhau lúc nào không hay.',
    side: 'right',
  },
  {
    roman: 'CHAPTER III',
    date: '09.2026',
    title: 'Lời Cầu Hôn',
    content: 'Giả vờ chụp ảnh rồi bất ngờ đưa nhẫn lên cầu hôn, khiến người yêu hết cả hồn. Anh chỉ nói được một câu: “Em đồng ý làm vợ anh nha!”.',
    side: 'left',
  },
  {
    roman: 'CHAPTER IV',
    date: '12.2026',
    title: 'Ngày Chung Đôi',
    content: 'Từ những lần cùng cặp trên sân cầu đến ngày cùng nhau bước vào một hành trình mới. Tháng Mười Hai này, chúng mình chính thức về chung một nhà.',
    side: 'right',
  },
];


export const GALLERY_CONFIG = {
  categories: [
    { id: 'all', label: 'TẤT CẢ' },
    { id: 'prewedding', label: 'PRE-WEDDING' },
    { id: 'portrait', label: 'CHÂN DUNG' },
    { id: 'detail', label: 'CHI TIẾT CƯỚI' },
  ],
  photos: [
    {
      src: '/assets/IMG_9535.JPG',
      title: 'Khoảnh Khắc Yêu Thương',
      caption: 'Một khoảnh khắc dịu dàng trong hành trình về chung một nhà.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9703.JPG',
      title: 'Ngày Mình Bên Nhau',
      caption: 'Cùng nhau lưu giữ những phút giây thật đẹp.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9704.JPG',
      title: 'Nụ Cười Hạnh Phúc',
      caption: 'Niềm vui giản dị khi có nhau trong từng khoảnh khắc.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9726.JPG',
      title: 'Dưới Tán Cây Ngày Chung Đôi',
      caption: 'Cùng nhau lưu lại dấu mốc mới giữa khoảng xanh bình yên.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9758.JPG',
      title: 'Chuyện Tình Của Chúng Mình',
      caption: 'Thêm một trang thật đẹp trong câu chuyện tình yêu.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9759.JPG',
      title: 'Khoảnh Khắc Ngọt Ngào',
      caption: 'Một ngày đáng nhớ bên người mình thương.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9761.JPG',
      title: 'Cùng Nhau Trọn Đời',
      caption: 'Từ hôm nay, mình viết tiếp hành trình chung đôi.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9773.JPG',
      title: 'Một Ánh Nhìn, Một Lời Hẹn',
      caption: 'Tựa nhẹ bên nhau, bình yên nghe tình yêu lên tiếng.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9779.JPG',
      title: 'Nụ Cười Trong Ngày Cưới',
      caption: 'Nụ cười rạng rỡ bên bó hoa và người bạn đời thương mến.',
      category: 'prewedding',
    },
    {
      src: '/assets/IMG_9786.JPG',
      title: 'Hẹn Ước Bên Nhau',
      caption: 'Cùng nhau ký tên vào khởi đầu của một hành trình mới.',
      category: 'prewedding',
    },
  ],
};


export const DRESS_CODE_CONFIG = [
  { name: 'Đỏ Rượu Marsala', subtitle: 'Lụa Satin', color: '#8B0000', border: 'border-white/40' },
  { name: 'Be Sữa Champagne', subtitle: 'Voan Tơ', color: '#FFF1F4', border: 'border-[#8B0000]' },
  { name: 'Xanh Emerald', subtitle: 'Nhung Tuyết', color: '#8B0000', border: 'border-white/40' },
  { name: 'Trắng Ngà Pearl', subtitle: 'Linen Cao Cấp', color: '#FFFFFF', border: 'border-[#8B0000]' },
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


export const NAV_CONFIG = [
  { href: '#couple', label: 'Cặp Đôi', mobileLabel: 'Cô Dâu & Chú Rể' },
  { href: '#event', label: 'Lễ Cưới', mobileLabel: 'Lễ Cưới & Tiệc Mừng' },
  { href: '#gallery', label: 'Khoảnh Khắc', mobileLabel: 'Album Khoảnh Khắc' },
  { href: '#wishes', label: 'Sổ Lưu Bút', mobileLabel: 'Sổ Lưu Bút' },
  { href: '#gift', label: 'Mừng Cưới', mobileLabel: 'Hộp Mừng Cưới' },
];


export const INITIAL_WISHES = [
  {
    id: 1,
    name: 'Bảo Trâm & Minh Khang',
    relation: 'Phù dâu & Bạn thân',
    message: 'Chúc mừng đôi bạn trẻ bước vào chương mới rực rỡ nhất! Chúc Hữu Tùng & Thu Hoài một đời an yên, cùng nhau đi khắp thế gian và lúc nào cũng ngọt ngào như ngày đầu!',
    emoji: '🥂',
    time: 'Vừa xong',
  },
  {
    id: 2,
    name: 'Gia đình Bác Hai (Hà Nội)',
    relation: 'Đại diện Họ Nội',
    message: 'Hai cháu thật xứng đôi vừa lứa. Chúc hai cháu trăm năm tình viên mãn, bạc đầu nghĩa phu thê, sớm sinh quý tử nhé!',
    emoji: '💍',
    time: '2 giờ trước',
  },
  {
    id: 3,
    name: 'Quốc Tuấn & Nhóm Bạn Đại Học',
    relation: 'Hội bạn thân chú rể',
    message: 'Chúc mừng người anh em đã tìm thấy bến đỗ bình yên của cuộc đời! Hẹn gặp cả hai ở bàn tiệc 27.12 để quẩy hết mình nha!',
    emoji: '🎉',
    time: 'Hôm qua',
  },
];


const weddingConfig = {
  COUPLE: COUPLE_CONFIG,
  WEDDING: WEDDING_CONFIG,
  EVENTS: EVENTS_CONFIG,
  STORY: STORY_CONFIG,
  GALLERY: GALLERY_CONFIG,
  DRESS_CODE: DRESS_CODE_CONFIG,
  GIFT: GIFT_CONFIG,
  RSVP: RSVP_CONFIG,
  MUSIC: MUSIC_CONFIG,
  NAV: NAV_CONFIG,
  INITIAL_WISHES,
};

export default weddingConfig;
