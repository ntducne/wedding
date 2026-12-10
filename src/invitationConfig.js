const hanoiInvitation = {
  side: 'groom',
  dateCompact: '27.12.2026',
  lunarDate: 'Tức ngày 19 tháng 11 năm Bính Ngọ',
  venue: {
    hallName: 'Sảnh Tiệc Paris',
    locationName: 'Trung Tâm Tiệc Cưới Hoàng Gia 2',
    address: '181 Nguyễn Huy Tưởng, Thanh Xuân, Hà Nội',
    province: 'Hà Nội',
  },
};

const haTinhInvitation = {
  side: 'bride',
  dateCompact: '19.12.2026',
  lunarDate: 'Tức ngày 11 tháng 11 năm Bính Ngọ',
  venue: {
    locationName: 'Thôn Ích Hậu',
    address: 'Xã Đông Kinh, Tỉnh Hà Tĩnh',
    province: 'Hà Tĩnh',
    mapCoordinates: '18.4386829,105.8358539',
  },
};

export function getInvitationConfig(side) {
  return side === 'bride' ? haTinhInvitation : hanoiInvitation;
}
