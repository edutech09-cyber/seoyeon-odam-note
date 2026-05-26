import type { Solid3DFigureSpec } from "./types";

const W = 260, H = 210;
const COS30 = Math.cos(Math.PI / 6); // ≈ 0.866
const SIN30 = 0.5;

type Pt = [number, number];
type V3 = [number, number, number];

function iso(x: number, y: number, z: number, s: number, cx: number, cy: number): Pt {
  return [cx + (x - y) * COS30 * s, cy - z * s + (x + y) * SIN30 * s];
}

function p(pt: Pt): string {
  return `${pt[0].toFixed(1)},${pt[1].toFixed(1)}`;
}

function line(a: Pt, b: Pt, dashed = false): string {
  const style = dashed
    ? `stroke="#9ca3af" stroke-width="1" stroke-dasharray="4,3"`
    : `stroke="#1e3a5f" stroke-width="1.6"`;
  return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" ${style}/>`;
}

function poly(pts: Pt[], fill: string): string {
  return `<polygon points="${pts.map(p).join(" ")}" fill="${fill}" stroke="none"/>`;
}

function midLabel(a: Pt, b: Pt, text: string, offsetX = 0, offsetY = 0): string {
  const mx = ((a[0] + b[0]) / 2 + offsetX).toFixed(1);
  const my = ((a[1] + b[1]) / 2 + offsetY).toFixed(1);
  return `<text x="${mx}" y="${my}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="bold" fill="#1e3a5f">${text}</text>`;
}

function dimLabel(a: Pt, b: Pt, text: string): string {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const nx = -dy / len, ny = dx / len;
  const OFFSET = 13;
  return midLabel(a, b, text, nx * OFFSET, ny * OFFSET);
}

// Normalize so max dimension = 3 for consistent viewport
function normalizeDims(spec: Solid3DFigureSpec): {
  w: number; h: number; d: number; r: number; sides: number;
} {
  const w = spec.width ?? 4;
  const h = spec.height ?? 4;
  const d = spec.depth ?? 4;
  const r = spec.radius ?? Math.min(w, d) / 2;
  const sides = spec.base?.sides ?? 6;

  if (["sphere", "cylinder", "cone"].includes(spec.solidType)) {
    const maxDim = Math.max(r * 2, h);
    const s = 3 / maxDim;
    return { w: r * 2 * s, h: h * s, d: r * 2 * s, r: r * s, sides };
  }

  const maxDim = Math.max(w, h, d);
  const s = 3 / maxDim;
  return { w: w * s, h: h * s, d: d * s, r: r * s, sides };
}

function renderCuboid(
  w: number, h: number, d: number, scale: number,
  getLabels: (spec: Solid3DFigureSpec) => Record<string, string>,
  spec: Solid3DFigureSpec,
): string {
  const cx = W / 2 + ((d - w) * COS30 * scale) / 2;
  const cy = H / 2 + ((h - (w + d) * SIN30) * scale) / 2 + 10;

  const I = (x: number, y: number, z: number) => iso(x, y, z, scale, cx, cy);
  const A = I(0, 0, 0), B = I(w, 0, 0), C = I(w, d, 0), D = I(0, d, 0);
  const E = I(0, 0, h), F = I(w, 0, h), G = I(w, d, h), Hv = I(0, d, h);

  const parts: string[] = [
    poly([A, B, F, E], "#bfdbfe"),  // front face
    poly([B, C, G, F], "#93c5fd"),  // right face
    poly([E, F, G, Hv], "#eff6ff"), // top face
    // Hidden edges
    line(A, D, true), line(D, C, true), line(D, Hv, true),
    // Solid edges - bottom
    line(A, B), line(B, C),
    // Solid edges - verticals
    line(A, E), line(B, F), line(C, G),
    // Solid edges - top
    line(E, F), line(F, G), line(G, Hv), line(Hv, E),
  ];

  const labels = getLabels(spec);
  if (labels.width) parts.push(dimLabel(A, B, labels.width));
  if (labels.depth) parts.push(dimLabel(B, C, labels.depth));
  if (labels.height) parts.push(midLabel(B, F, labels.height, 14, 0));

  return parts.join("");
}

function renderPyramid(
  w: number, h: number, d: number, scale: number, spec: Solid3DFigureSpec,
): string {
  const cx = W / 2;
  const cy = H / 2 + 15;
  const I = (x: number, y: number, z: number) => iso(x, y, z, scale, cx, cy);

  const A = I(0, 0, 0), B = I(w, 0, 0), C = I(w, d, 0), D = I(0, d, 0);
  const apex = I(w / 2, d / 2, h);

  const parts: string[] = [
    poly([A, B, apex], "#bfdbfe"),
    poly([B, C, apex], "#93c5fd"),
    poly([C, D, apex], "#93c5fd"),
    poly([A, D, apex], "#bfdbfe"),
    // base - visible
    line(A, B), line(B, C),
    // base - hidden
    line(A, D, true), line(D, C, true),
    // lateral edges
    line(A, apex), line(B, apex), line(C, apex), line(D, apex, true),
  ];

  const labels = spec.labels ?? [];
  if (labels[0]) parts.push(dimLabel(A, B, labels[0]));
  if (labels[1]) {
    const [ax, ay] = apex;
    const [bx, by] = B;
    parts.push(midLabel(apex, B, labels[1], 12, 0));
  }

  return parts.join("");
}

function renderPrism(
  base: { sides: number; edge: number }, h: number, scale: number, spec: Solid3DFigureSpec,
): string {
  const { sides, edge } = base;
  const r = edge / (2 * Math.sin(Math.PI / sides)); // circumradius

  const cx = W / 2;
  const cy = H / 2 + 10;

  // Compute base polygon vertices in 3D (y=0 front, centered)
  const baseVerts: V3[] = [];
  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    baseVerts.push([r + Math.cos(angle) * r, Math.sin(angle) * r + r, 0]);
  }

  const I = (x: number, y: number, z: number): Pt => iso(x, y, z, scale, cx, cy);
  const bottomPts = baseVerts.map(([x, y, z]) => I(x, y, z));
  const topPts = baseVerts.map(([x, y, z]) => I(x, y, z + h));

  const parts: string[] = [];
  const halfSides = Math.floor(sides / 2);

  // Fill visible faces (front half of prism)
  for (let i = 0; i < halfSides; i++) {
    const j = (i + 1) % sides;
    parts.push(poly([bottomPts[i], bottomPts[j], topPts[j], topPts[i]], "#bfdbfe"));
  }

  // Top face
  parts.push(poly(topPts, "#eff6ff"));

  // Edges
  for (let i = 0; i < sides; i++) {
    const j = (i + 1) % sides;
    const dashed = i >= halfSides;
    parts.push(line(bottomPts[i], bottomPts[j], dashed));
    parts.push(line(topPts[i], topPts[j]));
    parts.push(line(bottomPts[i], topPts[i], dashed && i > halfSides));
  }

  const labels = spec.labels ?? [];
  if (labels[0]) parts.push(dimLabel(bottomPts[0], bottomPts[1], labels[0]));

  return parts.join("");
}

function renderCylinder(r: number, h: number, scale: number, spec: Solid3DFigureSpec): string {
  const cx = W / 2;
  const cy = H / 2 + 10;

  const sr = r * scale;
  const sh = h * scale;
  const ry = sr * SIN30;
  const topCy = cy - sh;

  const parts: string[] = [
    // Bottom ellipse fill
    `<ellipse cx="${cx}" cy="${cy}" rx="${sr.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#93c5fd" stroke="#1e3a5f" stroke-width="1.5"/>`,
    // Side rectangle
    `<rect x="${(cx - sr).toFixed(1)}" y="${topCy.toFixed(1)}" width="${(sr * 2).toFixed(1)}" height="${sh.toFixed(1)}" fill="#bfdbfe" stroke="none"/>`,
    // Top ellipse
    `<ellipse cx="${cx}" cy="${topCy.toFixed(1)}" rx="${sr.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#eff6ff" stroke="#1e3a5f" stroke-width="1.5"/>`,
    // Side lines
    `<line x1="${(cx - sr).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx - sr).toFixed(1)}" y2="${topCy.toFixed(1)}" stroke="#1e3a5f" stroke-width="1.5"/>`,
    `<line x1="${(cx + sr).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + sr).toFixed(1)}" y2="${topCy.toFixed(1)}" stroke="#1e3a5f" stroke-width="1.5"/>`,
  ];

  const labels = spec.labels ?? [];
  if (labels[0]) {
    parts.push(
      `<line x1="${cx.toFixed(1)}" y1="${topCy.toFixed(1)}" x2="${(cx + sr).toFixed(1)}" y2="${topCy.toFixed(1)}" stroke="#6b7280" stroke-width="1" stroke-dasharray="3,2"/>`,
      `<text x="${(cx + sr / 2).toFixed(1)}" y="${(topCy - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e3a5f">${labels[0]}</text>`,
    );
  }
  if (labels[1]) {
    parts.push(
      `<text x="${(cx + sr + 10).toFixed(1)}" y="${((cy + topCy) / 2).toFixed(1)}" text-anchor="start" dominant-baseline="middle" font-size="11" font-weight="bold" fill="#1e3a5f">${labels[1]}</text>`,
    );
  }

  return parts.join("");
}

function renderCone(r: number, h: number, scale: number, spec: Solid3DFigureSpec): string {
  const cx = W / 2;
  const cy = H / 2 + 20;

  const sr = r * scale;
  const sh = h * scale;
  const ry = sr * SIN30;
  const apexY = cy - sh;

  const parts: string[] = [
    // Base ellipse
    `<ellipse cx="${cx}" cy="${cy}" rx="${sr.toFixed(1)}" ry="${ry.toFixed(1)}" fill="#93c5fd" stroke="#1e3a5f" stroke-width="1.5"/>`,
    // Left side
    `<line x1="${(cx - sr).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${apexY.toFixed(1)}" stroke="#1e3a5f" stroke-width="1.5"/>`,
    // Right side
    `<line x1="${(cx + sr).toFixed(1)}" y1="${cy.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${apexY.toFixed(1)}" stroke="#1e3a5f" stroke-width="1.5"/>`,
    // Cone body fill
    `<polygon points="${(cx - sr).toFixed(1)},${cy.toFixed(1)} ${(cx + sr).toFixed(1)},${cy.toFixed(1)} ${cx.toFixed(1)},${apexY.toFixed(1)}" fill="#bfdbfe" fill-opacity="0.6" stroke="none"/>`,
  ];

  const labels = spec.labels ?? [];
  if (labels[0]) {
    parts.push(
      `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + sr).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#6b7280" stroke-width="1" stroke-dasharray="3,2"/>`,
      `<text x="${(cx + sr / 2).toFixed(1)}" y="${(cy + 14).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e3a5f">${labels[0]}</text>`,
    );
  }
  if (labels[1]) {
    const slantX = (cx + sr + 10 + cx) / 2;
    const slantY = (cy + apexY) / 2;
    parts.push(
      `<text x="${(slantX + 5).toFixed(1)}" y="${slantY.toFixed(1)}" text-anchor="start" dominant-baseline="middle" font-size="11" font-weight="bold" fill="#1e3a5f">${labels[1]}</text>`,
    );
  }

  return parts.join("");
}

function renderSphere(r: number, scale: number, spec: Solid3DFigureSpec): string {
  const cx = W / 2, cy = H / 2;
  const sr = r * scale;

  const parts: string[] = [
    `<circle cx="${cx}" cy="${cy}" r="${sr.toFixed(1)}" fill="#bfdbfe" fill-opacity="0.6" stroke="#1e3a5f" stroke-width="1.5"/>`,
    // Equator ellipse
    `<ellipse cx="${cx}" cy="${cy}" rx="${sr.toFixed(1)}" ry="${(sr * 0.35).toFixed(1)}" fill="none" stroke="#1e3a5f" stroke-width="1" stroke-dasharray="5,3"/>`,
  ];

  const labels = spec.labels ?? [];
  if (labels[0]) {
    parts.push(
      `<line x1="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" x2="${(cx + sr).toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#6b7280" stroke-width="1" stroke-dasharray="3,2"/>`,
      `<text x="${(cx + sr / 2).toFixed(1)}" y="${(cy - 8).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="bold" fill="#1e3a5f">${labels[0]}</text>`,
    );
  }

  return parts.join("");
}

function getDefaultLabels(spec: Solid3DFigureSpec): Record<string, string> {
  // Use spec.labels array as [width, depth, height] or [radius, height]
  const arr = spec.labels ?? [];
  return { width: arr[0] ?? "", depth: arr[1] ?? "", height: arr[2] ?? "" };
}

export function render3D(spec: Solid3DFigureSpec): string {
  const { w, h, d, r, sides } = normalizeDims(spec);
  const SCALE = 28; // pixels per normalized unit

  let body: string;

  switch (spec.solidType) {
    case "cube":
    case "cuboid":
      body = renderCuboid(w, h, d, SCALE, getDefaultLabels, spec);
      break;
    case "pyramid":
      body = renderPyramid(w, h, d, SCALE, spec);
      break;
    case "prism": {
      const edge = spec.base?.edge ?? 4;
      const ns = spec.base?.sides ?? 3;
      const maxDim = Math.max(edge, h);
      const s = 3 / maxDim;
      body = renderPrism({ sides: ns, edge: edge * s }, h * s, SCALE, spec);
      break;
    }
    case "cylinder":
      body = renderCylinder(r, h, SCALE, spec);
      break;
    case "cone":
      body = renderCone(r, h, SCALE, spec);
      break;
    case "sphere":
      body = renderSphere(r, SCALE, spec);
      break;
    default:
      body = renderCuboid(w, h, d, SCALE, getDefaultLabels, spec);
  }

  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}
