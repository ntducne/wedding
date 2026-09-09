import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { toCanvas, getFontEmbedCSS } from 'html-to-image';
import { zipSync, strToU8 } from 'fflate';
import { withPrintResolution } from './pngPrintResolution.js';

export const PRINT_DPI = 300;

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Render an isolated snapshot, so display mode and subsequent edits cannot affect a download. */
export async function exportWeddingCards({ cards, format, onProgress }) {
  const host = document.createElement('div');
  host.className = 'st1594-export-stage';
  host.setAttribute('aria-hidden', 'true');
  host.inert = true;
  document.body.appendChild(host);
  const root = createRoot(host);
  const files = {};
  let pdf;
  try {
    flushSync(() => root.render(<>{cards.map((card) => (
      <div key={card.id} data-export-card={card.id} style={{ width: card.widthMm * 2.5, height: card.heightMm * 2.5 }}>
        {card.element}
      </div>
    ))}</>));
    await document.fonts.ready;
    const fontEmbedCSS = (await getFontEmbedCSS(host)).replace(/font-display:\s*swap/g, 'font-display: block');
    await document.fonts.ready;
    if (format === 'pdf') {
      const { jsPDF } = await import('jspdf');
      const first = cards[0];
      pdf = new jsPDF({ unit: 'mm', format: [first.widthMm, first.heightMm], orientation: first.widthMm > first.heightMm ? 'landscape' : 'portrait', compress: true });
      pdf.setProperties({ title: 'Bo 6 thiep cuoi - 300 DPI', subject: 'Print at actual size / 100%' });
    }
    for (const [index, card] of cards.entries()) {
      onProgress(`Đang xuất thẻ ${index + 1}/6…`);
      // Yield between large canvases to keep the progress indicator responsive.
      await new Promise((resolve) => setTimeout(resolve, 0));
      const node = host.querySelector(`[data-export-card="${card.id}"]`);
      const canvas = await toCanvas(node, {
        fontEmbedCSS,
        pixelRatio: 1,
        canvasWidth: Math.round(card.widthMm / 25.4 * PRINT_DPI),
        canvasHeight: Math.round(card.heightMm / 25.4 * PRINT_DPI),
        backgroundColor: '#fffefd',
      });
      const blob = await new Promise((resolve, reject) => canvas.toBlob((value) => value ? resolve(value) : reject(new Error('Không thể tạo ảnh PNG.')), 'image/png'));
      const png = withPrintResolution(new Uint8Array(await blob.arrayBuffer()), PRINT_DPI);
      if (pdf) {
        if (index) pdf.addPage([card.widthMm, card.heightMm], card.widthMm > card.heightMm ? 'landscape' : 'portrait');
        pdf.addImage(png, 'PNG', 0, 0, card.widthMm, card.heightMm, card.id, 'FAST');
      } else {
        files[`${String(index + 1).padStart(2, '0')}-${card.id}-300dpi.png`] = png;
      }
      canvas.width = 0;
      canvas.height = 0;
    }
    onProgress('Đang đóng gói tập tin…');
    if (pdf) {
      saveBlob(pdf.output('blob'), 'bo-6-thiep-cuoi-in-300dpi.pdf');
    } else {
      files['HUONG-DAN-IN.txt'] = strToU8('Bộ 6 thẻ cưới · 300 DPI\nThẻ dọc: 140 × 198 mm. Mặt trước phong bì: 220 × 152 mm.\nIn ở kích thước thực / 100%, không chọn Fit to page.\nMàu RGB, chưa có tràn lề hoặc đường bế. Thẻ phong bì mở là hình minh họa, không phải khuôn bế.\n');
      saveBlob(new Blob([zipSync(files, { level: 0 })], { type: 'application/zip' }), 'bo-6-thiep-cuoi-png-300dpi.zip');
    }
  } finally {
    root.unmount();
    host.remove();
  }
}
