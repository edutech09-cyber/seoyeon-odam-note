export type MathFigureSpec =
  | Geometry2DFigureSpec
  | Solid3DFigureSpec;

export type Geometry2DFigureSpec = {
  kind: "geometry2d";
  figureType: "triangle" | "circle" | "quadrilateral" | "polygon";
  points: Record<string, [number, number]>;
  segments: [string, string][];
  labels?: string[];
  measurements?: {
    type: "length" | "angle";
    target: string;
    label?: string;
    value?: number;
  }[];
};

export type Solid3DFigureSpec = {
  kind: "solid3d";
  solidType:
    | "prism"
    | "cube"
    | "cuboid"
    | "pyramid"
    | "cylinder"
    | "cone"
    | "sphere";
  base?: {
    type?: "regular";
    sides?: number;
    edge?: number;
  };
  width?: number;
  depth?: number;
  height?: number;
  radius?: number;
  labels?: string[];
  view?: {
    projection: "isometric" | "oblique";
    hiddenLineStyle: "dashed" | "none";
  };
};

export type NormalizedFigureResult = {
  figure: MathFigureSpec | null;
  warnings: string[];
};

export type SolidValidationRule =
  | "VERTICES_EXIST"
  | "EDGES_CONNECT_VALID_VERTICES"
  | "FACES_CLOSED"
  | "HIDDEN_EDGES_DASHED"
  | "MEASUREMENTS_MATCH_SOLID"
  | "VOLUME_FORMULA_CONSISTENT"
  | "SURFACE_AREA_FORMULA_CONSISTENT"
  | "VIEW_NOT_AMBIGUOUS";

export type ValidationResult = {
  ok: boolean;
  errors: string[];
  warnings: string[];
  failedRules?: SolidValidationRule[];
};
