const hanoiInvitation = {
  side: 'groom',
  dateCompact: '27.12.2026',
  lunarDate: 'Tức ngày 19 tháng 11 năm Bính Ngọ',
  venue: {
    locationName: 'Trung tâm Tiệc Cưới Hoàng Gia 2',
    address: 'Số 39, ngõ 74 Nguyễn Thị Định, Hà Nội',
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
    googleMapsUrl: 'https://maps.app.goo.gl/HLWGj7akUDKSx2nY6?g_st=ic',
    mapCoordinates: '18.4386829,105.8358539',
  },
};

export function getInvitationConfig(side) {
  return side === 'bride' ? haTinhInvitation : hanoiInvitation;
}
