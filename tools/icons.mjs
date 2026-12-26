// Custom minimalist BAS split-ledger icon for au-abn-bas (#f5f3ec & #d9a441 on #1d5b49 eucalyptus).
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

function inRoundedBox(px, py, x1, y1, x2, y2, r) {
  const cx = Math.max(x1 + r, Math.min(x2 - r, px));
  const cy = Math.max(y1 + r, Math.min(y2 - r, py));
  return Math.hypot(px - cx, py - cy) <= r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const r = n * 0.045;
  const barR = n * 0.03;
  // Ledger card outline + 3 stepped proportion bars (1/11 GST gold accent + net/tax splits)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      const outer = inRoundedBox(u, v, n * 0.16, n * 0.16, n * 0.84, n * 0.84, r);
      const inner = inRoundedBox(u, v, n * 0.21, n * 0.21, n * 0.79, n * 0.79, r * 0.65);
      const border = outer && !inner;

      // Top bar: 10/11 paper + 1/11 gold GST slice
      const bar1L = inRoundedBox(u, v, n * 0.27, n * 0.29, n * 0.58, n * 0.39, barR);
      const bar1R = inRoundedBox(u, v, n * 0.61, n * 0.29, n * 0.73, n * 0.39, barR);
      // Middle bar: BAS 1A-1B net
      const bar2 = inRoundedBox(u, v, n * 0.27, n * 0.45, n * 0.67, n * 0.55, barR);
      // Bottom bar: PAYG reserve + threshold dot
      const bar3 = inRoundedBox(u, v, n * 0.27, n * 0.61, n * 0.53, n * 0.71, barR);
      const dot = Math.hypot(u - n * 0.67, v - n * 0.66) <= n * 0.055;

      let color = 0x1d5b49;
      if (bar1R || dot) color = 0xd9a441;
      else if (border || bar1L || bar2 || bar3) color = 0xf5f3ec;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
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
