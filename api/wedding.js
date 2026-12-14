import { createHash, timingSafeEqual } from 'node:crypto';
import { getInvitationConfig } from '../src/invitationConfig.js';
import { getDb } from './_lib/db.js';
import { SEED_RSVPS, SEED_WISHES } from './_lib/seedData.js';
import { addReactions, exportRows, getReactions, importRows, insertRsvp, insertWish, listWishes } from './_lib/store.js';
import { parseImportRows, parseReactionBatch, parseRsvp, parseWish } from './_lib/validate.js';

async function handleReaction(req, res) {
  let batch;
  if (req.method === 'POST') {
    const contentType = req.headers['content-type'];
    if (typeof contentType !== 'string' || contentType.split(';')[0] !== 'application/json') {
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
    }

    try {
      const data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
      batch = parseReactionBatch(data);
    } catch {
      return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
    }
    if (!batch) return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
  }

  const invitationSide = getInvitationConfig(process.env.VITE_INVITATION_SIDE).side;
  try {
    const db = await getDb();
    const result = batch ? await addReactions(db, invitationSide, batch) : await getReactions(db, invitationSide);
    return res.status(200).json({ ok: true, ...result });
  } catch {
    return res.status(502).json({ message: 'Không thể xử lý yêu cầu.' });
  }
}

function hasExportToken(authorization) {
  const token = process.env.RSVP_TOKEN;
  if (!token || typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) return false;

  const providedHash = createHash('sha256').update(authorization.slice('Bearer '.length)).digest();
  const expectedHash = createHash('sha256').update(token).digest();
  return timingSafeEqual(providedHash, expectedHash);
}

async function handleExport(req, res, type) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Chỉ hỗ trợ GET và POST.' });
  }
  if (!hasExportToken(req.headers.authorization)) {
    return res.status(401).json({ message: 'Không thể xử lý yêu cầu.' });
  }
  if (!['rsvps', 'wishes', 'reactions'].includes(type)) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
  }

  try {
    const rows = await exportRows(await getDb(), type);
    return res.status(200).json({ ok: true, rows });
  } catch {
    return res.status(502).json({ message: 'Không thể xử lý yêu cầu.' });
  }
}

async function handleImport(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Chỉ hỗ trợ GET và POST.' });
  }
  if (!hasExportToken(req.headers.authorization)) {
    return res.status(401).json({ message: 'Không thể xử lý yêu cầu.' });
  }

  try {
    const db = await getDb();
    const inserted = {
      rsvps: await importRows(db, 'rsvps', parseImportRows('rsvps', { rows: SEED_RSVPS })),
      wishes: await importRows(db, 'wishes', parseImportRows('wishes', { rows: SEED_WISHES })),
    };
    return res.status(200).json({ ok: true, inserted });
  } catch {
    return res.status(502).json({ message: 'Không thể xử lý yêu cầu.' });
  }
}

async function handleSubmission(req, res) {
  let data;
  try {
    data = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });
  }

  const isWish = data?.action === 'wish';
  const doc = isWish ? parseWish(data) : parseRsvp(data, getInvitationConfig(process.env.VITE_INVITATION_SIDE).side);
  if (!doc) return res.status(400).json({ message: 'Dữ liệu không hợp lệ.' });

  try {
    const insert = isWish ? insertWish : insertRsvp;
    const id = await insert(await getDb(), doc);
    return res.status(200).json({ ok: true, id });
  } catch {
    return res.status(502).json({ message: 'Chưa xác nhận được dữ liệu đã lưu. Vui lòng liên hệ cô dâu/chú rể trước khi gửi lại.' });
  }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (!process.env.MONGODB_URI) {
    return res.status(503).json({ message: 'Chưa cấu hình kết nối Google Sheet.' });
  }

  const { searchParams } = new URL(req.url || '/', 'http://localhost');
  const exportType = searchParams.get('export');
  if (exportType !== null) return handleExport(req, res, exportType);
  if (searchParams.get('import') !== null) return handleImport(req, res);
  if (!['POST', 'GET'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ message: 'Chỉ hỗ trợ GET và POST.' });
  }
  if (searchParams.get('reaction') === '1') return handleReaction(req, res);
  if (req.method === 'POST') return handleSubmission(req, res);

  try {
    const wishes = await listWishes(await getDb());
    return res.status(200).json({ ok: true, wishes });
  } catch {
    return res.status(502).json({ message: 'Không thể tải lời chúc từ Google Sheet. Vui lòng thử lại sau.' });
  }
}
