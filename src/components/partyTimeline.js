import { TIMELINE_CONFIG } from '../config';

const descriptions = {
  'Lễ đính hôn': 'Hai gia đình sum họp, trao nhau lời hẹn trước sự chứng kiến của người thân.',
  'Check-in': 'Đón khách, chụp ảnh lưu niệm và nhận những lời chúc đầu tiên.',
  'Ăn tiệc': 'Cùng nhau nâng ly, thưởng thức bữa tiệc và chung vui trong ngày trọng đại.',
  'Đón khách': 'Chào đón người thân, bạn bè và chụp ảnh lưu niệm cùng cô dâu chú rể.',
  'Làm lễ': 'Khoảnh khắc thiêng liêng khi hai chúng mình chính thức về chung một nhà.',
};

const illustrations = ['a30695a3ec', '2788b7f09c', '399528855c'];

export const partyTimeline = TIMELINE_CONFIG.map((item, index) => ({
  ...item,
  description: descriptions[item.title] || '',
  illustration: `/assets/cl3/${illustrations[index]}.png`,
}));
