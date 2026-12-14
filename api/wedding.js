import { createHmac } from 'node:crypto';
import { isIP } from 'node:net';
import { getInvitationConfig } from '../src/invitationConfig.js';

function getReactionIp(req) {
  const address = process.env.VERCEL === '1'
    ? req.headers['x-vercel-forwarded-for']
    : req.socket?.remoteAddress;
  if (typeof address !== 'string') return null;

  const ip = address.trim();
  if (isIP(ip) === 4) return ip;
  if (isIP(ip) !== 6 || ip.includes('%')) return null;

  const normalized = new URL(`http://[${ip}]/`).hostname.slice(1, -1);
  const mapped = /^::ffff:([a-f0-9]+):([a-f0-9]+)$/.exec(normalized);
  if (!mapped) return normalized;

  const high = Number.parseInt(mapped[1], 16);
  const low = Number.parseInt(mapped[2], 16);
  return [high >> 8, high & 255, low >> 8, low & 255].join('.');
}

async function handleReaction(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const { GOOGLE_SCRIPT_URL: url, RSVP_TOKEN: token, WEDDING_REACTION_KEY: key } = process.env;
  if (!key || !url || !token) return res.status(503).json({ message: 'Chưa cấu hình kết nối Google Sheet.' });
  const contentType = req.headers['content-type'];
  if (req.method === 'POST' && (typeof contentType !== 'string' || contentType.split(';')[0] !== 'application/json')) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
  }

  const ip = getReactionIp(req);
  if (!ip) return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });

  const invitationSide = getInvitationConfig(process.env.VITE_INVITATION_SIDE).side;
  const ipKey = createHmac('sha256', key).update(`${invitationSide}:${ip}`).digest('hex');
  const action = req.method === 'POST' ? 'like' : 'getReaction';

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, invitationSide, ipKey, token }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.ok) {
      const result = await response.json();
      if (result.ok === true && typeof result.liked === 'boolean' &&
          Number.isSafeInteger(result.count) && result.count >= Number(result.liked) &&
          (action === 'getReaction' || result.liked)) {
        return res.status(200).json({ ok: true, liked: result.liked, count: result.count });
      }
    }
  } catch {}

  return res.status(502).json({ message: 'Không thể xử lý yêu cầu.' });
}

export default async function handler(req, res) {
  if (!['POST', 'GET'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ message: 'Chỉ hỗ trợ GET và POST.' });
  }
  const requestUrl = new URL(req.url || '/', 'http://localhost');
  if (requestUrl.searchParams.get('reaction') === '1') return handleReaction(req, res);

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
