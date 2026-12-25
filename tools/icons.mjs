// Original anti-aliased walnut kalimba icon generator (zero dependencies).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function u32(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n >>> 0);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([u32(data.length), input, u32(crc32(input))]);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function mix(a, b, t) {
  return a + (b - a) * clamp(t, 0, 1);
}

function sdfRoundRect(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - hw + r;
  const dy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function blend(dst, r, g, b, alpha) {
  const a = clamp(alpha, 0, 1);
  dst[0] = mix(dst[0], r, a);
  dst[1] = mix(dst[1], g, a);
  dst[2] = mix(dst[2], b, a);
}

function sample(u, v) {
  // Warm paper background (#eae4d8 -> subtle radial vignette)
  const bgDist = Math.hypot(u - 0.5, v - 0.48);
  const bg = [
    mix(238, 224, bgDist * 1.15),
    mix(232, 217, bgDist * 1.15),
    mix(221, 204, bgDist * 1.15)
  ];

  // Subtle drop shadow under walnut body
  const shDist = sdfRoundRect(u, v - 0.025, 0.5, 0.515, 0.305, 0.355, 0.085);
  if (shDist < 0.06) {
    const shAlpha = (1 - clamp((shDist + 0.01) / 0.07, 0, 1)) * 0.24;
    blend(bg, 38, 26, 17, shAlpha);
  }

  // American black walnut body
  const bodyDist = sdfRoundRect(u, v, 0.5, 0.51, 0.30, 0.35, 0.08);
  if (bodyDist < 0.012) {
    const edgeA = 1 - clamp((bodyDist + 0.004) / 0.012, 0, 1);
    const grain =
      Math.sin((u * 42 + Math.sin(v * 9) * 0.55) * 1.0) * 0.5 +
      Math.sin((u * 96 + Math.cos(v * 14) * 0.4) * 1.0) * 0.25 +
      Math.sin((u * 18) * 1.0) * 0.25;
    const gNorm = grain * 0.5 + 0.5;
    const bevel = mix(1.09, 0.80, clamp((v - 0.16) / 0.72, 0, 1));
    const wr = mix(86, 128, gNorm) * bevel;
    const wg = mix(54, 83, gNorm) * bevel;
    const wb = mix(34, 52, gNorm) * bevel;
    const bodyCol = [wr, wg, wb];

    // Inner side rim highlight (smooth continuous vertical transition)
    if (bodyDist > -0.028) {
      const rim = clamp((bodyDist + 0.028) / 0.028, 0, 1);
      const topFade = mix(0.22, 0.07, clamp((v - 0.18) / 0.65, 0, 1));
      blend(bodyCol, 198, 160, 124, rim * topFade);
    }

    // Soundhole rosette (maple inlay rings) + deep sound chamber
    const holeD = Math.hypot(u - 0.5, v - 0.615);
    const outerRing = Math.abs(holeD - 0.145);
    const innerRing = Math.abs(holeD - 0.130);
    if (outerRing < 0.008) {
      blend(bodyCol, 224, 199, 160, (1 - outerRing / 0.008) * 0.78);
    }
    if (innerRing < 0.005) {
      blend(bodyCol, 206, 174, 128, (1 - innerRing / 0.005) * 0.55);
    }
    if (holeD < 0.123) {
      const hEdge = 1 - clamp((holeD - 0.114) / 0.009, 0, 1);
      const cavGrad = clamp((0.615 - v) / 0.22 + 0.5, 0, 1);
      blend(bodyCol, mix(36, 18, cavGrad), mix(22, 11, cavGrad), mix(14, 8, cavGrad), hEdge);
    }

    // Maple/brass saddle bar across upper body
    const barDist = sdfRoundRect(u, v, 0.5, 0.242, 0.275, 0.017, 0.006);
    if (barDist < 0.008) {
      const bA = 1 - clamp((barDist + 0.002) / 0.008, 0, 1);
      const shine = mix(226, 146, clamp((v - 0.225) / 0.034, 0, 1));
      blend(bodyCol, shine, shine - 10, shine - 26, bA);
    }

    // Lower bridge strip shadow
    const brShadow = sdfRoundRect(u, v, 0.5, 0.273, 0.275, 0.009, 0.004);
    if (brShadow < 0.012) {
      blend(bodyCol, 28, 16, 10, (1 - clamp((brShadow + 0.002) / 0.012, 0, 1)) * 0.45);
    }

    blend(bg, bodyCol[0], bodyCol[1], bodyCol[2], edgeA);
  }

  // 7 iconic spring steel tines (symmetric V-profile, overhanging above top edge)
  const tines = [
    { x: 0.305, len: 0.27, accent: false },
    { x: 0.370, len: 0.315, accent: false },
    { x: 0.435, len: 0.365, accent: true },
    { x: 0.500, len: 0.415, accent: false },
    { x: 0.565, len: 0.365, accent: true },
    { x: 0.630, len: 0.315, accent: false },
    { x: 0.695, len: 0.27, accent: false }
  ];
  const tineTop = 0.205;
  for (const t of tines) {
    const hw = 0.0205;
    const cy = tineTop + t.len * 0.5;
    // Soft tine shadow onto walnut
    const ts = sdfRoundRect(u - 0.005, v - 0.012, t.x, cy, hw, t.len * 0.5, 0.018);
    if (ts < 0.018) {
      blend(bg, 22, 14, 9, (1 - clamp((ts + 0.002) / 0.018, 0, 1)) * 0.36);
    }
    const td = sdfRoundRect(u, v, t.x, cy, hw, t.len * 0.5, 0.018);
    if (td < 0.007) {
      const a = 1 - clamp((td + 0.002) / 0.007, 0, 1);
      const spec = 1 - Math.abs((u - t.x) / hw - -0.22);
      const sheen = mix(0.66, 1.0, clamp(spec, 0, 1));
      const baseR = t.accent ? 214 : 206;
      const baseG = t.accent ? 193 : 208;
      const baseB = t.accent ? 166 : 210;
      const vert = mix(1.06, 0.90, clamp((v - tineTop) / t.len, 0, 1));
      blend(bg, baseR * sheen * vert, baseG * sheen * vert, baseB * sheen * vert, a);
    }
  }

  // Two small brass mounting screws on saddle bar
  for (const sx of [0.275, 0.725]) {
    const sd = Math.hypot(u - sx, v - 0.242);
    if (sd < 0.014) {
      const sa = 1 - clamp((sd - 0.009) / 0.005, 0, 1);
      blend(bg, 156, 126, 78, sa);
      if (sd < 0.005) blend(bg, 92, 68, 36, 0.8);
    }
  }

  return bg;
}

mkdirSync('icons', { recursive: true });
for (const size of [180, 192, 512]) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  const sub = size >= 512 ? 2 : 3;
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0;
      for (let sy = 0; sy < sub; sy++) {
        for (let sx = 0; sx < sub; sx++) {
          const u = (x + (sx + 0.5) / sub) / size;
          const v = (y + (sy + 0.5) / sub) / size;
          const c = sample(u, v);
          r += c[0];
          g += c[1];
          b += c[2];
        }
      }
      const inv = 1 / (sub * sub);
      const off = y * (size * 3 + 1) + 1 + x * 3;
      raw[off] = clamp(Math.round(r * inv), 0, 255);
      raw[off + 1] = clamp(Math.round(g * inv), 0, 255);
      raw[off + 2] = clamp(Math.round(b * inv), 0, 255);
    }
  }
  const ihdr = Buffer.concat([u32(size), u32(size), Buffer.from([8, 2, 0, 0, 0])]);
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + size + '.png', png);
  console.log('Generated icons/app-' + size + '.png (' + png.length + ' bytes)');
}
