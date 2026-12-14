function handleWeddingReaction_(data, spreadsheet) {
  const { action, invitationSide, ipKey } = data;
  if (!['getReaction', 'like'].includes(action) ||
      !['bride', 'groom'].includes(invitationSide) ||
      typeof ipKey !== 'string' || !/^[a-f0-9]{64}$/.test(ipKey)) {
    return { ok: false, message: 'Dữ liệu không hợp lệ.' };
  }

  if (action === 'getReaction') return readWeddingReaction_(spreadsheet, invitationSide, ipKey);

  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const state = readWeddingReaction_(spreadsheet, invitationSide, ipKey);
    if (state.liked) return state;

    const sheet = spreadsheet.getSheetByName('Thích thiệp') || spreadsheet.insertSheet('Thích thiệp');
    sheet.appendRow([invitationSide, ipKey, new Date()]);
    SpreadsheetApp.flush();
    return { ok: true, liked: true, count: state.count + 1 };
  } finally {
    lock.releaseLock();
  }
}

function readWeddingReaction_(spreadsheet, invitationSide, ipKey) {
  const sheet = spreadsheet.getSheetByName('Thích thiệp');
  const lastRow = sheet?.getLastRow() || 0;
  if (!lastRow) return { ok: true, liked: false, count: 0 };

  const keys = new Set(sheet.getRange(1, 1, lastRow, 2).getDisplayValues()
    .filter(([side, key]) => side === invitationSide && key)
    .map(([, key]) => key));
  return { ok: true, liked: keys.has(ipKey), count: keys.size };
}
