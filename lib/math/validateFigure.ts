import type {
  MathFigureSpec,
  Geometry2DFigureSpec,
  Solid3DFigureSpec,
  ValidationResult,
  SolidValidationRule,
} from "./types";

function validate2D(spec: Geometry2DFigureSpec): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (Object.keys(spec.points).length === 0) {
    errors.push("No points defined");
    return { ok: false, errors, warnings };
  }

  for (const [from, to] of spec.segments) {
    if (!(from in spec.points)) errors.push(`Segment endpoint "${from}" not in points`);
    if (!(to in spec.points)) errors.push(`Segment endpoint "${to}" not in points`);
  }

  for (const [, coords] of Object.entries(spec.points)) {
    if (!isFinite(coords[0]) || !isFinite(coords[1])) {
      errors.push(`Point has non-finite coordinates`);
    }
  }

  if (spec.figureType === "triangle" && Object.keys(spec.points).length !== 3) {
    warnings.push("Triangle should have exactly 3 points");
  }
  if (spec.figureType === "quadrilateral" && Object.keys(spec.points).length !== 4) {
    warnings.push("Quadrilateral should have exactly 4 points");
  }

  return { ok: errors.length === 0, errors, warnings };
}

const SOLID_DIMENSION_RULES: Partial<Record<
  Solid3DFigureSpec["solidType"],
  SolidValidationRule[]
>> = {
  cuboid: ["VERTICES_EXIST", "EDGES_CONNECT_VALID_VERTICES", "FACES_CLOSED", "HIDDEN_EDGES_DASHED", "VIEW_NOT_AMBIGUOUS"],
  cube: ["VERTICES_EXIST", "EDGES_CONNECT_VALID_VERTICES", "FACES_CLOSED", "HIDDEN_EDGES_DASHED"],
  prism: ["VERTICES_EXIST", "EDGES_CONNECT_VALID_VERTICES", "FACES_CLOSED", "HIDDEN_EDGES_DASHED"],
  pyramid: ["VERTICES_EXIST", "EDGES_CONNECT_VALID_VERTICES", "FACES_CLOSED"],
  cylinder: ["MEASUREMENTS_MATCH_SOLID", "VOLUME_FORMULA_CONSISTENT"],
  cone: ["MEASUREMENTS_MATCH_SOLID", "VOLUME_FORMULA_CONSISTENT"],
  sphere: ["MEASUREMENTS_MATCH_SOLID", "VOLUME_FORMULA_CONSISTENT", "SURFACE_AREA_FORMULA_CONSISTENT"],
};

function validate3D(spec: Solid3DFigureSpec): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const failedRules: SolidValidationRule[] = [];

  const { solidType, width, height, depth, radius, base } = spec;
  const requiredRules = SOLID_DIMENSION_RULES[solidType] ?? [];

  // VERTICES_EXIST — polyhedral solids need valid dimensions
  if (requiredRules.includes("VERTICES_EXIST")) {
    const needsDims =
      (solidType === "cuboid" || solidType === "cube") && (!width || !height || !depth);
    const needsPrismBase =
      solidType === "prism" && (!base?.sides || !base?.edge || !height);
    const needsPyramid =
      solidType === "pyramid" && (!width || !height || !depth);

    if (needsDims || needsPrismBase || needsPyramid) {
      errors.push(`${solidType}: missing required dimensions`);
      failedRules.push("VERTICES_EXIST");
    }
  }

  // VIEW_NOT_AMBIGUOUS — check projection setting
  if (requiredRules.includes("VIEW_NOT_AMBIGUOUS")) {
    if (!spec.view?.projection) {
      warnings.push("projection not specified, defaulting to isometric");
      failedRules.push("VIEW_NOT_AMBIGUOUS");
    }
  }

  // MEASUREMENTS_MATCH_SOLID — curved solids need radius
  if (requiredRules.includes("MEASUREMENTS_MATCH_SOLID")) {
    if (!radius || radius <= 0) {
      errors.push(`${solidType}: radius must be a positive number`);
      failedRules.push("MEASUREMENTS_MATCH_SOLID");
    }
    if (solidType !== "sphere" && (!height || height <= 0)) {
      errors.push(`${solidType}: height must be a positive number`);
      failedRules.push("MEASUREMENTS_MATCH_SOLID");
    }
  }

  // Dimension positivity checks
  if (width !== undefined && width <= 0) errors.push("width must be positive");
  if (height !== undefined && height <= 0) errors.push("height must be positive");
  if (depth !== undefined && depth <= 0) errors.push("depth must be positive");
  if (radius !== undefined && radius <= 0) errors.push("radius must be positive");

  return { ok: errors.length === 0, errors, warnings, failedRules };
}

export function validateFigureSpec(figure: MathFigureSpec | null): ValidationResult {
  if (!figure) {
    return { ok: false, errors: ["No figure to validate"], warnings: [] };
  }
  if (figure.kind === "geometry2d") return validate2D(figure);
  if (figure.kind === "solid3d") return validate3D(figure);
  return { ok: false, errors: ["Unknown figure kind"], warnings: [] };
}
