export const RELATIONS = [
  'Bạn bè thân thiết',
  'Họ Hàng & Gia Đình',
  'Đồng nghiệp & Đối tác',
  'Bạn cô dâu',
  'Bạn chú rể',
];

export const EMOJIS = ['🥂', '💖', '💐', '💍', '🎉', '👑'];

const MAX_NAME_LENGTH = 150;
const MAX_MESSAGE_LENGTH = 2000;
const RSVP_SIDES = ['groom', 'bride', 'both'];

function isPayload(data) {
  return data !== null && typeof data === 'object' && !Array.isArray(data);
}

function trimString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function parseRsvp(data, invitationSide) {
  if (!isPayload(data)) return null;

  const { message: rawMessage = '', guests: rawGuests } = data;
  if (typeof rawMessage !== 'string') return null;

  const name = trimString(data.name);
  const attending = trimString(data.attending);
  const side = trimString(data.side);
  const message = rawMessage.trim();

  if (!name || name.length > MAX_NAME_LENGTH || message.length > MAX_MESSAGE_LENGTH) return null;
  if (attending !== 'yes' && attending !== 'no') return null;
  if (!RSVP_SIDES.includes(side)) return null;

  let guests = 0;
  if (attending === 'yes') {
    if (typeof rawGuests !== 'string' && typeof rawGuests !== 'number') return null;
    guests = Number(String(rawGuests));
    if (!Number.isInteger(guests) || guests < 1 || guests > 5) return null;
  }

  return { name, attending, side, invitationSide, guests, message };
}

export function parseWish(data) {
  if (!isPayload(data)) return null;

  const name = trimString(data.name);
  const relation = trimString(data.relation);
  const emoji = trimString(data.emoji);
  const message = trimString(data.message);

  if (!name || name.length > MAX_NAME_LENGTH || !message || message.length > MAX_MESSAGE_LENGTH) return null;
  if (!RELATIONS.includes(relation) || !EMOJIS.includes(emoji)) return null;

  return { name, relation, emoji, message };
}

export function parseReactionBatch(data) {
  if (!isPayload(data)) return null;

  const { likes = 0, hearts = 0 } = data;
  if (!Number.isInteger(likes) || likes < 0 || likes > 50) return null;
  if (!Number.isInteger(hearts) || hearts < 0 || hearts > 50) return null;
  if (likes + hearts === 0) return null;

  return { likes, hearts };
}

const MAX_IMPORT_ROWS = 500;
const INVITATION_SIDES = ['groom', 'bride'];

function parseCreatedAt(value) {
  if (value === undefined) return new Date();
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseImportRow(type, row) {
  if (!isPayload(row)) return null;
  const createdAt = parseCreatedAt(row.createdAt);
  if (!createdAt) return null;

  let doc;
  if (type === 'rsvps') {
    if (!INVITATION_SIDES.includes(row.invitationSide)) return null;
    doc = parseRsvp(row, row.invitationSide);
  } else {
    doc = parseWish(row);
  }
  return doc && { ...doc, createdAt };
}

export function parseImportRows(type, data) {
  if (type !== 'rsvps' && type !== 'wishes') return null;
  if (!isPayload(data) || !Array.isArray(data.rows)) return null;
  if (data.rows.length === 0 || data.rows.length > MAX_IMPORT_ROWS) return null;

  const docs = data.rows.map((row) => parseImportRow(type, row));
  return docs.every(Boolean) ? docs : null;
}
