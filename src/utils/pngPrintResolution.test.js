import test from 'node:test';
import assert from 'node:assert/strict';
import { withPrintResolution } from './pngPrintResolution.js';

const source = new Uint8Array(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aGN8AAAAASUVORK5CYII=', 'base64'));
function chunks(png) {
  const result = [];
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  for (let offset = 8; offset < png.length;) {
    const length = view.getUint32(offset);
    result.push({ type: String.fromCharCode(...png.subarray(offset + 4, offset + 8)), data: png.slice(offset + 8, offset + 8 + length) });
    offset += length + 12;
  }
  return result;
}
test('writes 300 DPI without altering image pixels or dimensions', () => {
  const output = chunks(withPrintResolution(source, 300));
  assert.deepEqual(output.filter(c => c.type !== 'pHYs'), chunks(source));
  const resolution = output.find(c => c.type === 'pHYs').data;
  assert.equal(new DataView(resolution.buffer).getUint32(0), 11811);
  assert.equal(new DataView(resolution.buffer).getUint32(4), 11811);
  assert.equal(resolution[8], 1);
});
test('replaces existing DPI metadata instead of producing duplicate chunks', () => {
  const output = chunks(withPrintResolution(withPrintResolution(source, 96), 300));
  assert.equal(output.filter(c => c.type === 'pHYs').length, 1);
  assert.equal(new DataView(output.find(c => c.type === 'pHYs').data.buffer).getUint32(0), 11811);
});
