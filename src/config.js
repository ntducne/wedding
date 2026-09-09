/**
 * WEDDING INVITATION CONFIGURATION FILE
 * Tệp cấu hình thông tin đám cưới — Hoàng Minh & Ngọc An
 * 
 * Toàn bộ thông tin hiển thị trên website (tên, ngày giờ, địa điểm, chuyện tình,
 * thư viện ảnh, tài khoản mừng cưới, dress code, RSVP...) đều được quản lý tập trung tại đây.
 * Bạn có thể dễ dàng tùy biến thông tin tại tệp này mà không cần can thiệp vào mã nguồn giao diện.
 */

// 1. THÔNG TIN CẶP ĐÔI (COUPLE INFORMATION)
export const COUPLE_CONFIG = {
  groom: {
    fullName: 'Nguyễn Hoàng Minh',
    shortName: 'Hoàng Minh',
    nickName: 'Minh',
    role: 'CHÚ RỂ · GROOM',
    badge: 'PORTRAIT I',
    bio: '“Một người bạn đời điềm tĩnh, ấm áp và luôn muốn tạo dựng một mái ấm bình yên cho người mình yêu thương nhất.”',
    traits: ['Xử Nữ', 'Kiến Trúc Sư', 'Yêu Trà Đạo'],
    avatar: '/assets/groom.jpg',
    parents: {
      father: 'Ông Nguyễn Văn Hùng',
      mother: 'Bà Lê Thị Mỹ Lan',
      address: 'Quận Phú Nhuận, TP. Hồ Chí Minh',
    },
  },
  bride: {
    fullName: 'Trần Ngọc An',
    shortName: 'Ngọc An',
    nickName: 'An',
    role: 'CÔ DÂU · BRIDE',
    badge: 'PORTRAIT II',
    bio: '“Cô gái mang trái tim thuần khiết, yêu cái đẹp, nghệ thuật và nụ cười rạng ngời như đóa bạch trà đầu hạ.”',
    traits: ['Cự Giải', 'Nhà Thiết Kế', 'Yêu Hoa Cỏ'],
    avatar: '/assets/bride.jpg',
    parents: {
      father: 'Ông Trần Văn Quang',
      mother: 'Bà Hoàng Thị Mai',
      address: 'TP. Thủ Đức, TP. Hồ Chí Minh',
    },
  },
};

// Dữ liệu mẫu chuẩn xác theo mẫu thiệp @ST 1517 trong ảnh chụp thực tế
export const ST1517_SAMPLE_CONFIG = {
  groom: {
    fullName: 'NGUYỄN QUỐC CƯỜNG',
    shortName: 'QUỐC CƯỜNG',
    title: 'Trưởng Nam',
    parents: {
      father: 'Ông NGUYỄN VĂN HÀ',
      mother: 'Bà PHÙNG NGỌC THU',
      address: 'Quận 10, TP.HCM',
    },
  },
  bride: {
    fullName: 'PHẠM CHÂU GIANG',
    shortName: 'CHÂU GIANG',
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

// Dữ liệu mẫu thiệp @ST 1558
export const ST1558_SAMPLE_CONFIG = {
  groom: {
    fullName: 'Lê Minh',
    shortName: 'Lê Minh',
    parents: {
      father: 'Ông Lê Văn Hùng',
      mother: 'Bà Nguyễn Thị Mỹ Lan',
      address: 'K701/49 Nguyễn Văn Linh, Thạc Gián, Thanh Khê, TP. Đà Nẵng',
    },
  },
  bride: {
    fullName: 'Nguyễn Thị Anh Thi',
    shortName: 'Anh Thi',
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

// 2. NGÀY VÀ THỜI GIAN ĐÁM CƯỚI (WEDDING DATE & TIME)
export const WEDDING_CONFIG = {
  // Mốc thời gian kích hoạt bộ đếm ngược (ISO format)
  targetDate: new Date('2026-12-12T16:30:00+07:00'),
  
  // Hiển thị ngày trên Hero & Dải băng
  day: '12',
  monthYear: 'THÁNG MƯỜI HAI · 2026',
  dayOfWeek: 'THỨ BẢY',
  dateCompact: '12.12.2026',
  timeCompact: '12.12',
  lunarDate: 'Tức ngày 04 tháng 11 năm Bính Ngọ',
  
  // Thông điệp & Châm ngôn tình yêu
  editionBadge: 'EDITION N° 12 · TRÂN TRỌNG KÍNH MỜI',
  romanticQuote: '“Hạnh phúc lớn nhất của cuộc đời là tìm được một người cùng ta già đi.”',
  invitationMessage: '“Sự hiện diện của Quý khách là niềm vinh hạnh to lớn và lời chúc phúc quý giá nhất cho khởi đầu hôn nhân của chúng mình.”',
  footerQuote: '“Tình yêu chân thật không bao giờ có hồi kết. Nó chỉ ngày một sâu đậm hơn theo năm tháng.”',
  footerLocationTag: '12 · 12 · 2026 — WHITE PALACE, TP. HỒ CHÍ MINH',
  
  // Ảnh nền chính của bìa tạp chí Hero
  heroImage: '/assets/wedding-hero.png',
};

// 3. CÁC SỰ KIỆN & LỄ CƯỚI (WEDDING EVENTS & ITINERARY)
export const EVENTS_CONFIG = {
  ceremony: {
    subtitle: 'NGHI LỄ TRUYỀN THỐNG',
    title: 'Lễ Gia Tiên',
    description: 'Nghi thức báo cáo ông bà tổ tiên & gắn kết hai họ',
    time: '09:00 — Thứ Bảy, 12.12.2026',
    lunarTime: '(Tức ngày 04 tháng 11 năm Bính Ngọ)',
    locationName: 'Tư Gia Nhà Gái',
    address: '45 Đường số 8, Phường An Khánh, TP. Thủ Đức, TP. Hồ Chí Minh',
  },
  reception: {
    subtitle: 'TIỆC MỪNG CHÍNH THỨC',
    title: 'Lễ Thành Hôn & Tiệc Cưới',
    description: 'Đón tiếp quý quan khách, đối tác & bạn bè thân thiết',
    program: [
      '16:30 — Đón khách & Welcome Drinks',
      '17:30 — Nghi thức làm lễ & Khui rượu chúc mừng',
      '18:00 — Khai tiệc, hòa tấu âm nhạc & trò chơi',
    ],
    locationName: 'Trung Tâm Hội Nghị White Palace',
    venueDetails: 'Sảnh Grand Ballroom · 194 Hoàng Văn Thụ, Phường 9, Quận Phú Nhuận, TP. HCM',
    address: '194 Hoàng Văn Thụ, Phường 9, Phú Nhuận, TP. HCM',
    googleMapsUrl: 'https://maps.google.com/?q=White+Palace+Hoang+Van+Thu+Phu+Nhuan',
    get googleCalendarUrl() {
      const title = encodeURIComponent(`Lễ Cưới ${COUPLE_CONFIG.groom.shortName} & ${COUPLE_CONFIG.bride.shortName}`);
      const details = encodeURIComponent(`Trân trọng kính mời quý khách đến dự tiệc cưới của ${COUPLE_CONFIG.groom.shortName} và ${COUPLE_CONFIG.bride.shortName}!`);
      const location = encodeURIComponent(`${this.locationName} ${this.address}`);
      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=20261212T093000Z/20261212T140000Z&details=${details}&location=${location}`;
    },
  },
};

// 4. CHUYỆN TÌNH CHÚNG MÌNH (LOVE STORY CHRONICLE)
export const STORY_CONFIG = [
  {
    roman: 'CHAPTER I',
    date: '10.2020',
    title: 'Ánh Nhìn Đầu Tiên',
    content: 'Một chiều thu ngẫu hứng tại quán sách nhỏ ven đường. Một cuốn sách cùng yêu thích đã bắt đầu cho chuỗi ngày trò chuyện không hồi kết.',
    side: 'left',
  },
  {
    roman: 'CHAPTER II',
    date: '04.2022',
    title: 'Đà Lạt & Những Giấc Mơ',
    content: 'Cùng nhau đón sương sớm trên đỉnh đồi thông, sẻ chia tách trà ấm và nhận ra người bên cạnh chính là mảnh ghép tìm kiếm bấy lâu.',
    side: 'right',
  },
  {
    roman: 'CHAPTER III',
    date: '11.2024',
    title: 'Thấu Hiểu & Đồng Hành',
    content: 'Đi qua những ngày bão giông và áp lực công việc, chỉ cần một cái ôm bình yên mỗi tối cũng đủ xoa dịu mọi âu lo.',
    side: 'left',
  },
  {
    roman: 'CHAPTER IV',
    date: '05.2025',
    title: 'Lời Cầu Hôn Dưới Ánh Hoàng Hôn',
    content: 'Bên bờ biển hoàng hôn lộng gió, chiếc nhẫn được trao tay trong nước mắt hạnh phúc và câu trả lời ngọt ngào: “Em đồng ý”.',
    side: 'right',
  },
  {
    roman: 'CHAPTER V',
    date: '12.12.2026',
    title: 'Ngày Chung Đôi Trọn Đời',
    content: 'Khoảnh khắc thiêng liêng nhất khi chúng mình chính thức nắm tay nhau bước vào lễ đường, mở ra một hành trình hôn nhân viên mãn.',
    side: 'left',
  },
];

// 5. ALBUM ẢNH KHOẢNH KHẮC (GALLERY PHOTOS & CATEGORIES)
export const GALLERY_CONFIG = {
  categories: [
    { id: 'all', label: 'TẤT CẢ' },
    { id: 'prewedding', label: 'PRE-WEDDING' },
    { id: 'portrait', label: 'CHÂN DUNG' },
    { id: 'detail', label: 'CHI TIẾT CƯỚI' },
  ],
  photos: [
    {
      src: '/assets/wedding-hero.png',
      title: 'Khoảnh Khắc Bình Minh',
      caption: 'Nơi hai trái tim bắt đầu chung một nhịp đập dịu êm.',
      category: 'prewedding',
    },
    {
      src: '/assets/gallery-1.jpg',
      title: 'Bước Cùng Hạnh Phúc',
      caption: 'Nụ cười rạng ngời trên con đường ngập tràn hương hoa và tình yêu.',
      category: 'prewedding',
    },
    {
      src: '/assets/groom.jpg',
      get title() { return `Chú Rể ${COUPLE_CONFIG.groom.shortName}`; },
      caption: 'Bờ vai vững chãi và là chỗ dựa bình yên suốt cuộc đời.',
      category: 'portrait',
    },
    {
      src: '/assets/bride.jpg',
      get title() { return `Cô Dâu ${COUPLE_CONFIG.bride.shortName}`; },
      caption: 'Vẻ đẹp dịu dàng và nụ cười thắp sáng mọi sớm mai.',
      category: 'portrait',
    },
    {
      src: '/assets/gallery-2.jpg',
      title: 'Nhẫn Cưới & Lời Thề Nguyện',
      caption: 'Hai chiếc nhẫn trao tay, bản giao hưởng tình yêu trăm năm bắt đầu.',
      category: 'detail',
    },
    {
      src: '/assets/gallery-3.jpg',
      title: 'Bàn Tiệc Dưới Ánh Sao',
      caption: 'Không gian ấm cúng, lung linh nến hoa đón chào những người thương.',
      category: 'detail',
    },
  ],
};

// 6. GỢI Ý MÀU SẮC TRANG PHỤC (DRESS CODE PALETTE)
export const DRESS_CODE_CONFIG = [
  { name: 'Đỏ Rượu Marsala', subtitle: 'Lụa Satin', color: '#742636', border: 'border-white/40' },
  { name: 'Be Sữa Champagne', subtitle: 'Voan Tơ', color: '#F4EFE6', border: 'border-[#D4AF37]/50' },
  { name: 'Xanh Emerald', subtitle: 'Nhung Tuyết', color: '#132219', border: 'border-white/40' },
  { name: 'Trắng Ngà Pearl', subtitle: 'Linen Cao Cấp', color: '#FFFFFF', border: 'border-[#D4AF37]/50' },
];

// 7. HỘP MỪNG CƯỚI & TÀI KHOẢN NGÂN HÀNG (WEDDING GIFT BOX & QR)
export const GIFT_CONFIG = {
  groom: {
    bankName: 'Vietcombank',
    branch: 'Chi nhánh TP. HCM',
    accountNumber: '1028701928',
    accountHolder: 'NGUYEN HOANG MINH',
    qrUrl: 'https://api.vietqr.io/image/970436-1028701928-compact.png?accountName=NGUYEN%20HOANG%20MINH&amount=0',
  },
  bride: {
    bankName: 'Techcombank',
    branch: 'Chi nhánh Sài Gòn',
    accountNumber: '19036781239',
    accountHolder: 'TRAN NGOC AN',
    qrUrl: 'https://api.vietqr.io/image/970407-19036781239-compact.png?accountName=TRAN%20NGOC%20AN&amount=0',
  },
};

// 8. CẤU HÌNH XÁC NHẬN THAM DỰ (RSVP CONFIGURATION)
export const RSVP_CONFIG = {
  apiUrl: 'https://ntducsite.vercel.app/api/wedding',
  deadline: '25.11.2026',
  note: 'Vui lòng phản hồi trước ngày 25.11.2026 để chúng mình sắp xếp bàn tiệc chu đáo nhất.',
  relations: [
    'Bạn bè thân thiết',
    'Họ Hàng & Gia Đình',
    'Đồng nghiệp & Đối tác',
    'Bạn cô dâu',
    'Bạn chú rể',
  ],
};

// 9. NHẠC NỀN LÃNG MẠN (AUDIO CONFIGURATION)
export const MUSIC_CONFIG = {
  title: 'Canon in D',
  composer: 'Johann Pachelbel',
  subtitle: 'Piano & Overtone Harmonics',
};

// 10. ĐIỀU HƯỚNG VÀ MENU (NAVIGATION LINKS)
export const NAV_CONFIG = [
  { href: '#couple', label: 'Cặp Đôi', mobileLabel: 'Cô Dâu & Chú Rể' },
  { href: '#story', label: 'Chuyện Tình', mobileLabel: 'Chuyện Tình Yêu' },
  { href: '#event', label: 'Lễ Cưới', mobileLabel: 'Lễ Cưới & Tiệc Mừng' },
  { href: '#gallery', label: 'Khoảnh Khắc', mobileLabel: 'Album Khoảnh Khắc' },
  { href: '#wishes', label: 'Sổ Lưu Bút', mobileLabel: 'Sổ Lưu Bút Hoàng Gia' },
  { href: '#gift', label: 'Mừng Cưới', mobileLabel: 'Hộp Mừng Cưới' },
];

// 11. DỮ LIỆU LỜI CHÚC MẪU (INITIAL GUESTBOOK WISHES)
export const INITIAL_WISHES = [
  {
    id: 1,
    name: 'Bảo Trâm & Minh Khang',
    relation: 'Phù dâu & Bạn thân',
    message: 'Chúc mừng đôi bạn trẻ bước vào chương mới rực rỡ nhất! Chúc Hoàng Minh & Ngọc An một đời an yên, cùng nhau đi khắp thế gian và lúc nào cũng ngọt ngào như ngày đầu!',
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
    message: 'Chúc mừng người anh em đã tìm thấy bến đỗ bình yên của cuộc đời! Hẹn gặp cả hai ở bàn tiệc đêm 12.12 để quẩy hết mình nha!',
    emoji: '🎉',
    time: 'Hôm qua',
  },
];

// Export tổng hợp mặc định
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
