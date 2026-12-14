const SHEETS = {
  rsvps: {
    tab: 'RSVP',
    columns: [
      ['Thời gian gửi', 'createdAt'],
      ['Họ tên', 'name'],
      ['Bên khách mời', 'side'],
      ['Tham dự', 'attending'],
      ['Số người', 'guests'],
      ['Lời chúc', 'message'],
      ['Bên gửi lời mời', 'invitationSide'],
    ],
  },
  wishes: {
    tab: 'Sổ Lưu Bút',
    columns: [
      ['Thời gian gửi', 'createdAt'],
      ['Họ tên', 'name'],
      ['Mối quan hệ', 'relation'],
      ['Lời chúc', 'message'],
      ['Biểu tượng', 'emoji'],
    ],
  },
  reactions: {
    tab: 'Thích thiệp',
    columns: [
      ['Bên gửi lời mời', 'invitationSide'],
      ['likes', 'likes'],
      ['hearts', 'hearts'],
    ],
  },
};

const SIDE_LABELS = { groom: 'Nhà trai', bride: 'Nhà gái', both: 'Bạn chung' };
const LABELS = {
  side: SIDE_LABELS,
  attending: { yes: 'Có tham dự', no: 'Không tham dự' },
  invitationSide: SIDE_LABELS,
};

function safeText(value) {
  return typeof value === 'string' ? "'" + value : value;
}

function syncAll() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(0)) return;

  try {
    const properties = PropertiesService.getScriptProperties();
    const apiUrl = properties.getProperty('API_URL');
    const token = properties.getProperty('RSVP_TOKEN');
    if (!apiUrl || !token) throw new Error('Chưa cấu hình kết nối Google Sheet.');

    const exports = Object.entries(SHEETS).map(([type, { tab, columns }]) => {
      const response = UrlFetchApp.fetch(apiUrl + '?export=' + type, {
        headers: { Authorization: 'Bearer ' + token },
        muteHttpExceptions: true,
      });
      const status = response.getResponseCode();
      if (status !== 200) {
        console.error(status);
        throw new Error('Không thể xử lý yêu cầu.');
      }

      const result = JSON.parse(response.getContentText());
      if (result?.ok !== true || !Array.isArray(result.rows)) {
        throw new Error('Không thể xử lý yêu cầu.');
      }

      const rows = result.rows.map((row) => columns.map(([, field]) => {
        const value = row[field];
        if (field === 'createdAt') {
          return safeText(Utilities.formatDate(new Date(value), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss'));
        }
        return safeText(LABELS[field]?.[value] ?? value ?? '');
      }));
      const headers = columns.map(([label]) => safeText(label));
      return { tab, headers, rows };
    });

    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    for (const { tab, headers, rows } of exports) {
      const sheet = spreadsheet.getSheetByName(tab) || spreadsheet.insertSheet(tab);
      sheet.clearContents();
      sheet.getRange(1, 1, rows.length + 1, headers.length).setValues([headers, ...rows]);
      sheet.setFrozenRows(1);
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu('syncAll').addItem('syncAll', 'syncAll').addToUi();
}

function installTrigger() {
  for (const trigger of ScriptApp.getProjectTriggers()) {
    if (trigger.getHandlerFunction() === 'syncAll') {
      ScriptApp.deleteTrigger(trigger);
    }
  }
  ScriptApp.newTrigger('syncAll').timeBased().everyMinutes(15).create();
}
