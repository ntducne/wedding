import { getInvitationConfig } from '../src/invitationConfig.js';

export default async function handler(req, res) {
  if (!['POST', 'GET'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ message: 'Chỉ hỗ trợ GET và POST.' });
  }
  const { GOOGLE_SCRIPT_URL: url, RSVP_TOKEN: token } = process.env;
  if (!url || !token) return res.status(503).json({ message: 'Chưa cấu hình kết nối Google Sheet.' });
  try {
    const data = req.method === 'GET' ? {} : typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
    const action = req.method === 'GET' ? 'listWishes' : data.action === 'wish' ? 'wish' : 'rsvp';
    const invitationSide = action === 'rsvp' ? getInvitationConfig(process.env.VITE_INVITATION_SIDE).side : undefined;
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action,
        relation: data.relation,
        emoji: data.emoji,
        name: data.name,
        attending: data.attending,
        side: data.side,
        invitationSide,
        guests: data.guests,
        message: data.message,
        token,
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Upstream failure');
    const result = await response.json();
    if (result.ok !== true) return res.status(400).json({ message: result.message || 'Không thể xử lý yêu cầu.' });
    if (req.method === 'GET' && !Array.isArray(result.wishes)) {
      return res.status(502).json({ message: 'Apps Script chưa trả về danh sách lời chúc. Vui lòng kiểm tra phiên bản triển khai.' });
    }
    if (action === 'wish' &&
        (result.sheet !== 'Sổ Lưu Bút' || !Number.isInteger(result.row) || result.row < 2)) {
      return res.status(502).json({ message: 'Chưa xác nhận được dòng lưu lời chúc. Vui lòng liên hệ cô dâu/chú rể trước khi gửi lại.' });
    }
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(req.method === 'GET' ? { ok: true, wishes: result.wishes } : { ok: true, sheet: result.sheet, row: result.row });
  } catch {
    return res.status(502).json({ message: req.method === 'GET'
      ? 'Không thể tải lời chúc từ Google Sheet. Vui lòng thử lại sau.'
      : 'Chưa xác nhận được dữ liệu đã lưu. Vui lòng liên hệ cô dâu/chú rể trước khi gửi lại.' });
  }
}
