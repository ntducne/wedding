const hanoiInvitation = {
  side: 'groom',
  dateCompact: '27.12.2026',
  venue: {
    locationName: 'Trung tâm Tiệc Cưới Hoàng Gia 2',
    address: 'Số 39, ngõ 74 Nguyễn Thị Định, Hà Nội',
    province: 'Hà Nội',
  },
};

const haTinhInvitation = {
  side: 'bride',
  dateCompact: '19.12.2026',
  venue: {
    locationName: 'Sân bóng Xóm Ích Hậu',
    address: 'Xã Đông Kinh, Tỉnh Hà Tĩnh',
    province: 'Hà Tĩnh',
    googleMapsUrl: 'https://maps.app.goo.gl/XxmVhjtVRLp4iQAh9?g_st=ic',
    mapCoordinates: '18.4386829,105.8358539',
  },
};

export function getInvitationConfig(side) {
  return side === 'bride' ? haTinhInvitation : hanoiInvitation;
}
