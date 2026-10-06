export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Chỉ hỗ trợ POST.' });
  }
  const { GOOGLE_SCRIPT_URL: url, RSVP_TOKEN: token } = process.env;
  if (!url || !token) return res.status(503).json({ message: 'Chưa cấu hình kết nối Google Sheet.' });
  try {
    const data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!data || typeof data !== 'object' || Array.isArray(data)) return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: data.name, phone: data.phone, attending: data.attending, side: data.side, guests: data.guests, message: data.message, token }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Upstream failure');
    const result = await response.json();
    if (result.ok !== true) return res.status(400).json({ message: result.message || 'Không thể lưu xác nhận.' });
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ message: 'Chưa xác nhận được dữ liệu đã lưu. Vui lòng liên hệ cô dâu/chú rể trước khi gửi lại.' });
  }
}
