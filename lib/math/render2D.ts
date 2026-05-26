import type { Geometry2DFigureSpec } from "./types";

const W = 240, H = 200, MARGIN = 30;
const DRAW_W = W - 2 * MARGIN;
const DRAW_H = H - 2 * MARGIN;

// Normalize point coordinates to SVG space (Y-flipped)
function projectPoints(
  points: Record<string, [number, number]>,
): Record<string, [number, number]> {
  const vals = Object.values(points);
  if (vals.length === 0) return {};

  const xs = vals.map((p) => p[0]);
  const ys = vals.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const span = Math.max(maxX - minX, maxY - minY, 1);

  const result: Record<string, [number, number]> = {};
  for (const [name, [x, y]] of Object.entries(points)) {
    result[name] = [
      MARGIN + ((x - minX) / span) * DRAW_W,
      H - MARGIN - ((y - minY) / span) * DRAW_H,
    ];
  }
  return result;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Offset direction for vertex label (away from centroid)
function labelOffset(
  px: number,
  py: number,
  cx: number,
  cy: number,
): [number, number] {
  const dx = px - cx || 0;
  const dy = py - cy || -1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return [(dx / len) * 14, (dy / len) * 14];
}

// Draw arc angle mark between two rays from vertex
function angleMark(
  vx: number, vy: number,
  p1x: number, p1y: number,
  p2x: number, p2y: number,
  label: string | undefined,
  right: boolean | undefined,
): string {
  const d1x = p1x - vx, d1y = p1y - vy;
  const d2x = p2x - vx, d2y = p2y - vy;
  const len1 = Math.sqrt(d1x * d1x + d1y * d1y);
  const len2 = Math.sqrt(d2x * d2x + d2y * d2y);
  if (len1 < 1 || len2 < 1) return "";

  const u1x = d1x / len1, u1y = d1y / len1;
  const u2x = d2x / len2, u2y = d2y / len2;
  const R = 14;

  if (right) {
    const sq = R * 0.65;
    const q1x = vx + u1x * sq, q1y = vy + u1y * sq;
    const q2x = vx + u2x * sq, q2y = vy + u2y * sq;
    const cx = q1x + u2x * sq, cy = q1y + u2y * sq;
    return `<polyline points="${q1x.toFixed(1)},${q1y.toFixed(1)} ${cx.toFixed(1)},${cy.toFixed(1)} ${q2x.toFixed(1)},${q2y.toFixed(1)}" fill="none" stroke="#1f2937" stroke-width="1"/>`;
  }

  const startAngle = Math.atan2(u1y, u1x);
  const endAngle = Math.atan2(u2y, u2x);
  let diff = endAngle - startAngle;
  while (diff > Math.PI) diff -= 2 * Math.PI;
  while (diff < -Math.PI) diff += 2 * Math.PI;

  const sweep = diff > 0 ? 1 : 0;
  const sx = vx + u1x * R, sy = vy + u1y * R;
  const ex = vx + u2x * R, ey = vy + u2y * R;

  const midAngle = startAngle + diff / 2;
  const lx = vx + Math.cos(midAngle) * (R + 10);
  const ly = vy + Math.sin(midAngle) * (R + 10);

  return [
    `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${R} ${R} 0 0 ${sweep} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#1f2937" stroke-width="1"/>`,
    label
      ? `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="10" fill="#374151">${escapeXml(label)}</text>`
      : "",
  ].join("");
}

export function render2D(spec: Geometry2DFigureSpec): string {
  const projected = projectPoints(spec.points);
  const pts = projected;

  // Centroid for label offsets
  const names = Object.keys(pts);
  const cx = names.reduce((s, n) => s + pts[n][0], 0) / (names.length || 1);
  const cy = names.reduce((s, n) => s + pts[n][1], 0) / (names.length || 1);

  const parts: string[] = [];

  // Filled polygon for closed shapes
  if (
    spec.figureType !== "circle" &&
    spec.segments.length >= 3 &&
    names.length >= 3
  ) {
    const polyPts = names.map((n) => `${pts[n][0].toFixed(1)},${pts[n][1].toFixed(1)}`).join(" ");
    parts.push(
      `<polygon points="${polyPts}" fill="#dbeafe" fill-opacity="0.5" stroke="none"/>`,
    );
  }

  // Circle figure
  if (spec.figureType === "circle" && pts["O"]) {
    const radiusMeasure = spec.measurements?.find((m) => m.value && m.type === "length");
    const r = radiusMeasure?.value ?? 4;
    const scale = DRAW_W / 10;
    const sr = r * scale;
    const [ox, oy] = pts["O"];
    parts.push(
      `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="${sr.toFixed(1)}" fill="#dbeafe" fill-opacity="0.4" stroke="#2563eb" stroke-width="1.5"/>`,
      `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="3" fill="#1f2937"/>`,
    );
    if (radiusMeasure?.label) {
      const lx = ox + sr * 0.6;
      const ly = oy - sr * 0.6;
      parts.push(
        `<line x1="${ox.toFixed(1)}" y1="${oy.toFixed(1)}" x2="${lx.toFixed(1)}" y2="${ly.toFixed(1)}" stroke="#6b7280" stroke-width="1" stroke-dasharray="3 2"/>`,
        `<text x="${(lx + 5).toFixed(1)}" y="${(ly - 4).toFixed(1)}" font-size="11" font-weight="bold" fill="#2563eb">${escapeXml(radiusMeasure.label)}</text>`,
      );
    }
  }

  // Segments
  for (const [from, to] of spec.segments) {
    if (!pts[from] || !pts[to]) continue;
    const [x1, y1] = pts[from];
    const [x2, y2] = pts[to];
    parts.push(
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#1f2937" stroke-width="1.8"/>`,
    );
  }

  // Measurement labels
  for (const m of spec.measurements ?? []) {
    if (m.type === "length" && m.label && m.target.length >= 2) {
      const fromName = m.target[0];
      const toName = m.target[1];
      if (!pts[fromName] || !pts[toName]) continue;
      const [x1, y1] = pts[fromName];
      const [x2, y2] = pts[toName];
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      const dx = x2 - x1, dy = y2 - y1;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = (-dy / len) * 12, ny = (dx / len) * 12;
      parts.push(
        `<text x="${(mx + nx).toFixed(1)}" y="${(my + ny).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11" font-weight="bold" fill="#374151">${escapeXml(m.label)}</text>`,
      );
    }

    if (m.type === "angle" && m.target) {
      const vertex = m.target;
      if (!pts[vertex]) continue;
      const rays = spec.segments
        .filter(([f, t]) => f === vertex || t === vertex)
        .map(([f, t]) => (f === vertex ? t : f));
      if (rays.length >= 2 && pts[rays[0]] && pts[rays[1]]) {
        const [vx, vy] = pts[vertex];
        const [p1x, p1y] = pts[rays[0]];
        const [p2x, p2y] = pts[rays[1]];
        const isRight = m.value === 90;
        parts.push(angleMark(vx, vy, p1x, p1y, p2x, p2y, m.label, isRight));
      }
    }
  }

  // Vertex labels
  for (const name of names) {
    const [px, py] = pts[name];
    const [ox, oy] = labelOffset(px, py, cx, cy);
    parts.push(
      `<text x="${(px + ox).toFixed(1)}" y="${(py + oy).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="12" font-weight="bold" fill="#1f2937">${escapeXml(name)}</text>`,
    );
  }

  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${parts.join("")}</svg>`;
}
