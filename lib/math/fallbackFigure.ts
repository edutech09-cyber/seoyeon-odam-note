import type { MathFigureSpec } from "./types";

// Returns a simple placeholder figure when GPT fails to generate one
export function fallbackFigure(problemText: string): MathFigureSpec | null {
  const text = problemText.toLowerCase();

  // Detect 3D solid keywords
  if (/직육면체|정육면체|cuboid|cube/.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cuboid",
      width: 4,
      height: 3,
      depth: 5,
      labels: ["width", "height", "depth"],
      view: { projection: "isometric", hiddenLineStyle: "dashed" },
    };
  }
  if (/원기둥|cylinder/.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cylinder",
      radius: 3,
      height: 5,
      view: { projection: "isometric", hiddenLineStyle: "dashed" },
    };
  }
  if (/원뿔|cone/.test(text)) {
    return {
      kind: "solid3d",
      solidType: "cone",
      radius: 3,
      height: 5,
      view: { projection: "isometric", hiddenLineStyle: "dashed" },
    };
  }
  if (/삼각기둥|prism/.test(text)) {
    return {
      kind: "solid3d",
      solidType: "prism",
      base: { type: "regular", sides: 3, edge: 4 },
      height: 5,
      view: { projection: "isometric", hiddenLineStyle: "dashed" },
    };
  }
  if (/사각뿔|pyramid/.test(text)) {
    return {
      kind: "solid3d",
      solidType: "pyramid",
      width: 4,
      depth: 4,
      height: 5,
      view: { projection: "isometric", hiddenLineStyle: "dashed" },
    };
  }
  if (/구\b|sphere/.test(text)) {
    return {
      kind: "solid3d",
      solidType: "sphere",
      radius: 4,
      view: { projection: "isometric", hiddenLineStyle: "dashed" },
    };
  }

  // Detect 2D shape keywords
  if (/삼각형|triangle/.test(text)) {
    return {
      kind: "geometry2d",
      figureType: "triangle",
      points: { A: [0, 0], B: [6, 0], C: [3, 5.2] },
      segments: [["A", "B"], ["B", "C"], ["C", "A"]],
    };
  }
  if (/원\b|circle|반지름|지름/.test(text)) {
    return {
      kind: "geometry2d",
      figureType: "circle",
      points: { O: [5, 5] },
      segments: [],
      measurements: [{ type: "length", target: "r", label: "r", value: 4 }],
    };
  }
  if (/사각형|quadrilateral|직사각형|정사각형/.test(text)) {
    return {
      kind: "geometry2d",
      figureType: "quadrilateral",
      points: { A: [0, 0], B: [6, 0], C: [6, 4], D: [0, 4] },
      segments: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]],
    };
  }

  return null;
}
