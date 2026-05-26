import type {
  MathFigureSpec,
  NormalizedFigureResult,
  Geometry2DFigureSpec,
  Solid3DFigureSpec,
} from "./types";

function isFinitePoint(p: unknown): p is [number, number] {
  return (
    Array.isArray(p) &&
    p.length === 2 &&
    typeof p[0] === "number" &&
    typeof p[1] === "number" &&
    isFinite(p[0]) &&
    isFinite(p[1])
  );
}

function normalize2D(raw: Partial<Geometry2DFigureSpec>): {
  figure: Geometry2DFigureSpec;
  warnings: string[];
} {
  const warnings: string[] = [];
  const points: Record<string, [number, number]> = {};

  for (const [name, coords] of Object.entries(raw.points ?? {})) {
    if (isFinitePoint(coords)) {
      points[name] = coords;
    } else {
      warnings.push(`Point "${name}" has invalid coordinates — skipped`);
    }
  }

  const segments: [string, string][] = [];
  for (const seg of raw.segments ?? []) {
    if (
      Array.isArray(seg) &&
      seg.length === 2 &&
      typeof seg[0] === "string" &&
      typeof seg[1] === "string"
    ) {
      segments.push([seg[0], seg[1]]);
    } else {
      warnings.push(`Invalid segment entry — skipped`);
    }
  }

  const figureType = raw.figureType ?? "polygon";

  return {
    figure: {
      kind: "geometry2d",
      figureType,
      points,
      segments,
      labels: raw.labels,
      measurements: raw.measurements,
    },
    warnings,
  };
}

function normalize3D(raw: Partial<Solid3DFigureSpec>): {
  figure: Solid3DFigureSpec;
  warnings: string[];
} {
  const warnings: string[] = [];
  const solidType = raw.solidType ?? "cuboid";

  const width = typeof raw.width === "number" && raw.width > 0 ? raw.width : 4;
  const height =
    typeof raw.height === "number" && raw.height > 0 ? raw.height : 4;
  const depth = typeof raw.depth === "number" && raw.depth > 0 ? raw.depth : 4;
  const radius =
    typeof raw.radius === "number" && raw.radius > 0 ? raw.radius : 3;

  if (raw.width === undefined) warnings.push("width defaulted to 4");
  if (raw.height === undefined) warnings.push("height defaulted to 4");
  if (raw.depth === undefined && !["cylinder", "cone", "sphere"].includes(solidType)) {
    warnings.push("depth defaulted to 4");
  }

  const view: Solid3DFigureSpec["view"] = raw.view ?? {
    projection: "isometric",
    hiddenLineStyle: "dashed",
  };

  return {
    figure: {
      kind: "solid3d",
      solidType,
      base: raw.base,
      width,
      height,
      depth,
      radius,
      labels: raw.labels,
      view,
    },
    warnings,
  };
}

export function normalizeFigureSpec(
  raw: unknown,
  _problemText?: string,
): NormalizedFigureResult {
  if (raw === null || raw === undefined) {
    return { figure: null, warnings: ["No figureSpec provided"] };
  }

  if (typeof raw !== "object") {
    return { figure: null, warnings: ["figureSpec is not an object"] };
  }

  const r = raw as Record<string, unknown>;

  if (r.kind === "geometry2d") {
    const { figure, warnings } = normalize2D(r as Partial<Geometry2DFigureSpec>);
    return { figure, warnings };
  }

  if (r.kind === "solid3d") {
    const { figure, warnings } = normalize3D(r as Partial<Solid3DFigureSpec>);
    return { figure, warnings };
  }

  return {
    figure: null,
    warnings: [`Unknown figure kind: "${r.kind}" — skipped`],
  };
}
