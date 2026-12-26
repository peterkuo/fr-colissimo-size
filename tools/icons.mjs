// Parcel box icon for Colissimo & Mondial Relay Finder (FR).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, cx, cy, hw, hh, r) {
  const dx = Math.max(Math.abs(x - cx) - (hw - r), 0);
  const dy = Math.max(Math.abs(y - cy) - (hh - r), 0);
  return dx * dx + dy * dy <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const cx = n / 2;
  const cy = n / 2;
  const hw = n * 0.28;
  const hh = n * 0.25;
  const r = n * 0.045;
  const stroke = n * 0.042;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const outer = inRoundedRect(px, py, cx, cy, hw, hh, r);
      const inner = inRoundedRect(px, py, cx, cy, hw - stroke, hh - stroke, Math.max(1, r - stroke * 0.5));
      const boxBorder = outer && !inner;
      const topFlapLine = outer && Math.abs(py - (cy - hh * 0.36)) < stroke * 0.45;
      const tapeTab = inner && Math.abs(px - cx) < n * 0.052 && py >= (cy - hh * 0.36) && py <= (cy + hh * 0.16);
      const dimTick = inner && Math.abs(py - (cy + hh * 0.48)) < stroke * 0.35 && Math.abs(px - cx) < hw * 0.48;

      const isInk = boxBorder || topFlapLine || tapeTab || dimTick;
      data.writeUIntBE(isInk ? 0xf5f3ec : 0x345747, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
